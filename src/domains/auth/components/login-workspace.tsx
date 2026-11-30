'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getAuthSessionBoundary } from '@/lib/auth/session';
import { useAuthSession } from '@/lib/auth/use-auth-session';
import type { LoginInput } from '../login.schema';
import { authMessages } from '../messages';
import { AuthLayout } from './auth-layout';
import { LoginForm } from './login-form';

export function LoginWorkspace() {
  const router = useRouter();
  const { session, isLoading, refreshSession } = useAuthSession();
  const messages = authMessages.login;

  useEffect(() => {
    if (session?.status === 'authenticated') {
      router.replace('/');
    }
  }, [router, session]);

  async function handleLogin({ email, password }: LoginInput) {
    const result = await getAuthSessionBoundary().signIn({ email, password });
    if (!result.ok) throw new Error(result.message);
    await refreshSession();
    router.replace('/');
  }

  if (session?.status === 'authenticated') {
    return null;
  }

  return (
    <AuthLayout
      title={messages.title}
      subtitle={messages.subtitle}
      isBusy={isLoading}
    >
      <LoginForm onLogin={handleLogin} />
    </AuthLayout>
  );
}
