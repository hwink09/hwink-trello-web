# Hwink

`hwink-trello-web` is the frontend for a Trello-inspired project workspace. The home route previews the responsive shell, Blue and Slate design tokens, and light, dark, and system themes. It uses Next.js App Router, Tailwind CSS v4, and Shadcn UI.

## Local development

Use the pnpm version pinned in `package.json`.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Run `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, and `pnpm build` to validate changes.

See [Architecture](docs/ARCHITECTURE.md) for repository boundaries and [UI design](docs/DESIGN.md) for component and style conventions.
