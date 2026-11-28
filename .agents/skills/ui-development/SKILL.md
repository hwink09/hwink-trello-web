---
name: ui-development
description: Implement or review user-facing components and layouts in hwink-trello-web using the project's Shadcn UI, theme tokens, responsive shell, and interaction conventions.
---

# UI development

Read [UI design](../../../docs/DESIGN.md) before making UI changes. Use the compact Blue and Slate visual direction, Geist typography, and spacing rules there.

- Compose the Radix-backed Shadcn primitives in `src/components/ui` with their existing variants and slots. Keep route composition in its route and feature-facing UI in `src/components`. Share the social authentication row between sign-in and sign-up. Add a primitive or dependency when a concrete consumer needs it and repository authorization covers it.
- Use semantic Tailwind utilities for surfaces, text, borders, accents, and focus. Check the same tokens in light and dark, including when System controls the resolved theme. Use the shared theme provider and toggle.
- Keep content and layout server-rendered where possible. Keep client boundaries at interactive controls and browser-state consumers. Render stable initial markup when the server cannot know a preference.
- Follow the shell's desktop sidebar and mobile Sheet conventions. Check narrow widths and keep any wide board scroll within its owning view.
- Use Lucide consistently at the documented sizes. Hide decorative icons, name icon-only controls, and use real buttons and links. Verify visible keyboard focus, menu and dialog behavior, and usable touch targets.
- Use short targeted transitions and respect reduced motion. Apply the documented loading, empty, error, and disabled conventions for the states the view can reach.

## Before finishing

Verify token contrast, responsive layout, keyboard behavior, and theme changes. Review any affected state and the placement of client boundaries. Run the applicable repository validation checks.
