// ==========================================================================
//  🏓 Emmy's Ponging 'Round — classic pong, decked out your way!
//
//  Play a bot across 8 difficulty levels (Sunny Start → Mega Champion), first
//  to 5/7/11 points. Customize everything: 8 themes (Galaxy, Periwinkle,
//  Candy Pop…), 6 rims, 8 paddles and 8 puck styles — all free, all saved.
//  Controls: mouse / finger drag / ← → keys / A & D. First tap or key starts
//  the puck; Esc pauses.
// ==========================================================================
import "./nozoom.js"; // first: no accidental Safari zoom
import { THEMES, RIMS, PADDLES, PUCKS, LEVELS, themeById, rimById, paddleById, puckById, previewCanvas, rnd, clamp, pick } from "./ponging/catalog.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const KEY = "emmy.ponging.save.v1";
const WIN_FLASH = 0.9; // seconds of celebration after a point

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
//  Save — name + style picks + best win streak per level
// --------------------------------------------------------------------------
function fresh() { return { v: 1, name: "", p2: "", theme: "galaxy", rim: "neon", paddle: "classic", puck: "sun", level: 3, wins: {}, streak: 0, bestStreak: 0 }; }
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return { ...fresh(), ...s }; } catch {} return fresh(); }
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
let serveDir = 1, serveT = 0, flashT = 0, flashMsg = "", shakeT = 0;
const me = { x: PONGW / 2, y: PONGH - 40 };
const ai = { x: PONGW / 2, y: 40, target: PONGW / 2, think: 0 }; // in vs mode this is player 2 (top)
const puck = { x: PONGW / 2, y: PONGH / 2, vx: 0, vy: 0, speed: 0 };
const trail = []; // puck after-glow trail samples
const parts = []; // celebration particles
let tGlobal = 0;

function resetPuck(dir) {
  puck.x = PONGW / 2; puck.y = PONGH / 2; puck.speed = 380;
  const a = rnd(-0.5, 0.5); // mostly horizontal-ish serve
  puck.vx = Math.sin(a) * puck.speed; puck.vy = Math.cos(a) * puck.speed * dir;
  serveDir = dir; trail.length = 0;
}
function startMatch(vs = false) {
  vsMode = vs;
  level = LEVELS[clamp(S.level, 1, 8) - 1]; firstTo = vs ? 7 : level.first;
  you = 0; bot = 0; over = false; paused = false; playing = true;
  me.x = PONGW / 2; ai.x = PONGW / 2; ai.target = PONGW / 2; ai.think = 0;
  resetPuck(Math.random() < 0.5 ? 1 : -1); serveT = 0.9; flashT = 0; parts.length = 0;
  $("menu").style.display = "none"; $("hud").classList.add("show");
  $("vsNames").classList.toggle("show", vs);
  if (vs) { $("vsName1").textContent = `⬆️ ${S.p2 || "Player 2"}`; $("vsName2").textContent = `⬇️ ${S.name || "Player 1"}`; }
  scorePill(); tip(vs ? `First to ${firstTo}! Bottom: mouse or A/D · Top: ← → keys` : `First to ${firstTo}! Move your mouse, finger or ← → keys.`);
}
function endMatch(won) {
  if (over) return; // only ever counts once — no double wins from queued timeouts
  over = true; playing = false;
  $("vsNames").classList.remove("show");
  if (!vsMode) { // bot matches count toward streaks & wins; vs mode is just for fun
    if (won) { S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak); S.wins[level.lv] = (S.wins[level.lv] || 0) + 1; }
    else S.streak = 0;
    save(); renderMenuStats();
  }
  const n2 = S.p2 || "Player 2";
  if (vsMode) {
    $("overEmoji").textContent = pick(["🏆", "🎉", "🌟", "😄"]);
    $("overTitle").textContent = won ? `${n2} wins!` : `${S.name || "Player 1"} wins!`;
    $("overSub").innerHTML = `What a match — ${you}–${bot}! ${won ? `Great ponging, ${esc(n2)}!` : `Great ponging, ${esc(S.name || "Player 1")}!`} Rematch?`;
    SFX.win(); openModal("overModal"); return;
  }
  $("overEmoji").textContent = won ? pick(["🏆", "🎉", "🌟", "😄"]) : "💜";
  $("overTitle").textContent = won ? (S.streak >= 3 ? `${S.streak} wins in a row!` : "You win!") : "Great game!";
  $("overSub").innerHTML = won
    ? `You beat the ${level.name} bot ${you}–${bot}! ${S.name ? `${S.name}, you're` : "You're"} a ponging star. 🔥 streak: ${S.streak}`
    : `The ${level.name} bot got you ${you}–${bot}. Every rally makes you stronger — want a rematch?`;
  (won ? SFX.win : SFX.lose)();
  openModal("overModal");
}
function scorePoint(mine) {
  if (over) return; // match already decided — stop scoring & sounds
  if (mine) { you++; flashMsg = vsMode ? `Point for ${S.name || "Player 1"}! 🎉` : pick(["Point for you! 🎉", "What a bounce! ✨", `Nice one, ${S.name || "friend"}!`]); SFX.score(); burst(puck.x, 0, "#ffd23f"); }
  else { bot++; flashMsg = vsMode ? `Point for ${S.p2 || "Player 2"}! 🎉` : pick(["The bot got it! 💪", "So close — next one's yours!", "Ooh, sneaky bot!"]); SFX.oops(); burst(puck.x, PONGH, "#6ec6ff"); shakeT = 0.25; }
  scorePill(); flashT = WIN_FLASH;
  if (you >= firstTo || bot >= firstTo) { endMatch(you > bot); return; } // last shot wins right away
  resetPuck(mine ? -1 : 1); serveT = 0.9;
}
function scorePill() { $("scorePill").textContent = vsMode ? `${bot} — ${you}` : `${you} — ${bot}`; }
let tipT = 0;
function tip(s) { $("hint").textContent = s; tipT = vsMode ? 999 : 4; }

