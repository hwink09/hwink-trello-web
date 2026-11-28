import type { Metadata } from 'next';

import { AuthCard } from '@/components/auth/auth-card';
import { AuthLink } from '@/components/auth/form-controls';
import { InvalidResetLink, ResetPasswordForm } from '@/components/auth/reset-password-form';

export const metadata: Metadata = { title: 'Reset password · Hwink' };

export default async function ResetPasswordPage({
  searchParams,
}: PageProps<'/auth/reset-password'>) {
  const { token, error } = await searchParams;
  const canReset = !error && typeof token === 'string' && /^[A-Za-z0-9_-]{1,256}$/.test(token);

  return (
    <AuthCard
      title="Reset password"
      description="Choose a new password for your account."
      footer={<AuthLink href="/auth/signin">Back to sign in</AuthLink>}
    >
      {canReset ? <ResetPasswordForm token={token} /> : <InvalidResetLink />}
    </AuthCard>
  );
}
