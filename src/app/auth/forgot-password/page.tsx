import type { Metadata } from 'next';

import { AuthCard } from '@/features/auth/auth-card';
import { AuthLink } from '@/features/auth/forms/controls';
import { EmailRequestForm } from '@/features/auth/forms/recovery-forms';
import { redirectAuthenticated } from '@/features/auth/session';

export const metadata: Metadata = { title: 'Forgot password · Hwink' };

export default async function ForgotPasswordPage() {
  await redirectAuthenticated();

  return (
    <AuthCard
      title="Forgot password"
      description="Enter the email address associated with your account."
      footer={<AuthLink href="/auth/signin">Back to sign in</AuthLink>}
    >
      <EmailRequestForm kind="reset" />
    </AuthCard>
  );
}
