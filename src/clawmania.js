// ==========================================================================
//  Emmy's Clawmania — hub. A neon arcade full of REAL-feeling 3D claw
//  machines (8 of them). Coins play the claws; every capsule hides a surprise
//  prize (42 capsule prizes across 7 rarities); tickets from every try buy
//  the 25 prizes at the Prize Counter; and every prize is a toy you can play
//  with. Coins come from chickens 🐔, polishing glass 🧽 and free gifts.
// ==========================================================================
import "./nozoom.js"; // first: no accidental Safari zoom
import { createStage } from "./claw3d/stage.js";
import { createHall, STATIONS, STEP } from "./claw3d/hall.js";
import { openLookMirror, lookMirrorOpen } from "./lookmirror.js";
import { createClawView } from "./claw3d/clawview.js";
import { createReveal } from "./claw3d/reveal.js";
import { createPlay, HINTS } from "./claw3d/play.js";
import { createPolish } from "./claw3d/polish.js";
import { hydrate } from "./claw3d/thumbs.js";
import { MACHINES, RARITIES, RARITY_IDS, CATALOG, CAPSULE_PRIZES, TICKET_PRIZES, THEME_NAMES, prizeById, rollPrize, oddsPct, poolOf } from "./claw3d/data.js";
import { SFX, audio, setMuted, startMusic, music, setMusic } from "./claw3d/audio.js";

const $ = (id) => document.getElementById(id);
const SAVE_KEY = "emmy.claw.save.v1", FREE_EVERY = 3 * 60 * 1000;

// --------------------------------------------------------------------------
//  Sound toggles (mute is shared with every Emmy game)
// --------------------------------------------------------------------------
function setMuteLabel() { $("mute").textContent = audio.muted ? "🔇" : "🔊"; }
$("mute").onclick = () => { setMuted(!audio.muted); setMuteLabel(); if (!audio.muted) SFX.tap(); };
function setMusicLabel() { $("musicBtn").style.opacity = music.on ? 1 : 0.45; }
$("musicBtn").onclick = () => { setMusic(!music.on); setMusicLabel(); SFX.tap(); };
setMuteLabel(); setMusicLabel();
addEventListener("pointerdown", startMusic, { once: true }); addEventListener("keydown", startMusic, { once: true });

// --------------------------------------------------------------------------
//  State
// --------------------------------------------------------------------------
function fresh() { return { coins: 30, tickets: 0, owned: {}, luck: {}, plays: 0, wins: 0, freeAt: Date.now() + FREE_EVERY, welcomed: false, polished: 0 }; }
function load() { try { const raw = localStorage.getItem(SAVE_KEY); if (raw) { const s = { ...fresh(), ...JSON.parse(raw) }; s.owned = s.owned || {}; s.luck = s.luck || {}; return s; } } catch {} return fresh(); }
let state = load(), wiping = false;
function save() { if (wiping) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch {} }
addEventListener("pagehide", save);
const ownedCount = () => CATALOG.filter((p) => state.owned[p.id]).length;
const luckOf = (M) => Math.min(M.luck, state.luck[M.id] || 0);

