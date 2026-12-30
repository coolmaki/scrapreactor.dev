# Scrap Reactor design

Scrap Reactor is a home for quickly built, possibly unstable browser tools. The
visual direction is a chem-lit junkyard terminal: minimal, flat, dense but calm.
Think TUI restraint, not dashboard chrome. This is a **target style guide** for
the site shell and tools, not a description of every screen already shipped or
an instruction to restyle completed phases now. `/storage-proof` remains a
working test interface while the storage proof is unfinished.

## Core rules

- Content sits directly on `--bg`. No cards, content panels, or drop shadows.
- Separate content with whitespace first, then 1px `--border` rules where a
  divider helps the reader.
- Use `--surface` only when something must float or be distinct, such as a menu,
  dialog, or code block. It is not a default background for content sections.
- Use monospace throughout: `"SFMono-Regular", "SF Mono", ui-monospace,
  monospace`. Do not rely on a network font or assume SF Mono is available on
  every device.
- Use square corners (`border-radius: 0`). The app icon is the exception.
- Keep the main reading column left-aligned at about 80ch or less. Wide data
  can use more space; contain horizontal scrolling to its table or data region
  rather than the whole page. Keep layouts usable on narrow screens.
- Dark is the default during development. Light tokens below are a future
  reference; system/light/dark selection belongs to roadmap Phase 6.

## Tokens

Use these variables instead of raw hex values in components. The default root
is dark; the light override specifies a palette without requiring a theme
switcher now.

```css
:root {
  color-scheme: dark;
  --bg: #0B0E0C;
  --surface: #131815;
  --border: #2A332E;
  --border-strong: #5F7268;
  --text: #E4F0E9;
  --muted: #93A69C;
  --accent: #5CFF8A;
  --accent-blue: #3FD8FF;
  --accent-pink: #FF4FB8;
  --accent-purple: #B57BFF;
  --warning: #E0B04A;
  --danger: var(--accent-pink);
  --on-accent: #0B0E0C;
}

:root[data-theme="light"] {
  color-scheme: light;
  --bg: #EAF1EA;
  --surface: #FAFFF9;
  --border: #BCD0C2;
  --border-strong: #6B8074;
  --text: #10211C;
  --muted: #4B6158;
  --accent: #127A3C;
  --accent-blue: #00708F;
  --accent-pink: #B8146F;
  --accent-purple: #7234B8;
  --warning: #855A00;
  --on-accent: #FFFFFF;
}
```

Green leads for actions and focus; blue identifies links. Headings normally use
`--text`, with blue only for occasional meaningful emphasis. Pink and purple
are small accents, not a second layer of navigation. `--border` is a subtle
decorative divider, **not** an accessible control boundary; use
`--border-strong` for controls and other boundaries that must be perceived.

## Components and content

- **Headings:** plain text, with hierarchy from size, weight, and spacing.
  No prompt prefixes or decorative terminal punctuation.
- **Links:** blue and visibly underlined in running text; do not rely on blue
  alone to distinguish a link from a heading or label.
- **Buttons:** primary actions use solid `--accent` with `--on-accent` text.
  Secondary actions are quiet text buttons; bracket styling such as
  `[ cancel ]` is optional, with brackets hidden from assistive technology
  when used. Labels describe the actual action.
- **Inputs:** transparent background, 1px `--border-strong`, and a visible,
  associated label.
- **Lists and tables:** plain rows with whitespace and 1px dividers. No zebra
  striping or card-like rows. Use tabular numerals where values are compared.
- **Badges and tags:** compact text labels, neutral by default. Use accent,
  warning, or danger colors only for a real, clearly named state; never invent
  a fixed set of jokey status labels or convey meaning through color alone.
  Brackets are an optional visual treatment, not part of the accessible label.
- **Navigation:** a simple text row when space allows; wrap or reflow on narrow
  screens. Mark the current page with `aria-current="page"` and a visible
  non-color cue such as an underline.

## Accessibility

- Aim for WCAG AA: at least 4.5:1 for normal text and 3:1 for control
  boundaries and focus indicators against adjacent colors. Decorative
  `--border` rules need not serve as controls.
- Give interactive elements a visible keyboard focus state, for example
  `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`.
- Never rely on color alone. Keep touch targets at least 44px, even in dense
  layouts, and preserve keyboard navigation and readable labels.
- Respect `prefers-reduced-motion`; motion should be restrained even without
  that preference.

## Voice

Use short, lowercase-friendly copy and occasional dry humor in low-stakes
places. Keep actions specific, errors actionable, and data or backup warnings
plain and unambiguous. Never joke about whether a save actually succeeded.
