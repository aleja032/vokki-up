'use client';

import { useState } from 'react';
import { getAuthSessionBoundary } from '@/lib/auth/session';
import { getAuthErrorMessage } from '../auth-error-message.util';
import { useGuestOnlySession } from '../hooks/use-guest-only-session';
import { authMessages } from '../messages';
import type { RegisterInput } from '../register.schema';
import { AuthLayout } from './auth-layout';
import { AuthSwitchLink } from './auth-switch-link';
import { RegisterConfirmation } from './register-confirmation';
import { RegisterForm } from './register-form';

export function RegisterWorkspace() {
  const { isAuthenticated, isLoading, enterApp } = useGuestOnlySession();
  const [pendingEmail, setPendingEmail] = useState<string>();
  const messages = authMessages.register;

  async function handleRegister({ email, password }: RegisterInput) {
    const result = await getAuthSessionBoundary().signUp({ email, password });
    if (!result.ok) return getAuthErrorMessage(result, 'signUp');
    if (result.requiresEmailConfirmation) setPendingEmail(email);
    else await enterApp();
  }

  if (isAuthenticated) return null;

  if (pendingEmail) {
    return (
      <AuthLayout
        title={authMessages.confirmation.title}
        subtitle={authMessages.confirmation.subtitle}
      >
        <RegisterConfirmation email={pendingEmail} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title={messages.title}
      subtitle={messages.subtitle}
      isBusy={isLoading}
      isCompact
    >
      <RegisterForm onRegister={handleRegister} />
      <AuthSwitchLink
        prompt={messages.loginPrompt}
        label={messages.loginLink}
        href="/login"
      />
    </AuthLayout>
  );
}
