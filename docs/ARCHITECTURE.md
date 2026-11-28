# Architecture

`hwink-trello-web` is the frontend for a Trello-inspired project management application. This repository owns the Next.js UI. The separate NestJS service owns domain logic, trusted backend integration, and business data in PostgreSQL.

## Current implementation

- `src/app` contains the starter home page, root layout, global CSS, and favicon. `public` holds static assets. The starter page and layout are Server Components.
- The installed frontend stack is Next.js 16.4.6 with App Router, React and React DOM 19.3.0, TypeScript 5.9.3 with strict checking, ESLint 9.39.5 with `eslint-config-next` 16.4.6, and Tailwind CSS 4.3.3 using `@tailwindcss/turbopack` 4.3.3. React Compiler is enabled with plugin version 1.0.0. The project pins pnpm 12.6.0.
- Cache Components are disabled by the framework default. Authentication, backend calls, business features, and route handlers are pending. The repository currently provides lint, development, build, and start scripts.

## Planned architecture

- **UI and routing.** Keep route entry points and layouts in `src/app`. Colocate code with its route or feature until it has a shared use. Keep reusable UI separate from feature-specific components as the application grows. Shadcn UI is planned for reusable UI and dnd-kit for drag-and-drop interactions.
- **Server and client.** Use Server Components for route composition and initial integration reads. Use small Client Components for browser APIs and interactive behavior. Pass only the data the client needs across the component boundary.
- **Authentication.** Better Auth on the Next.js side will own user authentication and session handling. NestJS will enforce authorization for its business operations. Service identity, credentials, and session integration details are open for the authentication phase.
- **Backend integration.** Place privileged NestJS calls in server-only Next.js code and keep API integration separate from authentication and UI. NestJS remains the source of truth for business data and domain rules. Endpoint and data contracts will follow the backend implementation.
- **Data and state.** Use TanStack Query when a client feature needs remote data synchronization. Use component state for local UI and Zustand when client UI state needs to span components. Use React Hook Form and Zod for forms and validation, with server-side validation at trust boundaries.
- **Security.** Keep credentials and trusted service configuration on the server. Treat browser input and backend responses as untrusted at their receiving boundaries. Keep sensitive data out of client props, public environment variables, and logs.
