import { Mail } from 'lucide-react';
import { authMessages } from '../messages';
import { AuthField, type AuthFieldProps } from './auth-field';

type AuthEmailFieldProps = Pick<
  AuthFieldProps,
  'id' | 'registration' | 'error'
>;

export function AuthEmailField(props: AuthEmailFieldProps) {
  const messages = authMessages.shared;

  return (
    <AuthField
      {...props}
      label={messages.emailLabel}
      placeholder={messages.emailPlaceholder}
      type="email"
      inputMode="email"
      autoComplete="email"
      icon={<Mail size={20} />}
    />
  );
}
