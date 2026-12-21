// ==========================================================================
//  Emmy's Card Catastrophe — hub. A cozy 3D card shop you walk around in.
//  Six ORIGINAL card sets (THE ISLEE, Cluck Club, Sugar Rush, Starlight
//  Voyage, Dreamweave and the NEW Christmas set Jolly Jingle) — 144 cards
//  across 8 rarities. Buy a pack, rip it open, flip the cards one by one
//  (the best one is always last!) and fill up your Binder. Coins come from
//  selling extra cards to Penny Pecks, the sorting job, chickens 🐔 and a
//  free pack every few minutes.
// ==========================================================================
import "./nozoom.js"; // first: no accidental Safari zoom
import { createStage } from "./card3d/stage.js";
import { createShop } from "./card3d/shop.js";
import { openLookMirror } from "./lookmirror.js";
import { createOpener } from "./card3d/opener.js";
import { createInspect } from "./card3d/inspect.js";
import { createSort } from "./card3d/sort.js";
import { drawFace, drawLocked, CW, CH } from "./card3d/art.js";
import { PACKS, CATALOG, RARITIES, HOLO_FROM, PITY, SET_SIZE, cardById, packById, rollPack, fmtPct, packChance } from "./card3d/data.js";
import { SFX, audio, setMuted, startMusic, music, setMusic } from "./card3d/audio.js";

const $ = (id) => document.getElementById(id);
const SAVE_KEY = "emmy.cards.save.v1", GIFT_EVERY = 4 * 60 * 1000, SET_BONUS = 50;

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
function fresh() { return { coins: 40, owned: {}, fresh: {}, pity: 0, opened: 0, giftAt: Date.now(), welcomed: false, sorted: 0, sets: {}, firstR: {} }; }
function load() { try { const raw = localStorage.getItem(SAVE_KEY); if (raw) { const s = { ...fresh(), ...JSON.parse(raw) }; for (const k of ["owned", "fresh", "sets", "firstR"]) s[k] = s[k] || {}; return s; } } catch {} return fresh(); }
let state = load(), wiping = false;
function save() { if (wiping) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch {} }
addEventListener("pagehide", save);
const ownedCount = () => CATALOG.filter((c) => state.owned[c.id]).length;
const setCount = (P) => P.cardIds.filter((id) => state.owned[id]).length;
const extrasValue = () => CATALOG.reduce((s, c) => s + Math.max(0, (state.owned[c.id] || 0) - 1) * RARITIES[c.r].sell, 0);

