// ==========================================================================
//  🏓 Ponging 'Round — the style catalog + shared drawing helpers.
//
//  Everything the player can customize lives here as a plain data table with
//  a `draw` function, so the menu preview cards and the game itself always
//  show exactly the same thing. Coordinates: paddles/puck are drawn centered
//  at (0,0); backgrounds fill a W×H box (the preview passes a small box).
// ==========================================================================

export const rnd = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const TAU = Math.PI * 2;

// --------------------------------------------------------------------------
//  Themes — background + rim come in themed pairs, plus a few free colors.
//  Each theme's draw(g, w, h, t) paints the playfield backdrop (t = seconds).
// --------------------------------------------------------------------------
const stars = []; for (let i = 0; i < 90; i++) stars.push({ x: Math.random(), y: Math.random(), r: rnd(0.5, 1.8), tw: rnd(1, 4) });
const bubbles = []; for (let i = 0; i < 26; i++) bubbles.push({ x: Math.random(), y: Math.random(), r: rnd(3, 12), sp: rnd(12, 40), wob: rnd(0, TAU) });

function grad(g, w, h, c1, c2, vertical = true) {
  const gr = vertical ? g.createLinearGradient(0, 0, 0, h) : g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, c1); gr.addColorStop(1, c2); return gr;
}

