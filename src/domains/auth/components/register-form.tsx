'use client';

import type { AuthSubmitHandler } from '../hooks/resolve-submit-error.util';
import { useRegisterSubmit } from '../hooks/use-register-submit';
import { authMessages } from '../messages';
import type { RegisterInput } from '../register.schema';
import { AuthEmailField } from './auth-email-field';
import { AuthForm } from './auth-form';
import { AuthPasswordField } from './auth-password-field';

type RegisterFormProps = {
  onRegister: AuthSubmitHandler<RegisterInput>;
};

export function RegisterForm({ onRegister }: RegisterFormProps) {
  const messages = authMessages.register;
  const { fields, onSubmit, errors, isSubmitting } =
    useRegisterSubmit(onRegister);

  return (
    <AuthForm
      onSubmit={onSubmit}
      isSubmitting={isSubmitting}
      submitLabel={messages.submit}
      submittingLabel={messages.submitting}
      error={errors.root?.message}
    >
      <AuthEmailField
        id="register-email"
        registration={fields.email}
        error={errors.email?.message}
      />
      <AuthPasswordField
        id="register-password"
        label={authMessages.shared.passwordLabel}
        placeholder={authMessages.shared.passwordPlaceholder}
        hint={messages.passwordHint}
        autoComplete="new-password"
        registration={fields.password}
        error={errors.password?.message}
      />
      <AuthPasswordField
        id="register-confirm-password"
        label={messages.confirmPasswordLabel}
        placeholder={messages.confirmPasswordPlaceholder}
        autoComplete="new-password"
        registration={fields.confirmPassword}
        error={errors.confirmPassword?.message}
      />
    </AuthForm>
  );
}
