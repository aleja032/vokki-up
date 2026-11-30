import { VokkiLogo } from '@/components/brand/vokki-logo';
import { authMessages } from '../messages';

export function AuthBrand() {
  return (
    <p className="auth-brand">
      <VokkiLogo size={28} />
      {`${authMessages.brand.primary} ${authMessages.brand.accent}`}
    </p>
  );
}
