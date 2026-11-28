---
name: nextjs-development
description: Implement or modify routes, layouts, components, and data access in this repository's Next.js App Router.
---

# Next.js development

Start with the nearest route and existing implementation. Read the relevant App Router pages in `node_modules/next/dist/docs/01-app/` before editing. Use the file-convention or function reference for the API in question and check its version history and deprecation notes. For rendering and data cache behavior, use `02-guides/caching-without-cache-components.md` because this project has Cache Components disabled.

## Routes and composition

- Use `src/app` for route segments, `page.tsx` for route UI, and `layout.tsx` for UI shared across nested routes. Keep `<html>` and `<body>` in the root layout. Put data that changes with the page or query string in the page or its children since shared layouts persist across navigation.
- Use `next/link` for ordinary internal navigation. Check the current `page` and `layout` references before using route props. Use generated `PageProps` and `LayoutProps` where helpful and await promise-based props such as `params` and page `searchParams`.
- Put `'use client'` at the interactive entry point. Review its imports because they enter the client module graph. Pass minimal, serializable data across the boundary. Compose server-rendered content into client wrappers through slots such as `children` and place providers near their consumers.
- Mark sensitive modules with `import 'server-only'` and use `client-only` where a module must be restricted to the client module graph. Access browser globals in an effect or event handler when they are needed because Client Components can also be rendered on the server. Treat `NEXT_PUBLIC_*` as public build-time configuration.

## Data and request states

- Fetch initial render data in the Server Component that needs it. When an existing server-side integration provides the data, call it directly. Avoid a round trip through the application's own Route Handler or a client effect that fetches data already available on the server.
- Start independent reads together when it avoids a network waterfall. Check response status and narrow or validate untrusted payloads before use. Keep integration-specific response handling close to the integration.
- Use segment `loading.tsx` for a route fallback. Use a nearby `Suspense` boundary when a specific slow subtree needs its own fallback. Use `notFound()` and `not-found.tsx` for missing resources where appropriate. Handle expected failures explicitly and use a segment `error.tsx` Client Component for unexpected render failures. Handle client event failures in the event or mutation path.

## Implementation and validation checklist

- Confirm the route, layout, and import boundaries. Type component props and boundary data explicitly where inference cannot express the contract.
- Check direct loads and client navigation. Exercise loading, empty, missing, and failure states that the change can produce.
- Run the relevant checks from [AGENTS.md](../../../AGENTS.md#validation). Generate route types before running the TypeScript compiler and use a production build for changes that can affect route rendering or bundling.
