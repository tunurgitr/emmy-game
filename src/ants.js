// ==========================================================================
//  Emmy's Ants Eat Pixel Art — send colored ant colonies to munch a
//  pixel-art masterpiece, one color at a time! Ants can only eat pixels
//  exposed on the outer edge of the picture, so the ORDER you deploy
//  colonies matters: clear a path to the colors buried underneath. Five
//  deployment spots — fill them all with stuck colonies and the picnic is
//  over. Cozy, no timer, just you and the ants. 🐜
// ==========================================================================
import "./nozoom.js"; // first: no accidental Safari zoom
import { LEVELS } from "./ants/levels.js";
import { makeGame, accessible, reachableCount, stalled, deploy as deployLogic, recall as recallLogic, eatPixel, isWon, isLost, snapshot, restore, SLOTS } from "./ants/logic.js";

const $ = (id) => document.getElementById(id);
const SAVE_KEY = "emmy.ants.save.v1";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;

// --------------------------------------------------------------------------
//  Tiny synth sounds (shared mute lives in this game's save)
// --------------------------------------------------------------------------
const SFX = (() => {
  let ctx = null, muted = false, lastPop = 0;
  const ac = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)());
  function tone(f, dur, type = "sine", vol = 0.1, slideTo = null, when = 0) {
    if (muted) return;
    try {
      const c = ac(), t = c.currentTime + when;
      const o = c.createOscillator(), gn = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(gn); gn.connect(c.destination); o.start(t); o.stop(t + dur + 0.03);
    } catch {}
  }
  return {
    get muted() { return muted; }, set muted(v) { muted = v; },
    tap() { tone(660, 0.05, "square", 0.04); },
    pop() { const n = performance.now(); if (n - lastPop < 70) return; lastPop = n; tone(280 + Math.random() * 260, 0.08, "triangle", 0.07); },
    whoosh() { tone(200, 0.28, "sine", 0.06, 460); },
    chime() { [523, 659, 784].forEach((f, i) => tone(f, 0.32, "sine", 0.08, null, i * 0.09)); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.42, "triangle", 0.09, null, i * 0.12)); },
    stuck() { tone(220, 0.35, "sine", 0.07, 140); },
  };
})();

// --------------------------------------------------------------------------
//  Save
// --------------------------------------------------------------------------
function fresh() { return { cleared: {}, muted: false, last: 0 }; }
let save;
try { save = { ...fresh(), ...JSON.parse(localStorage.getItem(SAVE_KEY) || "{}") }; } catch { save = fresh(); }
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {} }
SFX.muted = !!save.muted;
$("mute").textContent = SFX.muted ? "🔇" : "🔊";
$("mute").onclick = () => { SFX.muted = !SFX.muted; save.muted = SFX.muted; persist(); $("mute").textContent = SFX.muted ? "🔇" : "🔊"; if (!SFX.muted) SFX.tap(); };

// --------------------------------------------------------------------------
//  Game state
// --------------------------------------------------------------------------
let li = clamp(save.last | 0, 0, LEVELS.length - 1);
let game = makeGame(LEVELS[li]);
let undoStack = [];
let ants = [];          // animated ants (visual only — rules live in logic.js)
const claims = new Set(); // grid cells an ant is marching toward
let fx = [];            // shrinking-pixel effects
let parts = [];         // crumb / sparkle particles
let confs = [];         // win confetti
let hoverCi = -1;       // colony whose reachable pixels are highlighted
let won = false, lost = false, winT = 0;
let W = 0, H = 0, dpr = 1;
let ox = 0, oy = 0, cell = 16, bw = 0, bh = 0;
const hill = { x: 0, y: 0 };
const view = $("view"), g = view.getContext("2d");