// --------------------------------------------------------------------------
//  UI helpers: toast, banner, flying coins, confetti
// --------------------------------------------------------------------------
let toastT = 0, bannerT = 0;
function toast(msg, ms = 2800) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), ms); }
function banner(html, color = "#ff3fa4", ms = 1600) { const b = $("banner"); b.innerHTML = html; b.style.setProperty("--bc", color); b.classList.remove("show"); void b.offsetWidth; b.classList.add("show"); clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove("show"), ms); }
function bump(el) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
function flyTo(el, glyph, n = 5, from = null) {
  const b = el.getBoundingClientRect();
  for (let i = 0; i < Math.min(14, n); i++) { const s = document.createElement("span"); s.className = "fly"; s.textContent = glyph; const sx = from ? from.x + (Math.random() - 0.5) * 30 : innerWidth * (0.35 + Math.random() * 0.3), sy = from ? from.y + (Math.random() - 0.5) * 30 : innerHeight * (0.45 + Math.random() * 0.2);
    s.style.left = `${sx}px`; s.style.top = `${sy}px`; s.style.setProperty("--dx", `${b.left + b.width / 2 - sx}px`); s.style.setProperty("--dy", `${b.top + b.height / 2 - sy}px`); s.style.animationDelay = `${i * 0.06}s`; document.body.appendChild(s); setTimeout(() => s.remove(), 1400); }
}
const cf = $("confetti"), cg = cf.getContext("2d"); let confs = [], cfRaf = 0;
function confetti(n = 140, colors = ["#ff3fa4", "#3ef0ff", "#ffd23f", "#7cff6a", "#9a6bff", "#ffffff"]) {
  cf.width = innerWidth; cf.height = innerHeight;
  for (let i = 0; i < n; i++) confs.push({ x: Math.random() * cf.width, y: -20 - Math.random() * 200, vx: (Math.random() - 0.5) * 120, vy: 150 + Math.random() * 220, r: 4 + Math.random() * 6, c: colors[i % colors.length], a: Math.random() * 6, s: (Math.random() - 0.5) * 8, round: Math.random() < 0.4 });
  if (!cfRaf) { let last = performance.now(); const f = (now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; cg.clearRect(0, 0, cf.width, cf.height); confs = confs.filter((p) => p.y < cf.height + 30); for (const p of confs) { p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.s * dt; cg.save(); cg.translate(p.x, p.y); cg.rotate(p.a); cg.fillStyle = p.c; if (p.round) { cg.beginPath(); cg.arc(0, 0, p.r * 0.7, 0, 7); cg.fill(); } else cg.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); cg.restore(); } if (confs.length) cfRaf = requestAnimationFrame(f); else { cfRaf = 0; cg.clearRect(0, 0, cf.width, cf.height); } }; cfRaf = requestAnimationFrame(f); }
}
const rchip = (r) => `<span class="rchip ${RARITIES[r].cls || ""}" style="--rc:${RARITIES[r].color}">${RARITIES[r].name}</span>`;
function renderPills() { $("coinsPill").textContent = `🪙 ${state.coins}`; $("tixPill").textContent = `🎟️ ${state.tickets}`; $("bookBtn").textContent = `📖 ${ownedCount()}/${CATALOG.length}`; }
function addCoins(n, from = null) { state.coins += n; save(); renderPills(); bump($("coinsPill")); if (n > 0) { flyTo($("coinsPill"), "🪙", n, from); SFX.coin(); } }
function addTickets(n) { state.tickets += n; save(); flyTo($("tixPill"), "🎟️", Math.min(10, n)); let i = 0; const t = setInterval(() => { SFX.ticket(i); if (++i >= Math.min(16, n)) clearInterval(t); }, 45); setTimeout(() => { renderPills(); bump($("tixPill")); }, 700); }

// --------------------------------------------------------------------------
//  Screens
// --------------------------------------------------------------------------
const stage = createStage($("view"));
let mode = "hall";
function setMode(m) { mode = m; for (const [id, k] of [["hallUi", "hall"], ["clawUi", "claw"], ["revealUi", "reveal"], ["playUi", "play"], ["polishUi", "polish"]]) $(id).classList.toggle("show", k === m); }
let fading = false;
function fadeTo(fn) { if (fading) return; fading = true; $("fade").classList.add("show"); setTimeout(() => { fn(); setTimeout(() => { $("fade").classList.remove("show"); fading = false; }, 80); }, 260); }

