# CLAUDE.md

Guidance for Claude Code working in this repo. See `README.md` for what the games are and
the full project layout.

## Browser verification — use Playwright, not Claude in Chrome

**Always verify UI changes with Playwright.** The Claude-in-Chrome extension is not
connected in this environment and its `mcp__claude-in-chrome__*` tools fail with
"Browser extension is not connected" — don't reach for them.

Playwright is a devDependency (`npm i` covers it) and the browsers are already installed
under `~/AppData/Local/ms-playwright`.

Typical loop:

```bash
npm run build
npx vite preview --port 4173 --strictPort   # run in background; dist/ is what it serves
node check.mjs                              # scratchpad script using chromium.launch()
```

Notes that save time:
- Write throwaway check scripts in the session scratchpad, not the repo. Node can't resolve
  `playwright` from outside the project, so import it by path:
  `import { chromium } from "file:///C:/Users/Jeff/source/repos/emmy-game/node_modules/playwright/index.mjs"`.
- `arcade.html` exposes `window.__arcade` (`state`, `mode`, `world`, `interact`,
  `startGame`, `closeGame`, `setMode`, `GAMES`, `openIpad`/`closeIpad`, `ipad` = the Fidget Trading iframe while open) — drive and assert through it instead of
  clicking through 3D scenes. Wait for it with
  `page.waitForFunction(() => window.__arcade && window.__arcade.state)`.
- `dumplings.html` exposes `window.__dumplings` (`town`, `state`, `table`, `openSteamer(type)`,
  `openTable(id, {fromSteamer})`, `closeTable`, `openShop(id)`, `buySteamer`, `openBook`, `useDoor(id, 'in'|'out')`,
  `startDelivery`/`endDelivery`, `startCatch`/`runCatch`/`endCatch`, `job`, `game`, `CATALOG`). `town.enter(id)` /
  `town.exit()` / `town.teleport(x, z)` jump straight into a shop or around the map.
  Wait for `window.__dumplings && window.__dumplings.town`.
- `blindbags.html` exposes `window.__blindbags` (`town`, `state`, `opener`, `glow`, `startBags(bagId, price)`,
  `viewItem(id)`, `closeOpen`, `startGlow(item)`, `endGlow`, `finishGlow`, `openShop(id)`, `openBook`, `useDoor(id, 'in'|'out')`,
  `CATALOG`, `BAGS`, `openYard`, `startStock`/`endStock`, `job`, `startCatch`/`runCatch`/`endCatch`, `game`, `openTravel`/`travelTo(id)`, `PLACES`; `town.camInfo()` reports camera distance). `opener.ctrl.tear()` opens the bag, `opener.ctrl.mode` is the
  series' play mode (`act(id)` presses its buttons); `glow.ctrl.cleanAll()` finishes the scrubbing; `job.ctrl.finish()` ends the shift. Seed
  `emmy.blindbag.save.v1` with a `name` or the name prompt covers everything on a fresh profile.
- `pizza.html` exposes `window.__pizza` (`town`, `state`, `opener`, `game`, `CATALOG`, `RARITIES`, `BAGS`, `openShop(id)`,
  `buyBag(id)`/`openBag(id)`, `closeOpen`, `playGame(id)`/`closeGame`, `openBook`, `zoomTo(id)`). `opener.ctrl.open()` pops a box, `game.poke()` taps
  the open clicker. Seed `emmy.pizza.save.v1` with `{"name":"Emmy"}` to skip the name prompt.
- `pets.html` exposes `window.__pets` (`state`, `yard`, `select(uid)`/`deselect`, `feed(food)`/`play`/`nap`/`walk`/`bath`/`trick(id)` on the
  selected pet, `breed(uidA, uidB)`, `callPets`, `toggleFollow(uid)`, `openLook`, `talkTo(shopId)`, `openBakery`, `openTravel`,
  `runShow(uid)` + `showPick(i)` (the current trick order is in `window.__showSeq`), `openAdopt`/`openNest`/`openShop`/`openBook`/`openPets`/`closeModal`, `newPet`, `addXp`, `thumb(speciesId)`, `busy`, `CATALOG`;
  `yard.me` is you — set `me.tx`/`me.tz` to walk somewhere; `yard.travel(id|'home')`, `yard.inside`, `yard.exitShop()`, `yard.shops`). A fresh
  profile opens the pick-your-first-pet welcome; seed `emmy.pets.save.v1` with `{"v":1,"started":true,...}` to skip it. The walk lasts 20 game-seconds,
  which is much longer in real time under headless SwiftShader — use generous timeouts.
