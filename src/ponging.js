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
// ==========================================================================
import "./nozoom.js"; // first: no accidental Safari zoom
import { THEMES, RIMS, PADDLES, PUCKS, TRAILS, POPS, LEVELS, OLD_LEVELS, themeById, rimById, paddleById, puckById, trailById, popById, previewCanvas, rnd, clamp, pick } from "./ponging/catalog.js";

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
  tap:    () => tone(700, 0.05, { type: "square", vol: 0.1 }),
};

// --------------------------------------------------------------------------
//  Save — name + style picks + wins per level + coins & shop buys
// --------------------------------------------------------------------------
function fresh() { return { v: 1, lvl16: true, name: "", p2: "", theme: "galaxy", rim: "neon", paddle: "classic", puck: "sun", trail: "glow", pop: "sparks", level: 3, wins: {}, streak: 0, bestStreak: 0, coins: 20, owned: [], fresh: [], giftAt: 0 }; }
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
//  Canvas & layout — logical playfield is PONGW×PONGH, letterboxed to fit
// --------------------------------------------------------------------------
const view = $("view"), g = view.getContext("2d");
const PONGW = 900, PONGH = 600; // logical field size (scaled to the screen)
let vw = 0, vh = 0, scale = 1, ox = 0, oy = 0, dpr = 1;
function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  vw = innerWidth; vh = innerHeight;
  view.width = Math.round(vw * dpr); view.height = Math.round(vh * dpr);
  scale = Math.min(vw / PONGW, vh / PONGH); ox = (vw - PONGW * scale) / 2; oy = (vh - PONGH * scale) / 2;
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

function resetPuck(dir) {
  puck.x = PONGW / 2; puck.y = PONGH / 2; puck.speed = vsMode ? 360 : level.puck; // easy levels serve slower
  const a = rnd(-0.5, 0.5); // mostly horizontal-ish serve
  puck.vx = Math.sin(a) * puck.speed; puck.vy = Math.cos(a) * puck.speed * dir;
  serveDir = dir; trail.length = 0;
}
function startMatch(vs = false) {
  vsMode = vs;
  level = LEVELS[clamp(S.level, 1, LEVELS.length) - 1]; firstTo = vs ? 7 : level.first;
  you = 0; bot = 0; over = false; paused = false; playing = true; matchCoins = 0;
  me.x = PONGW / 2; ai.x = PONGW / 2; me.vx = ai.vx = 0; ai.target = PONGW / 2; ai.think = 0; ptrs.clear(); keys.clear();
  resetPuck(Math.random() < 0.5 ? 1 : -1); serveT = 0.9; flashT = 0; parts.length = 0;
  $("menu").style.display = "none"; $("hud").classList.add("show");
  $("vsNames").classList.toggle("show", vs);
  if (vs) { $("vsName1").textContent = `⬆️ ${S.p2 || "Player 2"}`; $("vsName2").textContent = `⬇️ ${S.name || "Player 1"}`; }
  scorePill(); coinPill(); tip(`First to ${firstTo}! ${hintText()}`);
}
function hintText() { return vsMode ? "⬇️ Bottom: A / D, mouse or finger · ⬆️ Top: ← → or finger" : "Steer with your mouse, finger, ← → or A / D!"; }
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
function scorePoint(mine) {
  if (over) return; // match already decided — stop scoring & sounds
  const pop = popById(S.pop);
  if (mine) { you++; flashMsg = vsMode ? `Point for ${S.name || "Player 1"}! 🎉` : pick(["Point for you! 🎉", "What a bounce! ✨", `Nice one, ${S.name || "friend"}!`]); SFX.score(); burst(puck.x, 0, "#ffd23f", pop);
    if (!vsMode) { addCoins(1); matchCoins++; } }
  else { bot++; flashMsg = vsMode ? `Point for ${S.p2 || "Player 2"}! 🎉` : pick(["So close — next one's yours!", "Ooh, sneaky bot!", "Almost had it!"]); SFX.oops(); burst(puck.x, PONGH, "#6ec6ff", vsMode ? pop : POPS[0]); if (!vsMode) shakeT = 0.25; }
  scorePill(); flashT = WIN_FLASH;
  if (you >= firstTo || bot >= firstTo) { endMatch(you > bot); return; } // last shot wins right away
  resetPuck(mine ? -1 : 1); serveT = 0.9;
}
function scorePill() { $("scorePill").textContent = vsMode ? `${bot} — ${you}` : `${you} — ${bot}`; }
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
const keyDir = (l, r) => (l.some((k) => keys.has(k)) ? -1 : 0) + (r.some((k) => keys.has(k)) ? 1 : 0);
function pointerTo(e) { return { x: clamp((e.clientX - ox) / scale, 0, PONGW), y: clamp((e.clientY - oy) / scale, 0, PONGH) }; }
const ptrs = new Map(); // pointerId → "p1" | "p2"
const live = () => playing && !paused && !over;
const edge = (x) => clamp(x, PW / 2 + 8, PONGW - PW / 2 - 8);
function steer(side, x) { const p = side === "p2" ? ai : me; p.x = edge(x); p.vx = 0; }
view.addEventListener("pointerdown", (e) => { if (!live()) return; const p = pointerTo(e);
  const side = vsMode && e.pointerType !== "mouse" && p.y < PONGH / 2 ? "p2" : "p1"; ptrs.set(e.pointerId, side); steer(side, p.x); ac(); });
