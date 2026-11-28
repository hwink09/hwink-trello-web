import { createAuthMiddleware } from 'better-auth/api';

export const sanitizeBrowserAuthResponse = createAuthMiddleware(async (ctx) => {
  // Direct server API calls retain the exact database token for trusted NestJS calls.
  if (!ctx.request) return;

  const result: unknown = ctx.context.returned;
  if (!result || typeof result !== 'object') return;

  if (ctx.path === '/sign-up/email' && 'user' in result && 'token' in result) {
    // A duplicate registration has a synthetic user ID. Return the same acknowledgement for both.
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
});
