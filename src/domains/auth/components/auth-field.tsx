import type { InputHTMLAttributes, ReactNode } from 'react';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { translateText } from '@/lib/i18n/locale';

export type AuthFieldProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'inputMode' | 'autoComplete' | 'placeholder'
> & {
  id: string;
  label: string;
  registration: UseFormRegisterReturn;
  icon: ReactNode;
  error?: string;
  hint?: string;
  /** Control inside the field box, after the input. */
  trailing?: ReactNode;
};

export function AuthField({
  id,
  label,
  registration,
  icon,
  error,
  hint,
  trailing,
  ...inputProps
}: AuthFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="auth-field">
      <label className="auth-field__label" htmlFor={id}>
        {label}
      </label>
      <div className="auth-field__control">
        <span className="auth-field__icon" aria-hidden="true">
          {icon}
        </span>
        <input
          {...inputProps}
          {...registration}
          id={id}
          className="auth-field__input"
          aria-invalid={Boolean(error)}
          aria-describedby={
            [errorId, hintId].filter(Boolean).join(' ') || undefined
          }
        />
        {trailing}
      </div>
      {hint && (
        <p className="auth-field__hint" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="auth-field__error" id={errorId} role="alert">
          {/* Schema messages are captured in Spanish when the module loads. */}
          {translateText(error)}
        </p>
      )}
    </div>
  );
}
