import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_DISPLAY_NAME_LENGTH, normalizeDisplayName } from './display-name';
import { AUTH_SESSION_UPDATED_EVENT } from './events';
import { createSupabaseAuthSessionBoundary } from './supabase-adapter';

const { updateUser, getSession } = vi.hoisted(() => ({
  updateUser: vi.fn(),
  getSession: vi.fn()
}));

vi.mock('@/lib/supabase/browser-client', () => ({
  getSupabaseBrowserClient: () => ({ auth: { updateUser, getSession } })
}));
vi.mock('@/lib/sync/cards-auto-sync', () => ({
  installCardsSyncAutoDrain: vi.fn()
}));

describe('normalizeDisplayName', () => {
  it('trims the name', () => {
    expect(normalizeDisplayName('  Ana  ')).toBe('Ana');
  });

  it('rejects empty and blank names', () => {
    expect(normalizeDisplayName('')).toBeNull();
    expect(normalizeDisplayName('   ')).toBeNull();
  });

  it('caps the length counting code points', () => {
    const longest = 'ñ'.repeat(MAX_DISPLAY_NAME_LENGTH);
    expect(normalizeDisplayName(longest)).toBe(longest);
    expect(normalizeDisplayName(`${longest}a`)).toBeNull();
    const emoji = '😀'.repeat(MAX_DISPLAY_NAME_LENGTH);
    expect(normalizeDisplayName(emoji)).toBe(emoji);
  });
});

describe('updateDisplayName', () => {
  afterEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  function stubWindow() {
    const dispatchEvent = vi.fn();
    vi.stubGlobal('window', { dispatchEvent });
    return dispatchEvent;
  }

  it('stores the trimmed name and notifies session listeners', async () => {
    const dispatchEvent = stubWindow();
    const user = {
      id: 'u1',
      email: 'ana@example.com',
      user_metadata: { full_name: 'Ana' }
    };
    updateUser.mockResolvedValue({ data: { user }, error: null });
    getSession.mockResolvedValue({ data: { session: { user } }, error: null });

    const result =
      await createSupabaseAuthSessionBoundary()!.updateDisplayName('  Ana ');

    expect(updateUser).toHaveBeenCalledWith({ data: { full_name: 'Ana' } });
    expect(result).toEqual({
      ok: true,
      requiresEmailConfirmation: false,
      session: {
        status: 'authenticated',
        provider: 'supabase',
        user: { id: 'u1', email: 'ana@example.com', displayName: 'Ana' }
      }
    });
    expect(dispatchEvent).toHaveBeenCalledTimes(1);
    expect(dispatchEvent.mock.calls[0]![0].type).toBe(
      AUTH_SESSION_UPDATED_EVENT
    );
  });

  it('rejects an invalid name without calling the provider', async () => {
    const result =
      await createSupabaseAuthSessionBoundary()!.updateDisplayName('   ');

    expect(result).toMatchObject({ ok: false, code: 'invalid_display_name' });
    expect(updateUser).not.toHaveBeenCalled();
  });

  it('returns the provider failure without notifying', async () => {
    const dispatchEvent = stubWindow();
    updateUser.mockResolvedValue({
      data: { user: null },
      error: { message: 'boom', code: 'unexpected_failure', status: 500 }
    });

    const result =
      await createSupabaseAuthSessionBoundary()!.updateDisplayName('Ana');

    expect(result).toMatchObject({
      ok: false,
      code: 'provider_error',
      status: 500
    });
    expect(dispatchEvent).not.toHaveBeenCalled();
  });
});
