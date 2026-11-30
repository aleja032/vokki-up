import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LoginForm } from './login-form';
import { RegisterConfirmation } from './register-confirmation';
import { RegisterForm } from './register-form';

const submit = async () => undefined;

describe('auth views markup', () => {
  it('renders the sign in fields, primary action and guest exit', () => {
    const html = renderToStaticMarkup(<LoginForm onLogin={submit} />);

    expect(html).toContain('method="post"');
    expect(html).toContain('id="login-email"');
    expect(html).toContain('autoComplete="current-password"');
    expect(html).toContain('aria-label="Mostrar contraseña"');
    expect(html).toContain('action-pill--primary');
    expect(html).toContain('href="/"');
    expect(html).toContain('Continuar sin cuenta');
    expect(html).not.toContain('disabled=""');
  });

  it('renders the sign up fields with the password rule', () => {
    const html = renderToStaticMarkup(<RegisterForm onRegister={submit} />);

    expect(html).toContain('id="register-email"');
    expect(html).toContain('id="register-password"');
    expect(html).toContain('id="register-confirm-password"');
    expect(html).toContain('aria-describedby="register-password-hint"');
    expect(html.match(/autoComplete="new-password"/g)).toHaveLength(2);
    expect(html.match(/aria-label="Mostrar contraseña"/g)).toHaveLength(2);
    expect(html).toContain('Crear cuenta');
  });

  it('shows the email and both exits while awaiting confirmation', () => {
    const html = renderToStaticMarkup(
      <RegisterConfirmation email="ana@example.com" />
    );

    expect(html).toContain('ana@example.com');
    expect(html).toContain('href="/login"');
    expect(html).toContain('href="/"');
  });
});