// --------------------------------------------------------------------------
//  UI helpers: toast, banner, flying coins, confetti
// --------------------------------------------------------------------------
let toastT = 0, bannerT = 0;
function toast(msg, ms = 2800) { const t = $("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), ms); }
function banner(html, color = "#ff5fae", ms = 1800) { const b = $("banner"); b.innerHTML = html; b.style.setProperty("--bc", color); b.classList.remove("show"); void b.offsetWidth; b.classList.add("show"); clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove("show"), ms); }
function bump(el) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
function flyTo(el, glyph, n = 5, from = null) {
  const b = el.getBoundingClientRect();
  for (let i = 0; i < Math.min(14, n); i++) { const s = document.createElement("span"); s.className = "fly"; s.textContent = glyph; const sx = from ? from.x + (Math.random() - 0.5) * 30 : innerWidth * (0.35 + Math.random() * 0.3), sy = from ? from.y + (Math.random() - 0.5) * 30 : innerHeight * (0.45 + Math.random() * 0.2);
    s.style.left = `${sx}px`; s.style.top = `${sy}px`; s.style.setProperty("--dx", `${b.left + b.width / 2 - sx}px`); s.style.setProperty("--dy", `${b.top + b.height / 2 - sy}px`); s.style.animationDelay = `${i * 0.06}s`; document.body.appendChild(s); setTimeout(() => s.remove(), 1400); }
}
const cf = $("confetti"), cg = cf.getContext("2d"); let confs = [], cfRaf = 0;
function confetti(n = 140, colors = ["#ff5fae", "#6ec6ff", "#ffd25f", "#7cff9a", "#a985ff", "#ffffff"]) {
  cf.width = innerWidth; cf.height = innerHeight;
  for (let i = 0; i < n; i++) confs.push({ x: Math.random() * cf.width, y: -20 - Math.random() * 200, vx: (Math.random() - 0.5) * 120, vy: 150 + Math.random() * 220, r: 4 + Math.random() * 6, c: colors[i % colors.length], a: Math.random() * 6, s: (Math.random() - 0.5) * 8, round: Math.random() < 0.4 });
  if (!cfRaf) { let last = performance.now(); const f = (now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; cg.clearRect(0, 0, cf.width, cf.height); confs = confs.filter((p) => p.y < cf.height + 30); for (const p of confs) { p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.s * dt; cg.save(); cg.translate(p.x, p.y); cg.rotate(p.a); cg.fillStyle = p.c; if (p.round) { cg.beginPath(); cg.arc(0, 0, p.r * 0.7, 0, 7); cg.fill(); } else cg.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); cg.restore(); } if (confs.length) cfRaf = requestAnimationFrame(f); else { cfRaf = 0; cg.clearRect(0, 0, cf.width, cf.height); } }; cfRaf = requestAnimationFrame(f); }
}
const rchip = (r, extra = "") => `<span class="rchip ${RARITIES[r].cls || ""}" style="--rc:${RARITIES[r].color}">${RARITIES[r].icon} ${RARITIES[r].name}${extra}</span>`;
function renderPills() { $("coinsPill").textContent = `🪙 ${state.coins}`; $("bookBtn").textContent = `📖 ${ownedCount()}/${CATALOG.length}`; }
function addCoins(n, from = null) { state.coins += n; save(); renderPills(); bump($("coinsPill")); if (n > 0) { flyTo($("coinsPill"), "🪙", n, from); SFX.coin(); } }

// --------------------------------------------------------------------------
//  Screens
// --------------------------------------------------------------------------
const stage = createStage($("view"));
let mode = "shop";
function setMode(m) { mode = m; for (const [id, k] of [["shopUi", "shop"], ["openUi", "open"], ["inspectUi", "inspect"]]) $(id).classList.toggle("show", k === m); syncLock(); }
let fading = false;
function fadeTo(fn) { if (fading) { setTimeout(() => fadeTo(fn), 120); return; } fading = true; /* never drop a screen change */ $("fade").classList.add("show"); setTimeout(() => { fn(); setTimeout(() => { $("fade").classList.remove("show"); fading = false; }, 80); }, 260); }

// --------------------------------------------------------------------------
//  Modals
// --------------------------------------------------------------------------
let modalOpen = null;
function openModal(id) { closeModal(true); modalOpen = id; $(id).classList.add("show"); syncLock(); }
function closeModal(quiet) { if (!modalOpen) return; const was = modalOpen; $(modalOpen).classList.remove("show"); modalOpen = null; if (was === "sortModal") sort.stop(); syncLock(); if (!quiet && mode === "shop") stationCard(shop.near); }
document.querySelectorAll("[data-close]").forEach((b) => (b.onclick = () => { SFX.tap(); closeModal(); }));
document.querySelectorAll(".modal").forEach((m) => m.addEventListener("pointerdown", (e) => { if (e.target === m && m.id !== "welcomeModal" && m.id !== "sortModal") { SFX.tap(); closeModal(); } }));
addEventListener("keydown", (e) => {
  if (e.key === "Escape") { if (modalOpen && modalOpen !== "welcomeModal") closeModal(); else if (mode === "inspect") $("iBack").click(); return; }
  if (!modalOpen && mode === "open" && (e.key === " " || e.key === "Enter")) { e.preventDefault(); opener.ctrl.tap(); }
  if (!modalOpen && mode === "shop" && (e.key === "Enter" || e.key === " ") && shop.near) { e.preventDefault(); const b = $("stGo"); if (b && !b.disabled) b.click(); }
});
function syncLock() { if (shop) shop.locked = mode !== "shop" || !!modalOpen; }

