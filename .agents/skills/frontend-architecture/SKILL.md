---
name: frontend-architecture
description: Choose module placement and review feature, shared code, configuration, and dependency boundaries in hwink-trello-web.
---

# Frontend architecture

Use the directory map in [Architecture](../../../docs/ARCHITECTURE.md#directory-responsibilities) when placing code. Start in the owning feature or route and create directories when implementation needs them.

- Keep route entry points and route-specific composition in `src/app`. Colocate a feature's components, hooks, schemas, and types under `src/features/<feature>` as it grows.
- Move domain-independent components shared across features to `src/components`. Reserve `src/components/ui` for Shadcn UI primitives. Keep shared infrastructure in `src/lib`, reusable hooks in `src/hooks`, and genuinely cross-feature types in `src/types`.
- Use lowercase kebab-case for feature folders, PascalCase for component exports, and `use` prefixes for hooks. Use relative imports within a feature and `@/` imports across source boundaries. Import directly from the owning module. Add a barrel when an intentional public API needs one.
- Keep private environment reads in server-only configuration or integration modules. Use `src/config` when configuration has multiple consumers. Reserve `NEXT_PUBLIC_*` for values intended for the browser at build time. Keep credentials and privileged NestJS calls outside the client import graph and serialized props.
- Check the owning phase and repository approval rules before adding a dependency. Reuse existing code when it covers the requirement. Introduce wrappers or additional layers for a concrete responsibility, such as adapting an external contract shared by several callers.

## Architecture review

- Does each module have a clear owner and a real consumer?
- Do shared modules work independently of feature-specific rules?
- Can any client entry point reach private configuration or trusted backend code through its imports?
- Do module boundaries leave business logic, domain authorization, and persistence with NestJS?
- Can the change use an existing dependency or direct implementation with fewer layers?
