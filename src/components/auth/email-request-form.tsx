'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';

import { authClient } from '@/lib/auth/auth-client';
import { RESET_PASSWORD_CALLBACK, VERIFY_EMAIL_CALLBACK } from '@/lib/auth/policy';
import { AuthField } from './auth-field';
import { AuthSubmit, FormMessage, authRequestMessage } from './form-controls';
import { emailSchema } from './form-schema';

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
