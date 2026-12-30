# Record page prototype

A static design prototype of the Opportunities / Policies / People record pages, built from
leopard-platform's real design-system components with made-up data. Nothing talks to a backend.

## Files
- `src/main.tsx` — layout and made-up data (the whole prototype is this one file).
- `src/overrides.css` — styling changes to platform components the prototype proposes.
- `src/stubs/` — stand-ins for shell hooks and chat forms that need a backend.
- `index.html` — the built, self-contained output (committed; it is what people open).
- `index-v1-handmade.html` — the earlier hand-written version, kept for reference.
- `CHANGES.md` — every deliberate difference from UAT, numbered so each can become a ticket.

## Building
`node build.mjs` bundles `src/main.tsx` with esbuild and Tailwind from a leopard-platform
checkout, and writes `index.html`. It uses `LEOPARD_REPO` if set, else `../leopard-platform`.
That checkout needs its `node_modules` installed. Import shell code as `@shell/...`
(aliased to `$LEOPARD_REPO/apps/shell`); `@leopard/design-system` resolves from its node_modules.

Preview: open `index.html` directly, or the `prototype` server in `.claude/launch.json`.

`THEME=figma node build.mjs` writes `index-figma.html` instead: the same prototype with the Figma
"Coventry - Design System (shadcn)" tokens swapped in (`src/figma/theme.cjs` for Tailwind values,
`src/figma/tokens.css` for CSS variables). It changes values only, never component code, and
`index.html` stays Justin's version. Geist loads from Google Fonts, so it needs a network connection.

Figma access: the Figma plugin MCP is signed in as a GBH guest and can't open Coventry files; use
the Figma connector, which is signed in with the Coventry account.

## Conventions
- Use the platform's design-system components; don't hand-roll UI the system already has.
- Any change that differs from UAT gets a row in `CHANGES.md`.
- Rebuild `index.html` after every source change and commit it with the source.
