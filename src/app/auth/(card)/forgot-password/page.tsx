import type { Metadata } from 'next';

import { AuthCard } from '@/components/auth/auth-card';
import { AuthLink } from '@/components/auth/form-controls';
import { EmailRequestForm } from '@/components/auth/email-request-form';
import { redirectAuthenticated } from '@/lib/auth/session';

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
