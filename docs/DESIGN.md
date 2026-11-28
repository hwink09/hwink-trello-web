# UI design

Hwink is a focused project workspace. Its modern SaaS hybrid combines compact productivity layouts with clear workspace and board organization. Use quiet surfaces, direct labels, and one primary action per view where possible. Let spacing, typography, and borders carry the hierarchy.

## Color and theme

[Global CSS](../src/app/globals.css) defines the tokens and exposes them to Tailwind through `@theme inline`. Use utilities such as `bg-card`, `text-muted-foreground`, and `outline-ring`. Tailwind v4 supplies the OKLCH palette.

The approved palette references are Blue 600 `#2563EB`, Blue 700 `#1D4ED8`, Blue 300 `#93C5FD`, Slate 900 `#0F172A`, Slate 700 `#334155`, Slate 500 `#64748B`, Slate 200 `#E2E8F0`, Slate 50 `#F8FAFC`, and White `#FFFFFF`. Use Blue for primary actions, selected navigation, and focus. Keep destructive states red and pair semantic color with a clear label.

| Token                        | Light                            | Dark                             |
| ---------------------------- | -------------------------------- | -------------------------------- |
| Background / foreground      | Slate 50 / Slate 900             | Slate 950 / Slate 50             |
| Card / foreground            | White / page foreground          | Slate 900 / page foreground      |
| Popover / foreground         | White / page foreground          | Slate 800 / page foreground      |
| Primary / foreground / hover | Blue 600 / White / Blue 700      | Blue 300 / Slate 950 / Blue 200  |
| Secondary / foreground       | Slate 100 / Slate 800            | Slate 800 / Slate 100            |
| Muted / foreground           | Slate 100 / Slate 600            | Slate 800 / Slate 300            |
| Accent / foreground          | Slate 200 / page foreground      | Slate 700 / page foreground      |
| Destructive / foreground     | Red 700 / White                  | Red 300 / Slate 950              |
| Border / input / ring        | Slate 200 / Slate 500 / Blue 600 | Slate 700 / Slate 400 / Blue 300 |
| Sidebar / foreground         | White / Slate 700                | Slate 900 / Slate 200            |
| Sidebar primary / foreground | Blue 50 / Blue 700               | Blue 950 / Blue 200              |
| Sidebar accent / foreground  | Slate 100 / page foreground      | Slate 800 / page foreground      |

Sidebar border and focus inherit the global border and ring. Use the quieter border on layout separators and the stronger input token for control outlines. The destructive foreground is available for solid destructive surfaces.

The header theme menu offers Light, Dark, and System. System is the default and responds to OS changes. `next-themes` stores the preference locally and applies the resolved theme class to the document root. Style theme-dependent visuals with CSS. Read the preference in a Client Component only when behavior depends on it, and render a stable initial state while it resolves.

## Typography, spacing, and surfaces

- Use Geist for UI and Geist Mono for code, identifiers, and technical values.
- Body copy is 14px, supporting labels are typically 12–13px, and headings progress from 16–18px in sections to 24–28px at page level. Use semantic heading elements and natural text wrapping.
- Use 4, 8, 12, 16, and 24px spacing steps. Standard buttons are 36px, with compact 32px options where appropriate. The preview uses 44px touch controls and navigation rows below 768px.
- The base radius is 8px. Use `rounded-lg` for standard controls and moderately larger radii on cards. Use borders for surfaces and a restrained shadow for floating menus.
- Use Lucide at 16px in controls and navigation and around 20px for empty-state icons. Hide decorative icons from assistive technology and label icon-only controls.

## Composition and navigation

Use Shadcn Nova primitives backed by Radix from `src/components/ui`. Use their variants and slots for semantic links and buttons. Place reusable composition in `src/components` and keep route-specific content with its route. Add primitives when a concrete view needs them.

At 768px the shell shows a 224px desktop sidebar, expanding to 240px at 1024px. Smaller viewports use a Sheet. The header stays at the top and includes the theme menu. Keep destinations and labels consistent between navigation variants. In-page links should lead to focusable destinations with space beneath the sticky header. Use minimum-width constraints on the shell and give future wide content its own scroll container.

The home route demonstrates an overview and a boards empty state with static content. The shell provides the main landmark and skip link. Keep root layout and page composition server-rendered and limit Client Components to behavior that needs browser state or events.

## Motion and accessibility

- Use short color transitions for controls and 150–200ms overlay motion. Disable these transitions and animations when reduced motion is requested. Keep focus visible throughout.
- Target WCAG 2.2 AA. Verify at least 4.5:1 for normal text and 3:1 for large text and meaningful control boundaries or focus indicators.
- Use semantic landmarks and controls, visible or programmatic names, accurate state announcements, and keyboard access to every action. Check menu arrows, modal focus containment, Escape, and focus return.
- Check at 375, 768, 1024, and 1440px in light and dark. Verify zoom, text wrapping, and touch targets when a change affects them.

## States and future screens

| State    | Convention                                                                                                                 |
| -------- | -------------------------------------------------------------------------------------------------------------------------- |
| Loading  | Reserve the expected layout and announce meaningful waits. Use skeletons only when the content shape is known.             |
| Empty    | Name what is missing and include a next action when one is available.                                                      |
| Error    | Explain what failed in plain language, preserve user input, and provide a retry when the operation can safely be repeated. |
| Disabled | Use the appropriate disabled semantics and explain any prerequisite users can resolve.                                     |

Authentication screens use a focused card with persistent labels, field-associated errors, and inline status for verification and recovery. Keep the theme control in the auth header. Keep feedback visible after a request completes and use conditional email copy for verification and recovery. Workspace lists should keep hierarchy and navigation consistent. Board screens should preserve the shell’s header, with horizontal scrolling scoped to the board. Future Kanban interactions need keyboard alternatives and textual status cues.

Sign-in and sign-up use the same row of three equal-width outline buttons with compact provider icons and visible labels. The Google slot shows its availability and loading state. Meta and GitHub display an informational toast.

## UI review checklist

- [ ] Use semantic tokens, spacing, typography, and primitive variants.
- [ ] Check landmarks, labels, reading order, and visible focus.
- [ ] Verify responsive layouts and light, dark, system, and reduced-motion behavior.
- [ ] Review applicable loading, empty, error, and disabled states.
- [ ] Check component ownership, client boundaries, and dependency footprint.
