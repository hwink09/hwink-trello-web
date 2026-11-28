# Architecture

`hwink-trello-web` is the frontend for a Trello-inspired project management application. This repository owns the Next.js UI and authentication. NestJS owns business data, business authorization, TypeORM migrations, and SMTP delivery. Both applications use the same PostgreSQL database.

## Implemented foundation

- `src/app` contains the protected home preview, public authentication routes, root layout, global CSS, and application icon. Pages and layouts are Server Components.
- The installed frontend stack is Next.js 16.4.6 with App Router, React and React DOM 19.3.0, TypeScript 5.9.3 with strict checking, ESLint 9.39.5 with `eslint-config-next` 16.4.6, and Tailwind CSS 4.3.3 using `@tailwindcss/turbopack` 4.3.3. React Compiler is enabled with plugin version 1.0.0. The project pins pnpm 12.6.0.
- Cache Components are disabled by the framework default. Tailwind v4 uses the Turbopack loader in `next.config.ts` and the CSS entry point in `src/app/globals.css`.
- ESLint uses the Next.js Core Web Vitals and TypeScript presets. Prettier handles formatting and sorts Tailwind classes using the CSS entry point. EditorConfig sets two-space indentation and LF line endings for editors.

### UI foundation

- Shadcn UI uses the Nova preset with Radix primitives, Lucide icons, and Tailwind v4 semantic CSS variables. The registry configuration lives in `components.json`. Shared primitives use the class name utility in `src/lib/utils.ts`. See [UI design](DESIGN.md) for tokens and implementation conventions.
- The root layout loads Geist and Geist Mono and renders the client `ThemeProvider`. The provider uses next-themes to set the document theme class and persist Light, Dark, or System preferences. The theme toggle is a focused client boundary.
- The home page validates the session before composing `AppShell`, which owns the header, desktop navigation, mobile Sheet, and main landmark. The overview and boards empty state are static page content. The authentication layout shares the root theme and UI primitives.

## Directory responsibilities

Create directories as their first implementation needs them. Keep local schemas and helpers with their owning components or infrastructure. Route-local code can stay alongside its route until it has a broader responsibility.

| Path                    | Responsibility                                                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `src/app`               | App Router routes, layouts, and route-specific composition.                                                              |
| `src/components`        | Shared UI and feature-facing components.                                                                                 |
| `src/components/auth`   | Authentication card, forms, field controls, form schemas, and social buttons.                                            |
| `src/components/header` | Workspace account menu and mobile navigation used by the application shell.                                              |
| `src/components/ui`     | Shadcn UI primitives and their styles.                                                                                   |
| `src/config`            | Application configuration and environment configuration shared by consumers.                                             |
| `src/lib`               | Shared infrastructure and utilities.                                                                                     |
| `src/lib/auth`          | Better Auth server and React client, session validation, policy, redirects, response hooks, and internal email delivery. |

Use Server Components for route composition and initial integration reads. Use small Client Components for browser APIs and interactive behavior. Pass only the data the client needs across the component boundary. Use the `@/*` alias for cross-boundary imports and relative imports within a feature.

## Authentication

Better Auth 1.7.28 owns credential hashing, registration, Google OAuth, verification and reset tokens, and session lifecycle through the Node.js handler at `/api/auth/[...all]`. Forms call the same-origin Better Auth React client directly and use React Hook Form to manage each operation's pending state and feedback. This keeps the operation and its feedback together and gives Better Auth ownership of session state. The backend contract was verified against [NestJS main at `fc935053bfe6c42f650b2c7369c5ae60f7676e29`](https://github.com/hwink09/hwink-trello-api/tree/fc935053bfe6c42f650b2c7369c5ae60f7676e29).

The `src/app/auth/(card)` route group contains `/auth/signin`, `/auth/signup`, `/auth/forgot-password`, and `/auth/reset-password`. These pages and `/auth/verify-email` share the auth header, theme, main landmark, and Toaster through `src/app/auth/layout.tsx`.

