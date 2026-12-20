// ==========================================================================
//  🐾 Emmy's Pet Pals — a cozy backyard full of pets to cuddle all day.
//
//  Tap a pet to say hi, rub it to pet it, and look after it: feed, play
//  fetch, bubble bath, a short walk, a nap and tricks. Every bit of care
//  fills its bond hearts (up to 10 ❤️). Two pets who love each other can
//  visit the 💞 Love Nest — hearts, a light from the sky, and a baby pet
//  appears! 36 kinds of pets across 10 rarities (lots of chickens).
//
//  Pets never get sad or sick: when a need runs low they just think about
//  it in a little bubble (🍎 🎾 🫧 💤). And they love you SO much: they run
//  over to see you, follow you around, and come running when you call.
//  You walk around the yard as your own little person (👕 My look).
//  Pets are yours forever — there's no way to give one away.
// ==========================================================================
import "./nozoom.js";
import { createYard } from "./pet3d/yard.js";
import { thumb } from "./pet3d/models.js";
import { LOOK, DEFAULT_LOOK, ONESIE_NAMES, avatarPreview } from "./pet3d/avatar.js";
import { RARITIES, SPECIES, SPECIES_BY_ID as SP, speciesOfRarity, FOODS, HATS, TRICKS, ADOPT_PRICE, PET_NAMES } from "./pet3d/catalog.js";
import { SFX, speak, audio, setMuted, music, setMusic, startMusic } from "./pet3d/audio.js";

const KEY = "emmy.pets.save.v1", LOOK_KEY = "emmy.pets.avatar", YARD_MAX = 16, PET_MAX = 80, LOVE_LVL = 3, LOVE_REST = 3 * 60e3;
const $ = (id) => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const NEEDS = [
  { k: "tummy", ic: "🍎", name: "Tummy", col: "#ff8a6b", rate: 1 / 45, act: "feed" },
  { k: "fun", ic: "🎾", name: "Fun", col: "#ffc21a", rate: 1 / 35, act: "play" },
  { k: "clean", ic: "🫧", name: "Clean", col: "#4aa8ff", rate: 1 / 70, act: "bath" },
  { k: "energy", ic: "💤", name: "Energy", col: "#9a6bff", rate: 1 / 55, act: "nap" },
];
const xpNeed = (l) => 5 + l * 2; // SUPER easy love hearts — cuddles, care, or just hanging out together all count (care is a bonus, never required)
const LOVE = ["💕 {n} loves you SO much!", "🥰 {n} gave you the biggest snuggle!", "💖 {n} thinks you're the best person ever!", "😍 {n} is so happy you're here!", "💗 {n} wants to be with you forever!", "🤗 Hug attack! {n} loves you!", "💞 {n}'s heart is full of love for you!", "😘 {n} gave you a little kiss!"];
const loveLine = (p) => pick(LOVE).replace("{n}", esc(p.name));
const rarOf = (p) => RARITIES[SP[p.sp].rar];
const chip = (r) => `<span class="rarchip ${r.shine || ""}" style="--rc:${r.color}">${r.name}</span>`;
const heartsTxt = (l) => "❤️".repeat(l) + "🤍".repeat(10 - l);
const pic = (sp, look = 0, size = 160) => { const u = thumb(sp, look, size); return u ? `<img src="${u}" alt="">` : SP[sp].emo; };

// --------------------------------------------------------------------------
//  Save
// --------------------------------------------------------------------------
function fresh() { return { v: 1, coins: 100, pets: [], discovered: [], hats: [], seq: 1, adopt: null, last: Date.now(), started: false, babies: 0, treats: {} }; }
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return { ...fresh(), ...s }; } catch {} return fresh(); }
let S = load(), saveT = 0;
function saveNow() { S.last = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
function save() { clearTimeout(saveT); saveT = setTimeout(saveNow, 300); }
addEventListener("pagehide", saveNow); document.addEventListener("visibilitychange", () => document.hidden && saveNow());
// while you were away, needs drift down slowly — but never all the way
{ const el = Math.min(8 * 3600, Math.max(0, (Date.now() - S.last) / 1000)); for (const p of S.pets) for (const n of NEEDS) p[n.k] = Math.max(Math.min(p[n.k], 25), p[n.k] - (el * n.rate) / 3); }
let LOOK_NOW = (() => { try { return { ...DEFAULT_LOOK, ...JSON.parse(localStorage.getItem(LOOK_KEY) || "{}") }; } catch { return { ...DEFAULT_LOOK }; } })();
const byId = (uid) => S.pets.find((p) => p.uid === uid);
const outside = () => S.pets.filter((p) => !p.inside);

function newPet(sp, look = 0, { baby = false, shiny = false, name = "" } = {}) {
  return { uid: "p" + S.seq++, sp, look, name: name || pick(PET_NAMES), baby, shiny, hat: null, xp: 0, lvl: 0, tummy: 80, fun: 75, clean: 90, energy: 90, born: Date.now(), rest: 0, inside: false };
}
function discover(sp) { if (S.discovered.includes(sp)) return false; S.discovered.push(sp); return true; }

// --------------------------------------------------------------------------
//  Little UI helpers: toast, coins, confetti, modals
// --------------------------------------------------------------------------
let toastT = 0;
function toast(msg, ms = 2600) { const t = $("toast"); t.innerHTML = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), ms); }
function bump(id) { const e = $(id); e.classList.remove("bump"); void e.offsetWidth; e.classList.add("bump"); }
function addCoins(n) { S.coins += n; renderTop(); if (n > 0) { bump("coinsPill"); SFX.coin(); } save(); }
const conf = $("confetti"), cg = conf.getContext("2d"); let bits = [], confOn = false;
function confetti(n = 90) {
  conf.width = innerWidth; conf.height = innerHeight; const C = ["#ff6fae", "#ffd23f", "#4dc98a", "#4aa8ff", "#9a6bff", "#ff9a6b"];
  for (let i = 0; i < n; i++) bits.push({ x: innerWidth / 2 + rnd(-80, 80), y: innerHeight * 0.4, vx: rnd(-7, 7), vy: rnd(-13, -4), c: pick(C), r: rnd(0, 6), s: rnd(5, 10), heart: Math.random() < 0.35 });
  if (!confOn) { confOn = true; requestAnimationFrame(confTick); }
}
function confTick() {
  cg.clearRect(0, 0, conf.width, conf.height); bits = bits.filter((b) => b.y < conf.height + 20);
  for (const b of bits) { b.vy += 0.35; b.x += b.vx; b.y += b.vy; b.vx *= 0.99; b.r += 0.1; cg.save(); cg.translate(b.x, b.y); cg.rotate(b.r); cg.fillStyle = b.c; if (b.heart) { cg.font = `${b.s * 2}px sans-serif`; cg.fillText("💖", -b.s, b.s); } else cg.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); cg.restore(); }
  if (bits.length) requestAnimationFrame(confTick); else { confOn = false; cg.clearRect(0, 0, conf.width, conf.height); }
}
let modalClose = null;
function openModal(html, { cls = "", onClose = null } = {}) { $("mbox").className = "mbox " + cls; $("mbody").innerHTML = html; $("modal").classList.add("show"); $("mbox").scrollTop = 0; modalClose = onClose; SFX.tap(); }
function closeModal() { $("modal").classList.remove("show"); const f = modalClose; modalClose = null; f && f(); }
$("modal").addEventListener("click", (e) => { if (e.target === $("modal") || e.target.closest("[data-close]")) closeModal(); });