// --------------------------------------------------------------------------
//  Input — pointer (mouse/touch), keyboard. Pointer maps screen → field.
// --------------------------------------------------------------------------
const keys = new Set();
function pointerTo(e) { return { x: clamp((e.clientX - ox) / scale, 0, PONGW), y: clamp((e.clientY - oy) / scale, 0, PONGH) }; }
let dragging = false;
// in vs mode the mouse/finger only drives the bottom paddle (player 1)
view.addEventListener("pointerdown", (e) => { if (!playing || paused || over) return; dragging = true; const p = pointerTo(e); if (!vsMode || p.y > PONGH / 2) me.x = p.x; ac(); });
addEventListener("pointermove", (e) => { if (!playing || paused || over) return; const p = pointerTo(e); if (!vsMode || p.y > PONGH / 2) me.x = p.x; });
addEventListener("pointerup", () => { dragging = false; });
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && playing && !over) { paused ? resume() : pause(); return; }
  keys.add(e.key);
  if (["ArrowLeft", "ArrowRight", "a", "d", "A", "D"].includes(e.key)) { e.preventDefault(); ac(); }
});
addEventListener("keyup", (e) => keys.delete(e.key));

// --------------------------------------------------------------------------
//  Simulation
// --------------------------------------------------------------------------
function burst(x, y, color) { for (let i = 0; i < 26; i++) { const a = rnd(0, Math.PI * 2), s = rnd(80, 340); parts.push({ x, y: clamp(y, 10, PONGH - 10), vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: rnd(0.4, 0.9), color, size: rnd(3, 7) }); } }

