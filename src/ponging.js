// ==========================================================================
//  🏓 Emmy's Ponging 'Round — classic pong, decked out your way!
//
//  Play a bot across 16 difficulty levels (Tiny Tap → Legend), first to
//  3/5/7/9/11 points, or a friend on the same screen. Score points to earn
//  🪙 coins and spend them in the 🛍️ Shop on new themes, rims, paddles,
//  pucks, puck trails and score pops (the original styles stay free).
//  Controls: mouse / finger drag / ← → keys / A & D (two players: bottom =
//  A/D + mouse, top = ← →, and each kid can steer with a finger on their
//  own half of an iPad at the same time). Esc pauses.
//  🫧 Power-up bubbles float mid-field (src/ponging/powers.js); bounce the
//  puck through one to get its power. They can be switched off in the menu.
//  🔄 The field can be turned 90°: paddles top & bottom, or left & right.
// ==========================================================================
import "./nozoom.js"; // first: no accidental Safari zoom
import { THEMES, RIMS, PADDLES, PUCKS, TRAILS, POPS, LEVELS, OLD_LEVELS, themeById, rimById, paddleById, puckById, trailById, popById, previewCanvas, rnd, clamp, pick } from "./ponging/catalog.js";
import { POWERS, powerById, rollPower, drawBubble, drawIcon, drawNet, BUBBLE_R, BUBBLE_LIFE, MAX_BUBBLES, POWER_COINS, BOT_POWERS_FROM } from "./ponging/powers.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const KEY = "emmy.ponging.save.v1";
const WIN_FLASH = 0.9; // seconds of celebration after a point
const GIFT_MS = 3 * 60 * 60 * 1000, GIFT_COINS = 15; // a free coin gift every 3 hours
const KEY_TOP = 680, KEY_ACC = 9, KEY_STOP = 34; // keyboard paddles glide: top speed px/s, speed-up & slow-down snappiness

// --------------------------------------------------------------------------
//  Sound — tiny Web Audio blips, sharing the global mute flag
// --------------------------------------------------------------------------
let audioCtx = null;
let muted = localStorage.getItem("emmy.muted") === "1";
function ac() { if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)(); if (audioCtx.state === "suspended") audioCtx.resume(); return audioCtx; }
function tone(freq, dur = 0.1, { type = "sine", vol = 0.16, when = 0, slideTo = null } = {}) {
  if (muted) return;
  try {
    const ctx = ac(); const t0 = ctx.currentTime + when; const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(Math.max(20, freq), t0); if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0); gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination); osc.start(t0); osc.stop(t0 + dur + 0.02);
  } catch {}
}
const SFX = {
  paddle: () => tone(520, 0.07, { type: "triangle", vol: 0.16 }),
  wall:   () => tone(340, 0.06, { type: "triangle", vol: 0.12 }),
  score:  () => { [523, 659, 784].forEach((f, i) => tone(f, 0.14, { type: "triangle", vol: 0.18, when: i * 0.07 })); },
  oops:   () => tone(300, 0.22, { type: "sine", vol: 0.15, slideTo: 150 }),
  win:    () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.2, { type: "triangle", vol: 0.2, when: i * 0.09 })); },
  lose:   () => { [392, 330, 262].forEach((f, i) => tone(f, 0.22, { type: "sine", vol: 0.15, when: i * 0.14 })); },
  power:  () => { [659, 880, 1175].forEach((f, i) => tone(f, 0.13, { type: "triangle", vol: 0.16, when: i * 0.05 })); },
  net:    () => tone(440, 0.25, { type: "triangle", vol: 0.16, slideTo: 880 }),
  tap:    () => tone(700, 0.05, { type: "square", vol: 0.1 }),
};

// --------------------------------------------------------------------------
//  Save — name + style picks + wins per level + coins & shop buys
// --------------------------------------------------------------------------
function fresh() { return { v: 1, lvl16: true, name: "", p2: "", theme: "galaxy", rim: "neon", paddle: "classic", puck: "sun", trail: "glow", pop: "sparks", level: 3, wins: {}, streak: 0, bestStreak: 0, coins: 20, owned: [], fresh: [], giftAt: 0, powers: true, side: false }; }
// saves from the 8-level days: old level n now lives at OLD_LEVELS[n], wins move with it
function migrate(s) {
  if (s.lvl16 || (s.level == null && !s.wins)) return { ...s, lvl16: true };
  const wins = {}; for (const [k, n] of Object.entries(s.wins || {})) { const nl = OLD_LEVELS[+k]; if (nl) wins[nl] = n; }
  return { ...s, wins, level: OLD_LEVELS[clamp(+s.level || 3, 1, 8)], lvl16: true };
}
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && (s.v ?? 1) === 1) { const m = { ...fresh(), ...migrate(s), v: 1 }; if (!Array.isArray(m.owned)) m.owned = []; if (!Array.isArray(m.fresh)) m.fresh = []; m.coins = Math.max(0, +m.coins || 0); return m; } } catch {} return fresh(); }
let S = load(), saveT = 0;
function saveNow() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
function save() { clearTimeout(saveT); saveT = setTimeout(saveNow, 250); }
addEventListener("pagehide", saveNow); document.addEventListener("visibilitychange", () => document.hidden && saveNow());

// --------------------------------------------------------------------------
//  Canvas & layout — the field is FW×FH on screen, letterboxed to fit. The
//  game itself always thinks "paddles slide along x, you're at the bottom"
//  on a PONGW×PONGH field; turned sideways that field is 600×900 and gets
//  rotated a quarter turn as it's drawn (bottom → left, top → right).
// --------------------------------------------------------------------------
const view = $("view"), g = view.getContext("2d");
const FW = 900, FH = 600; // on-screen field (scaled to fit)
let PONGW = FW, PONGH = FH, side = false; // logical field size; side = turned 90°
// sideways the puck has further to go but less wall to aim at — these keep rallies about as long as usual
const SIDE_PACE = 1.8, SIDE_PW = 64, SIDE_BOT = 0.85; // puck speed ×, paddle width, bot paddle speed ×
const pace = (v) => (side ? v * SIDE_PACE : v);
const at = (x, y) => (side ? [PONGH - y, x] : [x, y]); // logical spot → on-screen field spot
const moveTo = (x, y) => g.translate(...at(x, y)), turn = () => { if (side) g.rotate(Math.PI / 2); };
let vw = 0, vh = 0, scale = 1, ox = 0, oy = 0, dpr = 1;
function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  vw = innerWidth; vh = innerHeight;
  view.width = Math.round(vw * dpr); view.height = Math.round(vh * dpr);
  scale = Math.min(vw / FW, vh / FH); ox = (vw - FW * scale) / 2; oy = (vh - FH * scale) / 2;
}
addEventListener("resize", resize); resize();

