import { describe, expect, it } from 'vitest';
import type { AuthFailure } from '../../lib/auth/types';
import { getAuthErrorMessage } from './auth-error-message.util';
import { authMessages } from './messages';

const rawText = 'Raw provider text';

function createFailure(overrides: Partial<AuthFailure> = {}): AuthFailure {
  return {
    ok: false,
    code: 'provider_error',
    message: rawText,
    ...overrides
  };
}

describe('getAuthErrorMessage', () => {
  it.each([
    ['invalid_credentials', authMessages.errors.invalidCredentials],
    ['email_not_confirmed', authMessages.errors.emailNotConfirmed],
    ['over_request_rate_limit', authMessages.errors.rateLimited],
    ['over_email_send_rate_limit', authMessages.errors.rateLimited],
    ['weak_password', authMessages.errors.weakPassword]
  ])('localizes the provider code %s', (providerCode, expected) => {
    expect(getAuthErrorMessage(createFailure({ providerCode }), 'signIn')).toBe(
      expected
    );
  });

  it('localizes rate limit and network statuses', () => {
    expect(getAuthErrorMessage(createFailure({ status: 429 }), 'signIn')).toBe(
      authMessages.errors.rateLimited
    );
    expect(getAuthErrorMessage(createFailure({ status: 0 }), 'signIn')).toBe(
      authMessages.errors.network
    );
  });

  it('explains that accounts are not configured', () => {
    expect(
      getAuthErrorMessage(createFailure({ code: 'not_configured' }), 'signUp')
    ).toBe(authMessages.errors.notConfigured);
  });

  it('hides that an email is already registered', () => {
    const existing = getAuthErrorMessage(
      createFailure({ providerCode: 'user_already_exists', status: 422 }),
      'signUp'
    );

    expect(existing).toBe(authMessages.errors.fallback.signUp);
    expect(existing).toBe(getAuthErrorMessage(createFailure(), 'signUp'));
  });

  it('never returns the raw provider text', () => {
    for (const flow of ['signIn', 'signUp'] as const) {
      expect(getAuthErrorMessage(createFailure(), flow)).not.toContain(rawText);
    }
  });
});