// --------------------------------------------------------------------------
//  Modals
// --------------------------------------------------------------------------
let modalOpen = null;
function openModal(id) { closeModal(); modalOpen = id; $(id).classList.add("show"); stage.pause(false); }
function closeModal() { if (!modalOpen) return; $(modalOpen).classList.remove("show"); modalOpen = null; }
document.querySelectorAll("[data-close]").forEach((b) => (b.onclick = () => { SFX.tap(); closeModal(); }));
document.querySelectorAll(".modal").forEach((m) => m.addEventListener("pointerdown", (e) => { if (e.target === m && m.id !== "welcomeModal") closeModal(); }));

// --------------------------------------------------------------------------
//  The arcade hall
// --------------------------------------------------------------------------
let hall = null;
function stationCard(i, st) {
  const el = $("station"); el.classList.toggle("off", !st); if (!st) return;
  if (st.kind === "machine") {
    const M = st.m, L = luckOf(M), full = L >= M.luck, total = poolOf(M).length;
    const owned = poolOf(M).filter((p) => state.owned[p.id]).length;
    el.style.setProperty("--sc", M.trim);
    el.innerHTML = `<h2>${M.emoji} ${M.name}${M.isNew ? ' <span class="rchip" style="--rc:#ffb000">NEW!</span>' : ""}</h2><p>${M.blurb}</p>
      <div class="odds">${oddsPct(M).map(([r, p]) => `<span class="rchip ${RARITIES[r].cls || ""}" style="--rc:${RARITIES[r].color}">${RARITIES[r].name} ${p < 1 ? p.toFixed(1) : Math.round(p)}%</span>`).join("")}</div>
      <div class="row"><span class="lucky" title="Lucky Meter">🍀 ${Array.from({ length: M.luck }, (_, k) => `<i class="${k < L ? "on" : ""}">⭐</i>`).join("")}${full ? " SUPER GRIP!" : ""}</span><span class="lucky">📖 ${owned}/${total}</span>
      <button class="act b-pink" id="stGo">▶ Play · 🪙 ${M.cost}</button></div>`;
  } else if (st.kind === "polish") {
    el.style.setProperty("--sc", "#3ef0ff");
    el.innerHTML = `<h2>🧽 Polish the Glass</h2><p>Help keep the claw machines sparkly! Rub the smudges off the glass for 30 seconds. Every clean spot = 🪙 1, and a totally clean window = 🪙 3 bonus!</p><div class="row"><button class="act b-cyan" id="stGo">🧽 Start the job</button></div>`;
  } else {
    el.style.setProperty("--sc", "#ffd23f");
    el.innerHTML = `<h2>🎟️ Prize Counter</h2><p>25 awesome prizes to trade your tickets for — like the NEW 🎄 Holly Jolly Snow Globe, Santa's Sleigh and a Giant Chicken Plush!</p><div class="row"><span class="lucky">🎟️ ${state.tickets} tickets</span><button class="act b-gold" id="stGo">🎟️ Open the counter</button></div>`;
  }
  $("stGo").onclick = () => { SFX.tap(); openStation(i); };
}
function openStation(i) { const st = STATIONS[i]; if (st.kind === "machine") openMachine(st.m); else if (st.kind === "polish") startPolish(); else openCounter(); }
$("lookBtn").onclick = () => { SFX.tap(); openLookMirror({ fallback: { onesie: "chicken" }, onChange: (l) => hall && hall.setLook(l), onClose: () => toast("👕 Looking great! 💖") }); };
$("prevSt").onclick = () => hall.walkTo((hall.sel < 0 ? nearSt() : hall.sel) - 1); $("nextSt").onclick = () => hall.walkTo((hall.sel < 0 ? nearSt() : hall.sel) + 1);
const nearSt = () => { const a = Math.atan2(hall.me.x, -hall.me.z); return Math.round(a / STEP + (STATIONS.length - 1) / 2); };
function goHall() { fadeTo(() => { stage.show(hall); setMode("hall"); stationCard(hall.sel, STATIONS[hall.sel]); }); }
$("freeBtn").onclick = () => { state.freeAt = Date.now() + FREE_EVERY; $("freeBtn").style.display = "none"; addCoins(5); SFX.sparkle(); toast("A gift from the arcade! +5 🪙"); };
setInterval(() => { $("freeBtn").style.display = mode === "hall" && Date.now() >= state.freeAt ? "block" : "none"; }, 1000);

