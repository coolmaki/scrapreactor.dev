---
name: ui-conventions
description: Apply the agreed Solid, accessibility, and offline constraints while designing or reviewing project UI.
---

# UI conventions

Read `docs/architecture.md` and the installed Solid 2 cheatsheet first. Use
`frontend-design` for new or substantially redesigned UI; use
`web-design-guidelines` to review UI changes. Treat their generic guidance as
advice, not as a React, Next.js, CDN, typography, or component-library mandate.

There is no chosen styling framework or component library. Prefer semantic
HTML, labelled controls, visible keyboard focus, responsive layout, and
reduced-motion support when applicable. Runtime assets must be shipped with
the app for eventual offline use. Ask before deciding a new visual system;
where third-party skills conflict, follow this app's Solid 2 and local-only
requirements and the user's design brief. Verify the UI in a browser.