// --------------------------------------------------------------------------
//  Match state
// --------------------------------------------------------------------------
const PW = 96, PH = 16, PR = 14; // paddle width×height, puck radius (logical px) — paddles slide side to side
let playing = false, paused = false, over = false, vsMode = false;
let you = 0, bot = 0, firstTo = 7, level = LEVELS[2];
let serveDir = 1, serveT = 0, flashT = 0, flashMsg = "", shakeT = 0, matchCoins = 0;
const me = { x: PONGW / 2, y: PONGH - 40, vx: 0 };
const ai = { x: PONGW / 2, y: 40, vx: 0, target: PONGW / 2, think: 0 }; // in vs mode this is player 2 (top)
const puck = { x: PONGW / 2, y: PONGH / 2, vx: 0, vy: 0, speed: 0 };
const trail = []; // puck after-glow trail samples
const parts = []; // celebration particles
let tGlobal = 0;
// power-ups: each side carries its own effects (timers in seconds, or a one-time true/false)
const BIG = 1.6, BUDDY_W = 64, BUDDY_H = 12, BUDDY_GAP = 62, SLOW = 0.6, ZOOM = 1.35, NET_Y = 12;
const padW = () => (side ? SIDE_PW : PW);
const noPowers = () => ({ big: 0, slow: 0, buddy: 0, shield: false, zoom: false });
const bubbles = [], extras = [], floats = []; // floating bubbles, bonus pucks, little "you got it!" labels
let bubbleT = 4;
me.w = ai.w = PW; me.fx = noPowers(); ai.fx = noPowers(); me.bx = ai.bx = PONGW / 2;
function clearPowers() { bubbles.length = extras.length = floats.length = 0; bubbleT = 4; for (const p of [me, ai]) { p.fx = noPowers(); p.w = padW(); } }

function orient() { side = !!S.side; PONGW = side ? FH : FW; PONGH = side ? FW : FH; me.y = PONGH - 40; ai.y = 40; }
function resetPuck(dir) {
  puck.x = PONGW / 2; puck.y = PONGH / 2; puck.speed = pace(vsMode ? 360 : level.puck); // easy levels serve slower
  const a = rnd(-0.5, 0.5); // mostly horizontal-ish serve
  puck.vx = Math.sin(a) * puck.speed; puck.vy = Math.cos(a) * puck.speed * dir;
  puck.last = null; puck.boost = 1; extras.length = 0; // bonus pucks only last for one rally
  serveDir = dir; trail.length = 0;
}
function startMatch(vs = false) {
  vsMode = vs; orient();
  level = LEVELS[clamp(S.level, 1, LEVELS.length) - 1]; firstTo = vs ? 7 : level.first;
  you = 0; bot = 0; over = false; paused = false; playing = true; matchCoins = 0;
  me.x = PONGW / 2; ai.x = PONGW / 2; me.vx = ai.vx = 0; ai.target = PONGW / 2; ai.think = 0; ptrs.clear(); keys.clear(); clearPowers();
  resetPuck(Math.random() < 0.5 ? 1 : -1); serveT = 0.9; flashT = 0; parts.length = 0;
  $("menu").style.display = "none"; $("hud").classList.add("show");
  $("vsNames").classList.toggle("show", vs);
  if (vs) { const n1 = S.name || "Player 1", n2 = S.p2 || "Player 2"; $("vsName1").textContent = side ? `⬅️ ${n1}` : `⬆️ ${n2}`; $("vsName2").textContent = side ? `➡️ ${n2}` : `⬇️ ${n1}`; }
  scorePill(); coinPill(); tip(`First to ${firstTo}! ${hintText()}`);
}
function hintText() { if (side) return vsMode ? "⬅️ Left: W / S, mouse or finger · ➡️ Right: ↑ ↓ or finger" : "Steer up and down with your mouse, finger, ↑ ↓ or W / S!"; return vsMode ? "⬇️ Bottom: A / D, mouse or finger · ⬆️ Top: ← → or finger" : "Steer with your mouse, finger, ← → or A / D!"; }
function endMatch(won) {
  if (over) return; // only ever counts once — no double wins from queued timeouts
  over = true; playing = false;
  $("vsNames").classList.remove("show");
  let firstStar = false, bonus = 0;
  if (!vsMode) { // bot matches count toward streaks & wins; vs mode is just for fun
    if (won) { firstStar = !S.wins[level.lv]; S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak); S.wins[level.lv] = (S.wins[level.lv] || 0) + 1; bonus = winBonus(level.lv) + (firstStar ? STAR_BONUS : 0); }
    else { S.streak = 0; bonus = 2; } // a little something for playing
  } else bonus = 5; // a fun two-player match fills the shared piggy bank a bit
  addCoins(bonus); matchCoins += bonus;
  save(); renderMenuStats();
  const coinLine = `<br><b class="coinline">🪙 +${matchCoins} coins${firstStar ? " · ⭐ new star!" : ""}</b>`;
  const n1 = S.name || "Player 1", n2 = S.p2 || "Player 2";
  if (vsMode) {
    $("overEmoji").textContent = pick(["🏆", "🎉", "🌟", "😄"]);
    $("overTitle").textContent = won ? `${n1} wins!` : `${n2} wins!`; // you = bottom player 1
    $("overSub").innerHTML = `What a match — ${esc(n1)} ${you}, ${esc(n2)} ${bot}! Great ponging, you two! Rematch?${coinLine}`;
    SFX.win(); celebrate(); openModal("overModal"); return;
  }
  $("overEmoji").textContent = won ? pick(["🏆", "🎉", "🌟", "😄"]) : "💜";
  $("overTitle").textContent = won ? (firstStar ? `Level ${level.lv} beaten! ⭐` : S.streak >= 3 ? `${S.streak} wins in a row!` : "You win!") : "Great game!";
  $("overSub").innerHTML = (won
    ? `You beat the ${level.name} bot ${you}–${bot}! ${S.name ? `${esc(S.name)}, you're` : "You're"} a ponging star. 🔥 streak: ${S.streak}`
    : `The ${level.name} bot got you ${you}–${bot}. So close — every rally makes you stronger! Want a rematch?`) + coinLine;
  (won ? SFX.win : SFX.lose)(); if (won) celebrate();
  openModal("overModal");
}
const winBonus = (lv) => 4 + lv * 2, STAR_BONUS = 10; // coins for a win (lv1 6 → lv16 36) + first-ever win on a level
function scorePoint(mine, bonus = null) { // bonus = the bonus puck that scored (the rally keeps going)
  if (over) return; // match already decided — stop scoring & sounds
  const pop = popById(S.pop), px = (bonus || puck).x;
  if (mine) { you++; flashMsg = vsMode ? `Point for ${S.name || "Player 1"}! 🎉` : pick(["Point for you! 🎉", "What a bounce! ✨", `Nice one, ${S.name || "friend"}!`]); SFX.score(); burst(px, 0, "#ffd23f", pop);
    if (!vsMode) { addCoins(1); matchCoins++; } }
  else { bot++; flashMsg = vsMode ? `Point for ${S.p2 || "Player 2"}! 🎉` : pick(["So close — next one's yours!", "Ooh, sneaky bot!", "Almost had it!"]); SFX.oops(); burst(px, PONGH, "#6ec6ff", vsMode ? pop : POPS[0]); if (!vsMode) shakeT = 0.25; }
  scorePill(); flashT = WIN_FLASH;
  if (you >= firstTo || bot >= firstTo) { endMatch(you > bot); return; } // last shot wins right away
  if (bonus) return;
  resetPuck(mine ? -1 : 1); serveT = 0.9;
}
function scorePill() { $("scorePill").textContent = vsMode && !side ? `${bot} — ${you}` : `${you} — ${bot}`; }
let tipT = 0;
function tip(s) { $("hint").textContent = s; tipT = vsMode ? 999 : 4; }
function coinPill() { for (const id of ["coinPill", "menuCoins"]) { const el = $(id); el.textContent = `🪙 ${S.coins}`; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); } }
function addCoins(n) { if (!n) return; S.coins += n; save(); coinPill(); }

