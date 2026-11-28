import { toNextJsHandler } from 'better-auth/next-js';

import { getAuth } from '@/features/auth/auth';

export const runtime = 'nodejs';

const { GET, POST } = toNextJsHandler(async (request) => {
  const response = await getAuth().handler(request);
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-store');
  headers.set('Referrer-Policy', 'no-referrer');
  return new Response(response.body, { status: response.status, headers });
});

export { GET, POST };
