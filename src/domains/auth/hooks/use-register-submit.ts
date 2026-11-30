'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { authMessages } from '../messages';
import { registerSchema, type RegisterInput } from '../register.schema';
import {
  resolveSubmitError,
  type AuthSubmitHandler
} from './resolve-submit-error.util';

export function useRegisterSubmit(
  onRegister: AuthSubmitHandler<RegisterInput>
) {
  const {
    register,
    handleSubmit,
    setError,
    trigger,
    getFieldState,
    formState: { errors, isSubmitting }
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '', confirmPassword: '' }
  });

  const onSubmit = handleSubmit(async values => {
    const message = await resolveSubmitError(
      onRegister,
      values,
      authMessages.errors.fallback.signUp
    );
    if (message) setError('root', { message });
  });

  const fields = {
    email: register('email'),
    // Editing the password must refresh a mismatch already on screen.
    password: register('password', {
      onChange: () => {
        if (getFieldState('confirmPassword').isTouched) {
          void trigger('confirmPassword');
        }
      }
    }),
    confirmPassword: register('confirmPassword')
  };

  return { fields, onSubmit, errors, isSubmitting };
}