// the name box doubles as the big "look who it is!" reveal
let nameDone = null;
function askName({ sp, look = 0, title, sub = "", initial = "" }) {
  return new Promise((res) => {
    const r = RARITIES[SP[sp].rar]; $("namePic").style.setProperty("--rc", r.color); $("namePic").innerHTML = pic(sp, look, 240);
    $("nameTitle").textContent = title; $("nameSub").innerHTML = sub; const inp = $("nameInput"); inp.value = initial || pick(PET_NAMES); $("nameSave").disabled = !inp.value.trim();
    $("nameModal").classList.add("show"); nameDone = (v) => { $("nameModal").classList.remove("show"); nameDone = null; res((v || "").trim().slice(0, 16) || inp.value.trim() || pick(PET_NAMES)); };
    setTimeout(() => { if (matchMedia("(pointer:fine)").matches) inp.select(); }, 50);
  });
}
$("nameInput").addEventListener("input", () => ($("nameSave").disabled = !$("nameInput").value.trim()));
$("nameInput").addEventListener("keydown", (e) => { if (e.key === "Enter" && $("nameInput").value.trim() && nameDone) nameDone($("nameInput").value); });
$("nameSave").onclick = () => { SFX.ding(); nameDone && nameDone($("nameInput").value); };
$("nameRandom").onclick = () => { SFX.tap(); let n; do n = pick(PET_NAMES); while (n === $("nameInput").value); $("nameInput").value = n; $("nameSave").disabled = false; };
$("nameClose").onclick = () => nameDone && nameDone($("nameInput").value);

// --------------------------------------------------------------------------
//  The yard
// --------------------------------------------------------------------------
let cur = null, busy = null, strokes = 0, moodT = 0, scrubs = 0, popKind = null;
const hud = $("hud");
const yard = createYard($("view"), {
  onTap(uid) { if (busy) return; if (cur === uid) { const p = byId(uid); speak(SP[p.sp].voice, p.baby); yard.hearts(uid, 4); yard.gesture("hug", 1); p.fun = Math.min(100, p.fun + 1); addXp(p, 1.5); save(); if (Math.random() < 0.5) toast(loveLine(p), 2000); renderPanel(); return; } select(uid); },
  onVisit(uid, called) { const p = byId(uid); if (!p) return; p.fun = Math.min(100, p.fun + 2); addXp(p, 1); if (Date.now() - (p.lastVisit || 0) > 20000) { p.lastVisit = Date.now(); if (!called && !busy && !cur && Math.random() < 0.45) toast(loveLine(p), 2200); } if (Math.random() < 0.5) speak(SP[p.sp].voice, p.baby); save(); },
  onPet(uid) {
    if (busy) return; const p = byId(uid); if (!p) return; strokes++;
    p.fun = Math.min(100, p.fun + 3); // cuddles fill love hearts too!
    const m = yard.pets.get(uid)?.m; if (m) { m.setMood("joy"); clearTimeout(moodT); moodT = setTimeout(() => m.setMood("happy"), 900); }
    if (strokes % 2 === 0) { yard.hearts(uid, 1); SFX.heart(); addXp(p, 1); }
    if (strokes % 7 === 0) (Math.random() < 0.5 ? SFX.purr() : speak(SP[p.sp].voice, p.baby));
    renderPanel(); save();
  },
  onScrub(uid) {
    if (busy !== "bath") return; scrubs++; $("bathFill").style.width = Math.min(100, (scrubs / 12) * 100) + "%";
    if (scrubs === 12) { $("bathTxt").textContent = "💧 Rinse time! So sparkly!"; const p = byId(uid); yard.rinse(uid).then(() => { const was = p.clean; p.clean = 100; reward(p, 10, 1, was < 40); endMode(); toast(`✨ ${esc(p.name)} is squeaky clean!`); }); }
  },
  onCoin() { addCoins(2); toast("🐾 +2 paw coins!", 1400); },
  onEnter(id) { const S2 = yard.shops.find((x) => x.id === id); deselect(); closePop(); hud.classList.add("inside"); $("talkBtn").textContent = `💬 Talk to ${S2.who}`; toast(`${S2.ico} Welcome to the ${S2.name}!`, 2000); },
  onExit() { hud.classList.remove("inside"); $("talkBtn").classList.remove("show"); },
  onPrompt(def) { $("talkBtn").classList.toggle("show", !!def && !busy); },
  onTalk(id) { talkTo(id); },
  onBg() { if (cur && !busy) deselect(); },
}, LOOK_NOW);
yard.start();
for (const p of outside()) yard.add(p);
setTimeout(() => { if (!S.adopt || !S.adopt.length) rollAdopt(); else yard.setAdopt(S.adopt); }, 0);
setTimeout(() => $("loading").remove(), 350);

function select(uid) {
  const p = byId(uid); if (!p) return; cur = uid; strokes = 0; closePop(); yard.select(uid); hud.classList.add("sel"); renderPanel();
  speak(SP[p.sp].voice, p.baby); yard.hearts(uid, 2);
  if (!S.tipPet) { S.tipPet = true; setTimeout(() => toast(`💕 Rub ${esc(p.name)} with your finger — every cuddle fills love hearts!`, 3600), 600); save(); }
}
function deselect() { cur = null; closePop(); yard.deselect(); hud.classList.remove("sel"); }

// --------------------------------------------------------------------------
//  Bonding
// --------------------------------------------------------------------------
function addXp(p, n) {
  if (p.lvl >= 10) return; p.xp += n * 1.25; // pets bond with you fast — they love you!
  while (p.lvl < 10 && p.xp >= xpNeed(p.lvl)) { p.xp -= xpNeed(p.lvl); p.lvl++; levelUp(p); }
  if (p.lvl >= 10) p.xp = 0;
}
function levelUp(p) {
  const bonus = p.lvl; SFX.level(); confetti(70); yard.sparkle(p.uid, 14); yard.hearts(p.uid, 8);
  const tr = TRICKS.find((t) => t.lvl === p.lvl);
  let msg = `💖 ${p.lvl} love hearts! ${esc(p.name)} loves you more than ever! +${bonus}🪙`;
  if (tr) msg += `<br>${tr.emo} New trick: <b>${tr.name}</b>!`;
  if (p.lvl === LOVE_LVL) msg += `<br>💞 ${esc(p.name)} can visit the Love Nest now!`;
  if (p.lvl === 10) msg = `🏆 10 HEARTS! ${esc(p.name)} loves you to the moon and back — best friends forever! +${bonus}🪙`;
  setTimeout(() => toast(msg, 4200), 200);
  S.coins += bonus; renderTop(); bump("coinsPill");
  if (p.baby && p.lvl >= 2) setTimeout(() => growUp(p), 1500);
}
function growUp(p) {
  if (!p.baby) return; if (busy || yard.busy(p.uid)) return void setTimeout(() => growUp(p), 1500);
  p.baby = false; yard.rebuild(p); yard.sparkle(p.uid, 20); SFX.born(); toast(`🎉 ${esc(p.name)} grew up! So big now!`, 3200); renderPanel(); save();
}
// a care reward: hearts + coins (a bit extra when they really needed it)
function reward(p, xp, coins, needed) { addXp(p, needed ? xp * 1.5 : xp); addCoins(coins); renderPanel(); save(); }