addEventListener("pointermove", (e) => { if (!live()) return; let side = ptrs.get(e.pointerId);
  if (!side) { if (e.pointerType !== "mouse") return; side = "p1"; } // a hovering mouse steers player 1
  steer(side, pointerTo(e).x); });
for (const ev of ["pointerup", "pointercancel"]) addEventListener(ev, (e) => ptrs.delete(e.pointerId));
addEventListener("keydown", (e) => {
  if (e.target && e.target.tagName === "INPUT") return; // typing a name, not steering
  if (e.key === "Escape" && playing && !over) { paused ? resume() : pause(); return; }
  keys.add(e.key);
  if ([...L1, ...R1, ...LA, ...RA].includes(e.key)) { e.preventDefault(); ac(); }
});
addEventListener("keyup", (e) => keys.delete(e.key));
addEventListener("blur", () => keys.clear()); // no runaway paddles after switching windows
// keyboard paddles glide: speed builds up smoothly (tiny taps = tiny nudges) and stops quickly
function glide(p, dir, dt) { p.vx += (dir * KEY_TOP - p.vx) * Math.min(1, dt * (dir ? KEY_ACC : KEY_STOP)); if (!dir && Math.abs(p.vx) < 5) p.vx = 0; if (p.vx) p.x = edge(p.x + p.vx * dt); }

// --------------------------------------------------------------------------
//  Simulation
// --------------------------------------------------------------------------
function burst(x, y, color, style = POPS[0]) { const cols = style.colors || [color]; const n = style === POPS[0] ? 26 : 22;
  for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2), s = rnd(80, 340); parts.push({ x, y: clamp(y, 10, PONGH - 10), vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: rnd(0.4, 0.9) * (style === POPS[0] ? 1 : 1.5), color: cols[i % cols.length], size: rnd(3, 7), spin: rnd(0, 6), vspin: rnd(-8, 8), i, style }); } }