The Better Auth verification endpoint consumes the emailed link and redirects to the verification page. The built-in password reset callback validates the link before forwarding the reset token to the form. Configured Google OAuth returns through `/api/auth/callback/google` on `BETTER_AUTH_URL`. Google identities require verified emails. Account linking is disabled for this phase. If either Google credential is missing, the UI marks Google unavailable and email authentication remains available. Meta and GitHub are UI placeholders with an informational toast.

### Shared schema

Use the official PostgreSQL adapter with one reusable `pg.Pool` per process, bounded to ten connections. Apply and evolve the schema exclusively through the backend TypeORM migrations. The installed adapter returns inserted IDs with PostgreSQL `RETURNING`. All four tables use their database `generate_uuid_v7()` defaults with `advanced.database.generateId: false`.

| Model          | Better Auth property → PostgreSQL column                                                                                                                                                                                                                                           |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| All four       | `createdAt` → `created_at`, `updatedAt` → `updated_at`                                                                                                                                                                                                                             |
| `user`         | `emailVerified` → `email_verified`                                                                                                                                                                                                                                                 |
| `account`      | `userId` → `user_id`, `accountId` → `account_id`, `providerId` → `provider_id`, `accessToken` → `access_token`, `refreshToken` → `refresh_token`, `accessTokenExpiresAt` → `access_token_expires_at`, `refreshTokenExpiresAt` → `refresh_token_expires_at`, `idToken` → `id_token` |
| `session`      | `userId` → `user_id`, `expiresAt` → `expires_at`, `ipAddress` → `ip_address`, `userAgent` → `user_agent`                                                                                                                                                                           |
| `verification` | `expiresAt` → `expires_at`                                                                                                                                                                                                                                                         |

Other field names already match. The database enum permits `admin` and `client`. Better Auth marks the role as non-writable by clients and defaults new registrations to `client`. Existing roles are read from PostgreSQL.

### Sessions and backend requests

- Sessions are database-backed and eligible for renewal after 24 hours, with a seven-day lifetime for remembered sessions. With Remember me off, Better Auth uses a browser-session cookie and its shorter non-renewing database lifetime. Signed cookies are HTTP-only and Secure on HTTPS. Cookie caching is disabled.
- Resolve the session with Better Auth using Next.js request headers. Validate it at the page or operation that uses it. Forward only required user display fields to the shell. The browser sends a same-origin refresh request when the server indicates renewal is due.
- The library includes raw tokens in standard sign-in and session JSON. The HTTP hooks remove them and the unused session and account management endpoints are disabled. The server API still returns the exact database token. Registration HTTP responses return a generic acknowledgement to avoid disclosing the difference between a database ID and the library's synthetic duplicate response.
- Phase 05 callers must validate the current server session and forward `session.token` as the single `Authorization: Bearer <token>` header on trusted server-to-server requests. NestJS matches the exact stored value, checks expiry, and loads the current role. Its `GET /auth/me`, `GET /auth/session`, and `GET /auth/check` routes under `/api/v1` return HTTP 200 with `authenticated: false` for invalid sessions and HTTP 503 on lookup failures. Business API integration remains Phase 05 work.
- Email/password registration and reset enforce 12–128 characters on the server. Sign-out revokes the current session and password reset revokes all sessions for the account. CSRF and trusted-origin checks are enabled, and post-auth destinations pass local path validation. Rate limits are process-local. Production ingress must overwrite `X-Forwarded-For` with a trusted client address and apply shared limits when running multiple instances.

### Internal authentication emails

The app sends Better Auth-generated links to NestJS `/internal/email/verification` and `/internal/email/password-reset` under `BACKEND_API_URL`. Requests use `X-Internal-Secret` and JSON fields `to`, `name`, and `url`. A successful delivery request requires a 2xx response with `success: true`. The helper limits delivery to eight seconds, refuses redirects, and logs only the email kind and a fixed failure reason. NestJS limits each delivery endpoint to ten requests per minute.

