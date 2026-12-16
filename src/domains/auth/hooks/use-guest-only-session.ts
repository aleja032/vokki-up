'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthSession } from '@/lib/auth/use-auth-session';

// For the auth views: signed in visitors are sent home.
export function useGuestOnlySession() {
  const router = useRouter();
  const { session, isLoading, refreshSession } = useAuthSession();
  const isAuthenticated = session?.status === 'authenticated';

  useEffect(() => {
    if (isAuthenticated) router.replace('/');
  }, [router, isAuthenticated]);

  async function enterApp() {
    await refreshSession();
    router.replace('/');
  }

  return { isAuthenticated, isLoading, enterApp };
}