// --------------------------------------------------------------------------
//  Playing a claw machine
// --------------------------------------------------------------------------
let claw = null, pendingWins = [], needRefill = false;
const dirs = { u: false, d: false, l: false, r: false }, keys = {};
function setInput() {
  const ix = (dirs.r || keys.r ? 1 : 0) - (dirs.l || keys.l ? 1 : 0), iy = (dirs.u || keys.u ? 1 : 0) - (dirs.d || keys.d ? 1 : 0), yaw = claw.yaw;
  // moves follow the camera, so "right" is always right on screen (even peeking from the side)
  claw.input.x = ix * Math.cos(yaw) - iy * Math.sin(yaw); claw.input.z = -ix * Math.sin(yaw) - iy * Math.cos(yaw);
  if (claw.st.phase !== "move") { claw.input.x = claw.input.z = 0; }
}
document.querySelectorAll("#pad button").forEach((b) => {
  const d = b.dataset.dir, on = (e) => { e.preventDefault(); dirs[d] = true; b.classList.add("on"); setInput(); }, off = () => { dirs[d] = false; b.classList.remove("on"); setInput(); };
  b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off);
});
const KEYMAP = { ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r" };
addEventListener("keydown", (e) => {
  if (mode !== "claw" || modalOpen) return;
  if (KEYMAP[e.code]) { keys[KEYMAP[e.code]] = true; setInput(); e.preventDefault(); }
  if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); if (claw.st.phase === "move") doDrop(); else if (claw.st.phase === "idle") startClaw(); }
  if (e.code === "KeyV") $("viewBtn").click();
});
addEventListener("keyup", (e) => { if (KEYMAP[e.code]) { keys[KEYMAP[e.code]] = false; if (claw) setInput(); } });
function luckBox(M) { const L = luckOf(M), full = L >= M.luck; $("luckBox").classList.toggle("super", full); $("luckBox").innerHTML = `${M.emoji} ${M.name}<br /><span class="lucky">🍀 ${Array.from({ length: M.luck }, (_, k) => `<i class="${k < L ? "on" : ""}">⭐</i>`).join("")}</span>${full ? "<br />⚡ SUPER GRIP ready!" : ""}`; }
function clawIdleUi() {
  const M = claw.machine, full = luckOf(M) >= M.luck; $("pad").style.display = "none"; $("dropBtn").style.display = "none"; $("startWrap").style.display = "flex";
  $("startBtn").innerHTML = `${full ? "⚡ SUPER GRIP! " : "▶ "}Play · 🪙 ${M.cost}`; $("startBtn").className = `act ${full ? "b-gold" : "b-pink"}`; $("timerN").textContent = "20"; $("timer").style.setProperty("--p", 1); $("timer").classList.remove("low"); luckBox(M);
}
function openMachine(M) { fadeTo(() => { claw.load(M); stage.show(claw); setMode("claw"); clawIdleUi(); $("viewBtn").textContent = "👀 Side peek"; }); }
function startClaw() {
  const M = claw.machine; if (claw.st.phase !== "idle" || pendingWins.length) return;
  if (needRefill) { claw.refill(); needRefill = false; }
  if (state.coins < M.cost) { SFX.nope(); toast(`You need ${M.cost - state.coins} more 🪙 — tap chickens 🐔 or polish glass 🧽 to earn more!`, 3500); return; }
  addCoins(-M.cost); state.plays++; save();
  const L = luckOf(M), sup = L >= M.luck; claw.start({ time: 20, bonus: L * 0.035, superGrip: sup });
  if (sup) { banner("⚡ SUPER GRIP! ⚡<small>This claw will hold on tight!</small>", "#ffd23f", 1800); SFX.superGrip(); }
  $("pad").style.display = "grid"; $("dropBtn").style.display = "block"; $("startWrap").style.display = "none"; setInput();
}
function doDrop() { claw.drop(); $("pad").style.display = "none"; $("dropBtn").style.display = "none"; Object.keys(dirs).forEach((k) => (dirs[k] = false)); document.querySelectorAll("#pad button").forEach((b) => b.classList.remove("on")); }
$("startBtn").onclick = () => startClaw();
$("dropBtn").addEventListener("pointerdown", (e) => { e.preventDefault(); doDrop(); });
$("backBtn").onclick = () => { if (claw.st.phase !== "idle") { toast("Wait for the claw to finish! 🕹️"); return; } SFX.tap(); goHall(); };
$("viewBtn").onclick = () => { SFX.tap(); const side = Math.abs(claw.yaw) < 0.5; claw.look(side ? "side" : "front"); $("viewBtn").textContent = side ? "🎯 Front view" : "👀 Side peek"; setTimeout(setInput, 50); };
let lastSec = 99;
const clawEvents = {
  timer(t) { const s = Math.ceil(t); $("timerN").textContent = s; $("timer").style.setProperty("--p", Math.max(0, t / 20)); $("timer").classList.toggle("low", t < 5); if (s !== lastSec && s <= 5 && s > 0) SFX.ticket(s); lastSec = s; },
  phase(p) { if (p === "drop") { $("timer").classList.remove("low"); } },
  grab(s, sup) { SFX.drum(); banner(sup ? "⚡ Holding tight! ⚡" : s > 0.8 ? "Great grab! 🤩" : s > 0.55 ? "Got it… 🤞" : "Wobbly grab… 🤞", sup ? "#ffd23f" : "#3ef0ff", 1300); },
  slip() { SFX.soClose(); banner("Ooh! So close! 💫", "#3ef0ff", 1300); },
  capsuleIn(c) { SFX.gotIt(); banner(c.golden ? "🌟 GOLDEN CAPSULE! 🌟" : "🎉 GOT ONE! 🎉", c.golden ? "#ffd23f" : "#ff3fa4", 1800); confetti(c.golden ? 240 : 160, c.golden ? ["#ffd23f", "#fff3a8", "#ffffff", "#ffae00"] : undefined); },
  done({ wins }) {
    const M = claw.machine;
    if (wins.length) { state.luck[M.id] = 0; state.wins += wins.length; pendingWins = wins.map((c) => ({ color: c.color, golden: c.golden })); needRefill = true; save(); setTimeout(nextReveal, 700); }
    else {
      const before = luckOf(M); state.luck[M.id] = Math.min(M.luck, before + 1); save(); addTickets(1); SFX.luckUp();
      if (luckOf(M) >= M.luck && before < M.luck) { banner("🍀 Lucky Meter FULL! 🍀<small>Your next try gets a SUPER GRIP!</small>", "#7cff6a", 2400); SFX.superGrip(); }
      else toast(`So close! +1 🎟️ and your Lucky Meter went up 🍀 Try again!`);
      clawIdleUi();
    }
  },
};

