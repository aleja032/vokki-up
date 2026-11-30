'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '../login.schema';
import { authMessages } from '../messages';
import {
  resolveSubmitError,
  type AuthSubmitHandler
} from './resolve-submit-error.util';

export function useLoginSubmit(onLogin: AuthSubmitHandler<LoginInput>) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting }
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: { email: '', password: '' }
  });

  const onSubmit = handleSubmit(async values => {
    const message = await resolveSubmitError(
      onLogin,
      values,
      authMessages.errors.fallback.signIn
    );
    if (message) setError('root', { message });
  });

  return { register, onSubmit, errors, isSubmitting };
}