export const THEMES = [
  { id: "galaxy", name: "Galaxy", desc: "Twinkling stars & a purple nebula", rim: "#b98cff",
    draw(g, w, h, t) {
      g.fillStyle = grad(g, w, h, "#0b0524", "#2a1060"); g.fillRect(0, 0, w, h);
      const neb = g.createRadialGradient(w * 0.7, h * 0.3, 10, w * 0.7, h * 0.3, w * 0.5);
      neb.addColorStop(0, "rgba(255,93,143,.30)"); neb.addColorStop(1, "rgba(255,93,143,0)"); g.fillStyle = neb; g.fillRect(0, 0, w, h);
      const neb2 = g.createRadialGradient(w * 0.2, h * 0.75, 10, w * 0.2, h * 0.75, w * 0.45);
      neb2.addColorStop(0, "rgba(110,198,255,.25)"); neb2.addColorStop(1, "rgba(110,198,255,0)"); g.fillStyle = neb2; g.fillRect(0, 0, w, h);
      for (const s of stars) { g.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * s.tw + s.x * 20)); g.fillStyle = "#fff"; g.beginPath(); g.arc(s.x * w, s.y * h, s.r, 0, TAU); g.fill(); }
      g.globalAlpha = 1;
    } },
  { id: "periwinkle", name: "Periwinkle", desc: "Soft dreamy blue-violet clouds", rim: "#9aa8ff",
    draw(g, w, h, t) {
      g.fillStyle = grad(g, w, h, "#aab4ff", "#7c86e8"); g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(255,255,255,.35)";
      for (let i = 0; i < 5; i++) { const cx = ((i * 0.23 + t * 0.012) % 1.2 - 0.1) * w, cy = h * (0.15 + i * 0.18);
        for (const [dx, dy, r] of [[0, 0, 26], [22, 4, 20], [-22, 6, 18], [8, -10, 18]]) { g.beginPath(); g.arc(cx + dx, cy + dy, r, 0, TAU); g.fill(); } }
      g.fillStyle = "rgba(255,255,255,.5)";
      for (let i = 0; i < 14; i++) { const s = stars[i]; g.beginPath(); g.arc(s.x * w, s.y * h, 1.6, 0, TAU); g.fill(); }
    } },
  { id: "candy", name: "Candy Pop", desc: "Bubblegum pink with drifting gumdrops", rim: "#ff8ab5",
    draw(g, w, h, t) {
      g.fillStyle = grad(g, w, h, "#ffb3d6", "#ff7eb0"); g.fillRect(0, 0, w, h);
      const cols = ["rgba(255,255,255,.4)", "rgba(255,210,63,.4)", "rgba(124,255,176,.4)", "rgba(110,198,255,.4)"];
      for (let i = 0; i < 12; i++) { const x = ((stars[i].x + t * 0.02 * (i % 2 ? 1 : -1)) % 1 + 1) % 1 * w, y = stars[(i + 7) % 90].y * h;
        g.fillStyle = cols[i % 4]; rrectG(g, x - 12, y - 16, 24, 32, 12); g.fill(); }
    } },
  { id: "ocean", name: "Deep Ocean", desc: "Bubbly blue depths with rising bubbles", rim: "#5fd3f3",
    draw(g, w, h, t) {
      g.fillStyle = grad(g, w, h, "#0a4d8c", "#062a52"); g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(120,220,255,.10)";
      for (let i = 0; i < 3; i++) { const x = ((i * 0.3 + 0.1) * w + Math.sin(t * 0.4 + i) * 20); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 60, 0); g.lineTo(x + 130, h); g.lineTo(x - 40, h); g.closePath(); g.fill(); }
      for (const b of bubbles) { const y = ((b.y - t * b.sp / h) % 1 + 1) % 1 * h; g.strokeStyle = "rgba(190,235,255,.5)"; g.lineWidth = 2;
        g.beginPath(); g.arc((b.x + Math.sin(t + b.wob) * 0.02) * w, y, b.r, 0, TAU); g.stroke(); }
    } },
  { id: "sunset", name: "Sunset Splash", desc: "Warm orange-pink evening glow", rim: "#ffb26b",
    draw(g, w, h, t) {
      g.fillStyle = grad(g, w, h, "#ff9a5a", "#e0489a"); g.fillRect(0, 0, w, h);
      const sun = g.createRadialGradient(w / 2, h * 0.62, 8, w / 2, h * 0.62, h * 0.5);
      sun.addColorStop(0, "rgba(255,236,150,.75)"); sun.addColorStop(1, "rgba(255,236,150,0)"); g.fillStyle = sun; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 3;
      for (let i = 0; i < 4; i++) { const y = h * (0.7 + i * 0.08); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x / 40 + t * 2 + i) * 4); g.stroke(); }
    } },
  { id: "forest", name: "Enchanted Forest", desc: "Cozy green woods with fireflies", rim: "#7cffb0",
    draw(g, w, h, t) {
      g.fillStyle = grad(g, w, h, "#12401f", "#06230f"); g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(20,80,40,.55)";
      for (let i = 0; i < 7; i++) { const x = i * w / 6; g.beginPath(); g.moveTo(x - 34, h); g.lineTo(x, h * 0.25 + (i % 2) * 30); g.lineTo(x + 34, h); g.closePath(); g.fill(); }
      for (let i = 0; i < 16; i++) { const s = stars[i + 20]; const x = (s.x + Math.sin(t * 0.5 + s.tw) * 0.02) * w, y = (s.y + Math.cos(t * 0.4 + s.tw) * 0.02) * h;
        g.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * s.tw)); g.fillStyle = "#e8ff8a"; g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); }
      g.globalAlpha = 1;
    } },
  { id: "retro", name: "Retro Arcade", desc: "Synthwave grid & glowing horizon", rim: "#00e5ff",
    draw(g, w, h, t) {
      g.fillStyle = grad(g, w, h, "#12002b", "#3a0a5e"); g.fillRect(0, 0, w, h);
      const hor = h * 0.62;
      const glow = g.createRadialGradient(w / 2, hor, 4, w / 2, hor, w * 0.6);
      glow.addColorStop(0, "rgba(255,61,214,.5)"); glow.addColorStop(1, "rgba(255,61,214,0)"); g.fillStyle = glow; g.fillRect(0, 0, w, h);
      g.strokeStyle = "rgba(0,229,255,.4)"; g.lineWidth = 1.5;
      for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(w / 2 + i * w * 0.06, hor); g.lineTo(w / 2 + i * w * 0.3, h); g.stroke(); }
      const off = (t * 0.5) % 1;
      for (let i = 0; i < 7; i++) { const p = ((i + off) / 7); const y = hor + Math.pow(p, 1.8) * (h - hor); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    } },
  { id: "rainbow", name: "Rainbow Parade", desc: "A slow swirling rainbow sky", rim: "#ffd23f",
    draw(g, w, h, t) {
      const cols = ["#ff5d8f", "#ffb347", "#ffe066", "#7cffb0", "#6ec6ff", "#b18cff"];
      const band = h / cols.length;
      for (let i = 0; i < cols.length; i++) { g.fillStyle = cols[i]; g.fillRect(0, i * band - 1, w, band + 2); }
      g.fillStyle = "rgba(255,255,255,.28)";
      for (let i = 0; i < 6; i++) { const x = ((stars[i].x + t * 0.03) % 1.2 - 0.1) * w, y = stars[i].y * h;
        for (const [dx, dy, r] of [[0, 0, 20], [16, 3, 15], [-16, 4, 13]]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); } }
    } },
];

