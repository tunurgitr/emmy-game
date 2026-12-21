// ==========================================================================
//  Card Catastrophe — the artwork. Every card face, card back, pack wrapper
//  and holo mask is painted on a canvas at runtime (no image files). Card
//  faces are drawn at a 512 × 716 "design size" and scaled, so the same
//  code paints the big 3D cards and the little Binder thumbnails.
// ==========================================================================
import { RARITIES, STAT_NAMES, SET_SIZE, packById, HOLO_FROM } from "./data.js";

export const CW = 512, CH = 716;
const FONT = (w, s) => `${w} ${s}px Fredoka, "Segoe UI", system-ui, sans-serif`;
const EMOJI = (s) => `${s}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
export function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const seeded = (seed) => { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909)) >>> 0) / 4294967296; };
const hashStr = (str) => { let h = 7; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };
function fitText(g, text, maxW, size, weight = 700) { let s = size; g.font = FONT(weight, s); while (g.measureText(text).width > maxW && s > 12) { s -= 2; g.font = FONT(weight, s); } return s; }
function wrap(g, text, maxW) { const words = text.split(" "), lines = []; let cur = ""; for (const w of words) { const t = cur ? cur + " " + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur); return lines; }
const emoji = (g, e, x, y, s) => { g.fillStyle = "#000"; g.font = EMOJI(s); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(e, x, y); };

// --------------------------------------------------------------------------
//  Set backgrounds for the art window
// --------------------------------------------------------------------------
function scene(g, P, x, y, w, h, rnd, r) {
  const lin = (stops, x0 = x, y0 = y, x1 = x, y1 = y + h) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  const dots = (n, col, rmin, rmax, y0 = y, y1 = y + h) => { g.fillStyle = col; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(x + rnd() * w, y0 + rnd() * (y1 - y0), rmin + rnd() * (rmax - rmin), 0, 7); g.fill(); } };
  switch (P.bg) {
    case "islee": {
      g.fillStyle = lin([[0, "#ff7e5f"], [0.45, "#ffc36b"], [0.62, "#ffe3a3"]]); g.fillRect(x, y, w, h);
      g.fillStyle = "#fff1c2"; g.beginPath(); g.arc(x + w * 0.72, y + h * 0.5, h * 0.17, 0, 7); g.fill();
      g.fillStyle = lin([[0, "#1cc0b4"], [1, "#07586a"]], x, y + h * 0.6, x, y + h); g.fillRect(x, y + h * 0.6, w, h * 0.4);
      g.fillStyle = "#2a3a3a"; g.beginPath(); g.ellipse(x + w * 0.22, y + h * 0.62, w * 0.2, h * 0.07, 0, Math.PI, 0); g.fill(); // island
      g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 3; for (let i = 0; i < 6; i++) { const yy = y + h * (0.68 + i * 0.055); g.beginPath(); for (let k = 0; k <= 12; k++) g.lineTo(x + (k / 12) * w, yy + Math.sin(k * 1.4 + i) * 4); g.stroke(); }
      break;
    }
    case "farm": {
      g.fillStyle = lin([[0, "#8fd3ff"], [0.6, "#d8f2ff"]]); g.fillRect(x, y, w, h);
      g.fillStyle = "#fff"; for (let i = 0; i < 4; i++) { const cx = x + rnd() * w, cy = y + h * (0.1 + rnd() * 0.25); for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(cx + k * 16 - 24, cy + (k % 2) * -8, 16, 0, 7); g.fill(); } }
      g.fillStyle = "#7cc35a"; g.beginPath(); g.ellipse(x + w * 0.25, y + h, w * 0.6, h * 0.42, 0, 0, 7); g.fill(); g.fillStyle = "#5aa83c"; g.beginPath(); g.ellipse(x + w * 0.85, y + h, w * 0.55, h * 0.34, 0, 0, 7); g.fill();
      g.fillStyle = "#f6e2b8"; for (let i = 0; i < 9; i++) g.fillRect(x + i * (w / 8) - 3, y + h * 0.7, 8, h * 0.18); g.fillRect(x, y + h * 0.74, w, 6); g.fillRect(x, y + h * 0.82, w, 6);
      break;
    }
    case "candy": {
      const cx = x + w / 2, cy = y + h / 2; g.save(); g.translate(cx, cy);
      for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#ffd1ec" : "#ffb0d9"; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, w, (i / 16) * 6.283, ((i + 1) / 16) * 6.283); g.fill(); }
      g.restore(); const cols = ["#ff4fa0", "#53d1ff", "#ffe066", "#8be38b", "#b58cff"]; for (let i = 0; i < 40; i++) { g.fillStyle = cols[i % 5]; g.save(); g.translate(x + rnd() * w, y + rnd() * h); g.rotate(rnd() * 6); rr(g, -8, -3, 16, 6, 3); g.fill(); g.restore(); }
      break;
    }
    case "space": {
      g.fillStyle = lin([[0, "#0b0a2a"], [0.6, "#2a1a6a"], [1, "#4a2f9a"]]); g.fillRect(x, y, w, h);
      const neb = g.createRadialGradient(x + w * 0.3, y + h * 0.4, 0, x + w * 0.3, y + h * 0.4, w * 0.5); neb.addColorStop(0, "rgba(255,90,200,.35)"); neb.addColorStop(1, "rgba(255,90,200,0)"); g.fillStyle = neb; g.fillRect(x, y, w, h);
      dots(70, "#ffffff", 0.8, 2.4); g.fillStyle = "#ffb86b"; g.beginPath(); g.arc(x + w * 0.85, y + h * 0.2, 26, 0, 7); g.fill(); g.strokeStyle = "#ffe0b0"; g.lineWidth = 5; g.beginPath(); g.ellipse(x + w * 0.85, y + h * 0.2, 44, 10, -0.3, 0, 7); g.stroke();
      break;
    }
    case "dream": {
      g.fillStyle = lin([[0, "#5b2fa8"], [0.5, "#c77dff"], [1, "#ffc1e8"]]); g.fillRect(x, y, w, h);
      dots(40, "rgba(255,255,255,.8)", 0.8, 2.2, y, y + h * 0.6);
      g.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 6; i++) { const cx = x + rnd() * w, cy = y + h * (0.72 + rnd() * 0.25); for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(cx + k * 20 - 40, cy - (k % 2) * 10, 22, 0, 7); g.fill(); } }
      break;
    }
    case "snow": {
      g.fillStyle = lin([[0, "#16244f"], [0.7, "#3a5aa8"], [1, "#7fa6e0"]]); g.fillRect(x, y, w, h);
      g.fillStyle = "#f4fbff"; g.beginPath(); g.ellipse(x + w * 0.3, y + h * 1.02, w * 0.7, h * 0.26, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + w * 0.9, y + h * 1.04, w * 0.5, h * 0.22, 0, 0, 7); g.fill();
      for (let i = 0; i < 4; i++) { const tx = x + w * (0.08 + i * 0.3) + rnd() * 20, ty = y + h * 0.82; g.fillStyle = "#1f6a42"; g.beginPath(); g.moveTo(tx, ty - 70); g.lineTo(tx - 26, ty); g.lineTo(tx + 26, ty); g.fill(); }
      dots(60, "rgba(255,255,255,.9)", 1.2, 3.4);
      break;
    }
  }
  // big rarities get a sunburst behind the star of the card
  if (r >= 4) { g.save(); g.translate(x + w / 2, y + h * 0.5); g.globalAlpha = r >= 7 ? 0.22 : 0.26; for (let i = 0; i < 18; i++) { g.rotate(6.283 / 18); g.fillStyle = r === 7 ? "#ffe680" : "#ffffff"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, -38); g.lineTo(w, 38); g.fill(); } g.restore(); }
  if (r >= 8) { g.save(); g.globalCompositeOperation = "screen"; for (let i = 0; i < 40; i++) { g.fillStyle = ["#ffffff", "#c9fbff", "#ffd1f4", "#fff3a8"][i % 4]; const sx = x + rnd() * w, sy = y + rnd() * h, sr = 2 + rnd() * 5; g.beginPath(); g.moveTo(sx, sy - sr * 2); g.lineTo(sx + sr * 0.5, sy); g.lineTo(sx, sy + sr * 2); g.lineTo(sx - sr * 0.5, sy); g.fill(); g.beginPath(); g.moveTo(sx - sr * 2, sy); g.lineTo(sx, sy + sr * 0.5); g.lineTo(sx + sr * 2, sy); g.lineTo(sx, sy - sr * 0.5); g.fill(); } g.restore(); } // the 4 newest top rarities twinkle with little stars
  if (r === 10) { g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = "#8a78e0"; g.fillRect(x, y, w, h); g.restore(); }
  if (r === 7) { g.save(); g.globalCompositeOperation = "multiply"; g.fillStyle = "#ffc24a"; g.fillRect(x, y, w, h); g.restore(); }
}

// --------------------------------------------------------------------------
//  The front of a card
// --------------------------------------------------------------------------
const FRAMES = { 8: ["#bfe8ff", "#ffffff", "#7fd0f0", "#f2fbff", "#a8dcff", "#ffffff"], 9: ["#ff5d8f", "#ffb347", "#ffe066", "#7cffb0", "#6ec6ff", "#b18cff", "#ff5d8f"], 10: ["#0c0630", "#3a1c8a", "#1c4aa8", "#7a3ad8", "#140a40", "#4a2ab8"], 11: ["#ffd1f4", "#ffffff", "#e88ae0", "#fff3a8", "#c9fbff", "#ff9ae8"] };
function frameFill(g, R, r, x, y, w, h) {
  if (FRAMES[r]) { const gr = g.createLinearGradient(x, y, x + w, y + h); FRAMES[r].forEach((c, i, a) => gr.addColorStop(i / (a.length - 1), c)); return gr; }
  if (r === 7) { const gr = g.createLinearGradient(x, y, x + w, y + h); ["#8a5a00", "#ffe680", "#c88a00", "#fff4b8", "#b07800", "#ffd23f"].forEach((c, i, a) => gr.addColorStop(i / (a.length - 1), c)); return gr; }
  if (r === 6) { const gr = g.createLinearGradient(x, y, x + w, y + h); ["#ff5fae", "#b56bff", "#4fd6ff", "#7cffb0", "#ffd25f", "#ff5fae"].forEach((c, i, a) => gr.addColorStop(i / (a.length - 1), c)); return gr; }
  const gr = g.createLinearGradient(x, y, x + w * 0.4, y + h); gr.addColorStop(0, R.frame[0]); gr.addColorStop(0.5, R.frame[1]); gr.addColorStop(1, R.frame[0]); return gr;
}
export function drawFace(g, c, W = CW) {
  const P = packById[c.set], R = RARITIES[c.r], rnd = seeded(hashStr(c.id));
  g.save(); g.scale(W / CW, W / CW);
  // frame + inner paper
  rr(g, 0, 0, CW, CH, 30); g.fillStyle = frameFill(g, R, c.r, 0, 0, CW, CH); g.fill();
  rr(g, 16, 16, CW - 32, CH - 32, 20); g.fillStyle = P.paper; g.fill();
  if (c.r >= 5) { rr(g, 16, 16, CW - 32, CH - 32, 20); const gr = g.createLinearGradient(0, 16, 0, CH); gr.addColorStop(0, R.frame[0] + "88"); gr.addColorStop(1, P.paper); g.fillStyle = gr; g.fill(); }
  // name bar
  rr(g, 28, 28, CW - 56, 60, 16); const nb = g.createLinearGradient(28, 0, CW - 28, 0); nb.addColorStop(0, P.colors[0]); nb.addColorStop(1, P.colors[1]); g.fillStyle = nb; g.fill();
  g.fillStyle = "#fff"; g.textAlign = "left"; g.textBaseline = "middle"; const ns = fitText(g, c.name, 360, 34); g.lineWidth = 5; g.strokeStyle = "rgba(0,0,0,.35)"; g.strokeText(c.name, 44, 59); g.fillText(c.name, 44, 59); void ns;
  g.beginPath(); g.arc(CW - 62, 58, 22, 0, 7); g.fillStyle = "#fff"; g.fill(); g.fillStyle = R.color; g.font = FONT(700, 28); g.textAlign = "center"; g.fillText(R.icon, CW - 62, 60);
  // art window
  const ax = 28, ay = 98, aw = CW - 56, ah = 318;
  g.save(); rr(g, ax, ay, aw, ah, 14); g.clip(); scene(g, P, ax, ay, aw, ah, rnd, c.r);
  const deco = P.deco; for (let i = 0; i < 4; i++) { g.globalAlpha = 0.85; emoji(g, deco[i % deco.length], ax + 40 + rnd() * (aw - 80), ay + 30 + rnd() * (ah - 60), 26 + rnd() * 16); } g.globalAlpha = 1;
  g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 18; g.shadowOffsetY = 10; emoji(g, c.e, ax + aw / 2, ay + ah / 2 + 10, c.r >= 5 ? 200 : 180); g.restore();
  rr(g, ax, ay, aw, ah, 14); g.lineWidth = 5; g.strokeStyle = c.r === 7 ? "#c88a00" : c.r >= 8 ? R.color : "rgba(0,0,0,.25)"; g.stroke();
  // rarity ribbon
  rr(g, 70, ay + ah + 10, CW - 140, 40, 20); g.fillStyle = c.r >= 6 ? frameFill(g, R, c.r, 70, 0, CW - 140, 40) : R.color; g.fill();
  g.fillStyle = c.r === 10 ? "#fff" : c.r >= 6 ? "#2a1040" : "#fff"; g.font = FONT(700, 24); g.textAlign = "center"; g.fillText(`${R.icon} ${R.name.toUpperCase()} ${R.icon}`, CW / 2, ay + ah + 31);
  // stats (friendly ones only!)
  let sy = 486;
  STAT_NAMES.forEach(([ic, label], i) => {
    const v = c.stats[i]; g.textAlign = "left"; g.fillStyle = "#000"; g.font = EMOJI(22); g.fillText(ic, 44, sy); g.fillStyle = "#3a2a4a"; g.font = FONT(600, 22); g.fillText(label, 76, sy + 1);
    for (let k = 0; k < 10; k++) { g.beginPath(); g.arc(232 + k * 25, sy, 9, 0, 7); g.fillStyle = k < v ? P.colors[0] : "rgba(0,0,0,.1)"; g.fill(); if (k < v) { g.beginPath(); g.arc(229 + k * 25, sy - 3, 3, 0, 7); g.fillStyle = "rgba(255,255,255,.6)"; g.fill(); } }
    sy += 34;
  });
  // the little story
  g.fillStyle = "#4a3a5a"; g.font = FONT(500, 22); g.textAlign = "center"; wrap(g, c.flavor, CW - 90).slice(0, 2).forEach((ln, i) => g.fillText(ln, CW / 2, 604 + i * 27));
  // footer
  g.fillStyle = "rgba(0,0,0,.08)"; g.fillRect(30, 648, CW - 60, 2);
  g.textAlign = "left"; g.fillStyle = "#000"; g.font = EMOJI(20); g.fillText(P.emoji, 36, 674); g.fillStyle = "#6a5a7a"; g.font = FONT(700, 18); g.fillText(P.name, 64, 675);
  g.textAlign = "right"; g.fillText(`${String(c.no).padStart(2, "0")}/${SET_SIZE}`, CW - 36, 675);
  g.restore();
}

// a little "not found yet" card for the Binder
export function drawLocked(g, P, no, W = CW) {
  g.save(); g.scale(W / CW, W / CW);
  rr(g, 0, 0, CW, CH, 30); g.fillStyle = "#d8d0e4"; g.fill(); rr(g, 16, 16, CW - 32, CH - 32, 20); g.fillStyle = "#efe9f6"; g.fill();
  g.setLineDash([16, 12]); g.lineWidth = 6; g.strokeStyle = "#c4b8d6"; rr(g, 40, 40, CW - 80, CH - 80, 18); g.stroke(); g.setLineDash([]);
  g.fillStyle = "#b4a6c8"; g.font = FONT(700, 220); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", CW / 2, CH / 2 - 20);
  g.font = FONT(700, 40); g.fillText(`#${String(no).padStart(2, "0")}`, CW / 2, CH - 110);
  g.restore();
}

