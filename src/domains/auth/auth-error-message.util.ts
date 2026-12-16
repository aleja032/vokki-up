import type { AuthFailure } from '@/lib/auth/types';
import { authMessages } from './messages';

export type AuthFlow = 'signIn' | 'signUp';

type AuthErrorKind =
  | 'invalidCredentials'
  | 'emailNotConfirmed'
  | 'rateLimited'
  | 'weakPassword'
  | 'notConfigured'
  | 'network'
  | 'unknown';

// Provider codes with their own copy. Anything else, including "this email is
// already registered", stays `unknown` so accounts cannot be enumerated.
const KIND_BY_PROVIDER_CODE: ReadonlyMap<string, AuthErrorKind> = new Map([
  ['invalid_credentials', 'invalidCredentials'],
  ['email_not_confirmed', 'emailNotConfirmed'],
  ['over_request_rate_limit', 'rateLimited'],
  ['over_email_send_rate_limit', 'rateLimited'],
  ['weak_password', 'weakPassword']
]);

function getAuthErrorKind(failure: AuthFailure): AuthErrorKind {
  if (failure.code === 'not_configured') return 'notConfigured';
  if (failure.code === 'invalid_credentials') return 'invalidCredentials';
  // The provider reports status 0 when the request never reached it.
  if (failure.status === 0) return 'network';
  if (failure.status === 429) return 'rateLimited';
  return KIND_BY_PROVIDER_CODE.get(failure.providerCode ?? '') ?? 'unknown';
}

/** Localized copy for a failed attempt; the provider text is never shown. */
export function getAuthErrorMessage(
  failure: AuthFailure,
  flow: AuthFlow
): string {
  const kind = getAuthErrorKind(failure);
  return kind === 'unknown'
    ? authMessages.errors.fallback[flow]
    : authMessages.errors[kind];
}
