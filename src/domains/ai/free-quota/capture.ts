import {
  AiBoundaryError,
  type CardCaptureInput,
  type CardCaptureResult
} from '../types';
import { FREE_DAILY_WORDS, type FreeQuotaStore } from './store';

export const FREE_MAX_TEXT_LENGTH = 1000;

/** Words to reserve: the most this input can produce, within the allowance. */
export function estimateFreeWords(input: CardCaptureInput): number {
  if (input.kind === 'image') return FREE_DAILY_WORDS;
  const runs = input.text.match(/[\p{L}\p{M}'’]+/gu)?.length ?? 0;
  return Math.min(Math.max(runs, 1), FREE_DAILY_WORDS);
}

export function freeUnavailableError(status = 503): AiBoundaryError {
  return new AiBoundaryError(
    'FREE_UNAVAILABLE',
    'The free AI is not available right now. Try again later or add your own API key in settings.',
    status
  );
}

/**
 * Runs one card capture on the app key: reserves words before the provider is
 * called, caps the answer to the reservation and settles to the words
 * returned. A failed provider call gives the words back (not the attempt).
 */
export async function captureWithFreeQuota({
  subject,
  input,
  store,
  captureCards
}: {
  subject: string;
  input: CardCaptureInput;
  store: FreeQuotaStore;
  captureCards: (input: CardCaptureInput) => Promise<CardCaptureResult>;
}): Promise<CardCaptureResult> {
  if (input.kind === 'text' && input.text.length > FREE_MAX_TEXT_LENGTH) {
    throw new AiBoundaryError(
      'FREE_TEXT_TOO_LONG',
      `The free AI accepts up to ${FREE_MAX_TEXT_LENGTH} characters. Shorten the text or add your own API key in settings.`,
      400
    );
  }

  const reservation = await store
    .reserve(subject, input.kind, estimateFreeWords(input))
    .catch(() => {
      throw freeUnavailableError();
    });
  if (!reservation.granted) {
    if (reservation.reason === 'global') throw freeUnavailableError();
    if (reservation.reason === 'image')
      throw new AiBoundaryError(
        'FREE_IMAGE_LIMIT',
        'You have used the free image captures for today. You can still type your words or add your own API key in settings.',
        429
      );
    throw new AiBoundaryError(
      'FREE_QUOTA_EXHAUSTED',
      'You have used the free AI for today. Add your own API key in settings to keep going.',
      429
    );
  }

  let result: CardCaptureResult;
  try {
    result = await captureCards(input);
  } catch {
    // If the refund itself fails the words stay charged, which is the safe side.
    await store
      .settle(subject, reservation.day, reservation.words, 0)
      .catch(() => undefined);
    // Provider messages talk about the key owner's setup; here that is us.
    throw freeUnavailableError(502);
  }

  const candidates = result.candidates.slice(0, reservation.words);
  // An empty answer was still a paid provider call.
  const used = Math.max(candidates.length, 1);
  const remaining = await store
    .settle(subject, reservation.day, reservation.words, used)
    .catch(() => reservation.remaining);

  return {
    ...result,
    candidates,
    freeQuota: {
      remaining,
      limit: FREE_DAILY_WORDS,
      ...(result.candidates.length > candidates.length
        ? { truncated: true as const }
        : {})
    }
  };
}