- `clawmania.html` exposes `window.__claw` (`state`, `mode`, `stage`, `hall`, `claw`, `reveal`, `play`, `polish`, `MACHINES`, `CATALOG`, `STATIONS`,
  `openMachine(M)`, `startClaw`, `drop`, `goHall`, `nextReveal`, `openCounter`, `buyTicketPrize(id)`, `openBook`, `openPlay(prize)`, `startPolish`, `addCoins`, `addTickets`).
  `claw.aimAt(capsule)` puts the claw right over one of `claw.caps`; `claw.st.phase` runs idle → move → open → down → close → up → carry → release → settle → idle;
  `reveal.tap()` twists the capsule (3 taps opens it); `polish.cleanAll()`/`polish.finish()`. Set `state.luck[machineId]` ≥ the machine's `luck` for a guaranteed
  SUPER GRIP. Seed `emmy.claw.save.v1` with `{"welcomed":true}` to skip the welcome card. Under headless SwiftShader the stage drops to its lowest quality and runs
  ~3 fps, so one claw round takes a minute or two of real time — use generous timeouts.
- `ponging.html` exposes `window.__ponging` (`state`, `match`, `paddles` = `{bottom, top}` x, `puck`, `startMatch(vs)` — `true` = two players on one screen, `setLevel(lv)` (1–16), `setPuck(x, y, vx, vy)`, `scorePoint(mine)`,
  `endMatch(won)`, `toMenu()`, `openShop()`, `buy(kind, id)` (kind = theme|rim|paddle|puck|trail|pop), `owns(kind, id)`, `addCoins(n)`, `claimGift()`, `LEVELS`, `KINDS`, `POWERS`, `spawnBubble(id, x, y)`, `givePower(id, 'bottom'|'top')`, `powers` = both sides' effects + bubbles + bonus-puck count). Set `state.powers = false` for a match with no random bubbles.
  `state.side = true` before `startMatch` turns the field 90° (bottom player → left, top → right); every hook still uses the unturned coordinates, and `field` = `{w, h, side}`. `tick(dt)` steps the game by hand for fast simulations.
  A fresh profile asks for your name first; seed `emmy.ponging.save.v1` with `{"name":"Emmy"}` to skip it (add `"coins": 500` to shop freely). In vs mode ← → only moves the top paddle and A/D only the bottom;
  keyboard paddles accelerate, so hold keys ~0.4 s before asserting positions. It's a 2D canvas game: launch Playwright *without* the SwiftShader GL flags or screenshots can time out.
- Clawmania and Card Catastrophe have a 👕 button that opens the shared look mirror (`src/lookmirror.js`, `openLookMirror({onChange})`); it edits `emmy.pets.avatar`, the same look Pet Pals uses.
- `game.html` opens the character picker over everything on a fresh profile; click
  `.avatar-opt` first or later clicks get intercepted.
- Seed or inspect progress through `localStorage` — every key is namespaced `emmy.*`
  (`emmy.fidget.save.v2`, `emmy.arcade.save.v2.<mode>`, `emmy.arcade.mode`,
  `emmy.arcade.avatar`, `emmy.dumpling.save.v1`, `emmy.dumpling.avatar`, `emmy.dumpling.music`, `emmy.blindbag.save.v1`, `emmy.blindbag.avatar`, `emmy.blindbag.voices`, `emmy.blindbag.voicepref`, `emmy.blindbag.music`, `emmy.pizza.save.v1`, `emmy.pizza.avatar`, `emmy.pizza.music`, `emmy.pets.save.v1`, `emmy.pets.avatar`, `emmy.pets.music`, `emmy.claw.save.v1`, `emmy.claw.music`, `emmy.ponging.save.v1`, `emmy.cards.save.v1`, `emmy.cards.music`, plus `emmy.muted` / `emmy.music` / `emmy.meterHidden` / `emmy.no3d`).
- Kill the preview server when finished (`netstat -ano | grep :4173`, then `taskkill //F //PID <pid>`).

## Conventions

- No frameworks. Plain ES modules bundled by Vite; Three.js is the only runtime dependency.
- Match the surrounding style: dense one-line helpers in the arcade code, section banner
  comments, kid-friendly copy in every string the player sees.
- Destructive actions in the UI (anything that erases progress) must ask for confirmation
  first, in-page — never `confirm()`/`alert()`.
- Pushing to `main` auto-deploys to GitHub Pages, so build before you push.
