import { describe, expect, it } from 'vitest';
import { registerSchema } from './register.schema';
import { authValidationMessages } from './validation-messages';

const validInput = {
  email: 'ana@example.com',
  password: 'secreto123',
  confirmPassword: 'secreto123'
};

function getFieldMessages(input: unknown, field: string) {
  const result = registerSchema.safeParse(input);
  if (result.success) return [];
  return result.error.issues
    .filter(issue => issue.path[0] === field)
    .map(issue => issue.message);
}

describe('registerSchema', () => {
  it('accepts matching passwords and trims the email', () => {
    const result = registerSchema.safeParse({
      ...validInput,
      email: '  ana@example.com  '
    });

    expect(result.success).toBe(true);
    if (result.success) expect(result.data).toEqual(validInput);
  });

  it('applies the password rule of the sign in form', () => {
    expect(
      getFieldMessages(
        { ...validInput, password: '1234567', confirmPassword: '1234567' },
        'password'
      )
    ).toEqual([authValidationMessages.passwordTooShort]);
  });

  it('asks to confirm the password', () => {
    expect(
      getFieldMessages(
        { ...validInput, confirmPassword: '' },
        'confirmPassword'
      )[0]
    ).toBe(authValidationMessages.confirmPasswordRequired);
  });

  it('rejects a different confirmation', () => {
    expect(
      getFieldMessages(
        { ...validInput, confirmPassword: 'secreto124' },
        'confirmPassword'
      )
    ).toEqual([authValidationMessages.passwordMismatch]);
  });

  it('reports the mismatch even while the email is invalid', () => {
    expect(
      getFieldMessages(
        { ...validInput, email: 'ana@', confirmPassword: 'otra-clave' },
        'confirmPassword'
      )
    ).toEqual([authValidationMessages.passwordMismatch]);
  });
});
