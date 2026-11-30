'use client';

import type { AuthSubmitHandler } from '../hooks/resolve-submit-error.util';
import { useLoginSubmit } from '../hooks/use-login-submit';
import type { LoginInput } from '../login.schema';
import { authMessages } from '../messages';
import { AuthEmailField } from './auth-email-field';
import { AuthForm } from './auth-form';
import { AuthPasswordField } from './auth-password-field';

type LoginFormProps = {
  onLogin: AuthSubmitHandler<LoginInput>;
};

export function LoginForm({ onLogin }: LoginFormProps) {
  const messages = authMessages.login;
  const { register, onSubmit, errors, isSubmitting } = useLoginSubmit(onLogin);

  return (
    <AuthForm
      onSubmit={onSubmit}
      isSubmitting={isSubmitting}
      submitLabel={messages.submit}
      submittingLabel={messages.submitting}
      error={errors.root?.message}
    >
      <AuthEmailField
        id="login-email"
        registration={register('email')}
        error={errors.email?.message}
      />
      <AuthPasswordField
        id="login-password"
        label={authMessages.shared.passwordLabel}
        placeholder={authMessages.shared.passwordPlaceholder}
        autoComplete="current-password"
        registration={register('password')}
        error={errors.password?.message}
      />
    </AuthForm>
  );
}
