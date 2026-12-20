// ==========================================================================
//  The 👕 Look Mirror — dress up as YOU, anywhere.
//
//  One shared look (localStorage "emmy.pets.avatar") for every game you walk
//  around in: Pet Pals, Clawmania and Card Catastrophe. Change it here and
//  your person changes everywhere.
//
//  openLookMirror({ onChange(look) }) — opens an in-page overlay with a
//  turning 3D preview and all the options. Self-contained (brings its own CSS).
//  currentLook(fallback) — the saved look (or a default).
// ==========================================================================
import { LOOK, DEFAULT_LOOK, ONESIE_NAMES, avatarPreview } from "./pet3d/avatar.js";

const KEY = "emmy.pets.avatar";
export function currentLook(fallback = {}) { try { return { ...DEFAULT_LOOK, ...fallback, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { ...DEFAULT_LOOK, ...fallback }; } }
const LABEL = { onesie: "Onesie", color: "Onesie / outfit color", skin: "Skin", hair: "Hair color", hairStyle: "Hair style (shows without a onesie)", eyes: "Eyes", extra: "Extra", bottom: "Bottoms (without a onesie)", shoes: "Shoes" };
const NAMES = { onesie: ONESIE_NAMES, hairStyle: { bob: "Bob", pigtails: "Pigtails", long: "Long", bun: "Bun", short: "Short", curly: "Curly" }, eyes: { sparkle: "✨ Sparkly", happy: "😊 Happy", lashes: "💁 Lashes" }, extra: { none: "None", glasses: "👓 Glasses", bow: "🎀 Bow", flower: "🌼 Flower", freckles: "Freckles" }, bottom: { pants: "Pants", shorts: "Shorts", skirt: "Skirt" } };
const COLORS = ["skin", "hair", "color", "shoes"], ORDER = ["onesie", "color", "skin", "hair", "hairStyle", "eyes", "extra", "bottom", "shoes"];
const CSS = `
#lookMirror { position: fixed; inset: 0; z-index: 60; display: none; align-items: center; justify-content: center; background: rgba(10,4,24,.62); backdrop-filter: blur(6px); font-family: Fredoka, system-ui, sans-serif; }
#lookMirror.show { display: flex; }
#lookMirror .lm-box { width: min(560px, 94vw); max-height: 92vh; overflow: auto; background: #fff7fb; color: #2a1640; border-radius: 26px; padding: 16px 18px 18px; box-shadow: 0 20px 60px rgba(0,0,0,.5); text-align: center; }
#lookMirror h2 { margin: 2px 0 2px; font-size: 26px; } #lookMirror .lm-sub { margin: 0 0 8px; opacity: .75; font-weight: 500; }
#lookMirror canvas { display: block; width: 100%; height: 240px; border-radius: 20px; background: radial-gradient(circle at 50% 40%, #fff, #ffd9ec); margin-bottom: 6px; }
#lookMirror .lm-row { display: flex; flex-wrap: wrap; gap: 7px; justify-content: center; margin: 5px 0; align-items: center; }
#lookMirror .lm-lbl { width: 100%; text-align: left; font-size: 14px; opacity: .7; font-weight: 700; margin-top: 4px; }
#lookMirror .lm-sw { width: 36px; height: 36px; border-radius: 50%; border: 3px solid #2a1640; cursor: pointer; }
#lookMirror .lm-sw.sel { box-shadow: 0 0 0 4px #ff3fa4; }
#lookMirror .lm-chip { font: 700 14px Fredoka, system-ui, sans-serif; padding: 6px 12px; border-radius: 999px; border: 3px solid #2a1640; background: #fff; color: #2a1640; cursor: pointer; }
#lookMirror .lm-chip.sel { background: #ffd0e8; box-shadow: 0 0 0 3px #ff3fa4; }
#lookMirror .lm-done { margin-top: 12px; font: 700 18px Fredoka, system-ui, sans-serif; color: #fff; background: linear-gradient(#ff5db8, #e0208a); border: 0; border-radius: 999px; padding: 11px 26px; cursor: pointer; box-shadow: 0 4px 0 #a01062; }
`;
let el = null, preview = null, look = null, onChange = null, onClose = null;
function build() {
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  el = document.createElement("div"); el.id = "lookMirror";
  const hex = (c) => "#" + c.toString(16).padStart(6, "0");
  const row = (k) => `<div class="lm-row"><span class="lm-lbl">${LABEL[k]}</span>${LOOK[k].map((v) => COLORS.includes(k) ? `<button class="lm-sw" data-k="${k}" data-v="${v}" style="background:${hex(v)}" aria-label="${LABEL[k]}"></button>` : `<button class="lm-chip" data-k="${k}" data-v="${v}">${(NAMES[k] && NAMES[k][v]) || v}</button>`).join("")}</div>`;
  el.innerHTML = `<div class="lm-box"><h2>👕 My look</h2><p class="lm-sub">This is you! Your look is the same in Pet Pals, Clawmania and Card Catastrophe.</p><canvas></canvas>${ORDER.map(row).join("")}<button class="lm-done">💖 Looking good!</button></div>`;
  document.body.appendChild(el);
  el.addEventListener("click", (e) => {
    if (e.target === el || e.target.closest(".lm-done")) return close();
    const b = e.target.closest("[data-k]"); if (!b) return; const k = b.dataset.k, v = COLORS.includes(k) ? +b.dataset.v : b.dataset.v;
    look = { ...look, [k]: v }; try { localStorage.setItem(KEY, JSON.stringify(look)); } catch {}
    mark(); preview && preview.set(look); onChange && onChange(look);
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && el.classList.contains("show")) close(); });
}
function mark() { el.querySelectorAll("[data-k]").forEach((b) => { const k = b.dataset.k; b.classList.toggle("sel", String(look[k]) === b.dataset.v); }); }
function close() { el.classList.remove("show"); preview && preview.stop(); const f = onClose; onClose = null; f && f(look); }
export function openLookMirror(opts = {}) {
  if (!el) build(); look = currentLook(opts.fallback); onChange = opts.onChange; onClose = opts.onClose; mark(); el.classList.add("show");
  if (!preview) preview = avatarPreview(el.querySelector("canvas")); else preview.start(); preview.set(look);
}
export const lookMirrorOpen = () => !!el && el.classList.contains("show");