// --------------------------------------------------------------------------
//  The shop
// --------------------------------------------------------------------------
let shop = null, hintGone = false;
const giftReady = () => Date.now() >= state.giftAt;
const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
function luckyMeter() { const n = Math.min(PITY, state.pity); return `<span class="lucky" title="Lucky Star meter">🍀 ${Array.from({ length: PITY }, (_, k) => `<i class="${k < n ? "on" : ""}">⭐</i>`).join("")}</span>`; }
function stationCard(S) {
  const el = $("station"); if (!S || mode !== "shop") { el.classList.remove("show"); return; }
  if (S.kind === "pack") {
    const P = S.pack, can = state.coins >= P.price;
    el.style.setProperty("--sc", P.accent);
    el.innerHTML = `<h2>${P.emoji} ${P.name}${P.isNew ? ' <span class="rchip" style="--rc:#ff2f5f">NEW!</span>' : ""}</h2><p>${P.blurb}</p>
      <div class="odds">${P.oddsPct.map((p, r) => `<span class="rchip ${RARITIES[r].cls || ""}" style="--rc:${RARITIES[r].color}" title="${RARITIES[r].name}">${RARITIES[r].icon} ${fmtPct(p)}</span>`).join("")}</div>
      <p style="margin:-2px 0 6px;font-size:12px;opacity:.8">Odds for each card · 5 cards a pack · a ✦ Holo Rare or better is promised every ${PITY} packs</p>
      <div class="row">${luckyMeter()}<span class="lucky">📖 ${setCount(P)}/${SET_SIZE}</span>
      <button class="act b-pink" id="stGo" ${can ? "" : "disabled"}>${can ? `🛍️ Buy & open · 🪙 ${P.price}` : `Need ${P.price - state.coins} more 🪙`}</button></div>`;
    $("stGo").onclick = () => buyPack(P.id);
  } else if (S.kind === "counter") {
    const ev = extrasValue(), extras = CATALOG.reduce((s, c) => s + Math.max(0, (state.owned[c.id] || 0) - 1), 0);
    el.style.setProperty("--sc", "#ffd25f");
    el.innerHTML = `<h2>🐔 Penny Pecks</h2><p>"Bawk! Welcome to my shop, friend! I'll happily buy any extra cards you have — you always keep one of each for your binder."</p>
      <div class="row"><button class="act b-gold" id="stGo" ${ev ? "" : "disabled"}>💰 Sell ${extras} extra${extras === 1 ? "" : "s"} · +🪙 ${ev}</button>
      <button class="act ${giftReady() ? "b-green" : "b-dark"}" id="stGift" ${giftReady() ? "" : "disabled"}>${giftReady() ? "🎁 Free pack!" : `🎁 Next free pack in <span id="giftIn">${mmss(state.giftAt - Date.now())}</span>`}</button>
      <button class="act b-purple" id="stBook">📖 Binder</button></div>`;
    $("stGo").onclick = sellExtras; $("stGift").onclick = claimGift; $("stBook").onclick = () => openBinder();
  } else if (S.kind === "binder") {
    el.style.setProperty("--sc", "#a985ff");
    el.innerHTML = `<h2>📖 The Binder Nook</h2><p>Every card you find goes in your binder. You've found <b>${ownedCount()}</b> of <b>${CATALOG.length}</b>!</p><div class="row"><button class="act b-purple" id="stGo">📖 Open my binder</button></div>`;
    $("stGo").onclick = () => openBinder();
  } else if (S.kind === "sort") {
    el.style.setProperty("--sc", "#7ee28f");
    el.innerHTML = `<h2>🗂️ Help Wanted: Card Sorting</h2><p>Penny's new cards got all mixed up! Tap the right box for each card for 30 seconds. Every 2 cards = 🪙 1, plus a 🪙 3 thank-you!</p><div class="row"><button class="act b-green" id="stGo">🗂️ Start sorting</button></div>`;
    $("stGo").onclick = startSort;
  }
  el.classList.add("show");
}
setInterval(() => {
  $("giftPill").style.display = giftReady() && mode === "shop" ? "inline-block" : "none";
  const gi = $("giftIn"); if (gi) { if (giftReady()) stationCard(shop.near); else gi.textContent = mmss(state.giftAt - Date.now()); }
}, 1000);
$("giftPill").onclick = () => { SFX.tap(); if (shop.near && shop.near.kind === "counter") claimGift(); else { shop.walkTo(shop.stations.find((s) => s.id === "counter")); toast("Penny has a present for you at the counter! 🎁"); } };
$("bookBtn").onclick = () => { SFX.tap(); openBinder(); };
$("lookBtn").onclick = () => { if (mode !== "shop" || modalOpen) return; SFX.tap(); if (shop) shop.locked = true; openLookMirror({ onChange: (l) => shop && shop.setLook(l), onClose: () => { syncLock(); toast("👕 Looking great! 💖"); } }); };