// --------------------------------------------------------------------------
//  Input — pointer (mouse/touch), keyboard. Pointer maps screen → field.
// --------------------------------------------------------------------------
//  Two players: the mouse is always player 1 (bottom). Each finger belongs to
//  the half of the field it first touched (top = player 2, bottom = player 1),
//  tracked by pointerId so two kids can steer at once on one iPad.
const keys = new Set();
const L1 = ["a", "A"], R1 = ["d", "D"], LA = ["ArrowLeft"], RA = ["ArrowRight"];
const SIDE_KEYS = { w: "a", W: "a", s: "d", S: "d", ArrowUp: "ArrowLeft", ArrowDown: "ArrowRight" }; // sideways, up & down work like left & right
const keyOf = (e) => SIDE_KEYS[e.key] || e.key, notMine = (e) => !side && e.key in SIDE_KEYS;
const keyDir = (l, r) => (l.some((k) => keys.has(k)) ? -1 : 0) + (r.some((k) => keys.has(k)) ? 1 : 0);
function pointerTo(e) { const sx = (e.clientX - ox) / scale, sy = (e.clientY - oy) / scale; return { x: clamp(side ? sy : sx, 0, PONGW), y: clamp(side ? PONGH - sx : sy, 0, PONGH) }; }
const ptrs = new Map(); // pointerId → "p1" | "p2"
const live = () => playing && !paused && !over;
const edge = (x, p = me) => clamp(x, p.w / 2 + 8, PONGW - p.w / 2 - 8);
function steer(who, x) { const p = who === "p2" ? ai : me; p.x = edge(x, p); p.vx = 0; }
view.addEventListener("pointerdown", (e) => { if (!live()) return; const p = pointerTo(e);
  const who = vsMode && e.pointerType !== "mouse" && p.y < PONGH / 2 ? "p2" : "p1"; ptrs.set(e.pointerId, who); steer(who, p.x); ac(); });
addEventListener("pointermove", (e) => { if (!live()) return; let who = ptrs.get(e.pointerId);
  if (!who) { if (e.pointerType !== "mouse") return; who = "p1"; } // a hovering mouse steers player 1
  steer(who, pointerTo(e).x); });
for (const ev of ["pointerup", "pointercancel"]) addEventListener(ev, (e) => ptrs.delete(e.pointerId));
addEventListener("keydown", (e) => {
  if (e.target && e.target.tagName === "INPUT") return; // typing a name, not steering
  if (e.key === "Escape" && playing && !over) { paused ? resume() : pause(); return; }
  if (notMine(e)) return;
  keys.add(keyOf(e));
  if ([...L1, ...R1, ...LA, ...RA].includes(keyOf(e))) { e.preventDefault(); ac(); }
});
addEventListener("keyup", (e) => keys.delete(keyOf(e)));
addEventListener("blur", () => keys.clear()); // no runaway paddles after switching windows
// keyboard paddles glide: speed builds up smoothly (tiny taps = tiny nudges) and stops quickly
function glide(p, dir, dt) { p.vx += (dir * KEY_TOP - p.vx) * Math.min(1, dt * (dir ? KEY_ACC : KEY_STOP)); if (!dir && Math.abs(p.vx) < 5) p.vx = 0; if (p.vx) p.x = edge(p.x + p.vx * dt, p); }

// --------------------------------------------------------------------------
//  Simulation
// --------------------------------------------------------------------------
function burst(x, y, color, style = POPS[0]) { const cols = style.colors || [color]; const n = style === POPS[0] ? 26 : 22;
  for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2), s = rnd(80, 340); parts.push({ x, y: clamp(y, 10, PONGH - 10), vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: rnd(0.4, 0.9) * (style === POPS[0] ? 1 : 1.5), color: cols[i % cols.length], size: rnd(3, 7), spin: rnd(0, 6), vspin: rnd(-8, 8), i, style }); } }

