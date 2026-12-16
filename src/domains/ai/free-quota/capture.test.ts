import { describe, expect, it, vi } from 'vitest';
import { AiBoundaryError, type CardCandidate } from '../types';
import { captureWithFreeQuota, estimateFreeWords } from './capture';
import { FreeQuotaStoreError, type FreeQuotaStore } from './store';

const candidate = (word: string): CardCandidate => ({
  word,
  meaning: 'x',
  phonetics: '',
  example: '',
  partOfSpeech: 'Sustantivo',
  relatedWords: ['a', 'b']
});

function setup(words: number, returned: number) {
  const store = {
    reserve: vi.fn<FreeQuotaStore['reserve']>(async () => ({
      granted: true,
      words,
      remaining: 10 - words,
      day: '2026-12-16'
    })),
    settle: vi.fn<FreeQuotaStore['settle']>(async () => 7),
    remaining: vi.fn<FreeQuotaStore['remaining']>()
  };
  const captureCards = vi.fn(async () => ({
    candidates: Array.from({ length: returned }, (_, i) => candidate(`w${i}`))
  }));
  const run = () =>
    captureWithFreeQuota({
      subject: 'ip:abc',
      input: { kind: 'text', text: 'one, two, three' },
      store,
      captureCards
    });
  return { store, captureCards, run };
}

describe('estimateFreeWords', () => {
  it.each([
    ['reliable', 1],
    ['one, two\nthree', 3],
    ['cat/dog/bird', 3],
    ['123 !!!', 1],
    ['a b c d e f g h i j k l', 10]
  ])('asks for the words that "%s" can produce', (text, expected) => {
    expect(estimateFreeWords({ kind: 'text', text })).toBe(expected);
  });

  it('asks for the whole allowance for an image', () => {
    expect(
      estimateFreeWords({ kind: 'image', mimeType: 'image/png', base64: 'aa' })
    ).toBe(10);
  });
});

describe('captureWithFreeQuota', () => {
  it('reserves before calling the provider and settles to the words returned', async () => {
    const { store, captureCards, run } = setup(3, 2);
    const result = await run();
    expect(store.reserve).toHaveBeenCalledWith('ip:abc', 'text', 3);
    expect(store.reserve.mock.invocationCallOrder[0]).toBeLessThan(
      captureCards.mock.invocationCallOrder[0]!
    );
    expect(store.settle).toHaveBeenCalledWith('ip:abc', '2026-12-16', 3, 2);
    expect(result.candidates).toHaveLength(2);
    expect(result.freeQuota).toEqual({ remaining: 7, limit: 10 });
  });

  it('never returns more words than were reserved', async () => {
    const { store, run } = setup(2, 15);
    expect((await run()).candidates).toHaveLength(2);
    expect(store.settle).toHaveBeenCalledWith('ip:abc', '2026-12-16', 2, 2);
  });

  it.each([
    [2, 15, true],
    [2, 3, true],
    [2, 2, undefined],
    [3, 1, undefined],
    [3, 0, undefined]
  ])(
    'with %i words reserved and %i returned, truncated is %s',
    async (words, returned, truncated) => {
      const { run } = setup(words, returned);
      expect((await run()).freeQuota?.truncated).toBe(truncated);
    }
  );

  it('charges one word for an empty answer', async () => {
    const { store, run } = setup(3, 0);
    await run();
    expect(store.settle).toHaveBeenCalledWith('ip:abc', '2026-12-16', 3, 1);
  });

  it('refunds every word when the provider fails and hides its message', async () => {
    const { store, captureCards, run } = setup(3, 0);
    captureCards.mockRejectedValue(
      new AiBoundaryError(
        'CAPABILITY_UNAVAILABLE',
        'Check GEMINI_API_KEY.',
        502
      )
    );
    const error = await run().catch((caught: unknown) => caught);
    expect(error).toMatchObject({ code: 'FREE_UNAVAILABLE' });
    expect(String(error)).not.toContain('GEMINI');
    expect(store.settle).toHaveBeenCalledWith('ip:abc', '2026-12-16', 3, 0);
  });

  it('keeps the provider failure when the refund fails too', async () => {
    const { store, captureCards, run } = setup(3, 0);
    captureCards.mockRejectedValue(new Error('boom'));
    store.settle.mockRejectedValue(new FreeQuotaStoreError());
    await expect(run()).rejects.toMatchObject({ code: 'FREE_UNAVAILABLE' });
  });

  it('still answers when settling a success fails', async () => {
    const { store, run } = setup(3, 2);
    store.settle.mockRejectedValue(new FreeQuotaStoreError());
    await expect(run()).resolves.toMatchObject({
      freeQuota: { remaining: 7, limit: 10 }
    });
  });

  it.each([
    ['subject', 'FREE_QUOTA_EXHAUSTED', 429],
    ['image', 'FREE_IMAGE_LIMIT', 429],
    ['global', 'FREE_UNAVAILABLE', 503]
  ] as const)(
    'refuses a %s refusal without calling the provider',
    async (reason, code, status) => {
      const { store, captureCards, run } = setup(3, 2);
      store.reserve.mockResolvedValue({ granted: false, reason });
      await expect(run()).rejects.toMatchObject({ code, status });
      expect(captureCards).not.toHaveBeenCalled();
    }
  );

  it('fails closed when the counter is unavailable', async () => {
    const { store, captureCards, run } = setup(3, 2);
    store.reserve.mockRejectedValue(new FreeQuotaStoreError());
    await expect(run()).rejects.toMatchObject({ code: 'FREE_UNAVAILABLE' });
    expect(captureCards).not.toHaveBeenCalled();
  });

  it('rejects oversized free text before reserving', async () => {
    const { store, captureCards } = setup(3, 2);
    await expect(
      captureWithFreeQuota({
        subject: 'ip:abc',
        input: { kind: 'text', text: 'a'.repeat(1001) },
        store,
        captureCards
      })
    ).rejects.toMatchObject({ code: 'FREE_TEXT_TOO_LONG', status: 400 });
    expect(store.reserve).not.toHaveBeenCalled();
  });
});
