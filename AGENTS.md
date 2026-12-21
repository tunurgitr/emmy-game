# Emmy's Games

<!-- For the pi coding agent (local model, sandbox). Keep this SHORT. Humans curate this file;
     pi adds learned facts to NOTES.md via the `remember` skill. Claude Code uses CLAUDE.md. -->

**Before starting work, read `NOTES.md` (if it exists): it holds facts learned in earlier sessions.**
When you learn something durable and non-obvious about this project, use the `remember` skill.

## What this is
Browser games a dad and his 10-year-old daughter build together. Plain ES modules + Three.js, bundled by Vite. `README.md` describes every game in detail (long; search it instead of reading it all).

## Layout
- `index.html`: landing page. One page per game: `game.html` (Fidget Trading), `arcade.html` (Arcade), `dumplings.html` (Dumpling Town), `blindbags.html` (Blind Bag Town), `pizza.html` (Pizza Plus), `ponging.html` (Ponging 'Round). `mockup*.html` are old design mockups.
- `src/<game>.js`: each game's entry. 3D scenes live in `src/arcade3d/`, `src/dumpling3d/`, `src/blindbag3d/`, `src/pizza3d/`; Ponging 'Round's style catalog (themes/rims/paddles/pucks + bot levels) is in `src/ponging/catalog.js`. Shared: `src/toys.js`, `src/canvas2d.js`, `src/fidget3d.js`.
- A new game page must also be added to `rollupOptions.input` in `vite.config.js`.

## How to run and check it (inside the pi sandbox)
- First time only, if `node_modules` is empty: `npm ci` (the sandbox keeps its own Linux node_modules).
- Build + preview: `npm run build`, then in the background `(npx vite preview --port 4173 --strictPort > /tmp/preview.log 2>&1 &)`. Pages: `http://localhost:4173/pizza.html` etc.
- Look at it with the `browser` skill and read the screenshot. Stop the preview afterwards (`pkill -f "vite preview"`).
- Test hooks: each game exposes a global you can drive with `playwright-cli eval` instead of clicking through 3D scenes: `window.__arcade`, `window.__dumplings`, `window.__blindbags`, `window.__pizza`, `window.__ponging` (see CLAUDE.md for their methods).
- Fresh profiles show a name prompt that covers the game. If it appears, use `playwright-cli snapshot`, type a name into it and click its confirm button (seeding localStorage doesn't always skip it). Save keys all start with `emmy.` (e.g. `emmy.pizza.save.v1`).
- `playwright-cli eval` takes a single JavaScript expression (no `;`-separated statements).

## Rules
- No frameworks. Three.js is the only runtime dependency.
- Match the surrounding style (dense one-line helpers, section banner comments).
- Every string the player sees must be kind and kid-friendly.
- Anything that erases progress must ask for confirmation in-page, never `confirm()`/`alert()`.
- Pushing to `main` deploys the live site. Commit with the `commit` skill; never push (the human reviews and pushes).