// ---------- power-ups ----------
const foe = (p) => (p === me ? ai : me);
const toward = (q, p) => (p === me ? q.vy > 0 : q.vy < 0); // is this puck heading to that player?
const canPop = (p, pw) => p === me || vsMode || (level.lv >= BOT_POWERS_FROM && pw.id !== "coins"); // the bot has no piggy bank
// the approaching puck that gets to height y first (bonus pucks can't cost their owner a point, so those can drift by)
function incoming(p, y) { let best = null, bt = Infinity; for (const q of [puck, ...extras]) { if (!toward(q, p) || q.owner === p) continue; const t = (y - q.y) / q.vy; if (t > 0 && t < bt) { bt = t; best = q; } } return best; }
function givePower(id, p, x = p.x, y = PONGH / 2) {
  const pw = powerById(id); if (!pw) return;
  if (pw.secs) { if (id === "buddy" && !p.fx.buddy) p.bx = p.x; p.fx[id] = pw.secs; }
  else if (id === "twin") { const s = pace(vsMode ? 360 : level.puck) * 0.9, a = rnd(-0.7, 0.7); extras.push({ x, y, speed: s, vx: Math.sin(a) * s, vy: Math.cos(a) * s * (p === me ? -1 : 1), last: p, boost: 1, owner: p }); }
  else if (id === "coins") { addCoins(POWER_COINS); matchCoins += POWER_COINS; }
  else p.fx[id] = true;
  const who = vsMode ? `${p === me ? S.name || "Player 1" : S.p2 || "Player 2"}: ` : p === me ? "" : "Bot: ";
  const [fx, fy] = at(x, y); floats.push({ x: clamp(fx, 200, FW - 200), y: fy, t: 1.5, text: `${pw.icon} ${who}${pw.name}!`, color: pw.color }); SFX.power();
}
function spawnBubble(pw = rollPower(), x = null, y = null) {
  for (let i = 0; x == null && i < 12; i++) { const nx = rnd(120, PONGW - 120), ny = rnd(210, PONGH - 210); if ([puck, ...bubbles].every((o) => Math.hypot(o.x - nx, o.y - ny) > 110)) { x = nx; y = ny; } }
  if (x != null) bubbles.push({ pw, x, y, vx: rnd(18, 34) * (Math.random() < 0.5 ? -1 : 1), t: 0 });
}
function stepPowers(dt) {
  for (const p of [me, ai]) {
    for (const k of ["big", "slow", "buddy"]) p.fx[k] = Math.max(0, p.fx[k] - dt);
    if (p.fx.buddy) { const q = incoming(p, buddyY(p)), d = (q ? q.x : p.x) - p.bx; p.bx = clamp(p.bx + clamp(d, -330 * dt, 330 * dt), BUDDY_W / 2 + 8, PONGW - BUDDY_W / 2 - 8); }
  }
  if (!S.powers) return;
  bubbleT -= dt; if (bubbleT <= 0) { bubbleT = rnd(5, 8); if (bubbles.length < MAX_BUBBLES) spawnBubble(); }
  for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.t += dt; b.x += b.vx * dt; if (b.x < 70 || b.x > PONGW - 70) { b.x = clamp(b.x, 70, PONGW - 70); b.vx *= -1; } if (b.t > BUBBLE_LIFE) bubbles.splice(i, 1); }
}
const buddyY = (p) => p.y + (p === me ? -BUDDY_GAP : BUDDY_GAP);

function step(dt) {
  for (const p of [me, ai]) { p.w += (padW() * (p.fx.big ? BIG : 1) - p.w) * Math.min(1, dt * 10); p.x = edge(p.x, p); }
  // keyboard paddles (pointers set x directly above). Two players: bottom = A/D only, top = ← → only.
  glide(me, vsMode ? keyDir(L1, R1) : keyDir([...L1, ...LA], [...R1, ...RA]), dt);
  if (vsMode) glide(ai, keyDir(LA, RA), dt); // player 2 can line up during the serve too

  // serve countdown — puck sits still, then launches
  if (serveT > 0) { serveT -= dt; return; }
  stepPowers(dt);

  if (!vsMode) {
  // bot brain: re-decides every `lag` seconds, aims at the puck with error
  ai.think -= dt;
  if (ai.think <= 0) {
    ai.think = level.lag;
    const q = incoming(ai, ai.y);
    if (q) { // coming toward the bot — predict where it lands
      const t = (ai.y - q.y) / q.vy * level.react;
      let px = q.x + q.vx * Math.max(0, t);
      // fold the prediction into the field walls
      const span = PONGW - 2 * PR; px = ((px - PR) % (2 * span) + 2 * span) % (2 * span); if (px > span) px = 2 * span - px; px += PR;
      ai.target = px + rnd(-level.err, level.err);
    } else ai.target = PONGW / 2 + rnd(-40, 40); // drift back to center
  }
  const d = clamp(ai.target - ai.x, -1, 1) * Math.min(Math.abs(ai.target - ai.x), level.speed * (side ? SIDE_BOT : 1) * dt);
  ai.x = edge(ai.x + d, ai);
  }

  // bonus pucks first: they can score for their owner, but just float away past them
  for (const q of [...extras]) { if (!extras.includes(q)) continue; const out = movePuck(q, dt); if (!out) continue;
    extras.splice(extras.indexOf(q), 1); if (out !== q.owner) { scorePoint(q.owner === me, q); if (over) return; } }
  const out = movePuck(puck, dt);
  trail.push({ x: puck.x, y: puck.y, t: 0.35 }); if (trail.length > 24) trail.shift();
  // scoring
  if (out) scorePoint(out === ai);
}

