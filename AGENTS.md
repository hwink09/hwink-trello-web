<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# hwink-trello-web agent instructions

## Project Overview

`hwink-trello-web` is the frontend for a Trello-inspired project management application. Next.js owns the UI and authentication through Better Auth. NestJS owns domain logic, role-based business authorization, SMTP delivery, and TypeORM migrations for the shared PostgreSQL database. The responsive shell and workspace preview require an authenticated session. See [Architecture](docs/ARCHITECTURE.md) for the service contracts and development commands.

## Technology Stack

- Installed frontend dependencies include Next.js App Router, React, TypeScript, Tailwind CSS with Turbopack, the React Compiler plugin, ESLint, Shadcn UI with Radix, Lucide React, and next-themes. Use the pnpm version declared in `package.json`.
- Authentication uses Better Auth, pg, React Hook Form, Zod, and Sonner. Planned additions include TanStack Query, Zustand, and dnd-kit. Add dependencies only with explicit authorization.

## Agent Workflow

1. Read `AGENTS.md` and any instructions scoped to the files you will touch.
2. Identify and read relevant project skills from the registry below.
3. Inspect the existing implementation, configuration, and working tree.
4. Match planning depth to task complexity. Identify affected boundaries and validation for changes that span multiple parts of the application.
5. Implement only the requested scope.
6. Run relevant validation checks.
7. Review the final diff for correctness, scope, and unintended changes.
8. Report what changed, the checks actually run, and any remaining issues.

## Coding Standards

- Read [UI design](docs/DESIGN.md) before making UI changes.
- Follow existing project conventions and favor simple, readable code with descriptive names.
- Preserve strict TypeScript. Use precise types and narrowing. Avoid unnecessary `any` and unsafe assertions.
- Give components focused responsibilities. Add abstractions and optimizations only when they address a concrete need.
- Remove unused imports and dead code introduced by the change. Use comments to explain context or intent that the code cannot convey on its own.

## Next.js Rules

- Use App Router conventions under `src/app`. Verify framework APIs against the installed documentation before coding.
- Default to Server Components. Add small Client Component boundaries for browser APIs, interactivity, or other client requirements.
- Keep server-only and browser-only modules on their respective sides of the boundary. Keep server secrets out of client code and serialized props.
- Keep Cache Components disabled unless explicitly approved. Introduce caching only when a concrete requirement calls for it.

## Architecture Rules

- Inspect the folder structure before creating directories. Keep route composition in `src/app`, place feature-facing UI in `src/components`, and add layers only for clear responsibilities.
- Keep Shadcn primitives in `src/components/ui` and authentication infrastructure in `src/lib/auth`.
- Keep authentication, API integration, and presentation responsibilities distinct. Leave domain rules and business persistence with NestJS.

## Security Rules

- Keep credentials and secrets out of source code and internal API secrets out of `NEXT_PUBLIC_*` variables.
- Keep tokens, session identifiers, and other sensitive authentication data out of logs.
- Treat external input as untrusted. Validate it at the receiving boundary and enforce authorization on the server.
- Keep account lifecycle in Better Auth, database migrations in NestJS, and raw session tokens in trusted server code. Anonymous authentication and `isAnonymous` are prohibited.

## Change Management

- Get explicit authorization before installing or upgrading dependencies, committing, or pushing.
- Preserve existing user edits. Keep files, directories, and refactoring within the requested scope.
- Clarify architectural decisions when they materially affect the project and existing instructions leave the decision open.

## Validation

- Run `pnpm lint` when lintable code changes.
- For TypeScript and routing changes, run `pnpm typecheck` to generate Next.js route types such as `LayoutProps` before running the TypeScript compiler.
- Run `pnpm format:check` for formatting. Use Prettier to format edited files and keep unrelated formatting changes out of the diff.
- Run `pnpm test:auth` for authentication redirect and response changes and use a disposable migrated database for integration verification.
- Run `pnpm build` when changes can affect production compilation, routing, or rendering.
- For documentation changes, check paths, consistency, and the final diff. Report a check as passed only after it succeeds. Identify skipped and blocked checks with reasons.

## Skills Registry

| Skill                                                                      | When to use it                                                                                                 |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| [nextjs-development](.agents/skills/nextjs-development/SKILL.md)           | Implementing or modifying App Router routes, layouts, components, or data access.                              |
| [frontend-architecture](.agents/skills/frontend-architecture/SKILL.md)     | Choosing frontend module placement or defining feature, shared code, configuration, and dependency boundaries. |
| [code-review](.agents/skills/code-review/SKILL.md)                         | Reviewing a diff or doing a focused regression review of changes that affect application behavior.             |
| [ui-development](.agents/skills/ui-development/SKILL.md)                   | Implementing or reviewing user-facing components and layouts.                                                  |
| [better-auth-development](.agents/skills/better-auth-development/SKILL.md) | Implementing or reviewing authentication flows, sessions, or the NestJS authentication contract.               |
