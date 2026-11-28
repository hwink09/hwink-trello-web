import type { Metadata } from 'next';

import { AuthCard } from '@/features/auth/auth-card';
import { AuthLink, FormMessage } from '@/features/auth/forms/controls';
import { EmailRequestForm } from '@/features/auth/forms/recovery-forms';
import { getSession } from '@/features/auth/session';

export const metadata: Metadata = { title: 'Verify email · Hwink' };

export default async function VerifyEmailPage({ searchParams }: PageProps<'/auth/verify-email'>) {
  const { state, error } = await searchParams;
  const session = await getSession();
  const verified = state === 'complete' && !error;

  return (
    <AuthCard
      title={verified ? 'Email verified' : 'Verify your email'}
      description={
        verified
          ? 'Your email address is verified. You can now sign in.'
          : 'Open the verification link in your inbox or request a new one below.'
      }
      footer={
        session ? (
          <AuthLink href="/">Open workspace</AuthLink>
        ) : (
          <AuthLink href="/auth/signin">Back to sign in</AuthLink>
        )
      }
    >
      {!verified && !session && (
        <div className="grid gap-4">
          {error && (
            <FormMessage>
              This verification link is no longer valid. Request a new link below.
            </FormMessage>
          )}
          <EmailRequestForm kind="verification" />
        </div>
      )}
      {!verified && session && <p>Your current account already has a verified email address.</p>}
    </AuthCard>
  );
}
