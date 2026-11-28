# Architecture

`hwink-trello-web` is the frontend for a Trello-inspired project management application. This repository owns the Next.js UI. The separate NestJS service owns domain logic, trusted backend integration, and business data in PostgreSQL.

## Implemented foundation

- `src/app` contains the home preview, root layout, global CSS, and application icon. The page and layout are Server Components.
- The installed frontend stack is Next.js 16.4.6 with App Router, React and React DOM 19.3.0, TypeScript 5.9.3 with strict checking, ESLint 9.39.5 with `eslint-config-next` 16.4.6, and Tailwind CSS 4.3.3 using `@tailwindcss/turbopack` 4.3.3. React Compiler is enabled with plugin version 1.0.0. The project pins pnpm 12.6.0.
- Cache Components are disabled by the framework default. Tailwind v4 uses the Turbopack loader in `next.config.ts` and the CSS entry point in `src/app/globals.css`.
- ESLint uses the Next.js Core Web Vitals and TypeScript presets. Prettier handles formatting and sorts Tailwind classes using the CSS entry point. EditorConfig sets two-space indentation and LF line endings for editors.

### UI foundation

- Shadcn UI uses the Nova preset with Radix primitives, Lucide icons, and Tailwind v4 semantic CSS variables. The registry configuration lives in `components.json`. Shared primitives use the class name utility in `src/lib/utils.ts`. See [UI design](DESIGN.md) for tokens and implementation conventions.
- The root layout loads Geist and Geist Mono and renders the client `ThemeProvider`. The provider uses next-themes to set the document theme class and persist Light, Dark, or System preferences. The theme toggle is a focused client boundary.
- The home page composes `AppShell`, which owns the header, desktop navigation, mobile Sheet, and main landmark. The overview and boards empty state are static page content. Future authentication layouts can use the shared primitives and theme without the workspace shell.

## Directory responsibilities

Create directories as their first implementation needs them. Colocate feature-specific components, hooks, schemas, and types with the feature that owns them. Route-local code can stay alongside its route until it has a broader responsibility.

| Path                | Responsibility                                                               |
| ------------------- | ---------------------------------------------------------------------------- |
| `src/app`           | App Router routes, layouts, and route-specific composition.                  |
| `src/components`    | Domain-independent components shared across features.                        |
| `src/components/ui` | Shadcn UI primitives and their styles.                                       |
| `src/features`      | Domain-specific frontend modules and their colocated code.                   |
| `src/config`        | Application configuration and environment configuration shared by consumers. |
| `src/lib`           | Shared infrastructure and utilities.                                         |
| `src/hooks`         | Reusable cross-feature React hooks.                                          |
| `src/types`         | Types that genuinely cross feature boundaries.                               |

Use Server Components for route composition and initial integration reads. Use small Client Components for browser APIs and interactive behavior. Pass only the data the client needs across the component boundary. Use the `@/*` alias for cross-boundary imports and relative imports within a feature.

## Environment configuration

- The UI preview needs no application environment variables. The root `.env.example` documents this and provides a place to list variables with safe example values as integrations introduce them. Git ignores real `.env*` files.
- Use the built-in Next.js loader and keep environment files at the project root. Next.js reads the process environment first, then `.env.<mode>.local`, `.env.local` outside test mode, `.env.<mode>`, and `.env`. Set production values through the deployment environment.
- Keep private values such as authentication credentials and the NestJS internal API secret in server-only modules. Keep them out of serialized props, logs, and the `env` option of `next.config.ts`, which can inline values into the client bundle. Reserve `NEXT_PUBLIC_*` for values deliberately exposed to browsers and inlined at build time.
- When an integration adds required values, validate them at its configuration boundary. Use a small Zod schema when it helps validate several values or formats together, and report invalid variable names without printing values. Adopt `server-only` when introducing a module that reads secrets. Authentication and backend credentials enter the contract in their respective integration phases.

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

Use `pnpm exec prettier --write <files>` when formatting only the files changed in a task.

## Planned integrations

- **Workspace and boards.** Workspace and board management will use the shared UI foundation. dnd-kit is planned for drag-and-drop interactions.
- **Authentication.** Better Auth on the Next.js side will own user authentication and session handling. NestJS will enforce authorization for its business operations.
- **Backend integration.** Place privileged NestJS calls in server-only Next.js code and keep API integration separate from authentication and UI. NestJS remains the source of truth for business data and domain rules.
- **Data and state.** Use TanStack Query when a client feature needs remote data synchronization. Use component state for local UI and Zustand when client UI state needs to span components. Use React Hook Form and Zod for forms and validation, with server-side validation at trust boundaries.
- **Security.** Treat browser input and backend responses as untrusted at their receiving boundaries. Keep sensitive data out of client props, public environment variables, and logs.

## Deferred decisions

- Define service identity, credential and session contracts, and environment schemas as authentication and backend integration are implemented.
- Confirm endpoint and data contracts against the NestJS implementation.
- Select test runner configuration when the first testable behavior in each layer lands.

### Testing direction

- **Unit tests.** Introduce Vitest when pure transformations, validation schemas, or client state logic need regression coverage. Keep the tests close to the code they exercise.
- **Integration tests.** Use Vitest for feature modules that need to work together, such as form validation or integration response handling. Add browser-like test dependencies when component behavior needs them.
- **End-to-end tests.** Introduce Playwright when user-facing workflows such as sign-in or board navigation are available. Exercise the running application in a browser, including routing and server-rendered behavior.
