import { ActionPill } from '@/components/ui/action-pill';
import { authMessages } from '../messages';

export function AuthGuestLink() {
  return (
    <ActionPill className="auth-form__action" href="/">
      {authMessages.shared.continueAsGuest}
    </ActionPill>
  );
}