// moves one puck in small hops (so speedy ones never skip a paddle); returns the player it slipped past, if any
function movePuck(q, dt) {
  const k = q.boost * ([me, ai].some((p) => p.fx.slow && toward(q, p)) ? SLOW : 1) * dt, n = Math.max(1, Math.ceil(Math.hypot(q.vx, q.vy) * k / 12));
  for (let i = 0; i < n; i++) {
    q.x += q.vx * k / n; q.y += q.vy * k / n;
    if (q.x < PR + 8) { q.x = PR + 8; q.vx = Math.abs(q.vx); SFX.wall(); }
    if (q.x > PONGW - PR - 8) { q.x = PONGW - PR - 8; q.vx = -Math.abs(q.vx); SFX.wall(); }
    for (const p of [me, ai]) {
      if (!toward(q, p)) continue;
      if (hit(q, p, p.x, p.y, p.w, PH) || (p.fx.buddy && hit(q, p, p.bx, buddyY(p), BUDDY_W, BUDDY_H))) break;
      if (p.fx.shield && q.owner !== p && (p === me ? q.y > PONGH - NET_Y - PR : q.y < NET_Y + PR)) { // the net gives it back, once
        p.fx.shield = false; q.vy *= -1; q.last = p; q.boost = 1; SFX.net(); burst(q.x, q.y, "#b18cff"); break; }
    }
    for (let j = bubbles.length - 1; j >= 0; j--) { const b = bubbles[j]; if (!q.last || !canPop(q.last, b.pw) || Math.hypot(b.x - q.x, b.y - q.y) > BUBBLE_R + PR) continue;
      bubbles.splice(j, 1); burst(b.x, b.y, b.pw.color); givePower(b.pw.id, q.last, b.x, b.y); }
    if (q.y < -PR * 2) return ai; if (q.y > PONGH + PR * 2) return me;
  }
  return null;
}
// paddle bounce — angle depends on where it hits, speed ramps up a bit
function hit(q, p, x, y, w, h) {
  const dx = q.x - x, up = p === me ? -1 : 1; if (Math.abs(dx) >= w / 2 + PR || Math.abs(q.y - y) >= h / 2 + PR) return false;
  q.speed = Math.min(pace(vsMode ? 760 : level.max), q.speed * 1.045 + pace(8));
  const ang = clamp(dx / (w / 2 + PR), -1, 1) * 1.05; // max ~60° deflection
  q.vx = Math.sin(ang) * q.speed; q.vy = up * Math.cos(ang) * q.speed; q.y = y + up * (h / 2 + PR + 1);
  q.last = p; q.boost = p.fx.zoom ? ZOOM : 1; if (p.fx.zoom) { p.fx.zoom = false; burst(q.x, q.y, "#ffb347"); }
  SFX.paddle(); burst(q.x, q.y, rimById(S.rim).rim); return true;
}