// --------------------------------------------------------------------------
//  Rims — drawn around a paddle (w = paddle width, h = paddle height),
//  centered at (0,0). `rim` is the main color used for glow + puck trail.
// --------------------------------------------------------------------------
function rrectG(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

export const RIMS = [
  { id: "none", name: "Classic", desc: "Just your paddle, clean and simple", rim: "#ffffff", color: "#fff",
    draw(g, w, h) { g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 3; rrectG(g, -w / 2 - 3, -h / 2 - 3, w + 6, h + 6, Math.min(w, h) / 2); g.stroke(); } },
  { id: "neon", name: "Neon Glow", desc: "A bright electric halo", rim: "#00e5ff", color: "#00e5ff", glow: 18,
    draw(g, w, h) { g.shadowColor = "#00e5ff"; g.shadowBlur = 16; g.strokeStyle = "#8ff4ff"; g.lineWidth = 4; rrectG(g, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, Math.min(w, h) / 2); g.stroke(); g.shadowBlur = 0; } },
  { id: "candy", name: "Candy Stripe", desc: "Sweet pink & white swirls", rim: "#ff8ab5", color: "#ff8ab5",
    draw(g, w, h) { rrectG(g, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, Math.min(w, h) / 2); g.save(); g.clip();
      for (let i = -6; i < 8; i++) { g.fillStyle = i % 2 ? "#ff5d8f" : "#fff"; g.save(); g.rotate(0.6); g.fillRect(i * 14 - 40, -h, 14, h * 3); g.restore(); }
      g.restore(); g.strokeStyle = "#d14b7d"; g.lineWidth = 2; rrectG(g, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, Math.min(w, h) / 2); g.stroke(); } },
  { id: "gold", name: "Golden", desc: "Shiny champion trim", rim: "#ffd23f", color: "#ffd23f", glow: 10,
    draw(g, w, h) { const gr = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); gr.addColorStop(0, "#fff3a8"); gr.addColorStop(0.5, "#ffd23f"); gr.addColorStop(1, "#c98f00");
      g.strokeStyle = gr; g.lineWidth = 5; rrectG(g, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, Math.min(w, h) / 2); g.stroke(); } },
  { id: "star", name: "Starlight", desc: "Little stars twinkle along the rim", rim: "#ffe066", color: "#ffe066", glow: 12,
    draw(g, w, h, t = 0) { g.strokeStyle = "#ffe066"; g.lineWidth = 3; rrectG(g, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, Math.min(w, h) / 2); g.stroke();
      for (let i = 0; i < 6; i++) { const p = i / 5, x = -w / 2 - 4 + p * (w + 8), y = i % 2 ? -h / 2 - 4 : h / 2 + 4;
        g.save(); g.translate(x, y); g.rotate(t * 2 + i); g.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i)); g.fillStyle = "#fff8c0";
        g.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 2.4 : 6, a = k * Math.PI / 4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.restore(); }
      g.globalAlpha = 1; } },
  { id: "ice", name: "Frosty", desc: "Sparkly icy crystals", rim: "#9fe8ff", color: "#9fe8ff", glow: 10,
    draw(g, w, h) { const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, "#e8fbff"); gr.addColorStop(1, "#7fd4f0");
      g.strokeStyle = gr; g.lineWidth = 5; rrectG(g, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, Math.min(w, h) / 2); g.stroke();
      g.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 5; i++) { const x = -w / 2 + (i + 0.5) * w / 5, y = i % 2 ? -h / 2 - 4 : h / 2 + 4;
        g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); } } },
];

