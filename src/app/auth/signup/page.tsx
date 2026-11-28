import type { Metadata } from 'next';

import { getAuthEnv } from '@/config/auth-env';
import { AuthCard } from '@/features/auth/auth-card';
import { SignUpForm } from '@/features/auth/forms/access-forms';
import { AuthLink } from '@/features/auth/forms/controls';
import { safeAppPath } from '@/features/auth/redirects';
import { redirectAuthenticated } from '@/features/auth/session';

export const metadata: Metadata = { title: 'Create an account · Hwink' };

export default async function SignUpPage({ searchParams }: PageProps<'/auth/signup'>) {
  const destination = safeAppPath((await searchParams).next);
  await redirectAuthenticated(destination);

  return (
    <AuthCard
      title="Create an account"
      description="Set up your Hwink account."
      footer={
        <>
          Already have an account? <AuthLink href="/auth/signin">Sign in</AuthLink>
        </>
      }
    >
      <SignUpForm
        destination={destination}
        googleEnabled={Boolean(getAuthEnv().GOOGLE_CLIENT_ID)}
      />
    </AuthCard>
  );
}
