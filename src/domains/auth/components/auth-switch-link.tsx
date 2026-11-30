import Link from 'next/link';
import './auth-form.css';

type AuthSwitchLinkProps = {
  prompt: string;
  label: string;
  href: '/login' | '/register';
};

export function AuthSwitchLink({ prompt, label, href }: AuthSwitchLinkProps) {
  return (
    <p className="auth-switch">
      {prompt}{' '}
      <Link className="auth-switch__link" href={href}>
        {label}
      </Link>
    </p>
  );
}