// --------------------------------------------------------------------------
//  Opening capsules + prize cards
// --------------------------------------------------------------------------
let reveal = null, revealCtx = null;
function grant(prize, viaTickets = false) {
  const isNew = !state.owned[prize.id]; state.owned[prize.id] = (state.owned[prize.id] || 0) + 1;
  let tix = 0; if (!viaTickets) { tix = RARITIES[prize.r].tickets; if (!isNew) tix = Math.round(tix * 1.5); }
  save(); renderPills(); return { isNew, tix };
}
function nextReveal() {
  const w = pendingWins.shift(); if (!w) return; const M = claw.machine, prize = rollPrize(M, { golden: w.golden });
  revealCtx = { prize, from: "claw", M, ...grant(prize) };
  fadeTo(() => { $("rCard").classList.remove("show"); $("rCard").innerHTML = ""; reveal.start({ prize, color: w.color, golden: w.golden }); stage.show(reveal); setMode("reveal"); });
}
const revealEvents = {
  prompt(t) { $("rPrompt").style.display = t ? "block" : "none"; $("rPrompt").textContent = t; },
  revealed(prize) {
    const ctx = revealCtx, R = RARITIES[prize.r], c = $("rCard"); c.style.setProperty("--rc", R.color);
    if (R.rank >= 4) confetti(200 + R.rank * 30); else confetti(90);
    let gain = ""; if (ctx.from === "claw") gain = ctx.isNew ? `+${ctx.tix} 🎟️ tickets!` : `You already had one — so here's +${ctx.tix} 🎟️ bonus tickets!`; else gain = "It's yours! Thanks for trading! 🎟️";
    const again = ctx.from === "claw" ? (pendingWins.length ? `<button class="act b-gold" id="rNext">💊 Next capsule! ▶</button>` : `<button class="act b-pink" id="rAgain">🔁 Again · 🪙 ${ctx.M.cost}</button>`) : `<button class="act b-gold" id="rCounter">🎟️ Back to the counter</button>`;
    c.innerHTML = `${ctx.isNew ? '<div class="newb">NEW!</div>' : ""}${rchip(prize.r)}<h2>${prize.emoji} ${prize.name}</h2><div class="blurb">${prize.blurb}</div><div class="gain">${gain}</div>
      <div class="btnrow"><button class="act b-lime" id="rPlay">🧸 Play with it!</button>${again}${pendingWins.length ? "" : '<button class="act b-dark" id="rBack">⬅ Arcade</button>'}</div>`;
    c.classList.add("show"); if (ctx.tix) setTimeout(() => addTickets(ctx.tix), 400);
    $("rPlay").onclick = () => { SFX.tap(); openPlay(prize, ctx.from === "claw" ? (pendingWins.length ? "reveal" : "claw") : "counter"); };
    if ($("rBack")) $("rBack").onclick = () => { SFX.tap(); goHall(); };
    if ($("rNext")) $("rNext").onclick = () => { SFX.tap(); nextReveal(); };
    if ($("rAgain")) $("rAgain").onclick = () => { SFX.tap(); backToClaw(true); };
    if ($("rCounter")) $("rCounter").onclick = () => { SFX.tap(); goHall(); setTimeout(openCounter, 320); };
  },
};
function backToClaw(playNow = false) { fadeTo(() => { if (needRefill) { claw.refill(); needRefill = false; } stage.show(claw); setMode("claw"); clawIdleUi(); if (playNow) setTimeout(startClaw, 300); }); }

