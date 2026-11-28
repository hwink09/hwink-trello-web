import 'server-only';

import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { z } from 'zod';

const secret = z.string().regex(/^[A-Za-z0-9_-]{32,256}$/);
const optionalCredential = z.preprocess(
  (value) => (value === '' ? undefined : value),
  z.string().regex(/^\S+$/).optional(),
);
const httpUrl = z.url({ protocol: /^https?$/ }).refine((value) => {
  const url = new URL(value);
  return (
    /^https?:\/\/[^/?#@\\]+(?:\/|$)/i.test(value) &&
    !/[\\\s\p{Cc}]/u.test(value) &&
    !url.username &&
    !url.password &&
    !value.includes('?') &&
    !value.includes('#')
  );
});

const envSchema = z
  .object({
    DATABASE_URL: z.url({ protocol: /^postgres(?:ql)?$/ }).refine((value) => {
      const url = new URL(value);
      return (
        /^postgres(?:ql)?:\/\//.test(value) &&
        !!url.hostname &&
        !!url.username &&
        !!url.password &&
        /^\/[^/]+$/.test(url.pathname) &&
        !value.includes('#') &&
        [...url.searchParams].every(
          ([key, mode]) => key === 'sslmode' && ['disable', 'verify-full'].includes(mode),
        ) &&
        url.searchParams.getAll('sslmode').length <= 1
      );
    }),
    BETTER_AUTH_SECRET: secret.refine(
      (value) => new Set(value).size >= 16 && value !== 'better-auth-secret-12345678901234567890',
    ),
    BETTER_AUTH_URL: httpUrl.refine((value) => /^https?:\/\/[^/]+\/?$/i.test(value)),
    BACKEND_API_URL: httpUrl.refine(
      (value) => new URL(value).pathname.replace(/\/$/, '') === '/api/v1',
    ),
    INTERNAL_API_SECRET: secret,
    GOOGLE_CLIENT_ID: optionalCredential,
    GOOGLE_CLIENT_SECRET: optionalCredential,
  })
  .superRefine((env, ctx) => {
    if (process.env.NODE_ENV === 'production') {
      if (new URL(env.BETTER_AUTH_URL).protocol !== 'https:') {
        ctx.addIssue({ code: 'custom', path: ['BETTER_AUTH_URL'] });
      }
      if (new URL(env.DATABASE_URL).searchParams.get('sslmode') === 'disable') {
        ctx.addIssue({ code: 'custom', path: ['DATABASE_URL'] });
      }
    }
  });

type AuthEnv = Omit<z.infer<typeof envSchema>, 'GOOGLE_CLIENT_ID' | 'GOOGLE_CLIENT_SECRET'> & {
  google?: { clientId: string; clientSecret: string };
};

let config: AuthEnv | undefined;

export function getAuthEnv() {
  if (config) return config;

  if (process.env.NODE_ENV === 'development' && existsSync('.env.dev')) {
    loadEnvFile('.env.dev');
  }

  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const names = [...new Set(result.error.issues.map(({ path }) => path.join('.')))];
    throw new Error(`Invalid authentication configuration (${names.join(', ')})`);
  }

  const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret, ...env } = result.data;
  const google = clientId && clientSecret ? { clientId, clientSecret } : undefined;
  if (!google && (clientId || clientSecret)) {
    console.warn('auth.google.incomplete_configuration');
  }

  config = {
    ...env,
    BETTER_AUTH_URL: new URL(env.BETTER_AUTH_URL).origin,
    BACKEND_API_URL: env.BACKEND_API_URL.replace(/\/$/, ''),
    google,
  };
  return config;
}
