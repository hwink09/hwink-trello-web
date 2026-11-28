'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Image from 'next/image';
import { useState, type ReactNode } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import type { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

import { authClient } from '../client';
import { PASSWORD_MIN_LENGTH } from '../policy';
import { AuthField, AuthLink, AuthSubmit, FormMessage, authRequestMessage } from './controls';
import { GitHubIcon, MetaIcon } from './provider-icons';
import { signInSchema, signUpSchema } from './schema';

type AccessProps = { googleEnabled: boolean; destination: string };

function ProviderDivider() {
  return (
    <div className="flex items-center gap-3 text-xs text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

function showProviderInDevelopment() {
  toast.info('This feature is in development.', { id: 'social-sign-in-in-development' });
}

function GoogleSignIn({
  destination,
  disabled,
  onPending,
  onError,
}: {
  destination: string;
  disabled: boolean;
  onPending: (pending: boolean) => void;
  onError: (message: string) => void;
}) {
  async function continueWithGoogle() {
    onPending(true);
    try {
      const { error, data } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: destination,
      });
      if (error || !data?.redirect) {
        onError(
          error?.status === 429
            ? authRequestMessage(error)
            : 'Google sign-in is unavailable. Try again.',
        );
        onPending(false);
      }
    } catch {
      onError('Google sign-in is unavailable. Try again.');
      onPending(false);
    }
  }

  return (
    <Button
      type="button"
      size="lg"
      variant="outline"
      className="h-11 w-full md:h-9"
      disabled={disabled}
      onClick={continueWithGoogle}
    >
      <Image src="/google-logo.svg" alt="" width={20} height={20} />
      Continue with Google
    </Button>
  );
}

export function SignInForm({
  googleEnabled,
  destination,
  oauthFailed,
}: AccessProps & { oauthFailed: boolean }) {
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
      <ProviderDivider />
      <div className="grid gap-2">
        {googleEnabled && (
          <GoogleSignIn
            destination={destination}
            disabled={busy}
            onPending={setGooglePending}
            onError={(message) => form.setError('root', { message })}
          />
        )}
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            size="lg"
            variant="outline"
            className="h-11 md:h-9"
            disabled={busy}
            onClick={showProviderInDevelopment}
          >
            <MetaIcon />
            Meta
          </Button>
          <Button
            type="button"
            size="lg"
            variant="outline"
            className="h-11 md:h-9"
            disabled={busy}
            onClick={showProviderInDevelopment}
          >
            <GitHubIcon />
            GitHub
          </Button>
        </div>
      </div>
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

export function SignUpForm({ googleEnabled, destination }: AccessProps) {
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
          <div className="grid gap-2">
            <AuthField
              id="password"
              label="Password"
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
        <AuthSubmit pending={busy}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </AuthSubmit>
      </form>
      {googleEnabled && (
        <>
          <ProviderDivider />
          <GoogleSignIn
            destination={destination}
            disabled={busy}
            onPending={setGooglePending}
            onError={(message) => form.setError('root', { message })}
          />
        </>
      )}
    </div>
  );
}
