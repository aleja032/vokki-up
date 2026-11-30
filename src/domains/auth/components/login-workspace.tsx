'use client';

import { getAuthSessionBoundary } from '@/lib/auth/session';
import { getAuthErrorMessage } from '../auth-error-message.util';
import { useGuestOnlySession } from '../hooks/use-guest-only-session';
import type { LoginInput } from '../login.schema';
import { authMessages } from '../messages';
import { AuthLayout } from './auth-layout';
import { AuthSwitchLink } from './auth-switch-link';
import { LoginForm } from './login-form';

export function LoginWorkspace() {
  const { isAuthenticated, isLoading, enterApp } = useGuestOnlySession();
  const messages = authMessages.login;

  async function handleLogin(input: LoginInput) {
    const result = await getAuthSessionBoundary().signIn(input);
    if (!result.ok) return getAuthErrorMessage(result, 'signIn');
    await enterApp();
  }

  if (isAuthenticated) return null;

  return (
    <AuthLayout
      title={messages.title}
      subtitle={messages.subtitle}
      isBusy={isLoading}
    >
      <LoginForm onLogin={handleLogin} />
      <AuthSwitchLink
        prompt={messages.registerPrompt}
        label={messages.registerLink}
        href="/register"
      />
    </AuthLayout>
  );
}
