import type { Metadata } from 'next';

import { getAuthEnv } from '@/config/auth-env';
import { AuthCard } from '@/features/auth/auth-card';
import { SignInForm } from '@/features/auth/forms/access-forms';
import { AuthLink } from '@/features/auth/forms/controls';
import { safeAppPath } from '@/features/auth/redirects';
import { redirectAuthenticated } from '@/features/auth/session';

export const metadata: Metadata = { title: 'Sign in · Hwink' };

export default async function SignInPage({ searchParams }: PageProps<'/auth/signin'>) {
  const query = await searchParams;
  const destination = safeAppPath(query.next);
  await redirectAuthenticated(destination);

  return (
    <AuthCard
      title="Sign in"
      description="Sign in to open your workspace."
      footer={
        <>
          New to Hwink? <AuthLink href="/auth/signup">Create an account</AuthLink>
        </>
      }
    >
      <SignInForm
        destination={destination}
        googleEnabled={Boolean(getAuthEnv().GOOGLE_CLIENT_ID)}
        oauthFailed={typeof query.error === 'string'}
      />
    </AuthCard>
  );
}
