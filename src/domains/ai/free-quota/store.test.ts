import { describe, expect, it, vi } from 'vitest';
import { createFreeQuotaStore, FreeQuotaStoreError } from './store';

function setup(response: { data: unknown; error: unknown }) {
  const rpc = vi.fn(async () => response);
  return { rpc, store: createFreeQuotaStore({ rpc }, 300) };
}

describe('createFreeQuotaStore', () => {
  it('reserves words with every per-subject and global limit', async () => {
    const { rpc, store } = setup({
      data: [
        { granted: 3, remaining: 7, reason: 'granted', quota_day: '2026-12-16' }
      ],
      error: null
    });

    await expect(store.reserve('ip:abc', 'text', 3)).resolves.toEqual({
      granted: true,
      words: 3,
      remaining: 7,
      day: '2026-12-16'
    });
    expect(rpc).toHaveBeenCalledWith('ai_free_reserve', {
      p_subject: 'ip:abc',
      p_kind: 'text',
      p_words: 3,
      p_subject_words: 10,
      p_global_words: 300,
      p_subject_calls: 20,
      p_subject_image_calls: 5,
      p_global_calls: 300
    });
  });

  it.each(['subject', 'global'] as const)(
    'reports a %s refusal',
    async reason => {
      const { store } = setup({
        data: [{ granted: 0, remaining: 0, reason, quota_day: '2026-12-16' }],
        error: null
      });
      await expect(store.reserve('ip:abc', 'image', 10)).resolves.toEqual({
        granted: false,
        reason
      });
    }
  );

  it('reports the image attempt limit as its own refusal', async () => {
    const { store } = setup({
      data: [
        { granted: 0, remaining: 6, reason: 'image', quota_day: '2026-12-16' }
      ],
      error: null
    });
    await expect(store.reserve('ip:abc', 'image', 10)).resolves.toEqual({
      granted: false,
      reason: 'image'
    });
  });

  // The first migration answers 'subject' for the image limit too.
  describe('a subject refusal while words remain', () => {
    function legacy(remaining: { data: unknown; error: unknown }) {
      const rpc = vi.fn(async (name: string) =>
        name === 'ai_free_reserve'
          ? {
              data: [
                {
                  granted: 0,
                  remaining: 6,
                  reason: 'subject',
                  quota_day: '2026-12-16'
                }
              ],
              error: null
            }
          : remaining
      );
      return { rpc, store: createFreeQuotaStore({ rpc }, 300) };
    }

    it('is the image limit when the subject can still make calls', async () => {
      const { store } = legacy({ data: 6, error: null });
      await expect(store.reserve('ip:abc', 'image', 10)).resolves.toEqual({
        granted: false,
        reason: 'image'
      });
    });

    it('stays a subject refusal when the calls are used up', async () => {
      const { store } = legacy({ data: 0, error: null });
      await expect(store.reserve('ip:abc', 'image', 10)).resolves.toEqual({
        granted: false,
        reason: 'subject'
      });
    });

    it('stays a subject refusal when that cannot be checked', async () => {
      const { store } = legacy({ data: null, error: { message: 'boom' } });
      await expect(store.reserve('ip:abc', 'image', 10)).resolves.toEqual({
        granted: false,
        reason: 'subject'
      });
    });

    it('stays a subject refusal for text, without another query', async () => {
      const { rpc, store } = legacy({ data: 6, error: null });
      await expect(store.reserve('ip:abc', 'text', 3)).resolves.toEqual({
        granted: false,
        reason: 'subject'
      });
      expect(rpc).toHaveBeenCalledTimes(1);
    });
  });

  it.each([
    ['a database error', { data: null, error: { message: 'boom' } }],
    ['an empty answer', { data: [], error: null }],
    ['a malformed answer', { data: [{ granted: 'x' }], error: null }],
    [
      'more words than requested',
      {
        data: [
          {
            granted: 9,
            remaining: 1,
            reason: 'granted',
            quota_day: '2026-12-16'
          }
        ],
        error: null
      }
    ]
  ])('fails closed on %s', async (_name, response) => {
    const { store } = setup(response);
    await expect(store.reserve('ip:abc', 'text', 3)).rejects.toBeInstanceOf(
      FreeQuotaStoreError
    );
  });

  it('fails closed when the client throws', async () => {
    const rpc = vi.fn(async () => {
      throw new Error('network');
    });
    await expect(
      createFreeQuotaStore({ rpc }, 300).reserve('ip:abc', 'text', 1)
    ).rejects.toBeInstanceOf(FreeQuotaStoreError);
  });

  it('settles a reservation against the day it was made', async () => {
    const { rpc, store } = setup({ data: 9, error: null });
    await expect(store.settle('ip:abc', '2026-12-16', 3, 1)).resolves.toBe(9);
    expect(rpc).toHaveBeenCalledWith('ai_free_settle', {
      p_subject: 'ip:abc',
      p_day: '2026-12-16',
      p_reserved: 3,
      p_used: 1,
      p_subject_words: 10,
      p_global_words: 300
    });
  });

  it('reads the remaining words', async () => {
    const { rpc, store } = setup({ data: 4, error: null });
    await expect(store.remaining('user:1')).resolves.toBe(4);
    expect(rpc).toHaveBeenCalledWith('ai_free_remaining', {
      p_subject: 'user:1',
      p_subject_words: 10,
      p_global_words: 300,
      p_subject_calls: 20,
      p_global_calls: 300
    });
  });

  it('fails closed when the remaining words are not a number', async () => {
    const { store } = setup({ data: null, error: null });
    await expect(store.remaining('user:1')).rejects.toBeInstanceOf(
      FreeQuotaStoreError
    );
  });
});
