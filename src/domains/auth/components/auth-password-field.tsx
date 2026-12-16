'use client';

import { useState } from 'react';
import { Eye, EyeOff, KeyRound } from 'lucide-react';
import { authMessages } from '../messages';
import { AuthField, type AuthFieldProps } from './auth-field';

type AuthPasswordFieldProps = Omit<
  AuthFieldProps,
  'type' | 'icon' | 'trailing'
>;

export function AuthPasswordField(props: AuthPasswordFieldProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const messages = authMessages.shared;
  const VisibilityIcon = isPasswordVisible ? EyeOff : Eye;

  return (
    <AuthField
      {...props}
      type={isPasswordVisible ? 'text' : 'password'}
      icon={<KeyRound size={20} />}
      trailing={
        <button
          className="auth-field__toggle"
          type="button"
          onClick={() => setIsPasswordVisible(isVisible => !isVisible)}
          aria-label={
            isPasswordVisible ? messages.hidePassword : messages.showPassword
          }
          aria-controls={props.id}
          aria-pressed={isPasswordVisible}
        >
          <VisibilityIcon size={22} aria-hidden="true" />
        </button>
      }
    />
  );
}
