import 'server-only';

import { after } from 'next/server';
import { z } from 'zod';

import { getAuthEnv } from '@/config/auth-env';

import { EMAIL_MAX_LENGTH, NAME_MAX_LENGTH } from './policy';

type EmailKind = 'verification' | 'password-reset';

const emailPayload = z.object({
  to: z.email().max(EMAIL_MAX_LENGTH),
  name: z.string().trim().min(1).max(NAME_MAX_LENGTH),
  url: z.url({ protocol: /^https?$/ }).max(2048),
});

async function deliverAuthEmail(
  kind: EmailKind,
  user: { email: string; name: string },
  url: string,
) {
  const env = getAuthEnv();
  const payload = emailPayload.safeParse({ to: user.email, name: user.name, url });
  if (!payload.success || new URL(url).origin !== env.BETTER_AUTH_URL) {
    throw new Error('invalid_payload');
  }

  const response = await fetch(`${env.BACKEND_API_URL}/internal/email/${kind}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Internal-Secret': env.INTERNAL_API_SECRET },
    body: JSON.stringify(payload.data),
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(8_000),
  });

  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(response.status === 429 ? 'rate_limited' : 'backend_rejected');
  }
  const result: unknown = await response.json();
  if (!result || typeof result !== 'object' || !('success' in result) || result.success !== true) {
    throw new Error('invalid_response');
  }
}

export function queueAuthEmail(
  kind: EmailKind,
  user: { email: string; name: string },
  url: string,
) {
  // Keep delivery time and outcome out of the public account lookup response.
  after(async () => {
    try {
      await deliverAuthEmail(kind, user, url);
    } catch {
      console.error(`auth.email.${kind}.delivery_failed`);
    }
  });
}
