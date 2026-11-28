'use client';

import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({
  fetchOptions: { baseURL: '/api/auth', credentials: 'same-origin' },
});
