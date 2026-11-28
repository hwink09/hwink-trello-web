import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { test } from 'node:test';

import { betterAuth } from 'better-auth';
import { memoryAdapter } from 'better-auth/adapters/memory';

import { sanitizeBrowserAuthResponse } from '../src/lib/auth/response-hooks.ts';

function setupAuth() {
  const origin = 'https://auth.example.test';
  const db = { user: [], account: [], session: [], verification: [] };
  const auth = betterAuth({
    baseURL: origin,
    secret: randomBytes(32).toString('base64url'),
    database: memoryAdapter(db),
    logger: { disabled: true },
    telemetry: { enabled: false },
    emailAndPassword: { enabled: true, requireEmailVerification: true },
    session: { deferSessionRefresh: true },
    hooks: { after: sanitizeBrowserAuthResponse },
  });

  function request(path, { method = 'POST', body, cookie } = {}) {
    const headers = new Headers({ origin });
    if (cookie) headers.set('cookie', cookie);
    if (body) headers.set('content-type', 'application/json');
    return auth.handler(
      new Request(`${origin}/api/auth${path}`, {
        method,
        headers,
        body: body && JSON.stringify(body),
      }),
    );
  }

  return { auth, db, request };
}

const credentials = { email: 'reader@example.test', password: 'a-test-only-password' };

test('registration returns the same acknowledgement for new and existing accounts', async () => {
  const { db, request } = setupAuth();
  const body = { ...credentials, name: 'Test Reader' };

  for (let attempt = 0; attempt < 2; attempt++) {
    const response = await request('/sign-up/email', { body });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: true });
    assert.equal(response.headers.get('set-cookie'), null);
  }
  assert.equal(db.user.length, 1);
  assert.equal(db.session.length, 0);
});

test('browser JSON omits session tokens while trusted server reads keep the stored token', async () => {
  const { auth, db, request } = setupAuth();
  const registration = await request('/sign-up/email', {
    body: { ...credentials, name: 'Test Reader' },
  });
  assert.equal(registration.status, 200);
  db.user[0].emailVerified = true;

  const signIn = await request('/sign-in/email', { body: credentials });
  assert.equal(signIn.status, 200);
  const signedIn = await signIn.json();
  assert.equal(signedIn.redirect, false);
  assert.equal(signedIn.user.email, credentials.email);
  assert.equal(Object.hasOwn(signedIn, 'token'), false);

  const sessionCookie = signIn.headers
    .getSetCookie()
    .find((value) => value.includes('session_token='));
  assert.match(sessionCookie, /; HttpOnly\b/i);
  assert.match(sessionCookie, /; Secure\b/i);
  const [cookie] = sessionCookie.split(';');

  for (const method of ['GET', 'POST']) {
    const response = await request('/get-session', { method, cookie });
    assert.equal(response.status, 200);
    const { session, user } = await response.json();
    assert.equal(session.id, db.session[0].id);
    assert.equal(user.email, credentials.email);
    assert.equal(Object.hasOwn(session, 'token'), false);
  }

  const serverSession = await auth.api.getSession({ headers: new Headers({ cookie }) });
  assert.ok(serverSession?.session.token);
  assert.equal(serverSession.session.token, db.session[0].token);

  const signOut = await request('/sign-out', { cookie });
  assert.equal(signOut.status, 200);
  assert.equal(await auth.api.getSession({ headers: new Headers({ cookie }) }), null);
});