function step(dt) {
  // keyboard paddles (pointers set x directly above). Two players: bottom = A/D only, top = ← → only.
  glide(me, vsMode ? keyDir(L1, R1) : keyDir([...L1, ...LA], [...R1, ...RA]), dt);
  me.x = edge(me.x);
  if (vsMode) glide(ai, keyDir(LA, RA), dt); // player 2 can line up during the serve too

  // serve countdown — puck sits still, then launches
  if (serveT > 0) { serveT -= dt; return; }

  if (!vsMode) {
  // bot brain: re-decides every `lag` seconds, aims at the puck with error
  ai.think -= dt;
  if (ai.think <= 0) {
    ai.think = level.lag;
    if (puck.vy < 0) { // coming toward the bot — predict where it lands
      const t = (ai.y - puck.y) / puck.vy * level.react;
      let px = puck.x + puck.vx * Math.max(0, t);
      // fold the prediction into the field walls
      const span = PONGW - 2 * PR; px = ((px - PR) % (2 * span) + 2 * span) % (2 * span); if (px > span) px = 2 * span - px; px += PR;
      ai.target = px + rnd(-level.err, level.err);
    } else ai.target = PONGW / 2 + rnd(-40, 40); // drift back to center
  }
  const d = clamp(ai.target - ai.x, -1, 1) * Math.min(Math.abs(ai.target - ai.x), level.speed * dt);
  ai.x = clamp(ai.x + d, PW / 2 + 8, PONGW - PW / 2 - 8);
  }

  // puck motion
  puck.x += puck.vx * dt; puck.y += puck.vy * dt;
  trail.push({ x: puck.x, y: puck.y, t: 0.35 }); if (trail.length > 24) trail.shift();
  if (puck.x < PR + 8) { puck.x = PR + 8; puck.vx = Math.abs(puck.vx); SFX.wall(); }
  if (puck.x > PONGW - PR - 8) { puck.x = PONGW - PR - 8; puck.vx = -Math.abs(puck.vx); SFX.wall(); }

  // paddle collisions — angle depends on where it hits, speed ramps up a bit
  const bounce = (p, isMe) => {
    const dx = puck.x - p.x, dy = puck.y - p.y;
    if (Math.abs(dx) < PW / 2 + PR && Math.abs(dy) < PH / 2 + PR) {
      const off = clamp(dx / (PW / 2 + PR), -1, 1); // -1..1 hit position
      puck.speed = Math.min(vsMode ? 760 : level.max, puck.speed * 1.045 + 8);
      const ang = off * 1.05; // max ~60° deflection
      puck.vx = Math.sin(ang) * puck.speed; puck.vy = (isMe ? -1 : 1) * Math.cos(ang) * puck.speed;
      puck.y = p.y + (isMe ? -1 : 1) * (PH / 2 + PR + 1);
      SFX.paddle(); burst(puck.x, puck.y, rimById(S.rim).rim);
    }
  };
  bounce(me, true); bounce(ai, false);

  // scoring
  if (puck.y < -PR * 2) scorePoint(true);
  else if (puck.y > PONGH + PR * 2) scorePoint(false);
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
  g.save(); g.beginPath(); g.rect(0, 0, PONGW, PONGH); g.clip();
  theme.draw(g, PONGW, PONGH, tGlobal);

  // center line + circle in the rim color
  g.strokeStyle = rim.color; g.globalAlpha = 0.5; g.lineWidth = 4; g.setLineDash([16, 14]);
  g.beginPath(); g.moveTo(0, PONGH / 2); g.lineTo(PONGW, PONGH / 2); g.stroke(); g.setLineDash([]);
  g.beginPath(); g.arc(PONGW / 2, PONGH / 2, 70, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1;

  // puck trail
  trail.forEach((s, i) => { s.t -= dt; if (s.t <= 0) return; g.save(); g.globalAlpha = Math.min(1, s.t * 1.4); trl.draw(g, s, i, tGlobal, puc.glow || rim.color); g.restore(); });
  g.globalAlpha = 1;

  // paddles (bot uses the same style — it's a friendly mirror match)
  for (const p of [me, ai]) { g.save(); g.translate(p.x, p.y); pad.draw(g, PW, PH, tGlobal); if (rim.id !== "none") rim.draw(g, PW, PH, tGlobal); g.restore(); }

  // puck
  g.save(); g.translate(puck.x, puck.y); if (puc.rainbow) g.rotate(tGlobal * 2); puc.draw(g, PR); g.restore();

  // particles
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t -= dt; if (p.t <= 0) { parts.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.spin += p.vspin * dt; g.save(); g.globalAlpha = clamp(p.t * 2, 0, 1); g.fillStyle = p.color;
    g.translate(p.x, p.y); p.style.draw(g, p); g.restore(); }
  g.globalAlpha = 1;

  // serve countdown / point flash
  if (serveT > 0 && !over) { g.fillStyle = "#fff"; g.font = "900 64px Fredoka, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 12; g.fillText(Math.ceil(serveT), PONGW / 2, PONGH / 2 - 90); g.shadowBlur = 0; }
  if (flashT > 0) { flashT -= dt; g.globalAlpha = clamp(flashT * 2, 0, 1); g.fillStyle = "#fff"; g.font = "900 44px Fredoka, system-ui, sans-serif";
    g.textAlign = "center"; g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 12; g.fillText(flashMsg, PONGW / 2, PONGH / 2 - 90); g.shadowBlur = 0; g.globalAlpha = 1; }
  // level badge
  if (!vsMode) { g.font = "700 15px Fredoka, system-ui, sans-serif"; g.fillStyle = "rgba(255,255,255,.85)"; g.textAlign = "left"; g.shadowColor = "rgba(20,10,50,.85)"; g.shadowBlur = 4;
    g.fillText(`Level ${level.lv} · ${level.name} bot · first to ${firstTo}`, 14, PONGH - 14); g.shadowBlur = 0; }
  g.restore();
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
renderLevels(); renderMenuStats();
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
  moveMe(x) { me.x = x; },
};