function loadLevel(i, keepUndo = false) {
  li = clamp(i, 0, LEVELS.length - 1);
  game = makeGame(LEVELS[li]);
  if (!keepUndo) undoStack = [];
  ants = []; fx = []; parts = []; confs = [];
  claims.clear();
  won = false; lost = false; winT = 0;
  save.last = li; persist();
  $("winSheet").classList.remove("show");
  $("loseSheet").classList.remove("show");
  $("lvName").textContent = `${li + 1}/${LEVELS.length} · ${game.level.name}`;
  $("lvBlurb").textContent = game.level.blurb;
  renderTray(); renderProg(); layout(); // tray first: layout needs its real height
}
function restart() { SFX.tap(); loadLevel(li); toast("Fresh picture! 🖼️"); }

function layout() {
  W = innerWidth; H = innerHeight;
  dpr = Math.min(2, window.devicePixelRatio || 1);
  view.width = Math.round(W * dpr); view.height = Math.round(H * dpr);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const topH = $("top").getBoundingClientRect().bottom + 10;
  const trayH = $("trayWrap").getBoundingClientRect().height + 14;
  const availW = W - 30, availH = H - topH - trayH - 96; // leave room for the hill
  cell = clamp(Math.floor(Math.min(availW / game.cols, availH / game.rows)), 6, 26);
  bw = cell * game.cols; bh = cell * game.rows;
  ox = Math.round((W - bw) / 2); oy = Math.round(topH + 4);
  hill.x = W / 2; hill.y = Math.min(oy + bh + 56, H - trayH - 34);
}
addEventListener("resize", layout);

// --------------------------------------------------------------------------
//  HUD
// --------------------------------------------------------------------------
let toastT = 0;
function toast(msg, ms = 3000) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), ms); }
function renderProg() {
  $("progFill").style.width = `${(game.eaten / game.pixels) * 100}%`;
  $("progPill").textContent = `🍽️ ${game.eaten}/${game.pixels}`;
}
function renderTray() {
  const tray = $("tray"); tray.innerHTML = "";
  game.colors.forEach((col, ci) => {
    const out = game.slots.includes(ci), done = game.remaining[ci] === 0;
    const b = document.createElement("button");
    b.className = `chip${out ? " out" : ""}${done ? " done" : ""}${hoverCi === ci ? " hov" : ""}`;
    b.style.setProperty("--cc", col.hex);
    const reach = done ? 0 : reachableCount(game, ci);
    b.innerHTML = `<span class="dot"></span><span class="nm">${col.name}</span>` +
      (done ? `<span class="ct ok">✓ all eaten!</span>`
        : out ? `<span class="ct">${reach > 0 ? `🐜 munching · ${reach} in reach` : "😴 waiting… tap to send home"}</span>`
          : `<span class="ct">${game.remaining[ci]} left</span><span class="reach">${reach > 0 ? `${reach} in reach` : "buried!"}</span>`);
    b.onmouseenter = () => { hoverCi = ci; };
    b.onmouseleave = () => { if (hoverCi === ci) { hoverCi = -1; } };
    b.onclick = () => deployColony(ci);
    tray.appendChild(b);
  });
  const slotsEl = $("slots"); slotsEl.innerHTML = "";
  for (let s = 0; s < SLOTS; s++) {
    const d = document.createElement("div");
    d.className = "pip" + (game.slots[s] !== null ? " on" : "");
    if (game.slots[s] !== null) d.style.background = game.colors[game.slots[s]].hex;
    slotsEl.appendChild(d);
  }
  $("undoBtn").disabled = undoStack.length === 0;
  layout(); // chip states can change wrapping, so re-fit the board
}

