import type { Metadata } from 'next';

import { getAuthEnv } from '@/config/auth-env';
import { AuthCard } from '@/components/auth/auth-card';
import { SignInForm } from '@/components/auth/signin-form';
import { AuthLink } from '@/components/auth/form-controls';
import { safeAppPath } from '@/lib/auth/redirects';
import { redirectAuthenticated } from '@/lib/auth/session';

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
        googleEnabled={Boolean(getAuthEnv().google)}
        oauthFailed={typeof query.error === 'string'}
      />
    </AuthCard>
  );
}
