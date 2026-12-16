import { describe, expect, it } from 'vitest';
import { AiRequestError } from './client';
import {
  describeCaptureError,
  isFreeTierError,
  selectFreeQuotaNotice,
  selectTruncationNotice
} from './free-quota-notice';
import { aiMessages } from './messages';

describe('selectFreeQuotaNotice', () => {
  it('shows the words left on the free tier', () => {
    expect(
      selectFreeQuotaNotice({ status: 'free', remaining: 4, limit: 10 }, false)
    ).toEqual({ kind: 'remaining', remaining: 4, limit: 10 });
  });

  it('shows the exhausted state at zero', () => {
    expect(
      selectFreeQuotaNotice({ status: 'free', remaining: 0, limit: 10 }, false)
    ).toEqual({ kind: 'exhausted' });
  });

  it.each([
    ['before the status loads', null, false],
    ['with a saved key', { status: 'own-key' }, false],
    ['without a free tier', { status: 'unavailable' }, false],
    [
      'with a key typed in this tab',
      { status: 'free', remaining: 4, limit: 10 },
      true
    ]
  ] as const)('shows nothing %s', (_name, status, hasTypedKey) => {
    expect(selectFreeQuotaNotice(status, hasTypedKey)).toBeNull();
  });
});

describe('selectTruncationNotice', () => {
  const freeQuota = { remaining: 0, limit: 10 };

  it('tells when any request had candidates dropped', () => {
    expect(
      selectTruncationNotice([
        { candidates: [], freeQuota },
        { candidates: [], freeQuota: { ...freeQuota, truncated: true } }
      ])
    ).toBe(aiMessages.freeQuota.truncated);
  });

  it.each([
    ['nothing was dropped', [{ candidates: [], freeQuota }]],
    ['an own key was used', [{ candidates: [] }]],
    ['there were no results', []]
  ])('says nothing when %s', (_name, results) => {
    expect(selectTruncationNotice(results)).toBe('');
  });
});

describe('describeCaptureError', () => {
  const messages = aiMessages.freeQuota;

  it.each([
    ['FREE_QUOTA_EXHAUSTED', messages.exhausted],
    ['FREE_UNAVAILABLE', messages.unavailable],
    ['FREE_TEXT_TOO_LONG', messages.textTooLong],
    ['FREE_IMAGE_LIMIT', messages.imageLimit]
  ] as const)('localizes %s', (code, expected) => {
    expect(
      describeCaptureError(new AiRequestError(code, 'server text'), 'fallback')
    ).toBe(expected);
  });

  it('keeps the message of other errors', () => {
    expect(
      describeCaptureError(
        new AiRequestError('CAPABILITY_UNAVAILABLE', 'Provider said no'),
        'fallback'
      )
    ).toBe('Provider said no');
  });

  it('uses the fallback for unknown throwables', () => {
    expect(describeCaptureError('nope', 'fallback')).toBe('fallback');
  });
});

describe('isFreeTierError', () => {
  it.each([
    ['FREE_QUOTA_EXHAUSTED', true],
    ['FREE_UNAVAILABLE', true],
    ['FREE_TEXT_TOO_LONG', true],
    ['CAPABILITY_UNAVAILABLE', false]
  ] as const)('%s -> %s', (code, expected) => {
    expect(isFreeTierError(new AiRequestError(code, 'x'))).toBe(expected);
  });
});
