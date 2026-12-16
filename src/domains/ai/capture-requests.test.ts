import { describe, expect, it, vi } from 'vitest';
import { runCaptureRequests } from './capture-requests';
import { AiRequestError } from './client';
import { aiMessages } from './messages';
import type { CardCandidate, CardCaptureInput } from './types';

const candidate: CardCandidate = {
  word: 'reliable',
  meaning: 'x',
  phonetics: '',
  example: '',
  partOfSpeech: 'Adjetivo',
  relatedWords: ['a', 'b']
};

function run({
  text = 'reliable',
  textCandidates = [candidate],
  imageError,
  readError
}: {
  text?: string;
  textCandidates?: CardCandidate[];
  imageError?: unknown;
  readError?: unknown;
}) {
  const request = vi.fn(async (input: CardCaptureInput) => {
    if (input.kind === 'text') return { candidates: textCandidates };
    if (imageError) throw imageError;
    return { candidates: [] };
  });
  return runCaptureRequests({
    text,
    image: { type: 'image/png' } as File,
    request,
    readImage: async () => {
      if (readError) throw readError;
      return 'aa';
    }
  });
}

describe('runCaptureRequests', () => {
  it.each([
    ['a network failure', { imageError: new TypeError('Failed to fetch') }],
    [
      'a provider error',
      { imageError: new AiRequestError('CAPABILITY_UNAVAILABLE', 'no') }
    ],
    ['an unreadable image', { readError: new Error('unreadable') }]
  ])('keeps the text candidates after %s', async (_name, failure) => {
    const outcome = await run(failure);
    expect(outcome.results).toEqual([
      { source: 'typed', result: { candidates: [candidate] } }
    ]);
    expect(outcome.partialError).toBe(aiMessages.flow.imageFailedTextKept);
  });

  it('keeps the specific message of a free-tier refusal', async () => {
    const outcome = await run({
      imageError: new AiRequestError('FREE_QUOTA_EXHAUSTED', 'server text')
    });
    expect(outcome.results).toHaveLength(1);
    expect(outcome.partialError).toBe(aiMessages.freeQuota.exhausted);
  });

  it('fails with the image error when there was no text', async () => {
    const imageError = new TypeError('Failed to fetch');
    await expect(run({ text: '', imageError })).rejects.toBe(imageError);
  });

  it('fails with the image error when the text produced nothing to keep', async () => {
    const imageError = new TypeError('Failed to fetch');
    await expect(run({ textCandidates: [], imageError })).rejects.toBe(
      imageError
    );
  });

  it('returns both results without a message when both succeed', async () => {
    const outcome = await run({});
    expect(outcome.results.map(result => result.source)).toEqual([
      'typed',
      'image'
    ]);
    expect(outcome.partialError).toBe('');
  });
});