function step(dt) {
  // player 1 movement (keys move; pointer sets x directly above)
  const kdir = (keys.has("ArrowLeft") || keys.has("a") || keys.has("A") ? -1 : 0) + (keys.has("ArrowRight") || keys.has("d") || keys.has("D") ? 1 : 0);
  if (kdir) me.x += kdir * 620 * dt;
  me.x = clamp(me.x, PW / 2 + 8, PONGW - PW / 2 - 8);

  // serve countdown — puck sits still, then launches
  if (serveT > 0) { serveT -= dt; return; }

  if (vsMode) {
    // player 2 (top) steers with the arrow keys only
    const d2 = (keys.has("ArrowLeft") ? -1 : 0) + (keys.has("ArrowRight") ? 1 : 0);
    if (d2) ai.x = clamp(ai.x + d2 * 620 * dt, PW / 2 + 8, PONGW - PW / 2 - 8);
  } else {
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
      puck.speed = Math.min(760, puck.speed * 1.045 + 8);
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
  const theme = themeById(S.theme), rim = rimById(S.rim), pad = paddleById(S.paddle), puc = puckById(S.puck);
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
  for (const s of trail) { s.t -= dt; if (s.t <= 0) continue; g.globalAlpha = s.t * 1.4; g.fillStyle = puc.glow || rim.color;
    g.beginPath(); g.arc(s.x, s.y, PR * s.t * 2.2, 0, Math.PI * 2); g.fill(); }
  g.globalAlpha = 1;

  // paddles (bot uses the same style — it's a friendly mirror match)
  for (const p of [me, ai]) { g.save(); g.translate(p.x, p.y); pad.draw(g, PW, PH); if (rim.id !== "none") rim.draw(g, PW, PH, tGlobal); g.restore(); }

  // puck
  g.save(); g.translate(puck.x, puck.y); if (puc.rainbow) g.rotate(tGlobal * 2); puc.draw(g, PR); g.restore();

  // particles
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t -= dt; if (p.t <= 0) { parts.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; g.globalAlpha = clamp(p.t * 2, 0, 1); g.fillStyle = p.color;
    g.beginPath(); g.arc(p.x, p.y, p.size, 0, Math.PI * 2); g.fill(); }
  g.globalAlpha = 1;

  // serve countdown / point flash
  if (serveT > 0 && !over) { g.fillStyle = "#fff"; g.font = "900 64px Fredoka, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 12; g.fillText(Math.ceil(serveT), PONGW / 2, PONGH / 2 - 90); g.shadowBlur = 0; }
  if (flashT > 0) { flashT -= dt; g.globalAlpha = clamp(flashT * 2, 0, 1); g.fillStyle = "#fff"; g.font = "900 44px Fredoka, system-ui, sans-serif";
    g.textAlign = "center"; g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 12; g.fillText(flashMsg, PONGW / 2, PONGH / 2 - 90); g.shadowBlur = 0; g.globalAlpha = 1; }
  // level badge
  if (!vsMode) { g.font = "700 15px Fredoka, system-ui, sans-serif"; g.fillStyle = "rgba(255,255,255,.65)"; g.textAlign = "left";
    g.fillText(`${level.name} bot · first to ${firstTo}`, 14, PONGH - 14); }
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
  if (tipT > 0) { tipT -= dt; if (tipT <= 0 && playing && !over) tip(`First to ${firstTo}! Move your mouse, finger or ← → keys.`); }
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
    const b = document.createElement("button"); b.className = "lvlbtn" + (L.lv === S.level ? " sel" : "");
    const stars = "⭐".repeat(Math.ceil(L.lv / 2)) || "⭐";
    b.innerHTML = `<b>Level ${L.lv}</b><span class="stars">${stars}</span><small>${L.name}<br>${L.desc}</small>`;
    b.onclick = () => { S.level = L.lv; save(); renderLevels(); SFX.tap(); };
    row.appendChild(b);
  }
}
function renderMenuStats() {
  const totalWins = Object.values(S.wins).reduce((a, b) => a + b, 0);
  $("menuStats").textContent = `${S.name ? `${S.name} · ` : ""}${totalWins} wins · best streak ${S.bestStreak} 🔥`;
}

// --------------------------------------------------------------------------
//  Style It — tabbed picker with live preview cards
// --------------------------------------------------------------------------
const STYLE_TABS = [
  { id: "theme", label: "🌌 Theme", items: THEMES, key: "theme" },
  { id: "rim", label: "💫 Rim", items: RIMS, key: "rim" },
  { id: "paddle", label: "🏓 Paddle", items: PADDLES, key: "paddle" },
  { id: "puck", label: "⚪ Puck", items: PUCKS, key: "puck" },
];
let styleTab = "theme";
function renderStyle() {
  const tabs = $("styleTabs"); tabs.innerHTML = "";
  for (const t of STYLE_TABS) {
    const b = document.createElement("button"); b.className = "tab" + (t.id === styleTab ? " on" : ""); b.textContent = t.label;
    b.onclick = () => { styleTab = t.id; renderStyle(); SFX.tap(); }; tabs.appendChild(b);
  }
  const tab = STYLE_TABS.find((t) => t.id === styleTab), grid = $("styleGrid"); grid.innerHTML = "";
  for (const item of tab.items) {
    const card = document.createElement("div"); card.className = "card2" + (S[tab.key] === item.id ? " on" : "");
    card.appendChild(previewCanvas(tab.id, item, tGlobal));
    const b = document.createElement("b"); b.textContent = item.name; card.appendChild(b);
    const s = document.createElement("small"); s.textContent = item.desc; card.appendChild(s);
    card.onclick = () => { S[tab.key] = item.id; save(); renderStyle(); SFX.tap(); toast(`✨ ${item.name}!`); };
    grid.appendChild(card);
  }
}

// --------------------------------------------------------------------------
//  Modals & buttons
// --------------------------------------------------------------------------
let modalOpen = null;
function openModal(id) { $(id).classList.add("show"); modalOpen = id; }
function closeModal() { if (!modalOpen) return; $(modalOpen).classList.remove("show"); modalOpen = null; }
document.querySelectorAll("[data-close]").forEach((b) => (b.onclick = closeModal));
document.querySelectorAll(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m && m.id !== "nameModal") closeModal(); }));

let toastT = 0;
function toast(s) { $("toast").textContent = s; $("toast").classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => $("toast").classList.remove("show"), 1600); }

function pause() { paused = true; openModal("pauseModal"); }
function resume() { closeModal(); paused = false; last = performance.now(); }
function toMenu() { playing = false; over = false; paused = false; closeModal(); $("menu").style.display = ""; $("hud").classList.remove("show"); renderLevels(); renderMenuStats(); }

$("playBtn").onclick = () => { SFX.tap(); startMatch(false); };
$("vsBtn").onclick = () => { SFX.tap(); openName2(); };
$("styleBtn").onclick = () => { SFX.tap(); renderStyle(); openModal("styleModal"); };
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
  startMatch, toMenu, pause, resume, endMatch, scorePoint, openName, closeModal, renderStyle,
  setPuck(x, y, vx, vy) { puck.x = x; puck.y = y; puck.vx = vx; puck.vy = vy; serveT = 0; },
  moveMe(x) { me.x = x; },
};