// --------------------------------------------------------------------------
//  🎟️ The Prize Counter (25 prizes)
// --------------------------------------------------------------------------
function openCounter() {
  $("counterTix").textContent = `You have 🎟️ ${state.tickets} tickets`;
  $("counterGrid").innerHTML = TICKET_PRIZES.map((p) => { const R = RARITIES[p.r], n = state.owned[p.id] || 0, can = state.tickets >= p.price;
    return `<div class="card" style="--rc:${R.color}">${n ? `<span class="own">Got ×${n}</span>` : ""}${p.tag === "xmas" ? '<span class="newtag">🎄 NEW!</span>' : ""}<img data-thumb="${p.id}" alt="" /><span class="em">${p.emoji}</span>${rchip(p.r)}<b>${p.name}</b><span class="price">🎟️ ${p.price}</span>
      <button class="act ${can ? "b-pink" : "b-dark"}" data-buy="${p.id}" ${can ? "" : "disabled"}>${can ? "Trade!" : `Need ${p.price - state.tickets} more`}</button></div>`; }).join("");
  $("counterGrid").querySelectorAll("[data-buy]").forEach((b) => (b.onclick = () => buyTicketPrize(b.dataset.buy)));
  openModal("counterModal"); hydrate($("counterGrid"), prizeById);
}
function buyTicketPrize(id) {
  const p = prizeById(id); if (!p || state.tickets < p.price) { SFX.nope(); return; }
  state.tickets -= p.price; SFX.buy(); renderPills(); revealCtx = { prize: p, from: "counter", ...grant(p, true) }; closeModal();
  fadeTo(() => { $("rCard").classList.remove("show"); reveal.start({ prize: p, direct: true }); stage.show(reveal); setMode("reveal"); revealEvents.prompt(""); });
}