// --------------------------------------------------------------------------
//  Buying + opening packs
// --------------------------------------------------------------------------
function buyPack(id) {
  const P = packById[id]; if (mode !== "shop" || opening) return false;
  if (state.coins < P.price) { SFX.nope(); toast(`You need ${P.price - state.coins} more 🪙 — try selling extras or sorting cards!`); return false; }
  state.coins -= P.price; renderPills(); bump($("coinsPill")); SFX.coinIn(); SFX.buy(); openPack(id); return true;
}
function claimGift() {
  if (!giftReady()) return; state.giftAt = Date.now() + GIFT_EVERY; save(); SFX.sparkle(); SFX.bawk();
  const P = PACKS[Math.floor(Math.random() * PACKS.length)]; toast(`Penny gives you a free ${P.name} pack! 🎁`); setTimeout(() => openPack(P.id), 500);
}
let lastPack = null, opening = false;
function openPack(id, { ids = null } = {}) {
  if (opening) return null; opening = true; lastPack = id; const pity = state.pity + 1 >= PITY;
  ids = ids || rollPack(id, { pity });
  const seen = new Set(), isNew = ids.map((cid) => { const n = !state.owned[cid] && !seen.has(cid); seen.add(cid); return n; });
  for (const cid of ids) { state.owned[cid] = (state.owned[cid] || 0) + 1; }
  ids.forEach((cid, i) => { if (isNew[i]) state.fresh[cid] = 1; });
  const best = Math.max(...ids.map((cid) => cardById[cid].r)); state.pity = best >= HOLO_FROM ? 0 : state.pity + 1; state.opened++; save();
  closeModal(true); $("station").classList.remove("show"); $("oDone").classList.remove("show"); $("oCard").classList.remove("show");
  fadeTo(() => { opening = false; stage.show(opener); setMode("open"); $("oSkip").style.display = "block"; opener.start(id, ids, isNew); });
  return ids;
}
function prompt(t) { const p = $("oPrompt"); p.textContent = t; p.style.display = t ? "block" : "none"; }
const BIG = { 4: ["EPIC!", "#a985ff"], 5: ["LEGENDARY!!", "#ff9a3c"], 6: ["✨ MYTHIC!!! ✨", "#ff5fae"], 7: ["🌟 GOLDEN SECRET 🌟", "#ffd25f"], 8: ["💎 DIAMOND!!! 💎", "#7fd0f0"], 9: ["🌈 RAINBOW SECRET 🌈", "#ff5d8f"], 10: ["🌌 GALAXY SECRET 🌌", "#8a6bff"], 11: ["👑 CRYSTAL CROWN 👑", "#ff9ae8"] };
const BIG_CONF = { 7: ["#ffd25f", "#fff3a8", "#ffb000", "#ffffff"], 8: ["#ffffff", "#c9fbff", "#7fd0f0", "#e8f8ff"], 10: ["#5a3ad8", "#8a6bff", "#1c4aa8", "#ffffff", "#ffd25f"], 11: ["#ffd1f4", "#ffffff", "#e88ae0", "#fff3a8", "#c9fbff"] };
function onReveal(i, id, isNew, r) {
  const c = cardById[id], R = RARITIES[r], P = packById[c.set];
  SFX.reveal(Math.min(10, r + (r >= 5 ? 2 : 0))); if (r >= 5) setTimeout(() => SFX.gotIt(), 400); if (r >= 3 && r < 5) SFX.sparkle();
  if (BIG[r]) { banner(`${BIG[r][0]}<small>${c.name}</small>`, BIG[r][1], r >= 8 ? 3200 : r >= 6 ? 2600 : 1900); confetti(r >= 8 ? 360 : r >= 6 ? 260 : r >= 5 ? 180 : 90, BIG_CONF[r]); }
  if (!state.firstR[r] && r >= 2) { state.firstR[r] = 1; save(); setTimeout(() => toast(`Your very first ${R.name}! ${R.icon}`), BIG[r] ? 1900 : 300); }
  const el = $("oCard"); el.style.setProperty("--rc", R.color);
  el.innerHTML = `${isNew ? '<div class="newb">NEW! ✨</div>' : ""}${rchip(r)}<h2>${c.e} ${c.name}</h2><div class="blurb">${P.emoji} ${P.name} · #${String(c.no).padStart(2, "0")}/${SET_SIZE} · You have ×${state.owned[id]}</div><div class="tapnext">${i < 4 ? "Tap to keep going 👆" : "Tap to see your whole pull! 👆"}</div>`;
  el.classList.add("show");
}
function onDone(ids, isNew) {
  $("oSkip").style.display = "none"; prompt(""); $("oCard").classList.remove("show");
  const P = packById[lastPack], best = Math.max(...ids.map((cid) => cardById[cid].r)), nNew = isNew.filter(Boolean).length, can = state.coins >= P.price;
  const el = $("oDone"); el.style.setProperty("--rc", RARITIES[best].color);
  el.innerHTML = `<h2>Your pull! ${best >= 5 ? "🤩" : best >= 3 ? "✨" : "🎉"}</h2><div class="pull">${ids.map((cid, i) => rchip(cardById[cid].r, isNew[i] ? " · NEW" : "")).join("")}</div>
    <div class="blurb">${nNew ? `${nNew} new card${nNew === 1 ? "" : "s"} for your binder!` : "All repeats this time — Penny will buy your extras!"} Tap a card to look closer.</div>
    <div class="btnrow"><button class="act b-pink" id="dAgain" ${can ? "" : "disabled"}>${can ? `🛍️ Another ${P.emoji} · 🪙 ${P.price}` : `Need ${P.price - state.coins} more 🪙`}</button><button class="act b-purple" id="dBook">📖 Binder</button><button class="act b-dark" id="dShop">🛍️ Shop</button></div>`;
  el.classList.add("show");
  $("dAgain").onclick = () => { if (state.coins < P.price || opening) return; state.coins -= P.price; renderPills(); SFX.coinIn(); el.classList.remove("show"); openPack(P.id); };
  $("dBook").onclick = () => { SFX.tap(); openBinder(P.id); };
  $("dShop").onclick = () => { SFX.tap(); goShop(); };
  checkSet(P);
}
function checkSet(P) {
  if (state.sets[P.id] || setCount(P) < SET_SIZE) return;
  state.sets[P.id] = 1; save(); setTimeout(() => { banner(`SET COMPLETE!<small>${P.emoji} ${P.name}</small>`, "#7cff9a", 2600); confetti(240); SFX.gotIt(); addCoins(SET_BONUS); toast(`You found every ${P.name} card! +${SET_BONUS} 🪙`); }, 900);
}
$("oSkip").onclick = () => { SFX.tap(); opener.ctrl.skip(); };
function goShop() { fadeTo(() => { $("oDone").classList.remove("show"); $("oCard").classList.remove("show"); prompt(""); stage.show(shop); setMode("shop"); stationCard(shop.near); renderPills(); }); }
function closeOpen() { goShop(); }

