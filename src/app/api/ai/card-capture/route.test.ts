import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from './route';

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  maybeSingle: vi.fn(),
  rpc: vi.fn(),
  fetch: vi.fn<typeof fetch>()
}));

vi.mock('@/lib/supabase/server-client', () => ({
  createSupabaseServerClient: vi.fn(async () => ({
    auth: { getUser: mocks.getUser },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({ maybeSingle: mocks.maybeSingle }))
      }))
    }))
  })),
  SupabaseConfigurationError: class SupabaseConfigurationError extends Error {}
}));

vi.mock('@/lib/security/ai-credentials', () => ({
  decryptCredential: vi.fn(() => 'server-saved-api-key-1234567890')
}));

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({ rpc: mocks.rpc }))
}));

const FREE_KEY = 'free-app-key-never-exposed';
const savedRow = {
  provider: 'gemini',
  model: 'gemini-2.5-flash',
  ['key_ciphertext']: 'ciphertext',
  ['key_iv']: 'iv',
  ['key_auth_tag']: 'tag'
};

function signedIn(row: typeof savedRow | null) {
  mocks.getUser.mockResolvedValue({
    data: { user: { id: 'user-1' } },
    error: null
  });
  mocks.maybeSingle.mockResolvedValue({ data: row, error: null });
}

function providerReturns(count: number) {
  const candidates = Array.from({ length: count }, (_, index) => ({
    word: `word${index}`,
    meaning: 'significado',
    partOfSpeech: 'Sustantivo',
    relatedWords: ['one', 'two']
  }));
  mocks.fetch.mockImplementation(async () =>
    Response.json({
      candidates: [
        { content: { parts: [{ text: JSON.stringify({ candidates }) }] } }
      ]
    })
  );
}

function reserves(granted: number, reason = 'granted') {
  mocks.rpc.mockImplementation(async (name: string) =>
    name === 'ai_free_reserve'
      ? {
          data: [
            {
              granted,
              remaining: 10 - granted,
              reason,
              quota_day: '2026-12-16'
            }
          ],
          error: null
        }
      : { data: 6, error: null }
  );
}

function post(
  extra: Record<string, unknown> = {},
  headers: Record<string, string> = {}
) {
  return POST(
    new Request('http://localhost/api/ai/card-capture', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-test-client-ip': '203.0.113.7',
        ...headers
      },
      body: JSON.stringify({
        selection: { provider: 'gemini', model: 'gemini-2.5-pro' },
        input: { kind: 'text', text: 'one, two, three, four' },
        ...extra
      })
    })
  );
}

const usedKey = () =>
  new Headers(mocks.fetch.mock.calls[0]?.[1]?.headers).get('x-goog-api-key');

describe('POST /api/ai/card-capture', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', mocks.fetch);
    vi.stubEnv('VOKKI_FREE_GEMINI_API_KEY', FREE_KEY);
    vi.stubEnv('VOKKI_FREE_IP_HASH_SECRET', 'a-secret-with-enough-length');
    vi.stubEnv('VOKKI_FREE_TRUSTED_IP_HEADER', 'x-test-client-ip');
    vi.stubEnv('VOKKI_FREE_DAILY_GLOBAL_WORDS', '');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://project.supabase.co');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-role');
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
    providerReturns(4);
    reserves(4);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.resetAllMocks();
  });

  it('serves a guest without a key using the app key and the default model', async () => {
    const response = await post();
    expect(response.status).toBe(200);
    const body = await response.text();
    expect(body).not.toContain(FREE_KEY);
    expect(JSON.parse(body).freeQuota).toEqual({ remaining: 6, limit: 10 });
    expect(usedKey()).toBe(FREE_KEY);
    expect(String(mocks.fetch.mock.calls[0]?.[0])).toContain(
      '/gemini-3.1-flash-lite:'
    );
    expect(mocks.rpc).toHaveBeenCalledWith(
      'ai_free_reserve',
      expect.objectContaining({
        p_subject: expect.stringMatching(/^ip:[0-9a-f]{64}$/)
      })
    );
  });

  it('counts a signed-in user without a saved key by user id', async () => {
    signedIn(null);
    expect((await post()).status).toBe(200);
    expect(mocks.rpc).toHaveBeenCalledWith(
      'ai_free_reserve',
      expect.objectContaining({ p_subject: 'user:user-1' })
    );
  });

  it('caps the returned words to the reservation', async () => {
    reserves(2);
    const body = await (await post()).json();
    expect(body.candidates).toHaveLength(2);
  });

  it('refuses when the subject is out of words', async () => {
    reserves(0, 'subject');
    const response = await post();
    expect(response.status).toBe(429);
    expect((await response.json()).error.code).toBe('FREE_QUOTA_EXHAUSTED');
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it('refuses when the global cap is reached', async () => {
    reserves(0, 'global');
    const response = await post();
    expect(response.status).toBe(503);
    expect((await response.json()).error.code).toBe('FREE_UNAVAILABLE');
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it('refunds the reservation when the provider fails', async () => {
    mocks.fetch.mockResolvedValue(new Response('{}', { status: 500 }));
    expect((await post()).status).toBe(502);
    expect(mocks.rpc).toHaveBeenCalledWith(
      'ai_free_settle',
      expect.objectContaining({ p_reserved: 4, p_used: 0 })
    );
  });

  it('fails closed when the counter errors', async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { message: 'down' } });
    expect((await post()).status).toBe(503);
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it('keeps asking for a key when the free tier is not configured', async () => {
    vi.stubEnv('VOKKI_FREE_GEMINI_API_KEY', '');
    const response = await post();
    expect((await response.json()).error.code).toBe('AUTH_REQUIRED');
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it('refuses a guest whose address cannot be established', async () => {
    vi.stubEnv('VOKKI_FREE_TRUSTED_IP_HEADER', 'x-missing-header');
    const response = await post({}, { 'x-forwarded-for': '198.51.100.4' });
    expect(response.status).toBe(503);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('refuses to spend the free tier on cross-site requests', async () => {
    const response = await post({}, { 'sec-fetch-site': 'cross-site' });
    expect(response.status).toBe(403);
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('never applies the quota to a saved key', async () => {
    signedIn(savedRow);
    expect((await post()).status).toBe(200);
    expect(usedKey()).toBe('server-saved-api-key-1234567890');
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it.each(['guest', 'signed-in'])(
    'never applies the quota to a typed key (%s)',
    async who => {
      if (who === 'signed-in') signedIn(null);
      const apiKey = 'typed-transient-key-1234567890';
      expect((await post({ apiKey })).status).toBe(200);
      expect(usedKey()).toBe(apiKey);
      expect(mocks.rpc).not.toHaveBeenCalled();
    }
  );

  it('does not fall back to the app key when the own key fails', async () => {
    signedIn(savedRow);
    mocks.fetch.mockResolvedValue(new Response('{}', { status: 401 }));
    expect((await post()).status).toBe(502);
    expect(mocks.fetch).toHaveBeenCalledTimes(1);
    expect(usedKey()).toBe('server-saved-api-key-1234567890');
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('does not fall back to the app key when saved credentials cannot be read', async () => {
    signedIn(null);
    mocks.maybeSingle.mockResolvedValue({ data: null, error: { code: 'x' } });
    expect((await post()).status).toBe(503);
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
});