// --------------------------------------------------------------------------
//  Paddles — drawn centered at (0,0), w = width, h = height.
// --------------------------------------------------------------------------
export const PADDLES = [
  { id: "classic", name: "Classic", desc: "The original smooth paddle", c1: "#7a3cff", c2: "#5a2bcc",
    draw(g, w, h) { rrectG(g, -w / 2, -h / 2, w, h, Math.min(w, h) / 2); g.fillStyle = grad(g, w, h, this.c1, this.c2); g.fill(); } },
  { id: "candy", name: "Bubblegum", desc: "Pink & white candy swirl", c1: "#ff8ab5", c2: "#ff5d8f",
    draw(g, w, h) { rrectG(g, -w / 2, -h / 2, w, h, Math.min(w, h) / 2); g.save(); g.clip();
      for (let i = -6; i < 8; i++) { g.fillStyle = i % 2 ? "#ff5d8f" : "#ffe3ef"; g.save(); g.rotate(0.7); g.fillRect(i * 13 - 40, -h, 13, h * 3); g.restore(); }
      g.restore(); } },
  { id: "stripe", name: "Speed Stripe", desc: "Racing stripes for fast rallies", c1: "#3d8bfd", c2: "#1a5fd0",
    draw(g, w, h) { rrectG(g, -w / 2, -h / 2, w, h, Math.min(w, h) / 2); g.save(); g.clip(); g.fillStyle = grad(g, w, h, this.c1, this.c2); g.fillRect(-w / 2, -h / 2, w, h);
      g.fillStyle = "rgba(255,255,255,.85)"; for (const dx of [-w * 0.28, 0, w * 0.28]) { rrectG(g, dx - 3, -h / 2 + 4, 6, h - 8, 3); g.fill(); } g.restore(); } },
  { id: "galaxy", name: "Galaxy", desc: "A tiny universe on your paddle", c1: "#2a1060", c2: "#0b0524",
    draw(g, w, h) { rrectG(g, -w / 2, -h / 2, w, h, Math.min(w, h) / 2); g.save(); g.clip(); g.fillStyle = grad(g, w, h, this.c1, this.c2); g.fillRect(-w / 2, -h / 2, w, h);
      for (let i = 0; i < 14; i++) { const s = stars[i + 30]; g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(-w / 2 + s.x * w, -h / 2 + s.y * h, 1.4, 0, TAU); g.fill(); }
      const neb = g.createRadialGradient(0, 0, 2, 0, 0, w * 0.6); neb.addColorStop(0, "rgba(255,93,143,.5)"); neb.addColorStop(1, "rgba(255,93,143,0)"); g.fillStyle = neb; g.fillRect(-w / 2, -h / 2, w, h); g.restore(); } },
  { id: "wood", name: "Cozy Wood", desc: "Warm planks, like a real paddle", c1: "#c98f5a", c2: "#a06a3a",
    draw(g, w, h) { rrectG(g, -w / 2, -h / 2, w, h, Math.min(w, h) / 2); g.save(); g.clip(); g.fillStyle = grad(g, w, h, this.c1, this.c2); g.fillRect(-w / 2, -h / 2, w, h);
      g.strokeStyle = "rgba(90,50,20,.4)"; g.lineWidth = 2; for (let i = 1; i < 6; i++) { const x = -w / 2 + i * w / 6; g.beginPath(); g.moveTo(x, -h / 2); g.lineTo(x, h / 2); g.stroke(); }
      g.strokeStyle = "rgba(255,230,190,.35)"; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-w * 0.2 + i * w * 0.25, -h * 0.15 + i * h * 0.15, 6 + i * 3, 0, TAU); g.stroke(); } g.restore(); } },
  { id: "rainbow", name: "Rainbow", desc: "All the colors at once!", c1: "#ff5d8f", c2: "#b18cff",
    draw(g, w, h) { rrectG(g, -w / 2, -h / 2, w, h, Math.min(w, h) / 2); g.save(); g.clip();
      const cols = ["#ff5d8f", "#ffb347", "#ffe066", "#7cffb0", "#6ec6ff", "#b18cff"]; const band = (w + h) / cols.length;
      for (let i = 0; i < cols.length + 2; i++) { g.fillStyle = cols[i % cols.length]; g.save(); g.rotate(0.5); g.fillRect(-w, -h + i * band, w * 3, band + 1); g.restore(); }
      g.restore(); } },
  { id: "pixel", name: "Pixel Bot", desc: "8-bit style blocks", c1: "#2fbf71", c2: "#1a8a4e",
    draw(g, w, h) { rrectG(g, -w / 2, -h / 2, w, h, Math.min(w, h) / 2); g.save(); g.clip(); g.fillStyle = this.c2; g.fillRect(-w / 2, -h / 2, w, h);
      const cell = Math.max(6, w / 8); g.fillStyle = this.c1;
      for (let x = 0; x < w; x += cell) for (let y = 0; y < h; y += cell) if (((x / cell | 0) + (y / cell | 0)) % 2 === 0) g.fillRect(-w / 2 + x + 1, -h / 2 + y + 1, cell - 2, cell - 2);
      g.restore(); } },
  { id: "heart", name: "Sweetheart", desc: "A big hug in paddle form", c1: "#ff5d8f", c2: "#e0407a",
    draw(g, w, h) { rrectG(g, -w / 2, -h / 2, w, h, Math.min(w, h) / 2); g.fillStyle = grad(g, w, h, this.c1, this.c2); g.fill();
      const s = Math.min(w, h) * 1.1; g.fillStyle = "#fff"; g.save(); g.translate(0, s * 0.05); g.beginPath();
      g.moveTo(0, s * 0.35); g.bezierCurveTo(-s, -s * 0.35, -s * 0.5, -s, 0, -s * 0.4); g.bezierCurveTo(s * 0.5, -s, s, -s * 0.35, 0, s * 0.35);
      g.closePath(); g.fill(); g.restore(); } },
];

