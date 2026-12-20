// ==========================================================================
//  Card Catastrophe — the Sorting Job. Penny's new cards got all mixed up!
//  A card pops up; tap the box with its set (the little symbol in the
//  corner of the card). 30 seconds. Every 2 cards = 🪙 1, plus a 🪙 3
//  thank-you. A wrong box never costs anything — just try another one.
// ==========================================================================
import { CATALOG, PACKS, packById } from "./data.js";
import { drawFace, CW, CH } from "./art.js";
import { SFX } from "./audio.js";

export const SORT_TIME = 30;
export function createSort(root, ev = {}) {
  const $ = (s) => root.querySelector(s);
  let G = null, raf = 0;
  const easy = CATALOG.filter((c) => c.r <= 2); // no spoilers: only the not-so-rare cards get sorted
  function deal() {
    const c = easy[Math.floor(Math.random() * easy.length)], others = PACKS.filter((p) => p.id !== c.set).sort(() => Math.random() - 0.5).slice(0, 2);
    G.card = c; G.bins = [packById[c.set], ...others].sort(() => Math.random() - 0.5);
    const cv = $("#sortCard"); cv.width = 220; cv.height = Math.round(220 * CH / CW); const g = cv.getContext("2d"); g.clearRect(0, 0, cv.width, cv.height); drawFace(g, c, 220);
    cv.classList.remove("in", "wig", "out"); void cv.offsetWidth; cv.classList.add("in");
    $("#sortBins").innerHTML = G.bins.map((P, i) => `<button class="bin" data-i="${i}" style="--bc:${P.colors[0]}"><span>${P.emoji}</span><b>${P.name}</b></button>`).join("");
    $("#sortBins").querySelectorAll(".bin").forEach((b) => (b.onclick = () => pick(+b.dataset.i, b)));
  }
  function pick(i, btn) {
    if (!G || G.over) return; const P = G.bins[i];
    if (P.id === G.card.set) { G.score++; SFX.sort(true); $("#sortScore").textContent = `🗂️ ${G.score}`; btn.classList.add("yay"); const cv = $("#sortCard"); cv.classList.add("out"); setTimeout(() => G && !G.over && deal(), 220); }
    else { SFX.sort(false); const cv = $("#sortCard"); cv.classList.remove("wig"); void cv.offsetWidth; cv.classList.add("wig"); $("#sortMsg").textContent = "Hmm, look at the little symbol at the bottom of the card! 🔍"; clearTimeout(G.msgT); G.msgT = setTimeout(() => ($("#sortMsg").textContent = ""), 1800); }
  }
  function tick() {
    if (!G || G.over) return; const left = Math.max(0, SORT_TIME - (performance.now() - G.t0) / 1000);
    $("#sortTime").textContent = `⏱️ ${Math.ceil(left)}`; $("#sortBar").style.width = `${(left / SORT_TIME) * 100}%`;
    if (left <= 0) finish(); else raf = requestAnimationFrame(tick);
  }
  function start() { G = { score: 0, t0: performance.now(), over: false }; $("#sortScore").textContent = "🗂️ 0"; $("#sortMsg").textContent = ""; $("#sortPlay").style.display = "block"; $("#sortEnd").style.display = "none"; deal(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
  function finish() {
    if (!G || G.over) return; G.over = true; cancelAnimationFrame(raf);
    const coins = Math.ceil(G.score / 2) + 3;
    $("#sortPlay").style.display = "none"; $("#sortEnd").style.display = "block";
    $("#sortResult").innerHTML = `You sorted <b>${G.score}</b> card${G.score === 1 ? "" : "s"}! 🐔 Penny says: <i>"Bawk! Thank you SO much, that was a big help!"</i><div class="gain">+${coins} 🪙</div>`;
    ev.done && ev.done(coins, G.score);
  }
  function stop() { cancelAnimationFrame(raf); G = null; }
  return { start, finish, stop, pick, get game() { return G; }, rightBin() { return G ? G.bins.findIndex((P) => P.id === G.card.set) : -1; } };
}