// --------------------------------------------------------------------------
//  Colony deployment
// --------------------------------------------------------------------------
function deployColony(ci) {
  if (won || lost) return;
  if (game.remaining[ci] === 0) { toast(`The ${game.colors[ci].name} pixels are all gone! 🎉`); return; }
  if (game.slots.includes(ci)) { recallColony(ci); return; }
  if (game.slots.every((s) => s !== null)) {
    toast("All five spots are busy! Tap a colony that's out marching to send it home. 🐜");
    SFX.stuck(); return;
  }
  undoStack.push(snapshot(game));
  deployLogic(game, ci);
  spawnColony(ci);
  SFX.whoosh();
  toast(`${game.colors[ci].name} ants, march! 🐜`);
  renderTray(); renderProg();
}
function recallColony(ci) {
  if (!game.slots.includes(ci)) return;
  recallLogic(game, ci);
  for (const a of ants) if (a.ci === ci && a.st !== "home") { if (a.tgt !== -1) { claims.delete(a.tgt); a.tgt = -1; } a.st = "home"; }
  SFX.tap(); renderTray();
}
function colonyDone(ci) {
  const s = game.slots.indexOf(ci);
  if (s !== -1) game.slots[s] = null;
  for (const a of ants) if (a.ci === ci && a.st !== "home") { if (a.tgt !== -1) { claims.delete(a.tgt); a.tgt = -1; } a.st = "home"; }
  SFX.chime();
  toast(`✨ Every ${game.colors[ci].name} pixel is gone! What a team!`);
  // sparkle sweep over the whole picture
  for (let i = 0; i < 26; i++) parts.push({ x: ox + rnd(0, bw), y: oy + rnd(0, bh), vx: rnd(-30, 30), vy: rnd(-70, -20), t: rnd(0.5, 1.1), color: "#fff", size: rnd(2, 4), star: true });
  renderTray();
}
function undo() {
  if (!undoStack.length || won) return;
  restore(game, undoStack.pop());
  ants = []; fx = []; parts = []; claims.clear();
  for (const ci of game.slots) if (ci !== null) spawnColony(ci);
  lost = false; $("loseSheet").classList.remove("show");
  SFX.tap(); toast("Rewound the last ant drop. ↩️");
  renderTray(); renderProg();
}

// --------------------------------------------------------------------------
//  Ants — the visual swarm (rules are in logic.js)
// --------------------------------------------------------------------------
function spawnColony(ci) {
  const n = Math.min(game.remaining[ci], 46); // cap the visual swarm, ants recycle
  for (let i = 0; i < n; i++) ants.push({
    ci, x: hill.x + rnd(-18, 18), y: hill.y + rnd(-2, 8), a: -Math.PI / 2 + rnd(-0.7, 0.7),
    sp: rnd(85, 130), st: "out", tgt: -1, t: 0, phase: rnd(0, TAU), delay: i * 0.035, carry: 0, alpha: 1, dead: false,
  });
}
const cellRC = (i) => [i % game.cols, (i / game.cols) | 0];
const px = (c) => ox + c * cell + cell / 2, py = (r) => oy + r * cell + cell / 2;