// --------------------------------------------------------------------------
//  Needs tick + thought bubbles
// --------------------------------------------------------------------------
const thoughts = new Map();
setInterval(() => {
  if (document.hidden) return;
  for (const p of S.pets) for (const n of NEEDS) p[n.k] = Math.max(0, p[n.k] - n.rate);
  for (const p of outside()) addXp(p, 0.2); // just being together grows love hearts — no chores needed
  for (const p of outside()) {
    const low = NEEDS.map((n) => [n, p[n.k]]).filter(([, v]) => v < 35).sort((a, b) => a[1] - b[1])[0];
    const emo = busy && (p.uid === cur) ? null : low ? low[0].ic : null;
    if (thoughts.get(p.uid) !== emo) { thoughts.set(p.uid, emo); yard.thought(p.uid, emo); }
  }
  if (cur) renderPanel(); save();
}, 1000);

// --------------------------------------------------------------------------
//  The pet panel
// --------------------------------------------------------------------------
const ACTS = [["feed", "🍎", "Feed"], ["play", "🎾", "Play"], ["bath", "🛁", "Bath"], ["walk", "🦮", "Walk"], ["nap", "😴", "Nap"], ["tricks", "🌟", "Tricks"], ["dress", "🎀", "Dress up"], ["more", "⋯", "More"]];
$("pActs").innerHTML = ACTS.map(([id, e, n]) => `<button data-act="${id}"><span>${e}</span>${n}</button>`).join("");
$("pNeeds").innerHTML = NEEDS.map((n) => `<div class="need" title="${n.name}"><span class="ic">${n.ic}</span><div class="bar"><i id="nd-${n.k}" style="background:${n.col}"></i></div></div>`).join("");
function renderPanel() {
  const p = byId(cur); if (!p) return; const sp = SP[p.sp], r = rarOf(p);
  $("pName").innerHTML = `${esc(p.name)}${p.baby ? " <small>🍼 baby</small>" : ""}${p.shiny ? " <small>✨</small>" : ""}${p.follow ? " <small>🐾 following you</small>" : ""} <small>✏️</small>`;
  $("pMeta").innerHTML = `${sp.emo} ${sp.name} ${chip(r)} <span class="hearts">${heartsTxt(p.lvl)}</span>`;
  $("pXp").style.width = (p.lvl >= 10 ? 100 : (p.xp / xpNeed(p.lvl)) * 100) + "%";
  for (const n of NEEDS) $("nd-" + n.k).style.width = Math.max(4, p[n.k]) + "%";
  for (const b of $("pActs").children) { const n = NEEDS.find((x) => x.act === b.dataset.act); b.classList.toggle("glow", !!n && p[n.k] < 35); b.disabled = !!busy; }
}
function closePop() { $("pPop").classList.remove("show"); popKind = null; }
function openPop(kind, html) { if (popKind === kind) return closePop(); popKind = kind; $("pPop").innerHTML = html; $("pPop").classList.add("show"); SFX.tap(); }
$("pClose").onclick = () => { SFX.tap(); deselect(); };
$("pName").onclick = () => renamePet();
$("pActs").addEventListener("click", (e) => { const b = e.target.closest("button[data-act]"); if (!b || busy || !cur) return; doAct(b.dataset.act); });
$("pPop").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b || b.disabled || busy) return; const p = byId(cur); if (!p) return;
  if (b.dataset.food) { closePop(); return feed(p, b.dataset.food); }
  if (b.dataset.treat) { closePop(); return giveTreat(p, b.dataset.treat); }
  if (b.dataset.trick) { closePop(); return trick(p, b.dataset.trick); }
  if (b.dataset.hat != null) { p.hat = b.dataset.hat || null; SFX.pop(); yard.rebuild(p); yard.sparkle(p.uid, 6); save(); return openPop("dress-x", dressHtml(p)), (popKind = "dress"); }
  if (b.dataset.more === "rename") { closePop(); return renamePet(); }
  if (b.dataset.more === "inside") { closePop(); return sendInside(p); }
  if (b.dataset.more === "follow") { closePop(); return toggleFollow(p); }
  if (b.dataset.more === "shop") { closePop(); return openShop(); }
});
function doAct(id) {
  const p = byId(cur); if (!p) return;
  if (id === "feed") return openPop("feed", TREATS.filter((t) => (S.treats[t.id] || 0) > 0).map((t) => `<button data-treat="${t.id}" style="background:#fff0f6"><span>${t.emo}</span>${t.name} ×${S.treats[t.id]}</button>`).join("") + FOODS.map((f) => `<button data-food="${f.id}"><span>${f.emo}</span>${f.name}</button>`).join(""));
  if (id === "tricks") return openPop("tricks", TRICKS.map((t) => `<button data-trick="${t.id}" ${p.lvl < t.lvl ? "disabled" : ""}><span>${p.lvl < t.lvl ? "🔒" : t.emo}</span>${t.name}${p.lvl < t.lvl ? `<small>${t.lvl}❤️</small>` : ""}</button>`).join(""));
  if (id === "dress") return openPop("dress", dressHtml(p));
  if (id === "more") return openPop("more", `<button data-more="follow"><span>🐾</span>${p.follow ? "Stop following" : "Follow me!"}</button><button data-more="rename"><span>✏️</span>New name</button><button data-more="inside"><span>🏠</span>Go inside</button><button data-more="shop"><span>🎀</span>Boutique</button>`);
  closePop();
  if (id === "play") return play(p); if (id === "bath") return bath(p); if (id === "walk") return walk(p); if (id === "nap") return nap(p);
}
function dressHtml(p) {
  const own = HATS.filter((h) => S.hats.includes(h.id));
  return `<button data-hat="" ${!p.hat ? 'style="background:#ffeaf4"' : ""}><span>🙂</span>No hat</button>` + own.map((h) => `<button data-hat="${h.id}" ${p.hat === h.id ? 'style="background:#ffeaf4"' : ""}><span>${h.emo}</span>${h.name}</button>`).join("") + (own.length < HATS.length ? `<button data-more="shop"><span>🛍️</span>Get more</button>` : "");
}
const sleepy = (p) => { if (p.energy >= 12) return false; toast(`💤 ${esc(p.name)} is a little sleepy — try a nap first!`); speak(SP[p.sp].voice, p.baby); return true; };

