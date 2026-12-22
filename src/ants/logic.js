// ==========================================================================
//  Ants Eat Pixel Art — pure, deterministic game rules. No DOM, no canvas,
//  no animation: a level can be tested for solvability on its own.
//
//  The board is a grid of color indices (-1 = empty/background). A pixel is
//  ACCESSIBLE when at least one of its 4 neighbors is empty or off-grid —
//  ants can only eat pixels exposed on the outer edge of the picture, so
//  clearing one color exposes the ones hidden underneath it.
//
//  THE COMMITMENT: there are only four spots. Tapping a colony commits it to
//  a spot for good — no taking it back. The spot frees up only when that
//  color is FULLY eaten. Pick the right order or fill all four spots with
//  stalled colonies and the picnic is over.
// ==========================================================================

export const SLOTS = 4;

// Build a fresh game state from a level definition (see levels.js).
export function makeGame(level) {
  const rows = level.art.length, cols = level.art[0].length;
  const chars = Object.keys(level.palette);
  const colorOf = {}; chars.forEach((ch, i) => { colorOf[ch] = i; });
  const grid = new Int8Array(cols * rows).fill(-1);
  const total = chars.map(() => 0);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const ch = level.art[r][c];
    if (ch !== "." && ch !== undefined && ch in colorOf) { grid[r * cols + c] = colorOf[ch]; total[colorOf[ch]]++; }
  }
  return {
    level, cols, rows, grid,
    colors: chars.map((ch) => level.palette[ch]),
    total, remaining: Int16Array.from(total), // Int8 would overflow past 127 px/color
    eaten: 0, pixels: total.reduce((a, b) => a + b, 0),
    slots: new Array(SLOTS).fill(null), // colony index per slot, null = free
  };
}

export const at = (g, c, r) => (c < 0 || r < 0 || c >= g.cols || r >= g.rows) ? -1 : g.grid[r * g.cols + c];

// A pixel is exposed when any 4-neighbor is empty or off the grid.
export function accessible(g, c, r) {
  const i = r * g.cols + c;
  if (g.grid[i] === -1) return false;
  return at(g, c - 1, r) === -1 || at(g, c + 1, r) === -1 || at(g, c, r - 1) === -1 || at(g, c, r + 1) === -1;
}

// How many pixels of `ci` are currently exposed (what a colony can eat right now).
export function reachableCount(g, ci) {
  let n = 0;
  for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
    const i = r * g.cols + c;
    if (g.grid[i] === ci && accessible(g, c, r)) n++;
  }
  return n;
}

// True when a colony has pixels left but none of them are exposed.
export function stalled(g, ci) { return g.remaining[ci] > 0 && reachableCount(g, ci) === 0; }

export function deployedAt(g, ci) { return g.slots.indexOf(ci); }

// Put a colony in a free slot. Returns the slot index, or -1 if full/already out/done.
export function deploy(g, ci) {
  if (g.remaining[ci] === 0 || g.slots.includes(ci)) return -1;
  const s = g.slots.indexOf(null);
  if (s === -1) return -1;
  g.slots[s] = ci;
  return s;
}

// A committed colony's spot frees up the moment its color is fully eaten.
export function settle(g) {
  for (let s = 0; s < g.slots.length; s++) {
    const ci = g.slots[s];
    if (ci !== null && g.remaining[ci] === 0) g.slots[s] = null;
  }
}

// Eat one pixel. Returns true if it happened.
export function eatPixel(g, c, r) {
  const i = r * g.cols + c;
  const col = g.grid[i];
  if (col === -1) return false;
  g.grid[i] = -1;
  g.remaining[col]--;
  g.eaten++;
  settle(g);
  return true;
}

export const isWon = (g) => g.eaten >= g.pixels;

// Lose: all four slots are held by colonies that cannot reach any pixel.
export function isLost(g) {
  if (isWon(g)) return false;
  return g.slots.every((ci) => ci !== null && stalled(g, ci));
}

// A rough solvability probe that plays by the commitment rules: committed
// colonies keep munching whenever a path is open, and the greedy picker
// deploys whichever undeployed colony has the most reachable pixels. Used by
// the dev test hook — if this wins, a human can too.
export function greedySolve(level) {
  const g = makeGame(level);
  let guard = g.pixels * 4;
  const eatAll = (ci) => {
    let ate = true;
    while (ate) {
      ate = false;
      for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
        const i = r * g.cols + c;
        if (g.grid[i] === ci && accessible(g, c, r)) { eatPixel(g, c, r); ate = true; }
      }
    }
  };
  while (!isWon(g) && guard-- > 0) {
    for (const ci of g.slots) if (ci !== null) eatAll(ci); // committed crews keep going
    let best = -1, bn = 0;
    for (let ci = 0; ci < g.colors.length; ci++) {
      if (g.remaining[ci] === 0 || g.slots.includes(ci)) continue;
      const n = reachableCount(g, ci);
      if (n > bn) { bn = n; best = ci; }
    }
    if (best === -1 || deploy(g, best) === -1) break; // nothing open, or no free spot → stuck
    eatAll(best);
  }
  return isWon(g);
}
