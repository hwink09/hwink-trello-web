'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';

import { authClient } from '../client';
import { PASSWORD_MIN_LENGTH, RESET_PASSWORD_CALLBACK, VERIFY_EMAIL_CALLBACK } from '../policy';
import { AuthField, AuthLink, AuthSubmit, FormMessage, authRequestMessage } from './controls';
import { emailSchema, resetPasswordSchema } from './schema';

export function EmailRequestForm({ kind }: { kind: 'reset' | 'verification' }) {
  const isReset = kind === 'reset';
  const [requested, setRequested] = useState(false);
  const form = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: '' },
  });
  const { errors, isSubmitting } = form.formState;

  async function requestEmail({ email }: z.infer<typeof emailSchema>) {
    setRequested(false);
    try {
      const { error } = isReset
        ? await authClient.requestPasswordReset({ email, redirectTo: RESET_PASSWORD_CALLBACK })
        : await authClient.sendVerificationEmail({ email, callbackURL: VERIFY_EMAIL_CALLBACK });
      if (error) form.setError('root', { message: authRequestMessage(error) });
      else setRequested(true);
    } catch {
      form.setError('root', { message: authRequestMessage() });
    }
  }

  return (
    <form
      className="grid gap-4"
      onSubmit={form.handleSubmit(requestEmail)}
      noValidate
      aria-busy={isSubmitting}
    >
      <AuthField
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        required
        disabled={isSubmitting}
        error={errors.email?.message}
        {...form.register('email')}
      />
      {errors.root?.message && <FormMessage>{errors.root.message}</FormMessage>}
      {requested && (
        <p role="status" className="rounded-lg bg-muted p-3 text-muted-foreground">
          {isReset
            ? 'If an account exists for that address, look for a password reset link in your inbox.'
            : 'If that address belongs to an account awaiting verification, look for a verification link in your inbox.'}
        </p>
      )}
      <AuthSubmit pending={isSubmitting}>
        {isSubmitting
          ? 'Requesting email…'
          : isReset
            ? 'Request reset link'
            : 'Resend verification email'}
      </AuthSubmit>
    </form>
  );
}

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
        <div className="grid gap-2">
          <AuthField
            id="password"
            label="New password"
            type="password"
            autoComplete="new-password"
            required
            error={errors.password?.message}
            {...form.register('password')}
          />
          <p className="text-xs text-muted-foreground">
            Use at least {PASSWORD_MIN_LENGTH} characters.
          </p>
        </div>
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
