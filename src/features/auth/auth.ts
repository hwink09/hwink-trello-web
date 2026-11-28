import 'server-only';

import { betterAuth } from 'better-auth';
import { APIError, createAuthMiddleware } from 'better-auth/api';

import { getAuthEnv } from '@/config/auth-env';

import { getAuthPool } from './database';
import { queueAuthEmail } from './email';
import {
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  RESET_PASSWORD_CALLBACK,
  VERIFY_EMAIL_CALLBACK,
} from './policy';
import { safeAppPath } from './redirects';

const timestamps = { createdAt: 'created_at', updatedAt: 'updated_at' } as const;
const day = 24 * 60 * 60;

function createAuth() {
  const env = getAuthEnv();

  return betterAuth({
    appName: 'Hwink',
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [env.BETTER_AUTH_URL],
    database: getAuthPool(),
    telemetry: { enabled: false },
    // Driver and OAuth exceptions may contain credentials or auth URLs.
    logger: { disabled: true },
    onAPIError: {
      errorURL: '/auth/signin',
      onError: () => console.error('auth.request_failed'),
    },
    advanced: {
      database: { generateId: false },
      useSecureCookies: env.BETTER_AUTH_URL.startsWith('https:'),
    },
    user: {
      modelName: 'user',
      fields: { ...timestamps, emailVerified: 'email_verified' },
      additionalFields: {
        role: { type: ['admin', 'client'], defaultValue: 'client', input: false },
      },
    },
    account: {
      modelName: 'account',
      fields: {
        ...timestamps,
        userId: 'user_id',
        accountId: 'account_id',
        providerId: 'provider_id',
        accessToken: 'access_token',
        refreshToken: 'refresh_token',
        accessTokenExpiresAt: 'access_token_expires_at',
        refreshTokenExpiresAt: 'refresh_token_expires_at',
        idToken: 'id_token',
      },
      accountLinking: { enabled: false },
      encryptOAuthTokens: true,
    },
    session: {
      modelName: 'session',
      fields: {
        ...timestamps,
        userId: 'user_id',
        expiresAt: 'expires_at',
        ipAddress: 'ip_address',
        userAgent: 'user_agent',
      },
      expiresIn: 7 * day,
      updateAge: day,
      cookieCache: { enabled: false },
      deferSessionRefresh: true,
    },
    verification: {
      modelName: 'verification',
      fields: { ...timestamps, expiresAt: 'expires_at' },
      storeIdentifier: 'hashed',
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      minPasswordLength: PASSWORD_MIN_LENGTH,
      maxPasswordLength: PASSWORD_MAX_LENGTH,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => queueAuthEmail('password-reset', user, url),
    },
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: false,
      autoSignInAfterVerification: false,
      sendVerificationEmail: async ({ user, url }) => queueAuthEmail('verification', user, url),
    },
    socialProviders:
      env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: env.GOOGLE_CLIENT_ID,
              clientSecret: env.GOOGLE_CLIENT_SECRET,
              requireEmailVerification: true,
              disableIdTokenSignIn: true,
            },
          }
        : {},
    disabledPaths: [
      '/update-user',
      '/change-email',
      '/delete-user',
      '/delete-user/callback',
      '/change-password',
      '/list-accounts',
      '/account-info',
      '/link-social',
      '/unlink-account',
      '/get-access-token',
      '/refresh-token',
      '/list-sessions',
      '/update-session',
      '/revoke-session',
      '/revoke-sessions',
      '/revoke-other-sessions',
    ],
    rateLimit: {
      enabled: true,
      storage: 'memory',
      window: 60,
      max: 100,
      customRules: {
        '/sign-in/email': { window: 60, max: 10 },
        '/sign-up/email': { window: 60, max: 5 },
        '/request-password-reset': { window: 60, max: 5 },
        '/send-verification-email': { window: 60, max: 5 },
        '/reset-password': { window: 60, max: 10 },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        const body = ctx.body;
        if (!body) return;

        if (typeof body.email === 'string' && body.email.length > EMAIL_MAX_LENGTH) {
          throw new APIError('BAD_REQUEST', { message: 'Email address is too long.' });
        }
        if (ctx.path === '/sign-up/email') {
          const name = typeof body.name === 'string' ? body.name.trim() : '';
          if (!name || name.length > NAME_MAX_LENGTH) {
            throw new APIError('BAD_REQUEST', { message: 'Enter a valid full name.' });
          }
          return { context: { body: { ...body, name, callbackURL: VERIFY_EMAIL_CALLBACK } } };
        }
        if (ctx.path === '/send-verification-email') {
          return { context: { body: { ...body, callbackURL: VERIFY_EMAIL_CALLBACK } } };
        }
        if (ctx.path === '/request-password-reset') {
          return { context: { body: { ...body, redirectTo: RESET_PASSWORD_CALLBACK } } };
        }
        if (ctx.path === '/sign-in/email' && body.callbackURL !== undefined) {
          return { context: { body: { ...body, callbackURL: safeAppPath(body.callbackURL) } } };
        }
        if (ctx.path === '/sign-in/social') {
          const callbackURL = safeAppPath(body.callbackURL);
          const errorCallbackURL = '/auth/signin';
          return {
            context: {
              body: { ...body, callbackURL, newUserCallbackURL: callbackURL, errorCallbackURL },
            },
          };
        }
      }),
      after: createAuthMiddleware(async (ctx) => {
        // The server session API retains the database token for trusted NestJS calls.
        if (!ctx.request) return;
        const result: unknown = ctx.context.returned;
        if (!result || typeof result !== 'object') return;
        if (ctx.path === '/sign-up/email' && 'user' in result && 'token' in result) {
          // The library uses a synthetic ID for duplicate sign-ups, unlike the database UUID.
          return ctx.json({ status: true });
        }
        if (ctx.path === '/sign-in/email' && 'token' in result) {
          const publicResult: Record<string, unknown> = { ...result };
          delete publicResult.token;
          return ctx.json(publicResult);
        }
        if (ctx.path === '/get-session' && 'session' in result) {
          const session = result.session;
          if (session && typeof session === 'object' && 'token' in session) {
            const publicSession: Record<string, unknown> = { ...session };
            delete publicSession.token;
            return ctx.json({ ...result, session: publicSession });
          }
        }
      }),
    },
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  return (auth ??= createAuth());
}
