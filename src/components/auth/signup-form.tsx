'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';

import { authClient } from '@/lib/auth/auth-client';

import { AuthField, NewPasswordField } from './auth-field';
import { AuthLink, AuthSubmit, FormMessage, authRequestMessage } from './form-controls';
import { signUpSchema } from './form-schema';
import { SocialAuthButtons } from './social-auth-buttons';

export function SignUpForm({
  googleEnabled,
  destination,
}: {
  googleEnabled: boolean;
  destination: string;
}) {
  const form = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', password: '', confirmation: '' },
  });
  const [googlePending, setGooglePending] = useState(false);
  const [requestedVerification, setRequestedVerification] = useState(false);
  const { errors, isSubmitting } = form.formState;
  const busy = isSubmitting || googlePending;

  async function signUp({ name, email, password }: z.infer<typeof signUpSchema>) {
    try {
      const { error } = await authClient.signUp.email({ name, email, password });
      if (error) form.setError('root', { message: authRequestMessage(error) });
      else setRequestedVerification(true);
    } catch {
      form.setError('root', { message: authRequestMessage() });
    }
  }

  if (requestedVerification) {
    return (
      <div className="grid gap-3" role="status">
        <p className="font-medium">Check your inbox</p>
        <p className="text-muted-foreground">
          If your account still needs verification, look for an email with a link to verify it.
        </p>
        <AuthLink href="/auth/verify-email">Request another verification email</AuthLink>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <form className="grid gap-4" onSubmit={form.handleSubmit(signUp)} noValidate aria-busy={busy}>
        <fieldset disabled={busy} className="grid gap-4">
          <AuthField
            id="name"
            label="Full name"
            autoComplete="name"
            required
            error={errors.name?.message}
            {...form.register('name')}
          />
          <AuthField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            required
            error={errors.email?.message}
            {...form.register('email')}
          />
          <NewPasswordField
            label="Password"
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
        <AuthSubmit pending={busy}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </AuthSubmit>
      </form>
      <SocialAuthButtons
        googleEnabled={googleEnabled}
        destination={destination}
        disabled={busy}
        googlePending={googlePending}
        onGooglePendingChange={setGooglePending}
      />
    </div>
  );
}
