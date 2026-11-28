import { z } from 'zod';

import {
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
} from '@/lib/auth/policy';

export const emailSchema = z.object({
  email: z
    .email('Enter a valid email address.')
    .max(EMAIL_MAX_LENGTH, 'Email address is too long.'),
});

const newPassword = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters.`)
  .max(PASSWORD_MAX_LENGTH, `Use at most ${PASSWORD_MAX_LENGTH} characters.`);

function passwordsMatch(data: { password: string; confirmation: string }) {
  return data.password === data.confirmation;
}

const confirmation = { message: 'Passwords must match.', path: ['confirmation'] };
const passwordFields = { password: newPassword, confirmation: z.string() };

export const signInSchema = emailSchema.extend({
  password: z
    .string()
    .min(1, 'Enter your password.')
    .max(PASSWORD_MAX_LENGTH, 'Password is too long.'),
  rememberMe: z.boolean(),
});

export const signUpSchema = emailSchema
  .extend({
    name: z
      .string()
      .trim()
      .min(1, 'Enter your full name.')
      .max(NAME_MAX_LENGTH, 'Name is too long.'),
    ...passwordFields,
  })
  .refine(passwordsMatch, confirmation);

export const resetPasswordSchema = z.object(passwordFields).refine(passwordsMatch, confirmation);
