'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';

import { authClient } from '@/lib/auth/auth-client';

import { AuthField, NewPasswordField } from './auth-field';
import { AuthLink, AuthSubmit, FormMessage, authRequestMessage } from './form-controls';
import { resetPasswordSchema } from './form-schema';

export function ResetPasswordForm({ token }: { token: string }) {
  const [status, setStatus] = useState<'ready' | 'complete' | 'invalid'>('ready');
  const form = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmation: '' },
  });
  const { errors, isSubmitting } = form.formState;

  async function resetPassword({ password }: z.infer<typeof resetPasswordSchema>) {
    try {
      const { error } = await authClient.resetPassword({ newPassword: password, token });
      if (!error) setStatus('complete');
      else if (error.code === 'INVALID_TOKEN') setStatus('invalid');
      else form.setError('root', { message: authRequestMessage(error) });
    } catch {
      form.setError('root', { message: authRequestMessage() });
    }
  }

  if (status === 'complete') {
    return (
      <p role="status">Your password has been reset. You can sign in with your new password.</p>
    );
  }
  if (status === 'invalid') return <InvalidResetLink />;

  return (
    <form
      className="grid gap-4"
      onSubmit={form.handleSubmit(resetPassword)}
      noValidate
      aria-busy={isSubmitting}
    >
      <fieldset disabled={isSubmitting} className="grid gap-4">
        <NewPasswordField
          label="New password"
          error={errors.password?.message}
          {...form.register('password')}
        />
        <AuthField
          id="confirmation"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          required
          error={errors.confirmation?.message}
          {...form.register('confirmation')}
        />
      </fieldset>
      {errors.root?.message && <FormMessage>{errors.root.message}</FormMessage>}
      <AuthSubmit pending={isSubmitting}>
        {isSubmitting ? 'Resetting password…' : 'Reset password'}
      </AuthSubmit>
    </form>
  );
}

export function InvalidResetLink() {
  return (
    <div className="grid gap-3">
      <FormMessage>This reset link is invalid, expired, or already used.</FormMessage>
      <AuthLink href="/auth/forgot-password">Request a new reset link</AuthLink>
    </div>
  );
}
