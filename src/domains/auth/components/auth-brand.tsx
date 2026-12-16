import { VokkiLogo } from '@/components/brand/vokki-logo';
import { siteConfig } from '@/config/site';

export function AuthBrand() {
  return (
    <p className="auth-brand">
      <VokkiLogo size={28} />
      {siteConfig.name}
    </p>
  );
}
