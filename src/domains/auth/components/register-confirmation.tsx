'use client';

import { useEffect, useRef } from 'react';
import { ActionPill } from '@/components/ui/action-pill';
import { authMessages } from '../messages';
import { AuthGuestLink } from './auth-guest-link';
import './auth-form.css';

export function RegisterConfirmation({ email }: { email: string }) {
  const messages = authMessages.confirmation;
  const noticeRef = useRef<HTMLParagraphElement>(null);

  // The form that had focus is gone: move it to the outcome so it is announced.
  useEffect(() => {
    noticeRef.current?.focus();
  }, []);

  return (
    <div className="auth-form">
      <p className="auth-form__notice" ref={noticeRef} tabIndex={-1}>
        {messages.notice} <strong>{email}</strong>
      </p>
      <ActionPill className="auth-form__action" href="/login" variant="primary">
        {messages.backToLogin}
      </ActionPill>
      <AuthGuestLink />
    </div>
  );
}