// --------------------------------------------------------------------------
//  Care actions
// --------------------------------------------------------------------------
function startBusy(kind) { busy = kind; renderPanel(); yard.thought(cur, null); thoughts.delete(cur); }
function endBusy() { busy = null; renderPanel(); }
function feed(p, foodId) {
  const f = FOODS.find((x) => x.id === foodId), sp = SP[p.sp];
  if (p.tummy >= 95) { toast(`😊 ${esc(p.name)}'s tummy is full! Maybe play instead?`); speak(sp.voice, p.baby); return; }
  startBusy("feed"); const was = p.tummy;
  yard.feed(p.uid, f.emo).then(() => {
    const fav = sp.fav === foodId; p.tummy = Math.min(100, p.tummy + (fav ? 60 : 40));
    if (fav) { toast(`⭐ ${f.emo} That's ${esc(p.name)}'s FAVORITE! Yummy!`); yard.hearts(p.uid, 6); SFX.win(); } else toast(`😋 ${esc(p.name)} loved the ${f.name.toLowerCase()}!`, 1800);
    endBusy(); reward(p, fav ? 14 : 8, 1, was < 40);
  });
}
function play(p) {
  if (sleepy(p)) return; startBusy("play"); const was = p.fun;
  yard.play(p.uid).then(() => { p.fun = Math.min(100, p.fun + 30); p.energy = Math.max(0, p.energy - 8); toast(`🎾 Good fetch, ${esc(p.name)}!`, 1600); endBusy(); reward(p, 10, 1, was < 40); });
}
function nap(p) {
  if (p.energy >= 95) { toast(`😄 ${esc(p.name)} isn't sleepy — they want to play!`); return; }
  startBusy("nap"); const was = p.energy;
  yard.nap(p.uid).then(() => { p.energy = 100; toast(`☀️ ${esc(p.name)} had a cozy nap!`, 1800); endBusy(); reward(p, 6, 0, was < 40); });
}
function trick(p, id) {
  const t = TRICKS.find((x) => x.id === id); startBusy("trick");
  yard.trick(p.uid, id).then(() => { p.fun = Math.min(100, p.fun + 5); toast(`${t.emo} ${esc(p.name)} did a ${t.name}! Clap clap!`, 1600); endBusy(); reward(p, 4, 0, false); });
}
function bath(p) {
  if (p.clean >= 95) { toast(`✨ ${esc(p.name)} is already sparkly clean!`); return; }
  startBusy("bath"); scrubs = 0; hud.classList.add("busy"); $("bathBar").classList.add("show"); $("bathFill").style.width = "0%"; $("bathTxt").textContent = `🫧 Rub ${p.name} to make bubbles!`;
  yard.bath(p.uid, true); SFX.splash();
}
function walk(p) {
  if (sleepy(p)) return; startBusy("walk"); hud.classList.add("busy", "walking"); $("walkBar").classList.add("show"); $("walkFill").style.width = "0%";
  let found = 0, coins = 0; const was = p.fun; $("walkTxt").textContent = "🦮 Walkies! Tap the flowers and coins!"; SFX.whoosh(); music.quiet = true;
  yard.walk(p.uid, {
    onTick: (k) => ($("walkFill").style.width = k * 100 + "%"),
    onFind: (kind) => { found++; if (kind === "🪙") { coins += 1; SFX.coin(); } else SFX.sparkle(); $("walkTxt").textContent = `🦮 Found ${found}! ${kind}`; },
  }).then(() => {
    music.quiet = false; p.fun = Math.min(100, p.fun + 35); p.energy = Math.max(0, p.energy - 12);
    toast(`🌼 What a lovely walk! You found ${found} thing${found === 1 ? "" : "s"}!${coins ? ` +${coins}🪙` : ""}`, 3000); endMode(); addCoins(coins); reward(p, 15 + found, 0, was < 40);
    yard.hearts(p.uid, 5); speak(SP[p.sp].voice, p.baby);
  });
}
function endMode() { hud.classList.remove("busy", "walking"); $("bathBar").classList.remove("show"); $("walkBar").classList.remove("show"); endBusy(); }

async function renamePet() {
  const p = byId(cur); if (!p || busy) return;
  const n = await askName({ sp: p.sp, look: p.look, title: `A new name for ${p.name}?`, sub: "Pick something super cute!", initial: p.name }); p.name = n; renderPanel(); save();
}
function sendInside(p) {
  p.inside = true; yard.remove(p.uid); thoughts.delete(p.uid); deselect(); toast(`🏠 ${esc(p.name)} went inside for a cozy rest. Find them in 🐾 My Pets!`, 3000); renderTop(); save();
}
function toggleFollow(p) {
  p.follow = !p.follow; save(); renderPanel();
  if (p.follow) { deselect(); yard.hearts(p.uid, 5); speak(SP[p.sp].voice, p.baby); toast(`🐾 ${esc(p.name)} will follow you everywhere! They love being with you!`, 2800); }
  else toast(`🌳 ${esc(p.name)} will play in the yard (and still visit you lots!)`, 2400);
}
function callPets() {
  if (busy) return; if (cur) deselect(); yard.callPets(); SFX.win(); setTimeout(() => SFX.heart(), 300);
  toast("📣 Here, pets! Everybody came running to love you! 💕", 2400);
}
// --------------------------------------------------------------------------
//  🏠 Adoption Center
// --------------------------------------------------------------------------
const ADOPT_W = [42, 26, 15, 9, 5, 3];
function rollAdopt() {
  const list = []; for (let i = 0; i < 4; i++) { let x = Math.random() * 100, r = 0; while (x > ADOPT_W[r]) x -= ADOPT_W[r++]; const sp = pick(speciesOfRarity(r)); list.push({ sp: sp.id, look: Math.floor(Math.random() * sp.looks.length), shiny: Math.random() < 0.03 }); }
  // Emmy's favorites (an elephant or a cassowary) show up most of the time
  if (Math.random() < 0.7 && !list.some((a) => a.sp === "elephant" || a.sp === "cassowary")) list[2] = { sp: pick(["elephant", "cassowary"]), look: 0, shiny: Math.random() < 0.05 };
  if (!list.some((a) => a.sp.includes("chicken"))) list[3] = { sp: pick(["chicken", "chicken", "bootchicken"]), look: Math.floor(Math.random() * 3) % 2, shiny: false }; // always a chicken!
  S.adopt = list; save(); yard.setAdopt(list);
}
const priceOf = (a) => ADOPT_PRICE[SP[a.sp].rar] * (a.shiny ? 2 : 1);
function openAdopt() {
  if (!S.adopt || !S.adopt.length) rollAdopt();
  const full = S.pets.length >= PET_MAX;
  openModal(`<h2>🏠 Adoption Center</h2>
    <div class="keeper"><span class="face">👩‍⚕️</span><div>Hi! I'm Nurse Penny. These sweethearts are looking for a cozy home. Who wants to come live with you?</div></div>
    <div class="cards">${S.adopt.map((a, i) => { const sp = SP[a.sp], r = RARITIES[sp.rar], c = priceOf(a); return `<div class="card" style="cursor:default">${S.discovered.includes(a.sp) ? "" : `<span class="tag">NEW!</span>`}${a.shiny ? `<span class="tag l">✨ sparkly</span>` : ""}
      <div class="pic" style="--rc:${r.color}">${pic(a.sp, a.look)}</div><h3>${sp.name}</h3>${chip(r)}<div class="sm">${sp.blurb}</div>
      <button class="act b-blue" data-adopt="${i}" ${S.coins < c || full ? "disabled" : ""}>🪙 ${c}</button></div>`; }).join("")}</div>
    <p class="sub" style="margin-top:12px">${full ? `Wow, you have ${PET_MAX} pets who all love you! Your home is full of love 💕` : "Rarer pets cost more coins. Earn coins by taking care of your pets!"}</p>
    <button class="act b-white" id="adoptNew">🔄 Meet different pets</button>`, { cls: "wide" });
  $("mbody").querySelectorAll("[data-adopt]").forEach((b) => (b.onclick = () => adopt(+b.dataset.adopt)));
  $("adoptNew").onclick = () => { rollAdopt(); SFX.whoosh(); openAdopt(); };
}
async function adopt(i) {
  const a = S.adopt[i], c = priceOf(a); if (!a || S.coins < c) return; closeModal(); S.coins -= c; renderTop(); SFX.buy(); S.adopt.splice(i, 1); yard.setAdopt(S.adopt); save();
  const isNew = discover(a.sp), sp = SP[a.sp];
  const name = await askName({ sp: a.sp, look: a.look, title: `Welcome home, little ${sp.name}!`, sub: `${chip(RARITIES[sp.rar])}${isNew ? ` <span class="newb">NEW in your Pet Book!</span>` : ""}<br>What will you call them?` });
  const p = newPet(a.sp, a.look, { shiny: a.shiny, name }); S.pets.push(p);
  welcomePet(p, isNew);
}
function welcomePet(p, isNew) {
  if (outside().length > YARD_MAX) { p.inside = true; toast(`🏠 The yard is full, so ${esc(p.name)} is resting inside. Swap pets in 🐾 My Pets!`, 3600); }
  else { yard.add(p); setTimeout(() => { yard.sparkle(p.uid, 14); yard.hearts(p.uid, 5); speak(SP[p.sp].voice, p.baby); select(p.uid); }, 150); }
  if (isNew) { addCoins(5); setTimeout(() => toast(`📖 New in your Pet Book! +5🪙`, 2200), 2800); }
  confetti(); SFX.win(); renderTop(); save();
}