// --------------------------------------------------------------------------
//  Card back (the same for every set — it's the shop's own brand!)
// --------------------------------------------------------------------------
export function drawBack(g, W = CW) {
  g.save(); g.scale(W / CW, W / CW);
  rr(g, 0, 0, CW, CH, 30); g.fillStyle = "#24124a"; g.fill();
  rr(g, 18, 18, CW - 36, CH - 36, 20); const gr = g.createRadialGradient(CW / 2, CH / 2, 20, CW / 2, CH / 2, CH * 0.6); gr.addColorStop(0, "#c83f9a"); gr.addColorStop(0.55, "#5a2aa8"); gr.addColorStop(1, "#1e1050"); g.fillStyle = gr; g.fill();
  g.save(); rr(g, 18, 18, CW - 36, CH - 36, 20); g.clip(); g.translate(CW / 2, CH / 2);
  for (let i = 0; i < 24; i++) { g.rotate(6.283 / 24); g.fillStyle = i % 2 ? "rgba(255,255,255,.06)" : "rgba(255,210,90,.08)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(CH, -60); g.lineTo(CH, 60); g.fill(); }
  g.restore();
  g.lineWidth = 6; g.strokeStyle = "#ffd25f"; rr(g, 34, 34, CW - 68, CH - 68, 16); g.stroke();
  for (const [x, y] of [[60, 60], [CW - 60, 60], [60, CH - 60], [CW - 60, CH - 60]]) { g.fillStyle = "#ffd25f"; g.font = FONT(700, 30); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("✦", x, y); }
  // the emblem: a cat holding a card (Card CAT-astrophe!)
  g.beginPath(); g.arc(CW / 2, CH / 2 - 30, 130, 0, 7); g.fillStyle = "#ffd25f"; g.fill(); g.beginPath(); g.arc(CW / 2, CH / 2 - 30, 116, 0, 7); g.fillStyle = "#2a1460"; g.fill();
  emoji(g, "🐱", CW / 2, CH / 2 - 34, 130); emoji(g, "🃏", CW / 2 + 64, CH / 2 + 20, 56);
  g.fillStyle = "#fff"; g.textAlign = "center"; g.lineWidth = 8; g.strokeStyle = "#2a1460";
  g.font = FONT(700, 54); g.strokeText("CARD", CW / 2, CH / 2 + 158); g.fillText("CARD", CW / 2, CH / 2 + 158);
  g.font = FONT(700, 46); g.fillStyle = "#ffd25f"; g.strokeText("CATASTROPHE", CW / 2, CH / 2 + 212); g.fillText("CATASTROPHE", CW / 2, CH / 2 + 212);
  g.restore();
}

// --------------------------------------------------------------------------
//  Pack wrapper art (512 × 800): foil stripes, crimps, logo, mascot
// --------------------------------------------------------------------------
export const PW = 512, PH = 800;
export function drawPack(g, P) {
  const gr = g.createLinearGradient(0, 0, PW, PH); gr.addColorStop(0, P.colors[0]); gr.addColorStop(0.55, P.colors[1]); gr.addColorStop(1, P.colors[0]); g.fillStyle = gr; g.fillRect(0, 0, PW, PH);
  // foil stripes
  g.save(); g.translate(PW / 2, PH / 2); g.rotate(-0.5); for (let i = -14; i < 14; i++) { g.fillStyle = i % 2 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.05)"; g.fillRect(i * 40, -PH, 20, PH * 2); } g.restore();
  // a glow behind the mascot
  const gl = g.createRadialGradient(PW / 2, 440, 10, PW / 2, 440, 230); gl.addColorStop(0, "rgba(255,255,255,.75)"); gl.addColorStop(0.5, P.accent + "66"); gl.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gl; g.fillRect(0, 180, PW, 520);
  g.save(); g.translate(PW / 2, 440); for (let i = 0; i < 16; i++) { g.rotate(6.283 / 16); g.fillStyle = "rgba(255,255,255,.12)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(300, -26); g.lineTo(300, 26); g.fill(); } g.restore();
  g.shadowColor = "rgba(0,0,0,.4)"; g.shadowBlur = 20; g.shadowOffsetY = 10; emoji(g, P.emoji, PW / 2, 450, 230); g.shadowColor = "transparent";
  // brand banner + set logo
  rr(g, 96, 78, PW - 192, 44, 22); g.fillStyle = "#24124a"; g.fill(); g.fillStyle = "#ffd25f"; g.font = FONT(700, 24); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🐱 CARD CATASTROPHE", PW / 2, 101);
  const s = fitText(g, P.name, PW - 60, P.name.length < 10 ? 84 : 64); g.lineJoin = "round"; g.lineWidth = s * 0.22; g.strokeStyle = "#24124a"; g.strokeText(P.name, PW / 2, 190); g.lineWidth = s * 0.08; g.strokeStyle = "#ffffff"; g.strokeText(P.name, PW / 2, 190);
  const tg = g.createLinearGradient(0, 160, 0, 220); tg.addColorStop(0, "#fff7c2"); tg.addColorStop(1, P.accent); g.fillStyle = tg; g.fillText(P.name, PW / 2, 190);
  // badges
  rr(g, 40, 640, 150, 56, 28); g.fillStyle = "#fff"; g.fill(); g.fillStyle = "#24124a"; g.font = FONT(700, 28); g.fillText("5 CARDS", 115, 669);
  rr(g, PW - 230, 640, 190, 56, 28); g.fillStyle = "#24124a"; g.fill(); g.fillStyle = "#fff"; g.font = FONT(700, 24); g.fillText(`Collect all ${SET_SIZE}!`, PW - 135, 669);
  if (P.isNew) { g.save(); g.translate(PW - 90, 290); g.rotate(0.3); g.fillStyle = "#ff2f5f"; g.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, rr2 = i % 2 ? 46 : 60; g.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } g.fill(); g.fillStyle = "#fff"; g.font = FONT(700, 30); g.fillText("NEW!", 0, 2); g.restore(); }
  if (P.star) { g.save(); g.translate(86, 290); g.rotate(-0.3); g.fillStyle = "#ffd25f"; g.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, rr2 = i % 2 ? 46 : 60; g.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } g.fill(); g.fillStyle = "#24124a"; g.font = FONT(700, 22); g.fillText("ISLAND", 0, -9); g.fillText("SET!", 0, 15); g.restore(); }
  // crimped ends (silver foil with ridges)
  for (const y0 of [0, PH - 52]) { const cg = g.createLinearGradient(0, y0, 0, y0 + 52); cg.addColorStop(0, "#e8eef4"); cg.addColorStop(0.5, "#9aa6b4"); cg.addColorStop(1, "#dfe6ee"); g.fillStyle = cg; g.fillRect(0, y0, PW, 52); g.strokeStyle = "rgba(60,70,90,.35)"; g.lineWidth = 3; for (let x = 6; x < PW; x += 12) { g.beginPath(); g.moveTo(x, y0 + 4); g.lineTo(x, y0 + 48); g.stroke(); } }
}

// --------------------------------------------------------------------------
//  Holo masks: white = shimmer here. Shared per rarity (same layout).
// --------------------------------------------------------------------------
export function drawMask(g, r, W = 256) {
  const k = W / CW; g.save(); g.scale(k, k); g.fillStyle = "#000"; g.fillRect(0, 0, CW, CH);
  if (r < HOLO_FROM) { g.restore(); return; }
  const art = () => { rr(g, 28, 98, CW - 56, 318, 14); g.fillStyle = "#fff"; g.fill(); };
  if (r === 3) art();
  else if (r === 4) { rr(g, 0, 0, CW, CH, 30); g.fillStyle = "#fff"; g.fill(); rr(g, 16, 16, CW - 32, CH - 32, 20); g.fillStyle = "#000"; g.fill(); art(); }
  else { rr(g, 0, 0, CW, CH, 30); g.fillStyle = "#fff"; g.fill(); rr(g, 28, 440, CW - 56, 240, 12); g.fillStyle = "#4a4a4a"; g.fill(); }
  g.restore();
}
