import { aiMessages } from './messages';
import type { AiErrorCode, CardCaptureResult, FreeQuotaStatus } from './types';

/** Notice for proposals that are only part of what the provider found. */
export function selectTruncationNotice(
  results: readonly CardCaptureResult[]
): string {
  return results.some(result => result.freeQuota?.truncated)
    ? aiMessages.freeQuota.truncated
    : '';
}

export type FreeQuotaNotice =
  | { kind: 'remaining'; remaining: number; limit: number }
  | { kind: 'exhausted' };

/** What to tell the person about the free tier; `null` means say nothing. */
export function selectFreeQuotaNotice(
  status: FreeQuotaStatus | null,
  hasTypedKey: boolean
): FreeQuotaNotice | null {
  if (hasTypedKey || status?.status !== 'free') return null;
  if (status.remaining <= 0) return { kind: 'exhausted' };
  return {
    kind: 'remaining',
    remaining: status.remaining,
    limit: status.limit
  };
}

const freeTierMessages: Partial<Record<AiErrorCode, () => string>> = {
  ['FREE_QUOTA_EXHAUSTED']: () => aiMessages.freeQuota.exhausted,
  ['FREE_UNAVAILABLE']: () => aiMessages.freeQuota.unavailable,
  ['FREE_TEXT_TOO_LONG']: () => aiMessages.freeQuota.textTooLong,
  ['FREE_IMAGE_LIMIT']: () => aiMessages.freeQuota.imageLimit
};

function errorCode(error: unknown): string | null {
  return error instanceof Error &&
    'code' in error &&
    typeof error.code === 'string'
    ? error.code
    : null;
}

export function isFreeTierError(error: unknown): boolean {
  const code = errorCode(error);
  return code !== null && Object.hasOwn(freeTierMessages, code);
}

/** Message for a failed capture, in the app language when we know the cause. */
export function describeCaptureError(error: unknown, fallback: string): string {
  const code = errorCode(error);
  const localized =
    code !== null && isFreeTierError(error)
      ? freeTierMessages[code as AiErrorCode]
      : undefined;
  if (localized) return localized();
  return error instanceof Error && error.message ? error.message : fallback;
}