function acquireTarget(a) {
  let best = -1, bd = Infinity;
  for (let r = 0; r < game.rows; r++) for (let c = 0; c < game.cols; c++) {
    const i = r * game.cols + c;
    if (game.grid[i] !== a.ci || claims.has(i) || !accessible(game, c, r)) continue;
    const d = (px(c) - a.x) ** 2 + (py(r) - a.y) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  if (best !== -1) { claims.add(best); a.tgt = best; } else a.tgt = -1;
}
function moveToward(a, tx, ty, dt) {
  const want = Math.atan2(ty - a.y, tx - a.x);
  let da = want - a.a;
  while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
  a.a += da * Math.min(1, dt * 10);
  const wig = Math.sin(a.phase * 0.9) * 0.35; // little marching wobble
  a.x += Math.cos(a.a + wig) * a.sp * dt;
  a.y += Math.sin(a.a + wig) * a.sp * dt;
}
function antStep(a, dt, now) {
  if (a.delay > 0) { a.delay -= dt; return; }
  if (a.st === "out") {
    if (a.tgt === -1 || game.grid[a.tgt] !== a.ci || !accessible(game, ...cellRC(a.tgt))) acquireTarget(a);
    if (a.tgt === -1) { a.st = "wait"; a.t = 0; return; }
    const [tc, tr] = cellRC(a.tgt);
    moveToward(a, px(tc), py(tr), dt);
    a.phase += dt * 20;
    if (Math.hypot(a.x - px(tc), a.y - py(tr)) < Math.max(4, cell * 0.34)) {
      if (eatPixel(game, tc, tr)) {
        claims.delete(a.tgt);
        fx.push({ c: tc, r: tr, color: game.colors[a.ci].hex, t: 0 });
        for (let i = 0; i < 4; i++) parts.push({ x: px(tc), y: py(tr), vx: rnd(-60, 60), vy: rnd(-90, 10), t: rnd(0.3, 0.6), color: game.colors[a.ci].hex, size: rnd(1.5, 3) });
        SFX.pop();
        a.tgt = -1; a.carry = 1; a.st = "back";
        renderProg();
        if (game.remaining[a.ci] === 0) colonyDone(a.ci);
        else checkLost();
      } else a.tgt = -1;
    }
  } else if (a.st === "wait") {
    a.phase += dt * 5;
    a.a += Math.sin(now * 0.001 + a.phase) * 0.06;
    a.x += Math.cos(a.a) * 14 * dt; a.y += Math.sin(a.a) * 14 * dt;
    // stay near the hill while waiting for a path to open up
    const dx = a.x - hill.x, dy = a.y - hill.y, d = Math.hypot(dx, dy);
    if (d > 70) { a.a = Math.atan2(hill.y - a.y, hill.x - a.x); }
    a.t -= dt;
    if (a.t <= 0) { a.t = 0.45; acquireTarget(a); if (a.tgt !== -1) a.st = "out"; }
  } else if (a.st === "back") {
    moveToward(a, hill.x, hill.y - 4, dt);
    a.phase += dt * 20;
    if (Math.hypot(a.x - hill.x, a.y - (hill.y - 4)) < 9) {
      a.carry = 0;
      if (game.remaining[a.ci] === 0 || !game.slots.includes(a.ci)) a.st = "home";
      else { acquireTarget(a); a.st = a.tgt !== -1 ? "out" : "wait"; a.t = 0; }
    }
  } else if (a.st === "home") {
    a.alpha -= dt * 2.4; a.y -= dt * 8;
    if (a.alpha <= 0) a.dead = true;
  }
}
function checkLost() {
  if (lost || won) return;
  if (isLost(game)) {
    lost = true; SFX.stuck();
    $("loseSheet").classList.add("show");
  }
}

// --------------------------------------------------------------------------
//  Win / lose
// --------------------------------------------------------------------------
function celebrate() {
  won = true; winT = 0;
  SFX.win();
  save.cleared[game.level.id] = true; persist();
  for (let i = 0; i < 160; i++) confs.push({ x: rnd(0, W), y: rnd(-H * 0.5, 0), vx: rnd(-40, 40), vy: rnd(120, 320), r: rnd(3, 7), c: ["#ffd94a", "#8fc1ea", "#f4b52a", "#8a6fe0", "#7ab85a", "#fff"][i % 6], a: rnd(0, TAU), s: rnd(-6, 6) });
  setTimeout(() => {
    $("winTitle").textContent = `You ate the whole ${game.level.name}! 🎉`;
    $("winBlurb").textContent = `${game.pixels} pixels, ${game.colors.length} colonies, one very busy ant family. 🐜💛`;
    $("nextBtn").style.display = li < LEVELS.length - 1 ? "" : "none";
    $("winSheet").classList.add("show");
  }, 900);
}

// --------------------------------------------------------------------------
//  Drawing
// --------------------------------------------------------------------------
function rrect(x, y, w, h, r, fill, stroke, lw = 2) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function drawAnt(a) {
  const s = Math.max(6.5, cell * 0.6); // ant length
  const col = game.colors[a.ci].hex;
  g.save(); g.translate(a.x, a.y); g.rotate(a.a); g.globalAlpha = a.alpha;
  // legs (3 per side, marching)
  g.strokeStyle = "#241608"; g.lineWidth = Math.max(1, s * 0.09); g.lineCap = "round";
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    const lx = -s * 0.28 + i * s * 0.3;
    const sw = Math.sin(a.phase + i * 1.9 + (side > 0 ? 0 : Math.PI)) * s * 0.3;
    g.beginPath(); g.moveTo(lx, 0); g.lineTo(lx + sw * 0.5, side * s * 0.52); g.stroke();
  }
  // abdomen in the colony color, thorax + head dark brown
  g.beginPath(); g.ellipse(-s * 0.5, 0, s * 0.42, s * 0.34, 0, 0, TAU); g.fillStyle = col; g.fill();
  g.strokeStyle = "#241608"; g.lineWidth = Math.max(1, s * 0.07); g.stroke();
  g.beginPath(); g.ellipse(0, 0, s * 0.28, s * 0.24, 0, 0, TAU); g.fillStyle = "#3a2413"; g.fill();
  g.beginPath(); g.arc(s * 0.42, 0, s * 0.24, 0, TAU); g.fillStyle = "#241608"; g.fill();
  // antennae
  g.beginPath(); g.moveTo(s * 0.55, -s * 0.1); g.quadraticCurveTo(s * 0.85, -s * 0.35, s * 0.95, -s * 0.2); g.moveTo(s * 0.55, s * 0.1); g.quadraticCurveTo(s * 0.85, s * 0.35, s * 0.95, s * 0.2); g.stroke();
  // eyes
  g.fillStyle = "#fff"; g.beginPath(); g.arc(s * 0.48, -s * 0.09, s * 0.07, 0, TAU); g.arc(s * 0.48, s * 0.09, s * 0.07, 0, TAU); g.fill();
  // pixel chunk carried home
  if (a.carry) { g.save(); g.translate(s * 0.42, -s * 0.3); g.rotate(0.3); g.fillStyle = col; g.fillRect(-s * 0.22, -s * 0.22, s * 0.44, s * 0.44); g.strokeStyle = "#241608"; g.lineWidth = 1; g.strokeRect(-s * 0.22, -s * 0.22, s * 0.44, s * 0.44); g.restore(); }
  g.restore();
}
function draw(now, dt) {
  // cozy twilight backdrop
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#2c1e52"); bg.addColorStop(0.55, "#5a3a72"); bg.addColorStop(1, "#a05a7a");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // a few twinkling stars up top
  for (let i = 0; i < 24; i++) {
    const sx = (i * 137.5) % W, sy = ((i * 89.7) % (H * 0.3)) + 8;
    g.globalAlpha = 0.25 + 0.2 * Math.sin(now * 0.001 + i * 2.4);
    g.fillStyle = "#fff"; g.fillRect(sx, sy, 2, 2);
  }
  g.globalAlpha = 1;
  // the picture's frame
  rrect(ox - 12, oy - 12, bw + 24, bh + 24, 14, "#fff7ea", "#4a2a1a", 4);
  rrect(ox - 6, oy - 6, bw + 12, bh + 12, 8, null, "rgba(74,42,26,.25)", 2);
  // pixels
  for (let r = 0; r < game.rows; r++) for (let c = 0; c < game.cols; c++) {
    const i = r * game.cols + c, v = game.grid[i];
    if (v === -1) { g.fillStyle = "rgba(74,42,26,.07)"; g.fillRect(px(c) - 1, py(r) - 1, 2, 2); continue; }
    g.fillStyle = game.colors[v].hex;
    g.fillRect(ox + c * cell, oy + r * cell, cell, cell);
  }
  // hover highlight: which pixels of that color are in reach right now?
  if (hoverCi !== -1 && game.remaining[hoverCi] > 0) {
    const pulse = 0.55 + 0.45 * Math.sin(now * 0.006);
    g.strokeStyle = `rgba(255,255,255,${pulse})`; g.lineWidth = 2;
    for (let r = 0; r < game.rows; r++) for (let c = 0; c < game.cols; c++) {
      const i = r * game.cols + c;
      if (game.grid[i] === hoverCi && accessible(game, c, r)) g.strokeRect(ox + c * cell + 1, oy + r * cell + 1, cell - 2, cell - 2);
    }
  }
  // shrinking eaten pixels
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i]; f.t += dt * 4;
    if (f.t >= 1) { fx.splice(i, 1); continue; }
    const s = cell * (1 - f.t), x = px(f.c), y = py(f.r);
    g.globalAlpha = 1 - f.t; g.fillStyle = f.color;
    g.fillRect(x - s / 2, y - s / 2, s, s);
    g.globalAlpha = 1;
  }
  // the hill
  g.fillStyle = "#6a4a2a";
  g.beginPath(); g.ellipse(hill.x, hill.y + 8, 64, 22, 0, Math.PI, 0); g.fill();
  g.beginPath(); g.ellipse(hill.x, hill.y + 8, 64, 10, 0, 0, TAU); g.fill();
  g.fillStyle = "#241608"; g.beginPath(); g.ellipse(hill.x, hill.y + 2, 13, 7, 0, 0, TAU); g.fill();
  g.fillStyle = "#7a5a3a";
  for (const [dx, dy, rr] of [[-40, 10, 5], [34, 12, 4], [-16, 16, 3], [22, 18, 3]]) { g.beginPath(); g.arc(hill.x + dx, hill.y + dy, rr, 0, TAU); g.fill(); }
  // ants
  for (const a of ants) if (a.delay <= 0) drawAnt(a);
  // particles
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.t -= dt;
    if (p.t <= 0) { parts.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt;
    g.globalAlpha = clamp(p.t * 2, 0, 1);
    g.fillStyle = p.color;
    if (p.star) { g.fillRect(p.x - p.size, p.y - 1, p.size * 2, 2); g.fillRect(p.x - 1, p.y - p.size, 2, p.size * 2); }
    else g.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    g.globalAlpha = 1;
  }
  // win confetti
  if (confs.length) {
    for (let i = confs.length - 1; i >= 0; i--) {
      const p = confs[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.s * dt;
      if (p.y > H + 20) { confs.splice(i, 1); continue; }
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); g.restore();
    }
  }
}