// --------------------------------------------------------------------------
//  💞 Love Nest
// --------------------------------------------------------------------------
let nestPick = [];
function nestReason(p) {
  if (p.baby) return "🍼 Still a baby";
  if (p.lvl < LOVE_LVL) return `Needs ${LOVE_LVL}❤️ bond`;
  if (p.rest > Date.now()) { const s = Math.ceil((p.rest - Date.now()) / 1000); return `💤 Resting ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }
  return "";
}
function openNest() {
  nestPick = nestPick.filter((u) => byId(u) && !byId(u).inside && !nestReason(byId(u)));
  const list = outside().sort((a, b) => !!nestReason(a) - !!nestReason(b));
  const full = S.pets.length >= PET_MAX || outside().length >= YARD_MAX + 1;
  openModal(`<h2>💞 The Love Nest</h2>
    <p class="sub">When two pets love each other very much, they can visit the Love Nest… and a <b>light from the sky</b> brings a brand new baby pet! 🌟<br>Pets need <b>${LOVE_LVL}❤️ bond</b> first, so cuddle and care for them lots. Babies are sometimes a <b>surprise rarer pet</b> — and the more bond hearts they have, the better the chance!</p>
    ${list.length ? `<div class="cards">${list.map((p) => { const why = nestReason(p), on = nestPick.includes(p.uid); return `<div class="card ${why ? "off" : ""} ${on ? "on" : ""}" data-nest="${p.uid}">${on ? `<span class="check">💗</span>` : ""}<div class="pic" style="--rc:${rarOf(p).color}">${pic(p.sp, p.look)}</div><h3>${esc(p.name)}</h3><div class="sm">${SP[p.sp].name}</div><div class="hearts" style="font-size:11px">${heartsTxt(p.lvl)}</div>${why ? `<div class="sm">${why}</div>` : ""}</div>`; }).join("")}</div>` : `<p class="sub">No pets in the yard yet!</p>`}
    <div style="margin-top:14px"><button class="act b-pink" id="nestGo" ${nestPick.length === 2 && !full ? "" : "disabled"}>💞 ${nestPick.length === 2 ? `${esc(byId(nestPick[0]).name)} + ${esc(byId(nestPick[1]).name)}!` : `Pick two pets (${nestPick.length}/2)`}</button></div>
    ${full ? `<p class="sub" style="margin-top:8px">The yard is full of love! Send a pet inside (🐾 My Pets) to make room for a baby.</p>` : ""}`, { cls: "wide" });
  $("mbody").querySelectorAll("[data-nest]").forEach((c) => (c.onclick = () => { const u = c.dataset.nest; if (nestReason(byId(u))) return; nestPick = nestPick.includes(u) ? nestPick.filter((x) => x !== u) : [...nestPick.slice(-1), u]; SFX.heart(); openNest(); }));
  $("nestGo").onclick = () => { const [a, b] = nestPick.map(byId); nestPick = []; closeModal(); breed(a, b); };
}
function makeBaby(a, b) {
  const ra = SP[a.sp].rar, rb = SP[b.sp].rar, top = Math.max(ra, rb);
  const surprise = Math.min(0.42, Math.max(0.12, (a.sp === b.sp ? 0.2 : 0.15) + (a.lvl + b.lvl - 6) * 0.012));
  let sp, look;
  if (top < 11 && Math.random() < surprise) { const pool = speciesOfRarity(top + 1), fresh = pool.filter((s) => !S.discovered.includes(s.id)); sp = (fresh.length && Math.random() < 0.7 ? pick(fresh) : pick(pool)).id; }
  else sp = Math.random() < 0.5 ? a.sp : b.sp;
  const same = [a, b].filter((p) => p.sp === sp); look = same.length ? pick(same).look : Math.floor(Math.random() * SP[sp].looks.length);
  const shiny = Math.random() < ((a.shiny || b.shiny) ? 0.25 : 0.05);
  return newPet(sp, look, { baby: true, shiny, name: "Baby" });
}
async function breed(a, b) {
  if (!a || !b || busy) return;
  deselect(); busy = "breed"; hud.classList.add("busy"); music.quiet = true;
  const baby = makeBaby(a, b); a.rest = b.rest = Date.now() + LOVE_REST; S.pets.push(baby); S.babies++; save();
  yard.thought(a.uid, null); yard.thought(b.uid, null);
  await yard.breed(a.uid, b.uid, baby);
  music.quiet = false; confetti(140); SFX.win();
  const sp = SP[baby.sp], isNew = discover(baby.sp), up = sp.rar > Math.max(SP[a.sp].rar, SP[b.sp].rar);
  const name = await askName({ sp: baby.sp, look: baby.look, title: `A baby ${sp.name} appeared! 🌟`, sub: `${chip(RARITIES[sp.rar])}${baby.shiny ? ` <span class="newb">✨ Sparkly!</span>` : ""}${isNew ? ` <span class="newb">NEW!</span>` : ""}${up ? `<br>🎉 A surprise rarer pet!` : ""}<br>Baby of ${esc(a.name)} and ${esc(b.name)}. What's their name?` });
  baby.name = name; addXp(a, 10); addXp(b, 10);
  busy = null; hud.classList.remove("busy");
  if (isNew) addCoins(5);
  toast(`🍼 Say hi to ${esc(name)}! Care for them to help them grow up!`, 3200);
  renderTop(); save(); select(baby.uid);
}

// --------------------------------------------------------------------------
//  🎀 Boutique, 📖 Pet Book, 🐾 My Pets
// --------------------------------------------------------------------------
function openShop() {
  openModal(`<h2>🎀 Pet Boutique</h2>
    <div class="keeper"><span class="face">🐩</span><div>Ooh la la! I'm Madame Fluff. Every pet deserves to look fabulous! Buy a hat once and any of your pets can wear it.</div></div>
    <div class="cards">${HATS.map((h) => { const own = S.hats.includes(h.id); return `<div class="card" style="cursor:default"><div class="pic" style="--rc:#ff6fae">${h.emo}</div><h3>${h.name}</h3>
      <button class="act ${own ? "b-green" : "b-purple"}" data-hat="${h.id}" ${own || S.coins < h.price ? "disabled" : ""}>${own ? "✓ Yours!" : `🪙 ${h.price}`}</button></div>`; }).join("")}</div>
    <p class="sub" style="margin-top:12px">Tap a pet, then 🎀 Dress up to try them on!</p>`, { cls: "wide" });
  $("mbody").querySelectorAll("[data-hat]").forEach((b) => (b.onclick = () => { const h = HATS.find((x) => x.id === b.dataset.hat); if (S.coins < h.price || S.hats.includes(h.id)) return; S.coins -= h.price; S.hats.push(h.id); SFX.buy(); confetti(40); renderTop(); save(); toast(`${h.emo} You got the ${h.name}!`); openShop(); }));
}
function openBook() {
  const got = S.discovered.length;
  openModal(`<h2>📖 My Pet Book</h2><p class="sub">Every kind of pet you've met. Adopt them or find surprise babies in the 💞 Love Nest!</p>
    <div class="bookbar"><span>${got} / ${SPECIES.length}</span><div class="progress"><i style="width:${(got / SPECIES.length) * 100}%"></i></div></div>
    ${RARITIES.map((r, ri) => `<div class="rgroup">${chip(r)}</div><div class="cards">${speciesOfRarity(ri).map((sp) => { const has = S.discovered.includes(sp.id), n = S.pets.filter((p) => p.sp === sp.id).length; const fav = FOODS.find((f) => f.id === sp.fav);
      return has ? `<div class="card" data-info="${sp.id}"><div class="pic" style="--rc:${r.color}">${pic(sp.id)}</div><h3>${sp.name}</h3><div class="sm">Loves ${fav.emo} · You have ${n}</div></div>` : `<div class="card locked off"><div class="pic" style="--rc:${r.color}">❔</div><h3>???</h3><div class="sm">${ri >= 5 ? "Try the Love Nest!" : "Not found yet"}</div></div>`; }).join("")}</div>`).join("")}`, { cls: "wide" });
  $("mbody").querySelectorAll("[data-info]").forEach((c) => (c.onclick = () => { const sp = SP[c.dataset.info]; toast(`${sp.emo} <b>${sp.name}</b> — ${sp.blurb}`, 3200); speak(sp.voice); }));
}
function openPets() {
  const out = outside(), ins = S.pets.filter((p) => p.inside);
  const card = (p) => `<div class="card" data-pet="${p.uid}">${p.shiny ? `<span class="tag l">✨</span>` : ""}${p.baby ? `<span class="tag">🍼</span>` : ""}<div class="pic" style="--rc:${rarOf(p).color}">${pic(p.sp, p.look)}</div><h3>${esc(p.name)}</h3><div class="sm">${SP[p.sp].name}</div><div class="hearts" style="font-size:11px">${heartsTxt(p.lvl)}</div>
    ${p.inside ? `<button class="act b-green" data-out="${p.uid}" ${out.length >= YARD_MAX ? "disabled" : ""}>🌳 Come outside</button>` : `<button class="act b-white" data-in="${p.uid}">🏠 Go inside</button>`}</div>`;
  openModal(`<h2>🐾 My Pets</h2><p class="sub">You have ${S.pets.length} pet${S.pets.length === 1 ? "" : "s"}, and every single one loves you SO much! Tap one to cuddle it.</p>
    <div class="rgroup">🌳 In the yard (${out.length}/${YARD_MAX})</div><div class="cards">${out.map(card).join("") || `<p class="sub">Nobody outside right now.</p>`}</div>
    ${ins.length ? `<div class="rgroup">🏠 Resting inside (${ins.length})</div><div class="cards">${ins.map(card).join("")}</div>` : ""}`, { cls: "wide" });
  $("mbody").querySelectorAll("[data-pet]").forEach((c) => (c.onclick = (e) => {
    const u = c.dataset.pet, p = byId(u);
    if (e.target.closest("[data-in]")) { e.stopPropagation(); if (cur === u) deselect(); p.inside = true; yard.remove(u); thoughts.delete(u); SFX.door?.(); save(); renderTop(); return openPets(); }
    if (e.target.closest("[data-out]")) { e.stopPropagation(); if (outside().length >= YARD_MAX) return; p.inside = false; yard.add(p); setTimeout(() => yard.sparkle(u, 8), 50); SFX.pop(); save(); renderTop(); return openPets(); }
    if (p.inside) return; closeModal(); if (!busy) select(u);
  }));
}

// --------------------------------------------------------------------------
//  Top bar + buttons
// --------------------------------------------------------------------------
function renderTop() { $("coinsPill").textContent = `🪙 ${S.coins}`; $("petsPill").textContent = `🐾 ${S.pets.length}`; $("bookPill").textContent = `📖 ${S.discovered.length}/${SPECIES.length}`; }
$("nestBtn").onclick = () => !busy && openNest();
$("travelBtn").onclick = () => !busy && openTravel();
$("talkBtn").onclick = () => { const id = yard.inside; if (id && !busy) talkTo(id); };
$("exitBtn").onclick = () => { if (!busy) yard.exitShop(); };
$("callBtn").onclick = () => callPets();
$("lookBtn").onclick = () => !busy && openLook();
$("bookPill").onclick = () => !busy && openBook();
$("petsPill").onclick = () => !busy && openPets();
const muteBtn = $("mute"), musicBtn = $("musicBtn");
const syncSound = () => { muteBtn.textContent = audio.muted ? "🔇" : "🔊"; musicBtn.style.opacity = music.on ? 1 : 0.45; };
muteBtn.onclick = () => { setMuted(!audio.muted); syncSound(); };
musicBtn.onclick = () => { setMusic(!music.on); syncSound(); };
syncSound();
document.addEventListener("pointerdown", () => startMusic(), { once: true });
$("resetBtn").onclick = () => {
  if (busy) return;
  openModal(`<h2>↻ Start over?</h2><p class="sub">This erases all your Pet Pals — every pet, bond heart, hat and coin. You can't undo it!</p>
    <div class="col"><button class="act b-green" data-close>⬅ No, keep my pets!</button><button class="act b-peach" id="resetYes">↻ Yes, start over</button></div>`, { cls: "small" });
  $("resetYes").onclick = () => { localStorage.removeItem(KEY); removeEventListener("pagehide", saveNow); S = fresh(); saveNow(); location.reload(); };
};

// --------------------------------------------------------------------------
//  🏘️ Pet Town: talking to shopkeepers, quick travel, the Treat Bakery
// --------------------------------------------------------------------------
function talkTo(id) {
  if (busy) return; $("talkBtn").classList.remove("show");
  if (id === "adopt") return openAdopt();
  if (id === "boutique") return openShop();
  if (id === "library") return openBook();
  if (id === "bakery") return openBakery();
  if (id === "show") return openShow();
}
function openTravel() {
  const spots = [{ id: "home", ico: "🏡", name: "My Yard", sub: "Home sweet home" }, ...yard.shops.map((x) => ({ id: x.id, ico: x.ico, name: x.name, sub: x.who }))];
  openModal(`<h2>🚀 Go to…</h2><p class="sub">Zoom anywhere in Pet Town!</p><div class="cards">${spots.map((p) => `<div class="card" data-go="${p.id}"><div class="pic" style="--rc:#ff9ec7;font-size:54px">${p.ico}</div><h3>${p.name}</h3><div class="sm">${p.sub}</div></div>`).join("")}</div>`, { cls: "wide" });
  $("mbody").querySelectorAll("[data-go]").forEach((c) => (c.onclick = () => { closeModal(); deselect(); yard.travel(c.dataset.go); SFX.whoosh(); }));
}
const TREATS = [
  { id: "love", name: "Love Treat", emo: "💝", price: 15, xp: 30, desc: "Fills up lots of love hearts!" },
  { id: "rainbow", name: "Rainbow Cupcake", emo: "🧁", price: 40, xp: 80, desc: "TONS of love hearts, and fills every need!" },
];
function openBakery() {
  openModal(`<h2>🧁 Treat Bakery</h2>
    <div class="keeper"><span class="face">🐔</span><div>Bawk bawk! I'm Baker Bawkley. My treats are baked with extra love — give one to a pet and watch their love hearts grow!</div></div>
    <div class="cards">${TREATS.map((t) => `<div class="card" style="cursor:default"><div class="pic" style="--rc:#ff9ec7">${t.emo}</div><h3>${t.name}</h3><div class="sm">${t.desc}</div><div class="sm">You have ${S.treats[t.id] || 0}</div>
      <button class="act b-pink" data-buy="${t.id}" ${S.coins < t.price ? "disabled" : ""}>🪙 ${t.price}</button></div>`).join("")}</div>
    <p class="sub" style="margin-top:12px">Give treats from a pet's 🍎 Feed menu.</p>`, { cls: "wide" });
  $("mbody").querySelectorAll("[data-buy]").forEach((b) => (b.onclick = () => { const t = TREATS.find((x) => x.id === b.dataset.buy); if (S.coins < t.price) return; S.coins -= t.price; S.treats[t.id] = (S.treats[t.id] || 0) + 1; SFX.buy(); renderTop(); save(); toast(`${t.emo} One ${t.name}, fresh from the oven!`); openBakery(); }));
}
function giveTreat(p, id) {
  const t = TREATS.find((x) => x.id === id); if (!t || !(S.treats[id] > 0)) return;
  S.treats[id]--; startBusy("feed");
  yard.feed(p.uid, t.emo).then(() => {
    p.tummy = Math.min(100, p.tummy + 30); if (id === "rainbow") for (const n of NEEDS) p[n.k] = 100;
    yard.hearts(p.uid, 10); SFX.win(); toast(`${t.emo} ${esc(p.name)} LOVED the ${t.name}! So many hearts!`, 2400); endBusy(); reward(p, t.xp, 0, false);
  });
}

// --------------------------------------------------------------------------
//  🎪 The Pet Show — watch your pet's tricks, then do them again in order.
//  A fun way to earn coins… but only a few (1 + 1 + 2 + 3 = 7 at most).
// --------------------------------------------------------------------------
const SHOW_TRICKS = [{ id: "spin", emo: "🌀", name: "Spin" }, { id: "jump", emo: "⬆️", name: "Jump" }, { id: "dance", emo: "💃", name: "Dance" }, { id: "roll", emo: "🔄", name: "Roll" }];
const SHOW_PAY = [1, 1, 2, 3];
$("showBtns").innerHTML = SHOW_TRICKS.map((t, i) => `<button data-sh="${i}"><span>${t.emo}</span>${t.name}</button>`).join("");
let showInput = null;
$("showBtns").addEventListener("click", (e) => { const b = e.target.closest("button[data-sh]"); if (b && showInput && !b.disabled) showInput(+b.dataset.sh); });
function openShow() {
  const list = outside();
  openModal(`<h2>🎪 The Pet Show</h2>
    <div class="keeper"><span class="face">🪩</span><div>Bawk and roll! I'm DJ Cluck! Pick a pet to put on a show. Watch the tricks they do, then tap the same tricks in the same order. Each round you get right earns a few coins!</div></div>
    ${list.length ? `<div class="cards">${list.map((p) => `<div class="card" data-star="${p.uid}"><div class="pic" style="--rc:${rarOf(p).color}">${pic(p.sp, p.look)}</div><h3>${esc(p.name)}</h3><div class="sm">${SP[p.sp].name}</div></div>`).join("")}</div>` : `<p class="sub">Bring a pet out to the yard first!</p>`}`, { cls: "wide" });
  $("mbody").querySelectorAll("[data-star]").forEach((c) => (c.onclick = () => { closeModal(); runShow(byId(c.dataset.star)); }));
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function runShow(p) {
  if (!p || busy) return; busy = "show"; hud.classList.add("showing"); $("talkBtn").classList.remove("show"); music.quiet = true;
  yard.showStart(p); const btns = [...$("showBtns").children], setBtns = (on) => btns.forEach((b) => (b.disabled = !on));
  const say = (t) => ($("showTxt").innerHTML = t); let earned = 0, round = 0;
  say(`🎤 Presenting… <b>${esc(p.name)}</b>!`); setBtns(false); SFX.win(); await wait(1500);
  for (round = 0; round < 4; round++) {
    const seq = Array.from({ length: round + 2 }, () => Math.floor(Math.random() * 4)); window.__showSeq = seq; // (tests read this)
    say(`👀 Round ${round + 1}: watch ${esc(p.name)}!`); await wait(700);
    for (const i of seq) { btns[i].classList.add("lit"); await yard.showTrick(SHOW_TRICKS[i].id); btns[i].classList.remove("lit"); await wait(180); }
    say(`👉 Your turn! Tap the ${seq.length} tricks in order`); setBtns(true);
    let ok = true;
    for (let k = 0; k < seq.length; k++) {
      const pickI = await new Promise((r) => (showInput = r)); showInput = null; setBtns(false);
      if (pickI !== seq[k]) { ok = false; break; }
      SFX.note(k + 2); await yard.showTrick(SHOW_TRICKS[pickI].id); setBtns(true);
    }
    setBtns(false);
    if (!ok) break;
    earned += SHOW_PAY[round]; yard.showCheer(true); SFX.ding(); say(`🌟 Perfect! +${SHOW_PAY[round]}🪙`); addXp(p, 6); await wait(1300);
  }
  yard.showCheer(round >= 4);
  const msg = round >= 4 ? `🏆 A PERFECT show! The crowd goes wild for ${esc(p.name)}!` : round === 0 ? `💕 So close! ${esc(p.name)} had so much fun on stage!` : `👏 What a show! ${esc(p.name)} got ${round} round${round === 1 ? "" : "s"} right!`;
  say(msg); if (round >= 4) confetti(90); await wait(2000);
  if (earned) addCoins(earned); toast(`${msg}${earned ? ` +${earned}🪙` : ""}`, 3200);
  yard.showEnd(); hud.classList.remove("showing"); busy = null; music.quiet = false; renderTop(); save();
}

// --------------------------------------------------------------------------
//  👕 My look — you, in a cozy animal onesie
// --------------------------------------------------------------------------
let preview = null;
const LOOK_LABEL = { skin: "Skin", hair: "Hair color", color: "Onesie / outfit color", shoes: "Shoes", onesie: "Onesie", hairStyle: "Hair style (shows without a onesie)", bottom: "Bottoms (without a onesie)", eyes: "Eyes", extra: "Extra" };
function openLook() {
  const sw = (k) => `<div class="lookrow"><span class="lbl">${LOOK_LABEL[k]}</span>${LOOK[k].map((c) => `<button class="swatch ${LOOK_NOW[k] === c ? "sel" : ""}" data-k="${k}" data-v="${c}" style="background:#${c.toString(16).padStart(6, "0")}"></button>`).join("")}</div>`;
  const ch = (k, names = {}) => `<div class="lookrow"><span class="lbl">${LOOK_LABEL[k]}</span>${LOOK[k].map((v) => `<button class="chip ${LOOK_NOW[k] === v ? "sel" : ""}" data-k="${k}" data-v="${v}">${names[v] || v}</button>`).join("")}</div>`;
  openModal(`<h2>👕 My look</h2><p class="sub">This is you! Pick a cozy onesie and make it yours.</p><canvas class="lookpreview" id="lookCv"></canvas>
    ${ch("onesie", ONESIE_NAMES)}${sw("color")}${sw("skin")}${sw("hair")}${ch("hairStyle", { bob: "Bob", pigtails: "Pigtails", long: "Long", bun: "Bun", short: "Short", curly: "Curly" })}
    ${ch("eyes", { sparkle: "✨ Sparkly", happy: "😊 Happy", lashes: "💁 Lashes" })}${ch("extra", { none: "None", glasses: "👓 Glasses", bow: "🎀 Bow", flower: "🌼 Flower", freckles: "Freckles" })}${ch("bottom", { pants: "Pants", shorts: "Shorts", skirt: "Skirt" })}${sw("shoes")}
    <div style="margin-top:12px"><button class="act b-pink" data-close>💖 Looking good!</button></div>`, { onClose: () => { preview && preview.stop(); preview = null; } });
  preview = avatarPreview($("lookCv")); preview.set(LOOK_NOW);
  $("mbody").querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => {
    const k = b.dataset.k, v = ["skin", "hair", "color", "shoes"].includes(k) ? +b.dataset.v : b.dataset.v; LOOK_NOW = { ...LOOK_NOW, [k]: v };
    try { localStorage.setItem(LOOK_KEY, JSON.stringify(LOOK_NOW)); } catch {}
    $("mbody").querySelectorAll(`[data-k="${k}"]`).forEach((x) => x.classList.toggle("sel", x === b)); preview && preview.set(LOOK_NOW); yard.setLook(LOOK_NOW); SFX.pop();
  }));
}