// --------------------------------------------------------------------------
//  Drawing
// --------------------------------------------------------------------------
function drawField(dt) {
  const theme = themeById(S.theme), rim = rimById(S.rim), pad = paddleById(S.paddle), puc = puckById(S.puck), trl = trailById(S.trail);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  // letterbox bars in the theme's darkest tone
  g.fillStyle = "#120826"; g.fillRect(0, 0, vw, vh);
  // shake a little when the bot scores (gentle, kid-friendly)
  if (shakeT > 0) { shakeT -= dt; g.translate(rnd(-4, 4) * shakeT * 4, rnd(-4, 4) * shakeT * 4); }
  g.translate(ox, oy); g.scale(scale, scale);

  // background theme (clipped to the field)
  g.save(); g.beginPath(); g.rect(0, 0, FW, FH); g.clip();
  theme.draw(g, FW, FH, tGlobal);

  // center line + circle in the rim color
  g.strokeStyle = rim.color; g.globalAlpha = 0.5; g.lineWidth = 4; g.setLineDash([16, 14]);
  g.beginPath(); g.moveTo(...at(0, PONGH / 2)); g.lineTo(...at(PONGW, PONGH / 2)); g.stroke(); g.setLineDash([]);
  g.beginPath(); g.arc(FW / 2, FH / 2, 70, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1;

  // puck trail
  trail.forEach((s, i) => { s.t -= dt; if (s.t <= 0) return; g.save(); g.globalAlpha = Math.min(1, s.t * 1.4); const [x, y] = at(s.x, s.y); trl.draw(g, { x, y, t: s.t }, i, tGlobal, puc.glow || rim.color); g.restore(); });
  g.globalAlpha = 1;

  // power-up bubbles + nets (behind the paddles and pucks)
  for (const b of bubbles) { g.save(); g.globalAlpha = clamp(Math.min(b.t * 3, (BUBBLE_LIFE - b.t) / 1.5), 0, 1); moveTo(b.x, b.y); g.translate(0, Math.sin(b.t * 1.6) * 5); drawBubble(g, b.pw, BUBBLE_R, tGlobal + b.x); g.restore(); }
  for (const p of [me, ai]) if (p.fx.shield) { g.save(); if (side) { g.translate(PONGH, 0); turn(); } drawNet(g, p === me ? PONGH - NET_Y : NET_Y, PONGW, tGlobal); g.restore(); }

  // paddles (bot uses the same style — it's a friendly mirror match)
  for (const p of [me, ai]) { g.save(); moveTo(p.x, p.y); turn(); pad.draw(g, p.w, PH, tGlobal); if (rim.id !== "none") rim.draw(g, p.w, PH, tGlobal); g.restore();
    if (p.fx.zoom) { g.save(); moveTo(p.x, p.y + (p === me ? -24 : 24)); drawIcon(g, "🚀", 22); g.restore(); }
    if (p.fx.buddy) { g.save(); g.globalAlpha = clamp(p.fx.buddy, 0, 1); moveTo(p.bx, buddyY(p)); turn(); pad.draw(g, BUDDY_W, BUDDY_H, tGlobal); g.restore(); } }
  if (side) { drawTimers(me, 92, FH - 68, 46); drawTimers(ai, FW - 92, FH - 68, -46); } else { drawTimers(me, FW - 32, FH - 118, -46); drawTimers(ai, FW - 32, 118, -46); }

  // bonus pucks wear a golden ring
  for (const q of extras) { g.save(); moveTo(q.x, q.y); g.strokeStyle = "#ffd23f"; g.lineWidth = 3; g.setLineDash([7, 5]); g.lineDashOffset = -tGlobal * 30; g.beginPath(); g.arc(0, 0, PR + 6, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); puc.draw(g, PR); g.restore(); }
  // puck
  g.save(); moveTo(puck.x, puck.y); if (puc.rainbow) g.rotate(tGlobal * 2); puc.draw(g, PR); g.restore();

  // particles
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t -= dt; if (p.t <= 0) { parts.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; if (side) p.vx += 260 * dt; else p.vy += 260 * dt; p.spin += p.vspin * dt; g.save(); g.globalAlpha = clamp(p.t * 2, 0, 1); g.fillStyle = p.color;
    moveTo(p.x, p.y); p.style.draw(g, p); g.restore(); }
  g.globalAlpha = 1;

  // "you got it!" labels
  g.font = "700 26px Fredoka, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.t -= dt; if (f.t <= 0) { floats.splice(i, 1); continue; } f.y -= 22 * dt; g.globalAlpha = clamp(f.t * 2, 0, 1); g.lineWidth = 6; g.lineJoin = "round"; g.strokeStyle = "#2a1a4e"; g.strokeText(f.text, f.x, f.y); g.fillStyle = f.color; g.fillText(f.text, f.x, f.y); }
  g.globalAlpha = 1;

  // serve countdown / point flash
  if (serveT > 0 && !over) { g.fillStyle = "#fff"; g.font = "900 64px Fredoka, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 12; g.fillText(Math.ceil(serveT), FW / 2, FH / 2 - 90); g.shadowBlur = 0; }
  if (flashT > 0) { flashT -= dt; g.globalAlpha = clamp(flashT * 2, 0, 1); g.fillStyle = "#fff"; g.font = "900 44px Fredoka, system-ui, sans-serif";
    g.textAlign = "center"; g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 12; g.fillText(flashMsg, FW / 2, FH / 2 - 90); g.shadowBlur = 0; g.globalAlpha = 1; }
  // level badge
  if (!vsMode) { g.font = "700 15px Fredoka, system-ui, sans-serif"; g.fillStyle = "rgba(255,255,255,.85)"; g.textAlign = "left"; g.shadowColor = "rgba(20,10,50,.85)"; g.shadowBlur = 4;
    g.fillText(`Level ${level.lv} · ${level.name} bot · first to ${firstTo}`, side ? 74 : 14, FH - (side ? 28 : 14)); g.shadowBlur = 0; }
  g.restore();
}

// little countdown rings near each player: which powers this player has, and how long they last
function drawTimers(p, x, y, gap) {
  for (const pw of POWERS) { if (!pw.secs || !p.fx[pw.id]) continue;
    g.save(); g.translate(x, y); g.fillStyle = "rgba(42,26,78,.6)"; g.beginPath(); g.arc(0, 0, 18, 0, Math.PI * 2); g.fill();
    g.strokeStyle = pw.color; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.arc(0, 0, 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p.fx[pw.id] / pw.secs); g.stroke(); drawIcon(g, pw.icon, 19); g.restore(); x += gap; }
}

// menu backdrop — the chosen theme drifts behind the menu buttons
function drawMenuBg() {
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  themeById(S.theme).draw(g, vw, vh, tGlobal);
}

// --------------------------------------------------------------------------
//  Main loop
// --------------------------------------------------------------------------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000); last = now; tGlobal += dt;
  if (tipT > 0) { tipT -= dt; if (tipT <= 0 && playing && !over) tip(`First to ${firstTo}! ${hintText()}`); }
  if (playing && !paused && !over) step(dt);
  drawField(dt); // the field stays visible behind the win/pause modals
  if (!playing && !modalOpen) drawMenuBg(); // menu backdrop only when no modal covers it
  requestAnimationFrame(frame);
}

// --------------------------------------------------------------------------
//  Menu — level picker + stats
// --------------------------------------------------------------------------
function renderLevels() {
  const row = $("lvlRow"); row.innerHTML = "";
  for (const L of LEVELS) {
    const won = S.wins[L.lv] || 0, b = document.createElement("button"); b.className = "lvlbtn" + (L.lv === S.level ? " sel" : "") + (won ? " won" : "");
    b.title = `${L.name} — ${L.desc}`;
    b.innerHTML = `${won ? `<span class="star">⭐</span>` : ""}<b>${L.lv}</b><small>${L.name}</small><i style="width:${Math.round(L.lv / LEVELS.length * 100)}%;background:hsl(${Math.round(140 - (L.lv - 1) * 9.3)},80%,50%)"></i>`;
    b.onclick = () => { S.level = L.lv; save(); renderLevels(); SFX.tap(); };
    row.appendChild(b);
  }
  const L = LEVELS[clamp(S.level, 1, LEVELS.length) - 1], won = S.wins[L.lv] || 0;
  $("lvlInfo").innerHTML = `<b>Level ${L.lv} · ${L.name}</b> — ${L.desc} · first to ${L.first}${won ? ` · ⭐ beaten ${won}×` : ""} · win = 🪙 ${winBonus(L.lv)}${won ? "" : ` + ⭐ ${STAR_BONUS}`}`;
}
function renderMenuStats() {
  const totalWins = Object.values(S.wins).reduce((a, b) => a + b, 0), stars = Object.keys(S.wins).filter((k) => S.wins[k] > 0).length;
  $("menuStats").textContent = `${S.name ? `${S.name} · ` : ""}${totalWins} wins · ⭐ ${stars}/${LEVELS.length} levels · best streak ${S.bestStreak} 🔥`;
  coinPill(); renderGift();
}

// --------------------------------------------------------------------------
//  🎁 Free gift — a few coins every 3 hours, just for coming back
// --------------------------------------------------------------------------
function giftLeft() { return Math.max(0, (S.giftAt || 0) - Date.now()); }
function renderGift() { const left = giftLeft(), b = $("giftBtn"); b.classList.toggle("ready", !left);
  b.textContent = left ? `🎁 Next gift in ${left > 3600000 ? `${Math.floor(left / 3600000)}h ` : ""}${Math.ceil(left % 3600000 / 60000)}m` : `🎁 Free gift! 🪙 ${GIFT_COINS}`; }
function claimGift() { if (giftLeft()) { toast("🎁 Your next gift is still wrapping — come back soon!"); SFX.tap(); return false; }
  S.giftAt = Date.now() + GIFT_MS; addCoins(GIFT_COINS); save(); renderGift(); SFX.win(); celebrate(14); toast(`🎁 Surprise! 🪙 +${GIFT_COINS} coins!`); return true; }
setInterval(() => { if (!playing) renderGift(); }, 20000);

// --------------------------------------------------------------------------
//  Style kinds — shared by Style It (what you own) and the Shop (what's for sale)
// --------------------------------------------------------------------------
const KINDS = [
  { id: "theme", label: "🌌 Theme", items: THEMES, key: "theme" },
  { id: "rim", label: "💫 Rim", items: RIMS, key: "rim" },
  { id: "paddle", label: "🏓 Paddle", items: PADDLES, key: "paddle" },
  { id: "puck", label: "⚪ Puck", items: PUCKS, key: "puck" },
  { id: "trail", label: "✨ Trail", items: TRAILS, key: "trail" },
  { id: "pop", label: "🎉 Score Pop", items: POPS, key: "pop" },
];
const kindById = (id) => KINDS.find((k) => k.id === id) || KINDS[0];
const ownKey = (kind, id) => `${kind}:${id}`;
const owns = (kind, item) => !item.price || S.owned.includes(ownKey(kind, item.id));
function equip(kind, item) { S[kindById(kind).key] = item.id; S.fresh = S.fresh.filter((k) => k !== ownKey(kind, item.id)); save(); }
function card(kind, item) {
  const c = document.createElement("div"); c.className = "card2";
  c.appendChild(previewCanvas(kind, item, tGlobal));
  const b = document.createElement("b"); b.textContent = item.name; c.appendChild(b);
  const s = document.createElement("small"); s.textContent = item.desc; c.appendChild(s);
  return c;
}

// --------------------------------------------------------------------------
//  Style It — tabbed picker of everything you own, with live preview cards
// --------------------------------------------------------------------------
let styleTab = "theme";
function renderStyle() {
  const tabs = $("styleTabs"); tabs.innerHTML = "";
  for (const t of KINDS) {
    const b = document.createElement("button"); b.className = "tab" + (t.id === styleTab ? " on" : ""); b.textContent = t.label;
    if (S.fresh.some((k) => k.startsWith(t.id + ":"))) b.classList.add("hasnew");
    b.onclick = () => { styleTab = t.id; renderStyle(); SFX.tap(); }; tabs.appendChild(b);
  }
  const tab = kindById(styleTab), grid = $("styleGrid"); grid.innerHTML = "";
  for (const item of tab.items.filter((it) => owns(tab.id, it))) {
    const c = card(tab.id, item); if (S[tab.key] === item.id) c.classList.add("on");
    if (S.fresh.includes(ownKey(tab.id, item.id))) { const n = document.createElement("span"); n.className = "newtag"; n.textContent = "NEW ✨"; c.appendChild(n); }
    c.onclick = () => { equip(tab.id, item); renderStyle(); SFX.tap(); toast(`✨ ${item.name}!`); };
    grid.appendChild(c);
  }
  const more = tab.items.filter((it) => !owns(tab.id, it)).length;
  if (more) { const c = document.createElement("div"); c.className = "card2 morecard"; c.innerHTML = `<div class="big">🛍️</div><b>${more} more in the Shop!</b><small>Earn 🪙 coins by scoring points</small>`;
    c.onclick = () => { shopTab = tab.id; closeModal(); openShop(); }; grid.appendChild(c); }
}

// --------------------------------------------------------------------------
//  🫧 Power-ups — what each bubble does, plus the on/off switch
// --------------------------------------------------------------------------
function renderPowers() {
  $("powerBtn").textContent = `🫧 Power-ups: ${S.powers ? "On" : "Off"}`; $("powerToggle").textContent = S.powers ? "✓ Power-ups are on" : "Power-ups are off — turn on";
  $("powerToggle").className = `act ${S.powers ? "b-mint" : "b-white"}`;
  $("powerGrid").innerHTML = POWERS.map((p) => `<div class="card2 pcard"><div class="pbub" style="--pc:${p.color}">${p.icon}</div><b>${p.name}</b><small>${p.desc}${p.secs ? ` · ${p.secs}s` : ""}</small></div>`).join("");
}
$("powerBtn").onclick = () => { SFX.tap(); renderPowers(); openModal("powerModal"); };
$("powerToggle").onclick = () => { S.powers = !S.powers; save(); renderPowers(); SFX.tap(); };

// 🔄 turn the whole field a quarter turn (picked on the menu, used from the next match on)
function renderTurn() { $("turnBtn").textContent = `🔄 Paddles: ${S.side ? "Left & Right" : "Top & Bottom"}`; }
$("turnBtn").onclick = () => { S.side = !S.side; save(); renderTurn(); SFX.tap(); };

// --------------------------------------------------------------------------
//  🛍️ Shop — spend coins on new styles. Buying never takes anything away.
// --------------------------------------------------------------------------
let shopTab = "theme";
function openShop() { SFX.tap(); renderShop(); openModal("shopModal"); }
function renderShop() {
  $("shopCoins").textContent = `🪙 ${S.coins}`;
  const tabs = $("shopTabs"); tabs.innerHTML = "";
  for (const t of KINDS) {
    const forSale = t.items.filter((it) => it.price), got = forSale.filter((it) => owns(t.id, it)).length;
    const b = document.createElement("button"); b.className = "tab" + (t.id === shopTab ? " on" : ""); b.textContent = `${t.label} ${got}/${forSale.length}`;
    b.onclick = () => { shopTab = t.id; renderShop(); SFX.tap(); }; tabs.appendChild(b);
  }
  const tab = kindById(shopTab), grid = $("shopGrid"); grid.innerHTML = "";
  for (const item of tab.items.filter((it) => it.price)) {
    const c = card(tab.id, item), mine = owns(tab.id, item), using = S[tab.key] === item.id;
    const btn = document.createElement("button"); btn.className = "buy" + (mine ? " owned" : S.coins < item.price ? " short" : "");
    btn.textContent = using ? "✓ Using it" : mine ? "Use it" : `🪙 ${item.price}`; c.appendChild(btn);
    if (using) c.classList.add("on");
    c.onclick = () => { if (mine) { equip(tab.id, item); renderShop(); SFX.tap(); toast(`✨ ${item.name}!`); } else if (buy(tab.id, item.id)) c.classList.add("sparkle"); };
    grid.appendChild(c);
  }
}
function buy(kind, id) {
  const k = kindById(kind), item = k.items.find((it) => it.id === id); if (!item) return false;
  if (owns(kind, item)) { equip(kind, item); renderShop(); return true; }
  if (S.coins < item.price) { SFX.tap(); toast(`Almost! You need 🪙 ${item.price - S.coins} more — a match or two will get you there!`); return false; }
  S.coins -= item.price; S.owned.push(ownKey(kind, id)); S.fresh.push(ownKey(kind, id)); S[k.key] = id; save(); coinPill();
  SFX.win(); celebrate(18); toast(`✨ ${item.name} is yours! You're using it now.`); renderShop(); return true;
}

// --------------------------------------------------------------------------
//  Confetti — a little party over everything for wins, gifts & new things
// --------------------------------------------------------------------------
function celebrate(n = 40) {
  const box = $("confetti"), pop = popById(S.pop), emo = { hearts: "💖", stars: "⭐", snow: "❄️", feathers: "🪶", chicks: "🐣" }[pop.id];
  for (let i = 0; i < n; i++) { const d = document.createElement("i"); d.style.left = `${rnd(0, 100)}vw`; d.style.animationDelay = `${rnd(0, 0.6)}s`; d.style.animationDuration = `${rnd(1.6, 2.8)}s`;
    if (emo && i % 2) { d.textContent = emo; d.className = "emo"; } else d.style.background = pick(["#ff5d8f", "#ffd23f", "#7cffb0", "#6ec6ff", "#b18cff", "#ffb347"]);
    box.appendChild(d); setTimeout(() => d.remove(), 3600); }
}

// --------------------------------------------------------------------------
//  Modals & buttons
// --------------------------------------------------------------------------
let modalOpen = null;
function openModal(id) { $(id).classList.add("show"); modalOpen = id; }
function closeModal() { if (!modalOpen) return; $(modalOpen).classList.remove("show"); modalOpen = null; }
// closing Shop / Style It mid-match brings back the pause or match-over card instead of a frozen field
function dismiss() { const was = modalOpen; if (was === "pauseModal") { resume(); return; } closeModal();
  if (!$("hud").classList.contains("show") || was === "overModal" || was === "nameModal") return; if (over) openModal("overModal"); else if (paused) openModal("pauseModal"); }
document.querySelectorAll("[data-close]").forEach((b) => (b.onclick = dismiss));
document.querySelectorAll(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m && m.id !== "nameModal" && m.id !== "overModal") dismiss(); }));