// --------------------------------------------------------------------------
//  Main loop
// --------------------------------------------------------------------------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  for (let i = ants.length - 1; i >= 0; i--) {
    const a = ants[i];
    antStep(a, dt, now);
    if (a.dead) { ants.splice(i, 1); continue; }
  }
  if (!won && !lost && isWon(game)) celebrate();
  if (won) winT += dt;
  draw(now, dt);
  requestAnimationFrame(frame);
}

// --------------------------------------------------------------------------
//  Controls
// --------------------------------------------------------------------------
$("prevLv").onclick = () => { SFX.tap(); loadLevel(li - 1); };
$("nextLv").onclick = () => { SFX.tap(); loadLevel(li + 1); };
$("resetBtn").onclick = restart;
$("undoBtn").onclick = undo;
$("replayBtn").onclick = () => { SFX.tap(); $("winSheet").classList.remove("show"); restart(); };
$("nextBtn").onclick = () => { SFX.tap(); $("winSheet").classList.remove("show"); loadLevel(li + 1); };
$("homeBtn").onclick = () => { location.href = "index.html"; };
$("loseUndo").onclick = () => { $("loseSheet").classList.remove("show"); undo(); };
$("loseReset").onclick = () => { $("loseSheet").classList.remove("show"); restart(); };
addEventListener("keydown", (e) => {
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= game.colors.length) deployColony(n - 1);
  else if (e.key === "u" || e.key === "U") undo();
  else if (e.key === "r" || e.key === "R") restart();
});

// --------------------------------------------------------------------------
//  Test hook (used by the Playwright checks, like every other game here)
// --------------------------------------------------------------------------
window.__ants = {
  get state() {
    return {
      level: li, name: game.level.name, eaten: game.eaten, pixels: game.pixels,
      remaining: Array.from(game.remaining), reachable: game.colors.map((_, ci) => reachableCount(game, ci)),
      slots: game.slots.slice(), ants: ants.length, won, lost, cleared: { ...save.cleared },
    };
  },
  levels: LEVELS.length,
  loadLevel: (i) => loadLevel(i),
  deploy: (ci) => deployColony(ci),
  recall: (ci) => recallColony(ci),
  undo: () => undo(),
  restart: () => restart(),
};

loadLevel(li);
if (!save.cleared[LEVELS[li].id] && li === 0) setTimeout(() => toast("Tap a colony to send its ants marching! Ants can only eat pixels they can reach from the edge. 🐜", 5200), 600);
requestAnimationFrame(frame);