// --------------------------------------------------------------------------
//  Pucks — drawn centered at (0,0) with radius r.
// --------------------------------------------------------------------------
export const PUCKS = [
  { id: "classic", name: "Classic", desc: "A trusty old puck", c1: "#3a3a4e", c2: "#16161f",
    draw(g, r) { const gr = g.createLinearGradient(0, -r, 0, r); gr.addColorStop(0, this.c1); gr.addColorStop(1, this.c2);
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.strokeStyle = "rgba(255,255,255,.3)"; g.lineWidth = 2; g.stroke(); } },
  { id: "sun", name: "Sunny", desc: "A warm glowing ball of sunshine", c1: "#ffe066", c2: "#ffb000", glow: "#ffd23f",
    draw(g, r) { const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.2, 0, 0, r); gr.addColorStop(0, "#fff8c0"); gr.addColorStop(1, this.c2);
      g.shadowColor = this.glow; g.shadowBlur = r; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.shadowBlur = 0; } },
  { id: "beach", name: "Beach Ball", desc: "Stripy and bouncy, like vacation", c1: "#ff5d8f", c2: "#6ec6ff",
    draw(g, r) { g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
      const cols = ["#ff5d8f", "#fff", "#ffd23f", "#fff", "#6ec6ff", "#fff"]; for (let i = 0; i < 6; i++) { g.fillStyle = cols[i];
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r + 1, i * TAU / 6, (i + 1) * TAU / 6); g.closePath(); g.fill(); }
      g.restore(); g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 0, r * 0.32, 0, TAU); g.fill(); g.strokeStyle = "rgba(42,26,78,.3)"; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); } },
  { id: "galaxy", name: "Mini Galaxy", desc: "A swirling tiny universe", c1: "#b98cff", c2: "#2a1060", glow: "#b98cff",
    draw(g, r) { const gr = g.createRadialGradient(0, 0, 1, 0, 0, r); gr.addColorStop(0, "#fff"); gr.addColorStop(0.35, this.c1); gr.addColorStop(1, this.c2);
      g.shadowColor = this.glow; g.shadowBlur = r * 0.8; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.shadowBlur = 0;
      g.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 5; i++) { const s = stars[i + 60]; g.beginPath(); g.arc((s.x - 0.5) * r * 1.4, (s.y - 0.5) * r * 1.4, 1.2, 0, TAU); g.fill(); } } },
  { id: "donut", name: "Donut", desc: "Sprinkled and delicious-looking", c1: "#ffb3d6", c2: "#e8945a",
    draw(g, r) { g.fillStyle = this.c2; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
      g.fillStyle = this.c1; g.beginPath(); g.arc(0, -r * 0.08, r * 0.92, 0, TAU); g.fill();
      g.fillStyle = "#2a1a4e"; g.beginPath(); g.arc(0, 0, r * 0.3, 0, TAU); g.fill();
      const cols = ["#fff", "#ffd23f", "#6ec6ff", "#7cffb0"]; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.4, d = r * 0.6;
        g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a); g.fillStyle = cols[i % 4]; g.fillRect(-3, -1.2, 6, 2.4); g.restore(); } } },
  { id: "fire", name: "Fireball", desc: "Leaves a whooshing flame trail", c1: "#ffe066", c2: "#ff3d2e", glow: "#ff7a2e", fire: true,
    draw(g, r) { const gr = g.createRadialGradient(0, 0, 1, 0, 0, r); gr.addColorStop(0, "#fff8c0"); gr.addColorStop(0.5, this.c1); gr.addColorStop(1, this.c2);
      g.shadowColor = this.glow; g.shadowBlur = r * 1.2; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.shadowBlur = 0; } },
  { id: "ice", name: "Ice Cube", desc: "Cool, sparkly and frosty", c1: "#e8fbff", c2: "#7fd4f0", glow: "#9fe8ff",
    draw(g, r) { const gr = g.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, this.c1); gr.addColorStop(1, this.c2);
      g.shadowColor = this.glow; g.shadowBlur = r * 0.7; g.fillStyle = gr; rrectG(g, -r * 0.9, -r * 0.9, r * 1.8, r * 1.8, r * 0.4); g.fill(); g.shadowBlur = 0;
      g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 2; g.beginPath(); g.moveTo(-r * 0.4, -r * 0.6); g.lineTo(r * 0.1, -r * 0.1); g.stroke(); } },
  { id: "rainbow", name: "Rainbow", desc: "Every color, every bounce", c1: "#ff5d8f", c2: "#b18cff", rainbow: true,
    draw(g, r) { const cols = ["#ff5d8f", "#ffb347", "#ffe066", "#7cffb0", "#6ec6ff", "#b18cff"];
      for (let i = 0; i < cols.length; i++) { g.fillStyle = cols[i]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r + 1, i * TAU / cols.length, (i + 1) * TAU / cols.length); g.closePath(); g.fill(); }
      g.fillStyle = "rgba(255,255,255,.75)"; g.beginPath(); g.arc(-r * 0.3, -r * 0.3, r * 0.28, 0, TAU); g.fill(); } },
];

