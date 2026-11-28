# Hwink

`hwink-trello-web` is the frontend for a Trello-inspired project workspace. It uses Next.js App Router, Tailwind CSS v4, Shadcn UI, and Better Auth. The signed-in home route contains the responsive workspace preview.

## Local development

Use Node.js 24 LTS and the pnpm version pinned in `package.json`.

```bash
pnpm install --frozen-lockfile
```

1. Start a local PostgreSQL instance and apply the TypeORM migrations with the [backend's migration workflow](https://github.com/hwink09/hwink-trello-api/blob/fc935053bfe6c42f650b2c7369c5ae60f7676e29/README.md#database-migrations).
2. Copy `.env.example` to `.env.dev` and point `DATABASE_URL` at that database. Generate `BETTER_AUTH_SECRET` with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`.
3. Run NestJS with its SMTP settings, a matching `INTERNAL_API_SECRET`, and the frontend origin in `CLIENT_URL`.
4. Run `pnpm dev` and open [http://localhost:3000](http://localhost:3000).

For Google OAuth, configure both Google variables and register `http://localhost:3000/api/auth/callback/google` for local development. Register the corresponding HTTPS callback on the production origin.

`pnpm build` compiles without authentication environment values or a database connection. The first authentication or workspace request validates the runtime configuration. To verify the flows, use a disposable migrated database and test inbox. Register, verify email, sign in, and sign out. Then reset the password and confirm any previous session is invalid. Run `pnpm test:auth`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, and `pnpm build` for local checks.

See [Architecture](docs/ARCHITECTURE.md) for repository boundaries and [UI design](docs/DESIGN.md) for component and style conventions.