// --------------------------------------------------------------------------
//  Looking at a card up close
// --------------------------------------------------------------------------
let inspectFrom = null;
function inspectCard(id, from = mode === "open" ? "open" : "binder") {
  if (!state.owned[id]) return; inspectFrom = { from, set: cardById[id].set }; delete state.fresh[id]; save(); closeModal(true);
  fadeTo(() => { stage.show(inspect); inspect.show(id); setMode("inspect"); renderInspect(id); });
}
function renderInspect(id) {
  const c = cardById[id], R = RARITIES[c.r], P = packById[c.set], n = state.owned[id] || 0, el = $("iCard");
  el.style.setProperty("--rc", R.color);
  el.innerHTML = `${rchip(c.r)}<h2>${c.e} ${c.name}</h2><div class="blurb">${P.emoji} ${P.name} · #${String(c.no).padStart(2, "0")}/${SET_SIZE} · "${c.flavor}"</div>
    <div class="blurb"><b>You have ×${n}</b> · Drag the card to tilt it${c.r >= HOLO_FROM ? " and watch it shimmer ✨" : ""}</div>
    <div class="btnrow">${n > 1 ? `<button class="act b-gold" id="iSell">💰 Sell 1 extra · +🪙 ${R.sell}</button>` : ""}<button class="act b-dark" id="iDone">⬅ Back</button></div>`;
  el.classList.add("show");
  if ($("iSell")) $("iSell").onclick = () => { if ((state.owned[id] || 0) < 2) return; state.owned[id]--; SFX.cash(); addCoins(R.sell); renderInspect(id); };
  $("iDone").onclick = () => $("iBack").click();
}
$("iBack").onclick = () => {
  SFX.tap(); $("iCard").classList.remove("show"); const f = inspectFrom || { from: "shop" };
  if (f.from === "open") fadeTo(() => { stage.show(opener); setMode("open"); $("oDone").classList.add("show"); });
  else fadeTo(() => { stage.show(shop); setMode("shop"); if (f.from === "binder") openBinder(f.set); else stationCard(shop.near); });
};

