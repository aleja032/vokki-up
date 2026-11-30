import type { ReactNode } from 'react';
import { Wifi } from 'lucide-react';
import { cn } from '@/lib/utils';
import { authMessages } from '../messages';
import { AuthArt } from './auth-art';
import { AuthBrand } from './auth-brand';
import './auth-layout.css';

type AuthLayoutProps = {
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
  /** Shorter phone header, for screens with a longer form. */
  isCompact?: boolean;
  isBusy?: boolean;
};

// Full screen split of the auth views: art panel and form column, no app shell.
export function AuthLayout({
  title,
  subtitle,
  children,
  isCompact = false,
  isBusy = false
}: AuthLayoutProps) {
  return (
    <div className={cn('auth-layout', isCompact && 'auth-layout--compact')}>
      <AuthArt />
      <main className="auth-layout__column">
        <section
          className="auth-panel"
          aria-labelledby="auth-title"
          aria-busy={isBusy}
        >
          <AuthBrand />
          <header className="auth-panel__header">
            <h1 className="auth-panel__title" id="auth-title">
              {title}
            </h1>
            <p className="auth-panel__subtitle">{subtitle}</p>
          </header>
          {children}
          <p className="auth-panel__offline">
            <Wifi size={16} aria-hidden="true" />
            {authMessages.shared.offlineNote}
          </p>
        </section>
      </main>
    </div>
  );
}