Next.js `after()` schedules one delivery attempt per Better Auth callback, so delivery latency and failures stay out of public recovery and resend responses. The hosting runtime must support `after()` and allow enough time for the attempt. Process shutdown or an invocation deadline can interrupt delivery. A timeout can occur after the backend has accepted the request, so the helper makes a single attempt. The UI acknowledges requests conditionally and users can request a fresh link when needed.

### Runtime environment

The auth configuration loads `.env.dev` on first use in development. Existing process variables and values loaded by Next.js take precedence. Production settings come from the deployment environment. Keep all values server-side. The auth configuration is validated on first use. It is safe to compile without a live PostgreSQL connection or authentication secrets.

| Variable                                   | Runtime value                                                                                                                                                               |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                             | PostgreSQL URI with the shared database name and URL-encoded credentials. Production uses verified TLS and a trusted CA. Omit `sslmode` or set `verify-full` in production. |
| `BETTER_AUTH_SECRET`                       | Random secret generated from at least 32 bytes.                                                                                                                             |
| `BETTER_AUTH_URL`                          | Frontend HTTP(S) origin, using HTTPS in production. Add the exact origin to NestJS `CLIENT_URL`.                                                                            |
| `BACKEND_API_URL`                          | Trusted NestJS address ending in `/api/v1`. Use HTTPS unless the service is on a trusted private transport.                                                                 |
| `INTERNAL_API_SECRET`                      | Matching NestJS internal secret with 32–256 base64url characters.                                                                                                           |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional pair for the Google OAuth web client.                                                                                                                              |

Keep request URLs with auth tokens and sensitive request or response fields out of infrastructure logs. See the [README](../README.md#local-development) for local migration and verification instructions.

## Development commands

Use the pnpm version pinned in `package.json`. Run `pnpm install --frozen-lockfile` for a reproducible install.

| Command             | Purpose                                                                   |
| ------------------- | ------------------------------------------------------------------------- |
| `pnpm dev`          | Start the local development server.                                       |
| `pnpm build`        | Create the production build.                                              |
| `pnpm start`        | Serve an existing production build.                                       |
| `pnpm lint`         | Check the project with ESLint.                                            |
| `pnpm lint:fix`     | Apply ESLint's available fixes.                                           |
| `pnpm format`       | Format supported project files with Prettier.                             |
| `pnpm format:check` | Report formatting differences without writing files.                      |
| `pnpm typecheck`    | Generate Next.js route types, then run TypeScript without emitting files. |
| `pnpm test:auth`    | Run redirect and Better Auth response and session regression tests.       |

Use `pnpm exec prettier --write <files>` when formatting only the files changed in a task.

## Planned integrations

- **Workspace and boards.** Workspace and board management will use the shared UI foundation. dnd-kit is planned for drag-and-drop interactions.
- **Backend integration.** Place privileged NestJS calls in server-only Next.js code and keep API integration separate from authentication and UI. NestJS remains the source of truth for business data and domain rules.
- **Data and state.** Use TanStack Query when a client feature needs remote data synchronization. Use component state for local UI and Zustand when client UI state needs to span components. Continue using React Hook Form and Zod for forms, with server-side validation at trust boundaries.
- **Security.** Treat browser input and backend responses as untrusted at their receiving boundaries. Keep sensitive data out of client props, public environment variables, and logs.

## Deferred decisions

- Confirm future business endpoint and data contracts against NestJS as Phase 05 is implemented.
- Select test runner configuration when the first testable behavior in each layer lands.

### Testing direction

- **Unit tests.** Authentication redirect coverage uses Node's built-in test runner. Keep future tests close to the code they exercise.
- **Integration tests.** The auth suite uses the installed Better Auth handler with its in-memory adapter to check response and cookie behavior. Use a disposable TypeORM-migrated PostgreSQL database for schema and backend contract checks.
- **End-to-end tests.** Introduce Playwright when user-facing workflows such as sign-in or board navigation are available. Exercise the running application in a browser, including routing and server-rendered behavior.