// --------------------------------------------------------------------------
//  The Binder
// --------------------------------------------------------------------------
let binderTab = PACKS[0].id;
function openBinder(tab = binderTab) {
  binderTab = tab; const got = ownedCount();
  $("binderTop").innerHTML = `<p class="sub">You've found <b>${got}</b> of <b>${CATALOG.length}</b> cards · ${state.opened} pack${state.opened === 1 ? "" : "s"} opened</p><div class="progress"><i style="width:${(got / CATALOG.length) * 100}%"></i></div>`;
  $("binderTabs").innerHTML = PACKS.map((P) => `<button data-t="${P.id}" class="${P.id === tab ? "on" : ""}">${P.emoji} ${P.name} ${setCount(P)}/${SET_SIZE}${state.sets[P.id] ? " ✅" : ""}</button>`).join("") + `<button data-t="odds" class="${tab === "odds" ? "on" : ""}">🎲 Odds</button>`;
  $("binderTabs").querySelectorAll("button").forEach((b) => (b.onclick = () => { SFX.tap(); openBinder(b.dataset.t); }));
  const body = $("binderBody");
  if (tab === "odds") {
    body.innerHTML = `<p class="sub">Every card in a pack is rolled with these odds. Pricier packs are a little luckier!</p><div style="overflow:auto"><table class="rtable"><tr><td></td>${PACKS.map((P) => `<td class="n">${P.emoji}</td>`).join("")}</tr>${RARITIES.map((R, r) => `<tr><td>${rchip(r)}</td>${PACKS.map((P) => `<td class="n">${fmtPct(P.oddsPct[r])}</td>`).join("")}</tr>`).join("")}<tr><td><b>Chance of ✦ Holo+ in a pack</b></td>${PACKS.map((P) => `<td class="n">${fmtPct(packChance(P, HOLO_FROM) * 100)}</td>`).join("")}</tr></table></div>
      <p class="sub">🍀 Lucky Star meter: if ${PITY} packs in a row have no ✦ Holo Rare or better, the next pack promises one!</p>`;
  } else {
    const P = packById[tab]; body.innerHTML = `<p class="sub">${P.blurb}</p><div class="bgrid">${P.cardIds.map((id) => { const c = cardById[id], n = state.owned[id] || 0; return `<button class="tile ${n ? "got" : ""} ${n && c.r >= HOLO_FROM ? "shiny" : ""}" data-id="${id}" style="--rc:${RARITIES[c.r].color}"><canvas width="${Math.round(CW / 3.2)}" height="${Math.round(CH / 3.2)}"></canvas>${n > 1 ? `<span class="cnt">×${n}</span>` : ""}${n && state.fresh[id] ? '<span class="nw">NEW</span>' : ""}</button>`; }).join("")}</div>`;
    body.querySelectorAll(".tile").forEach((t) => { const id = t.dataset.id, c = cardById[id], g = t.querySelector("canvas").getContext("2d"); if (state.owned[id]) drawFace(g, c, CW / 3.2); else drawLocked(g, P, c.no, CW / 3.2); if (state.owned[id]) t.onclick = () => { SFX.tap(); inspectCard(id, "binder"); }; });
  }
  if (modalOpen !== "binderModal") openModal("binderModal");
}
$("resetBtn").onclick = () => { SFX.tap(); openModal("confirmModal"); };
$("confirmReset").onclick = () => { wiping = true; localStorage.removeItem(SAVE_KEY); location.reload(); };