let toastT = 0;
function toast(s) { $("toast").textContent = s; $("toast").classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => $("toast").classList.remove("show"), 1600); }

function pause() { paused = true; openModal("pauseModal"); }
function resume() { closeModal(); paused = false; last = performance.now(); }
function toMenu() { playing = false; over = false; paused = false; closeModal(); $("menu").style.display = ""; $("hud").classList.remove("show"); renderLevels(); renderMenuStats(); }

$("playBtn").onclick = () => { SFX.tap(); startMatch(false); };
$("vsBtn").onclick = () => { SFX.tap(); openName2(); };
$("styleBtn").onclick = () => { SFX.tap(); renderStyle(); openModal("styleModal"); };
$("shopBtn").onclick = openShop; $("pauseShopBtn").onclick = () => { closeModal(); openShop(); }; $("overShopBtn").onclick = () => { closeModal(); openShop(); };
$("shopStyleBtn").onclick = () => { closeModal(); renderStyle(); openModal("styleModal"); };
$("giftBtn").onclick = claimGift;
$("pauseStyleBtn").onclick = () => { closeModal(); renderStyle(); openModal("styleModal"); };
$("overStyleBtn").onclick = () => { closeModal(); renderStyle(); openModal("styleModal"); };
$("pauseBtn").onclick = () => { if (playing && !over) pause(); };
$("resumeBtn").onclick = resume;
$("restartBtn").onclick = () => { closeModal(); startMatch(vsMode); };
$("quitBtn").onclick = toMenu; $("pauseQuitBtn").onclick = toMenu; $("overMenuBtn").onclick = toMenu;
$("againBtn").onclick = () => { closeModal(); startMatch(vsMode); }; // rematch keeps the same mode

