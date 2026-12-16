import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  maybeSingle: vi.fn(),
  rpc: vi.fn()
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

const get = () =>
  GET(
    new Request('http://localhost/api/ai/free-quota', {
      headers: { 'x-test-client-ip': '203.0.113.7' }
    })
  );

describe('GET /api/ai/free-quota', () => {
  beforeEach(() => {
    vi.stubEnv('VOKKI_FREE_GEMINI_API_KEY', 'free-app-key');
    vi.stubEnv('VOKKI_FREE_IP_HASH_SECRET', 'a-secret-with-enough-length');
    vi.stubEnv('VOKKI_FREE_TRUSTED_IP_HEADER', 'x-test-client-ip');
    vi.stubEnv('VOKKI_FREE_DAILY_GLOBAL_WORDS', '');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://project.supabase.co');
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service-role');
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
    mocks.rpc.mockResolvedValue({ data: 4, error: null });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetAllMocks();
  });

  it('reports the words left today and is never cached', async () => {
    const response = await get();
    expect(response.headers.get('Cache-Control')).toBe('private, no-store');
    expect(await response.json()).toEqual({
      status: 'free',
      remaining: 4,
      limit: 10
    });
  });

  it('reports an own key for a user with a saved credential', async () => {
    mocks.getUser.mockResolvedValue({
      data: { user: { id: 'user-1' } },
      error: null
    });
    mocks.maybeSingle.mockResolvedValue({
      data: {
        provider: 'gemini',
        model: 'gemini-2.5-flash',
        ['key_ciphertext']: 'c',
        ['key_iv']: 'i',
        ['key_auth_tag']: 't'
      },
      error: null
    });
    expect(await (await get()).json()).toEqual({ status: 'own-key' });
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it('reports unavailable when the free tier is not configured', async () => {
    vi.stubEnv('VOKKI_FREE_GEMINI_API_KEY', '');
    expect(await (await get()).json()).toEqual({ status: 'unavailable' });
  });

  it('reports unavailable when the counter fails', async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { message: 'down' } });
    expect(await (await get()).json()).toEqual({ status: 'unavailable' });
  });
});