// --------------------------------------------------------------------------
//  First visit: pick your very first pet (and a chicken tags along!)
// --------------------------------------------------------------------------
function welcome() {
  const STARTERS = ["puppy", "kitty", "bunny", "chicken", "elephant", "cassowary"];
  openModal(`<div class="namebox"><div class="big">🐾</div></div><h2>Welcome to Pet Pals!</h2><p class="sub">A cozy backyard full of cuddly pets. Pick your very first pet!</p>
    <div class="cards">${STARTERS.map((id) => `<div class="card" data-start="${id}"><div class="pic" style="--rc:${RARITIES[0].color}">${pic(id)}</div><h3>${SP[id].name}</h3><div class="sm">${SP[id].blurb}</div></div>`).join("")}</div>`, { cls: "wide", onClose: () => { if (!S.started) setTimeout(welcome, 200); } });
  $("mbody").querySelectorAll("[data-start]").forEach((c) => (c.onclick = async () => {
    const id = c.dataset.start; S.started = true; modalClose = null; closeModal(); speak(SP[id].voice);
    const name = await askName({ sp: id, look: 0, title: `Your very own ${SP[id].name}!`, sub: "What's their name?" });
    const p = newPet(id, 0, { name }); S.pets.push(p); discover(id);
    const buddyId = id === "chicken" ? "bunny" : "chicken", buddy = newPet(buddyId, buddyId === "chicken" ? 1 : 0, { name: buddyId === "chicken" ? "Nugget" : "Pudding" }); S.pets.push(buddy); discover(buddyId);
    yard.add(buddy); welcomePet(p, false);
    setTimeout(() => { yard.sparkle(buddy.uid, 10); speak(SP[buddyId].voice); toast(`${SP[buddyId].emo} ${buddy.name} the ${SP[buddyId].name.toLowerCase()} came along too! Now ${esc(name)} has a best friend!`, 4200); }, 2600);
    setTimeout(() => toast("👕 Tap <b>My look</b> to dress up as YOU — then walk around with the joystick or by tapping the grass!", 4200), 7200);
    save();
  }));
}
renderTop();
if (!S.started) welcome();

// handy for tests (see CLAUDE.md)
window.__pets = {
  get state() { return S; }, yard, select, deselect, byId, newPet, addXp, discover, save: saveNow,
  feed: (food = "kibble") => feed(byId(cur), food), play: () => play(byId(cur)), nap: () => nap(byId(cur)), walk: () => walk(byId(cur)), bath: () => bath(byId(cur)), trick: (id) => trick(byId(cur), id),
  breed: (a, b) => breed(byId(a), byId(b)), runShow: (uid) => runShow(byId(uid)), showPick: (i) => showInput && showInput(i), openBakery, openTravel, talkTo, callPets, openLook, toggleFollow: (uid) => toggleFollow(byId(uid)), thumb, openAdopt, openNest, openShop, openBook, openPets, closeModal, get busy() { return busy; },
  CATALOG: { SPECIES, RARITIES, FOODS, HATS, TRICKS },
};