// name prompt (first visit) — same friendly pattern as the other games
const cleanName = (s) => s.replace(/[^\p{L}\p{N} '\-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 14);
function openName(first = false) { $("nameTitle").textContent = first ? "Hi! What's your name?" : "What should the bot call you?"; document.querySelector("#nameModal p.sub").textContent = "The bot will cheer for you by name!"; $("nameInput").value = S.name; $("nameClose").style.display = first ? "none" : ""; $("nameSave").disabled = !cleanName($("nameInput").value); openModal("nameModal"); setTimeout(() => $("nameInput").focus(), 50); }
$("nameInput").addEventListener("input", () => { $("nameSave").disabled = !cleanName($("nameInput").value); });
$("nameInput").addEventListener("keydown", (e) => { if (e.key === "Enter") $("nameSave").click(); });
$("nameBtn").onclick = () => openName(false);

// player 2's name — asked once, right before a two-player match starts
function openName2() {
  $("nameTitle").textContent = "Player 2, what's your name?";
  document.querySelector("#nameModal p.sub").textContent = "We'll cheer for you by name!";
  $("nameInput").value = S.p2 || ""; $("nameClose").style.display = "";
  $("nameSave").disabled = !cleanName($("nameInput").value); openModal("nameModal");
  setTimeout(() => $("nameInput").focus(), 50);
}
$("nameSave").onclick = () => {
  const n = cleanName($("nameInput").value); if (!n) return;
  if ($("nameTitle").textContent.startsWith("Player 2")) { S.p2 = n; save(); closeModal(); startMatch(true); return; }
  S.name = n; save(); closeModal(); renderMenuStats(); SFX.win(); toast(`👋 Hi ${n}! Let's pong!`);
};

// --------------------------------------------------------------------------
//  Boot
// --------------------------------------------------------------------------
renderLevels(); renderMenuStats(); renderPowers(); renderTurn();
$("loading").remove();
requestAnimationFrame(frame);
if (!S.name) setTimeout(() => openName(true), 400);
else toast(`👋 Welcome back, ${S.name}! Ready to pong?`, 2600);

// test hooks (used by the Playwright checks) — same idea as window.__pizza etc.
window.__ponging = {
  get state() { return S; }, get match() { return { playing, paused, over, you, bot, level: level.lv, firstTo }; },
  startMatch, toMenu, pause, resume, endMatch, scorePoint, openName, closeModal, renderStyle, openShop, buy, claimGift, LEVELS, KINDS,
  get paddles() { return { bottom: me.x, top: ai.x }; }, get puck() { return { ...puck }; },
  setLevel(lv) { S.level = clamp(lv, 1, LEVELS.length); save(); renderLevels(); },
  addCoins(n) { addCoins(n); renderMenuStats(); }, owns: (kind, id) => { const it = kindById(kind).items.find((x) => x.id === id); return !!it && owns(kind, it); },
  setPuck(x, y, vx, vy) { puck.x = x; puck.y = y; puck.vx = vx; puck.vy = vy; serveT = 0; },
  moveMe(x) { me.x = x; }, tick(dt = 1 / 60) { if (live()) step(dt); }, get field() { return { w: PONGW, h: PONGH, side }; }, POWERS, spawnBubble: (id, x, y) => spawnBubble(powerById(id), x, y), givePower: (id, side = "bottom") => givePower(id, side === "top" ? ai : me),
  get powers() { const side = (p) => ({ ...p.fx, w: p.w, buddyX: p.bx }); return { bottom: side(me), top: side(ai), bubbles: bubbles.map((b) => ({ id: b.pw.id, x: b.x, y: b.y })), extras: extras.length }; },
};