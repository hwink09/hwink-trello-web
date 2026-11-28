---
name: better-auth-development
description: Develop or review Hwink sign-in, registration, Google OAuth, email verification, password reset, sessions, and the shared NestJS authentication contract.
---

# Better Auth development

Read the [authentication architecture](../../../docs/ARCHITECTURE.md#authentication) for the verified backend revision, exact model and column mappings, environment variables, and local workflow. Recheck the backend entities, migrations, endpoints, and installed Better Auth options when changing the contract or upgrading the library.

- Next.js owns the Better Auth handlers, password hashing, account lifecycle, verification and reset, and session issuance and revocation. NestJS owns SMTP, authorization for business requests, and all TypeORM schema migrations. Both services use the same PostgreSQL database.
- Keep authentication infrastructure in `src/lib/auth` and forms and their schemas in `src/components/auth`. Use the native Better Auth React client and colocate operation-specific feedback with the form.
- Use the singular `user`, `account`, `session`, and `verification` tables. Apply the documented snake_case mappings and retain `advanced.database.generateId: false` so PostgreSQL supplies UUIDv7 IDs through `generate_uuid_v7()`. Verify adapter inserts and returned IDs for each affected model. Run only backend migrations. Escalate a schema incompatibility with the exact proposed backend migration.
- Preserve the PostgreSQL `admin` and `client` roles. Keep `client` as the registration default with client input disabled. Keep existing roles authoritative in PostgreSQL. Anonymous authentication, guest sessions, anonymous plugins, and `isAnonymous` are prohibited.
- Resolve each protected operation using the server-only Better Auth session helper. Use the signed session cookie to look up the live database record. For trusted NestJS requests, forward the exact stored `session.token` in a single Bearer header. Evaluate the backend's `authenticated` payload separately from its HTTP status.
- Deliver the Better Auth-generated links through the fixed NestJS internal email endpoints. Keep the internal secret server-side and ensure the frontend origin appears in NestJS `CLIENT_URL`. Schedule one bounded delivery attempt per callback with Next.js `after()`. Use conditional recovery and resend responses and sanitized delivery diagnostics.
- Use the built-in Google callback with a verified provider email and the built-in verification and reset flows. Retain the same server password policy for sign-up and reset. Revoke existing sessions on reset. Route post-auth navigation through the local path validator.

## Security review

- Trace every browser input, especially callback URLs, roles, passwords, and provider data, to its server-side validation. Check origin protections, OAuth state and linking policy, and password recovery responses.
- Verify current-session revocation, expiry, renewal, and reset behavior against a disposable migrated database. Check that account and token state stays consistent on failures and retries.
- Trace sensitive data across cookies, browser response bodies, client props, caching, and logs. Confirm that only trusted server code receives the raw database session token and internal secret. Check both the application and deployment rate-limit boundaries.
- Run `pnpm test:auth` to verify the installed Better Auth after hook against HTTP sign-up, sign-in and session responses and direct server session reads.