// --------------------------------------------------------------------------
//  📖 The Prize Book
// --------------------------------------------------------------------------
let bookTab = "all";
function openBook() {
  const n = ownedCount(), N = CATALOG.length;
  $("bookTop").innerHTML = `<p class="sub">You've collected <b>${n}</b> of <b>${N}</b> prizes! Tap one to play with it.</p><div class="progress"><i style="width:${(n / N) * 100}%"></i></div><div class="odds" style="margin-top:6px">${RARITY_IDS.map((r) => rchip(r)).join("")}</div>`;
  const tabs = [["all", "⭐ All"], ...Object.entries(THEME_NAMES), ["ticket", "🎟️ Counter"]];
  $("bookTabs").innerHTML = tabs.map(([k, l]) => `<button class="${k === bookTab ? "on" : ""}" data-tab="${k}">${l}</button>`).join("");
  $("bookTabs").querySelectorAll("button").forEach((b) => (b.onclick = () => { bookTab = b.dataset.tab; SFX.tap(); openBook(); }));
  const sect = (title, list) => `<div class="sect">${title} <small style="color:var(--muted)">${list.filter((p) => state.owned[p.id]).length}/${list.length}</small></div><div class="grid">${list.map(slot).join("")}</div>`;
  const slot = (p) => state.owned[p.id] ? `<div class="card tap" style="--rc:${RARITIES[p.r].color}" data-play="${p.id}"><span class="own">×${state.owned[p.id]}</span><img data-thumb="${p.id}" alt="" /><span class="em">${p.emoji}</span>${rchip(p.r)}<b>${p.name}</b></div>`
    : `<div class="card locked"><div class="qm">❔</div>${rchip(p.r)}<b>???</b></div>`;
  let html = "";
  for (const [k, l] of Object.entries(THEME_NAMES)) if (bookTab === "all" || bookTab === k) html += sect(`${l} capsules`, CAPSULE_PRIZES.filter((p) => p.theme === k));
  if (bookTab === "all" || bookTab === "ticket") html += sect("🎟️ Prize Counter", TICKET_PRIZES);
  $("bookBody").innerHTML = html; $("bookBody").querySelectorAll("[data-play]").forEach((c) => (c.onclick = () => { SFX.tap(); closeModal(); openPlay(prizeById(c.dataset.play), "book"); }));
  if (modalOpen !== "bookModal") openModal("bookModal"); hydrate($("bookBody"), prizeById);
}
$("bookBtn").onclick = () => { if (mode === "claw" && claw.st.phase !== "idle") return; if (mode === "polish") return; SFX.tap(); openBook(); };
$("resetBtn").onclick = () => { SFX.tap(); openModal("confirmModal"); };
$("confirmReset").onclick = () => { wiping = true; try { localStorage.removeItem(SAVE_KEY); } catch {} location.reload(); };