// --------------------------------------------------------------------------
//  Earning coins: sell extras, the sorting job, chickens, free gifts
// --------------------------------------------------------------------------
function sellExtras() {
  const v = extrasValue(); if (!v) { toast("No extras to sell yet — keep opening packs!"); return 0; }
  for (const c of CATALOG) if ((state.owned[c.id] || 0) > 1) state.owned[c.id] = 1;
  SFX.cash(); SFX.cluck(); addCoins(v); toast(`Penny bought your extras! +${v} 🪙 Bawk, thank you!`); shop.cheer(); stationCard(shop.near); return v;
}
const sort = createSort($("sortModal"), { done(coins, n) { state.sorted += n; addCoins(coins); SFX.gotIt(); save(); } });
function startSort() { SFX.tap(); openModal("sortModal"); sort.start(); }
$("sortAgain").onclick = () => { SFX.tap(); sort.start(); };

// --------------------------------------------------------------------------
//  Boot
// --------------------------------------------------------------------------
let opener = null, inspect = null;
async function boot() {
  try { await Promise.race([document.fonts.load('700 40px "Fredoka"'), new Promise((r) => setTimeout(r, 1500))]); } catch {}
  shop = createShop(stage, {
    near: (S) => { stationCard(S); },
    arrive: () => {},
    open: (S) => { const b = $("stGo"); if (S.kind === "binder") openBinder(); else if (S.kind === "sort") startSort(); else if (b && !b.disabled) b.click(); },
    egg: (n, at) => { addCoins(n, at); toast(n >= 4 ? `The golden hen laid a golden egg! +${n} 🪙` : `Bawk! The chicken found ${n} 🪙 for you!`); },
    chickenBusy: () => toast("This chicken is taking a little rest. Try another one! 🐔", 1800),
    showcase: () => { SFX.sparkle(); toast("THE GOLDEN ISLEE — one of the rarest cards in the shop! Can you find one? 🏝️✨", 3200); },
    walk: () => { if (!hintGone) { hintGone = true; $("shopHint").style.opacity = 0; } },
  });
  opener = createOpener(stage, { prompt, reveal: onReveal, done: onDone, hideCard: () => $("oCard").classList.remove("show"), inspect: (id) => inspectCard(id, "open") });
  inspect = createInspect(stage);
  stage.show(shop); setMode("shop"); renderPills();
  setTimeout(() => { if (!hintGone) { hintGone = true; $("shopHint").style.opacity = 0; } }, 12000);
  $("loading").remove();
  if (!state.welcomed) openModal("welcomeModal");
}
$("welcomeGo").onclick = () => { state.welcomed = true; save(); SFX.tap(); closeModal(); startMusic(); };
boot();

// --------------------------------------------------------------------------
//  Test hook
// --------------------------------------------------------------------------
window.__cards = {
  get state() { return state; }, get mode() { return mode; }, stage, get shop() { return shop; }, get opener() { return opener; }, get inspect() { return inspect; }, sort,
  buyPack, openPack, closeOpen, goShop, openBinder, closeModal, inspectCard, sellExtras, claimGift, startSort,
  addCoins(n) { addCoins(n); }, rollPack, CATALOG, PACKS, RARITIES, cardById, get modal() { return modalOpen; },
};
