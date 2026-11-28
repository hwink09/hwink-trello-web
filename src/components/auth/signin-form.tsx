'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useState, type ReactNode } from 'react';
import { Controller, useForm } from 'react-hook-form';
import type { z } from 'zod';

import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { authClient } from '@/lib/auth/auth-client';

import { AuthField } from './auth-field';
import { AuthLink, AuthSubmit, FormMessage, authRequestMessage } from './form-controls';
import { signInSchema } from './form-schema';
import { SocialAuthButtons } from './social-auth-buttons';

export function SignInForm({
  googleEnabled,
  destination,
  oauthFailed,
}: {
  googleEnabled: boolean;
  destination: string;
  oauthFailed: boolean;
}) {
  const form = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '', rememberMe: true },
  });
  const [googlePending, setGooglePending] = useState(false);
  const [navigating, setNavigating] = useState(false);
  const { errors, isSubmitting } = form.formState;
  const busy = isSubmitting || googlePending || navigating;

  async function signIn(values: z.infer<typeof signInSchema>) {
    try {
      const { error } = await authClient.signIn.email(values);
      if (!error) {
        setNavigating(true);
        window.location.assign(destination);
        return;
      }
      if (error.code === 'EMAIL_NOT_VERIFIED') {
        form.setError('root.verification', { message: 'Verify your email to sign in.' });
      } else {
        form.setError('root', {
          message:
            error.status === 401 ? 'Email or password is incorrect.' : authRequestMessage(error),
        });
      }
    } catch {
      setNavigating(false);
      form.setError('root', { message: authRequestMessage() });
    }
  }

  return (
    <div className="grid gap-4">
      <form className="grid gap-4" onSubmit={form.handleSubmit(signIn)} noValidate aria-busy={busy}>
        <fieldset disabled={busy} className="grid gap-4">
          <AuthField
            id="email"
            label="Email"
            type="email"
            autoComplete="username"
            required
            error={errors.email?.message}
            {...form.register('email')}
          />
          <AuthField
            id="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            labelAction={<AuthLink href="/auth/forgot-password">Forgot password?</AuthLink>}
            error={errors.password?.message}
            {...form.register('password')}
          />
          <Controller
            control={form.control}
            name="rememberMe"
            render={({ field }) => (
              <div className="flex min-h-8 items-center gap-2">
                <Checkbox
                  id="remember-me"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                  onBlur={field.onBlur}
                  ref={field.ref}
                />
                <Label htmlFor="remember-me">Remember me</Label>
              </div>
            )}
          />
        </fieldset>
        <AccessMessage error={errors.root?.message} oauthFailed={oauthFailed}>
          {errors.root?.verification?.message && (
            <FormMessage>
              {errors.root.verification.message}{' '}
              <AuthLink href="/auth/verify-email">Resend verification email</AuthLink>
            </FormMessage>
          )}
        </AccessMessage>
        <AuthSubmit pending={busy}>
          {navigating ? 'Signed in. Opening workspace…' : isSubmitting ? 'Signing in…' : 'Sign in'}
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

function AccessMessage({
  error,
  oauthFailed,
  children,
}: {
  error?: string;
  oauthFailed: boolean;
  children: ReactNode;
}) {
  if (error) return <FormMessage>{error}</FormMessage>;
  if (children) return children;
  if (oauthFailed) {
    return (
      <FormMessage>
        Google sign-in could not be completed. If you registered with a password, sign in with your
        email and password.
      </FormMessage>
    );
  }
}