// --------------------------------------------------------------------------
//  Bot difficulty — 8 levels. speed = paddle px/s, err = aim wobble in px,
//  react = how far ahead it predicts (0..1 of the way to the puck), lag =
//  seconds between decisions. Higher level = smarter + faster + first to more.
// --------------------------------------------------------------------------
export const LEVELS = [
  { lv: 1, name: "Sunny Start", desc: "Nice & easy — great for warming up", speed: 240, err: 70, react: 0.35, lag: 0.55, first: 5 },
  { lv: 2, name: "Breezy", desc: "A gentle rally with a friendly bot", speed: 290, err: 58, react: 0.45, lag: 0.48, first: 5 },
  { lv: 3, name: "Cheery", desc: "The bot is starting to bounce back!", speed: 340, err: 46, react: 0.55, lag: 0.4, first: 7 },
  { lv: 4, name: "Zippy", desc: "Quick feet and a sparkle in its eye", speed: 390, err: 36, react: 0.65, lag: 0.33, first: 7 },
  { lv: 5, name: "Super", desc: "Now we're ponging for real", speed: 440, err: 27, react: 0.74, lag: 0.27, first: 7 },
  { lv: 6, name: "Mega", desc: "Zoomy! Keep your paddle ready", speed: 500, err: 19, react: 0.82, lag: 0.21, first: 9 },
  { lv: 7, name: "Ultra", desc: "A really tricky rally partner", speed: 560, err: 13, react: 0.9, lag: 0.16, first: 9 },
  { lv: 8, name: "Mega Champion", desc: "The ultimate ponging challenge!", speed: 640, err: 7, react: 0.97, lag: 0.11, first: 11 },
];

export const themeById = (id) => THEMES.find((t) => t.id === id) || THEMES[0];
export const rimById = (id) => RIMS.find((r) => r.id === id) || RIMS[0];
export const paddleById = (id) => PADDLES.find((p) => p.id === id) || PADDLES[0];
export const puckById = (id) => PUCKS.find((p) => p.id === id) || PUCKS[0];

// --------------------------------------------------------------------------
//  Preview cards — little canvases for the Style It menu.
// --------------------------------------------------------------------------
export function previewCanvas(kind, item, t = 0) {
  const c = document.createElement("canvas");
  if (kind === "theme") { c.width = 148; c.height = 84; const g = c.getContext("2d"); item.draw(g, c.width, c.height, t); }
  else if (kind === "rim") { c.width = 148; c.height = 84; const g = c.getContext("2d");
    g.fillStyle = "#241546"; g.fillRect(0, 0, c.width, c.height); g.save(); g.translate(c.width / 2, c.height / 2);
    item.draw(g, 120, 20, t); g.restore(); }
  else if (kind === "paddle") { c.width = 148; c.height = 84; const g = c.getContext("2d");
    g.fillStyle = "#241546"; g.fillRect(0, 0, c.width, c.height); g.save(); g.translate(c.width / 2, c.height / 2);
    item.draw(g, 120, 22); g.restore(); }
  else { c.width = 148; c.height = 84; const g = c.getContext("2d");
    g.fillStyle = "#241546"; g.fillRect(0, 0, c.width, c.height); g.save(); g.translate(c.width / 2, c.height / 2);
    item.draw(g, 24); g.restore(); }
  return c;
}