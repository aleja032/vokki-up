import type { FormEventHandler, ReactNode } from 'react';
import { actionPillClass } from '@/components/ui/action-pill';
import { cn } from '@/lib/utils';
import { AuthGuestLink } from './auth-guest-link';
import './auth-form.css';

type AuthFormProps = {
  children: ReactNode;
  onSubmit: FormEventHandler<HTMLFormElement>;
  isSubmitting: boolean;
  submitLabel: string;
  submittingLabel: string;
  error?: string;
};

// Frame shared by the auth forms: fields, primary action, error and guest exit.
// `method="post"` keeps credentials out of the URL if it submits before hydration.
export function AuthForm({
  children,
  onSubmit,
  isSubmitting,
  submitLabel,
  submittingLabel,
  error
}: AuthFormProps) {
  return (
    <form className="auth-form" method="post" onSubmit={onSubmit} noValidate>
      {children}
      <button
        className={cn(
          actionPillClass('primary'),
          'motion-cta-pulse auth-form__action'
        )}
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? submittingLabel : submitLabel}
      </button>
      <div className="auth-form__status" aria-live="polite">
        {error && (
          <p className="auth-form__error" role="alert">
            {error}
          </p>
        )}
      </div>
      <AuthGuestLink />
    </form>
  );
}