// --------------------------------------------------------------------------
//  🧸 Play with a prize
// --------------------------------------------------------------------------
let play = null, playBack = "hall";
function openPlay(prize, back = "hall") {
  playBack = back;
  fadeTo(() => { play.load(prize); stage.show(play); setMode("play"); renderPlayCard(); });
}
function renderPlayCard() {
  const p = play.prize, R = RARITIES[p.r], c = $("pCard"); c.style.setProperty("--rc", R.color);
  const mine = CATALOG.filter((x) => state.owned[x.id]), i = mine.findIndex((x) => x.id === p.id);
  c.innerHTML = `${rchip(p.r)}<h2>${p.emoji} ${p.name}</h2><div class="hint">${HINTS[p.play]}</div>
    <div class="btnrow">${mine.length > 1 ? `<button class="act b-purple" id="pPrev">‹</button>` : ""}<button class="act b-dark" id="pBack">⬅ ${playBack === "claw" ? "Back to the claw" : playBack === "reveal" ? "Next capsule" : playBack === "counter" ? "Prize Counter" : playBack === "book" ? "Prize Book" : "Arcade"}</button>${mine.length > 1 ? `<button class="act b-purple" id="pNext">›</button>` : ""}</div>`;
  const go = (d) => { SFX.tap(); const nx = mine[(i + d + mine.length) % mine.length]; play.load(nx); renderPlayCard(); };
  if ($("pPrev")) $("pPrev").onclick = () => go(-1); if ($("pNext")) $("pNext").onclick = () => go(1);
  $("pBack").onclick = () => { SFX.tap(); if (playBack === "claw") backToClaw(); else if (playBack === "reveal") nextReveal(); else if (playBack === "counter") { goHall(); setTimeout(openCounter, 320); } else if (playBack === "book") { goHall(); setTimeout(openBook, 320); } else goHall(); };
}

// --------------------------------------------------------------------------
//  🧽 Polish the Glass (job)
// --------------------------------------------------------------------------
const polish = createPolish($("polishCanvas"), {
  tick(t, n) { $("polishTop").textContent = `🧽 ${Math.ceil(t)}s · ✨ ${n} sparkly · rub the smudges!`; },
  clean(n, x, y) { addCoins(1, { x, y }); },
  allClean() { banner("✨ Sparkly clean! ✨<small>+3 bonus coins — here come more smudges!</small>", "#3ef0ff", 1500); addCoins(3); },
  end(n) { state.polished++; save(); banner(`Thanks for helping! 🧽<small>You earned 🪙 ${n} coins</small>`, "#3ef0ff", 2200); SFX.gotIt(); confetti(100); setTimeout(goHall, 2200); },
});
function startPolish() {
  const M = MACHINES[Math.floor(Math.random() * MACHINES.length)];
  fadeTo(() => { claw.load(M); claw.look("front"); stage.show(claw); setMode("polish"); setTimeout(() => polish.start(claw.glassRect()), 500); });
}

// --------------------------------------------------------------------------
//  Boot
// --------------------------------------------------------------------------
setTimeout(() => {
  hall = createHall(stage, {
    select: (i, st) => stationCard(i, st), open: (i) => openStation(i), canWalk: () => mode === "hall" && !modalOpen && !lookMirrorOpen(),
    egg(n, at, ch) { addCoins(n, at); toast(ch.golden ? `A golden egg from the golden hen! +${n} 🪙` : `Bawk! She laid an egg full of coins! +${n} 🪙`); },
    chickenBusy() { toast("She's having a little rest — try another chicken! 🐔"); },
  });
  claw = createClawView(stage, clawEvents);
  reveal = createReveal(stage, revealEvents);
  play = createPlay(stage, { loved: (p) => toast(`${p.name} loves you SO much! 💖`) });
  stage.show(hall); setMode("hall"); stationCard(hall.sel, STATIONS[hall.sel]); renderPills();
  $("loading").style.display = "none";
  if (!state.welcomed) { openModal("welcomeModal"); $("welcomeGo").onclick = () => { state.welcomed = true; save(); SFX.sparkle(); closeModal(); }; }
  // test hook (see CLAUDE.md)
  window.__claw = { stage, get state() { return state; }, hall, claw, reveal, play, polish, get mode() { return mode; }, MACHINES, CATALOG, STATIONS, rollPrize, openMachine, startClaw, drop: doDrop, openCounter, buyTicketPrize, openBook, openPlay, startPolish, goHall, nextReveal, addCoins, addTickets: (n) => { state.tickets += n; save(); renderPills(); } };
}, 30);
