# Design conventions

## Units

- **rem** for layout dimensions, spacing, sizing, and border-radius.
  The root font size defaults to 16px; rem scales with the user's
  operating-system or browser font-size preference.
- **em** for letter-spacing and text-underline-offset where the value
  should track the element's own `font-size`.
- **ch** for text-column `max-width` (already used for prose blocks).
- **px** only for:
  - 1px hairlines and borders that need exact pixel alignment
  - outlines and focus rings (accessibility)
  - box-shadow spread/blur
  - media-query breakpoints
  - JavaScript-driven pixel positions (`clientX`, `clientY`)

## Fonts

- Primary: JetBrains Mono (monospace). Ships as a web font.
- Application body uses `font-size: 1rem` (16px at default settings);
  scaling is handled by the user's OS/browser preference.

## Colors

All color tokens are CSS custom properties defined on `:root` (dark)
and `:root[data-theme="light"]` (light). Components reference `var(--token)`
directly — never hardcode hex values.

## Touch targets

Interactive controls need a minimum hit area of `2.75rem` (44px at default
scale), per WCAG 2.5.5. Top-bar icon buttons and similar compact controls
use this as `min-height` / `min-width`.
