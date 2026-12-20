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
//  Little shape helpers shared by the shop goodies below
// --------------------------------------------------------------------------
const PARTY = ["#ff5d8f", "#ffb347", "#ffe066", "#7cffb0", "#6ec6ff", "#b18cff"];
const PASTEL = ["#ffb3e6", "#ffd6a5", "#fdffb6", "#caffbf", "#9bf6ff", "#bdb2ff"];
function heartP(g, s) { g.beginPath(); g.moveTo(0, s * 0.35); g.bezierCurveTo(-s, -s * 0.35, -s * 0.5, -s, 0, -s * 0.4); g.bezierCurveTo(s * 0.5, -s, s, -s * 0.35, 0, s * 0.35); g.closePath(); }
function starP(g, r1, r2, n = 5) { g.beginPath(); for (let k = 0; k < n * 2; k++) { const r = k % 2 ? r2 : r1, a = k * Math.PI / n - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); }
function flakeS(g, s) { g.lineWidth = Math.max(1, s * 0.22); g.lineCap = "round"; g.beginPath(); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.moveTo(-Math.cos(a) * s, -Math.sin(a) * s); g.lineTo(Math.cos(a) * s, Math.sin(a) * s); } g.stroke(); }
function featherF(g, s) { g.beginPath(); g.ellipse(0, 0, s * 0.38, s, 0, 0, TAU); g.fill(); g.strokeStyle = "rgba(200,170,120,.7)"; g.lineWidth = Math.max(0.8, s * 0.1); g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s * 1.2); g.stroke(); }
// a round little chicken, facing right, centered at (0,0), about s wide
function chickenF(g, s, flip = false, bob = 0) {
  g.save(); if (flip) g.scale(-1, 1); g.translate(0, -Math.abs(Math.sin(bob)) * s * 0.08);
  g.fillStyle = "#fff"; g.beginPath(); g.ellipse(0, 0, s * 0.5, s * 0.4, 0, 0, TAU); g.fill();
  g.fillStyle = "#f4ead8"; g.beginPath(); g.ellipse(-s * 0.08, s * 0.05, s * 0.24, s * 0.16, -0.3, 0, TAU); g.fill(); // wing
  g.fillStyle = "#fff"; g.beginPath(); g.arc(s * 0.32, -s * 0.32, s * 0.24, 0, TAU); g.fill(); // head
  g.fillStyle = "#ff4d4d"; for (const dx of [0.24, 0.33, 0.42]) { g.beginPath(); g.arc(s * dx, -s * 0.55, s * 0.08, 0, TAU); g.fill(); } // comb
  g.fillStyle = "#ffa21f"; g.beginPath(); g.moveTo(s * 0.54, -s * 0.35); g.lineTo(s * 0.7, -s * 0.29); g.lineTo(s * 0.54, -s * 0.23); g.closePath(); g.fill(); // beak
  g.fillStyle = "#2a1a4e"; g.beginPath(); g.arc(s * 0.4, -s * 0.36, s * 0.04, 0, TAU); g.fill();
  g.strokeStyle = "#ffa21f"; g.lineWidth = Math.max(1, s * 0.06); g.beginPath(); g.moveTo(-s * 0.1, s * 0.38); g.lineTo(-s * 0.1, s * 0.52); g.moveTo(s * 0.12, s * 0.38); g.lineTo(s * 0.12, s * 0.52); g.stroke();
  g.restore();
}
function pepperoni(g, x, y, r) { g.fillStyle = "#d63a2f"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = "rgba(255,255,255,.25)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, TAU); g.fill(); }
function cloudF(g, x, y, k) { for (const [dx, dy, r] of [[0, 0, 26], [22, 4, 20], [-22, 6, 18], [8, -10, 18]]) { g.beginPath(); g.arc(x + dx * k, y + dy * k, r * k, 0, TAU); g.fill(); } }

// --------------------------------------------------------------------------
//  🛍️ Shop goodies — styles with a `price` cost coins; everything above stays
//  free forever. New ones are pushed onto the same tables so the game, the
//  Style It menu and the shop all draw them with the same code.
// --------------------------------------------------------------------------
THEMES.push(
  { id: "xmas", name: "Snowy Christmas", desc: "Twinkly trees & falling snow 🎄", rim: "#ff4d4d", price: 40,
    draw(g, w, h, t) {
      const k = Math.max(0.2, w / 900);
      g.fillStyle = grad(g, w, h, "#0d2149", "#2a5a8f"); g.fillRect(0, 0, w, h);
      const lc = ["#ff4d4d", "#ffd23f", "#6ec6ff", "#ff8ab5", "#7cffb0"];
      for (let i = 0; i < 5; i++) { const x = w * (0.1 + i * 0.2), b = h * 0.93, th = h * (0.3 + (i % 2) * 0.1);
        g.fillStyle = "#1d6b3a"; g.beginPath(); g.moveTo(x - th * 0.34, b); g.lineTo(x, b - th); g.lineTo(x + th * 0.34, b); g.closePath(); g.fill();
        for (let j = 0; j < 7; j++) { const f = 0.15 + j * 0.11, ly = b - th * f, lx = x + Math.sin(j * 2.3 + i) * th * 0.34 * (1 - f) * 0.85;
          g.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(t * 2.2 + j + i)); g.fillStyle = lc[(j + i) % 5]; g.beginPath(); g.arc(lx, ly, 3.5 * k + 0.8, 0, TAU); g.fill(); }
        g.globalAlpha = 1; g.fillStyle = "#ffd23f"; g.save(); g.translate(x, b - th); starP(g, 9 * k + 2, 4 * k + 1); g.fill(); g.restore(); }
      g.fillStyle = "#eef6ff"; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += w / 24) g.lineTo(x, h * 0.92 + Math.sin(x / w * 9) * h * 0.02); g.lineTo(w, h); g.closePath(); g.fill();
      g.fillStyle = "rgba(255,255,255,.85)";
      for (let i = 0; i < 60; i++) { const s = stars[i]; const y = ((s.y + t * 0.012 * (1 + s.tw)) % 1) * h, x = (s.x + Math.sin(t + s.tw * 3) * 0.01) * w;
        g.beginPath(); g.arc(x, y, s.r * 1.6 * k + 0.4, 0, TAU); g.fill(); }
    } },
  { id: "coop", name: "Chicken Coop", desc: "A sunny barnyard full of chickens 🐔", rim: "#ffb000", price: 40,
    draw(g, w, h, t) {
      const k = Math.max(0.2, w / 900);
      g.fillStyle = grad(g, w, h, "#8fd3ff", "#d8f3ff"); g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(255,240,150,.9)"; g.beginPath(); g.arc(w * 0.86, h * 0.14, 46 * k, 0, TAU); g.fill();
      g.fillStyle = "rgba(255,255,255,.8)"; for (let i = 0; i < 3; i++) cloudF(g, ((i * 0.35 + t * 0.01) % 1.2 - 0.1) * w, h * (0.12 + i * 0.07), k * 1.2);
      // barn
      const bx = w * 0.08, by = h * 0.32, bw = w * 0.2, bh = h * 0.3;
      g.fillStyle = "#c8323a"; g.fillRect(bx, by, bw, bh); g.fillStyle = "#8f1f26"; g.beginPath(); g.moveTo(bx - bw * 0.08, by); g.lineTo(bx + bw / 2, by - bh * 0.45); g.lineTo(bx + bw * 1.08, by); g.closePath(); g.fill();
      g.fillStyle = "#fff"; g.fillRect(bx + bw * 0.32, by + bh * 0.4, bw * 0.36, bh * 0.6); g.fillStyle = "#c8323a"; g.fillRect(bx + bw * 0.36, by + bh * 0.44, bw * 0.28, bh * 0.56);
      // grass + fence
      g.fillStyle = "#7ccf5a"; g.fillRect(0, h * 0.6, w, h * 0.4); g.fillStyle = "#68b84a"; for (let i = 0; i < 30; i++) { const s = stars[i]; g.fillRect(s.x * w, h * 0.62 + s.y * h * 0.36, 3 * k + 1, 8 * k + 1); }
      g.fillStyle = "#f1e1c4"; for (let x = w * 0.32; x < w; x += 46 * k) g.fillRect(x, h * 0.5, 8 * k, h * 0.12); g.fillRect(w * 0.32, h * 0.53, w, 6 * k); g.fillRect(w * 0.32, h * 0.58, w, 6 * k);
      // hay bale
      g.fillStyle = "#f2c94c"; rrectG(g, w * 0.7, h * 0.66, 90 * k, 50 * k, 10 * k); g.fill();
      // chickens wandering
      for (let i = 0; i < 4; i++) { const sp = 0.03 + i * 0.012, ph = ((t * sp + i * 0.27) % 2), dir = ph < 1, x = (dir ? ph : 2 - ph) * w * 0.9 + w * 0.05;
        g.save(); g.translate(x, h * (0.7 + (i % 2) * 0.14)); chickenF(g, 44 * k, !dir, t * 6 + i); g.restore(); }
    } },
  { id: "unicorn", name: "Unicorn Dream", desc: "Pastel sky, rainbow & sparkles 🦄", rim: "#ffa8e8", price: 60,
    draw(g, w, h, t) {
      const k = Math.max(0.2, w / 900);
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#ffc8ec"); gr.addColorStop(0.5, "#d9c8ff"); gr.addColorStop(1, "#bff5e6"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.lineWidth = 16 * k; for (let i = 0; i < PASTEL.length; i++) { g.strokeStyle = PASTEL[i]; g.globalAlpha = 0.85; g.beginPath(); g.arc(w / 2, h * 1.05, h * 0.75 - i * 16 * k, Math.PI, 0); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = "rgba(255,255,255,.75)"; for (let i = 0; i < 4; i++) cloudF(g, ((i * 0.3 + t * 0.012) % 1.2 - 0.1) * w, h * (0.15 + (i % 2) * 0.55), k * 1.3);
      for (let i = 0; i < 26; i++) { const s = stars[i + 30]; g.globalAlpha = Math.abs(Math.sin(t * s.tw + i)); g.fillStyle = i % 3 ? "#fff" : "#ffe066";
        g.save(); g.translate(s.x * w, s.y * h); g.rotate(t + i); starP(g, 6 * k + 1.5, 2.4 * k + 0.6, 4); g.fill(); g.restore(); }
      g.globalAlpha = 1;
    } },
  { id: "lava", name: "Lava Land", desc: "Warm glowy lava-lamp bubbles 🌋", rim: "#ff7a2e", price: 60,
    draw(g, w, h, t) {
      g.fillStyle = grad(g, w, h, "#2b0a14", "#5a1406"); g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { const s = stars[i + 10], r = (40 + s.tw * 22) * Math.max(0.2, w / 900);
        const x = (s.x + Math.sin(t * 0.3 + i) * 0.05) * w, y = ((s.y - t * 0.02 * s.tw) % 1 + 1) % 1 * (h + r * 2) - r;
        const b = g.createRadialGradient(x, y, 1, x, y, r); b.addColorStop(0, "rgba(255,220,120,.95)"); b.addColorStop(0.45, "rgba(255,110,40,.75)"); b.addColorStop(1, "rgba(255,60,30,0)");
        g.fillStyle = b; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      const glow = g.createLinearGradient(0, h * 0.8, 0, h); glow.addColorStop(0, "rgba(255,120,40,0)"); glow.addColorStop(1, "rgba(255,140,40,.55)"); g.fillStyle = glow; g.fillRect(0, h * 0.8, w, h * 0.2);
    } },
  { id: "aurora", name: "Aurora Lights", desc: "Dancing northern lights over snowy hills", rim: "#7cffb0", price: 75,
    draw(g, w, h, t) {
      g.fillStyle = grad(g, w, h, "#041322", "#0b2a3a"); g.fillRect(0, 0, w, h);
      for (const s of stars) { g.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t * s.tw + s.x * 9)); g.fillStyle = "#fff"; g.beginPath(); g.arc(s.x * w, s.y * h * 0.7, s.r * 0.8, 0, TAU); g.fill(); }
      g.globalAlpha = 1;
      const cols = ["rgba(124,255,176,.32)", "rgba(110,198,255,.26)", "rgba(185,140,255,.26)"];
      for (let i = 0; i < 3; i++) { g.fillStyle = cols[i]; g.beginPath(); const base = h * (0.22 + i * 0.1);
        for (let x = 0; x <= w; x += w / 40) g.lineTo(x, base + Math.sin(x / w * 6 + t * 0.8 + i * 2) * h * 0.06);
        for (let x = w; x >= 0; x -= w / 40) g.lineTo(x, base + h * 0.2 + Math.sin(x / w * 5 + t * 0.6 + i) * h * 0.05);
        g.closePath(); g.fill(); }
      g.fillStyle = "#0a1f2e"; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += w / 8) g.lineTo(x, h * (0.72 + ((x / w * 8) % 2 ? -0.08 : 0.06))); g.lineTo(w, h); g.closePath(); g.fill();
      g.fillStyle = "#dff3ff"; g.fillRect(0, h * 0.93, w, h * 0.07);
    } },
  { id: "pizzeria", name: "Pizza Party", desc: "A checkered picnic with pizza slices 🍕", rim: "#ff6b4a", price: 50,
    draw(g, w, h, t) {
      const n = 12, cw = w / n, rows = Math.ceil(h / cw);
      g.fillStyle = "#fff6ec"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8464a";
      for (let x = 0; x < n; x++) for (let y = 0; y < rows; y++) if ((x + y) % 2 === 0) g.fillRect(x * cw, y * cw, cw + 0.5, cw + 0.5);
      g.fillStyle = "rgba(255,255,255,.25)"; for (let x = 0; x < n; x += 2) g.fillRect(x * cw + cw * 0.5, 0, cw * 0.08, h);
      const k = Math.max(0.2, w / 900);
      for (let i = 0; i < 4; i++) { const s = stars[i + 40]; g.save(); g.translate(s.x * w, s.y * h); g.rotate(t * 0.2 * (i % 2 ? 1 : -1) + i); const z = 60 * k;
        g.fillStyle = "#ffcf5a"; g.beginPath(); g.moveTo(0, z); g.lineTo(-z * 0.6, -z * 0.5); g.quadraticCurveTo(0, -z * 0.75, z * 0.6, -z * 0.5); g.closePath(); g.fill();
        g.fillStyle = "#d9893a"; g.beginPath(); g.moveTo(-z * 0.6, -z * 0.5); g.quadraticCurveTo(0, -z * 0.75, z * 0.6, -z * 0.5); g.lineTo(z * 0.65, -z * 0.62); g.quadraticCurveTo(0, -z * 0.9, -z * 0.65, -z * 0.62); g.closePath(); g.fill();
        pepperoni(g, -z * 0.15, -z * 0.15, z * 0.12); pepperoni(g, z * 0.18, -z * 0.25, z * 0.11); pepperoni(g, 0, z * 0.3, z * 0.1); g.restore(); }
    } },
);

RIMS.push(
  { id: "lights", name: "Twinkle Lights", desc: "Blinky Christmas bulbs all around 🎄", rim: "#ff4d4d", color: "#ffd23f", price: 35,
    draw(g, w, h, t = 0) { g.strokeStyle = "#1d5a2f"; g.lineWidth = 2; rrectG(g, -w / 2 - 5, -h / 2 - 5, w + 10, h + 10, Math.min(w, h) / 2 + 4); g.stroke();
      const lc = ["#ff4d4d", "#ffd23f", "#6ec6ff", "#7cffb0", "#ff8ab5"];
      for (let i = 0; i < 9; i++) { const x = -w / 2 + (i + 0.5) * w / 9; for (const side of [-1, 1]) { const on = Math.sin(t * 4 + i * 1.7 + side) > -0.3;
        g.fillStyle = lc[(i + (side > 0 ? 2 : 0)) % 5]; g.globalAlpha = on ? 1 : 0.35; if (on) { g.shadowColor = g.fillStyle; g.shadowBlur = 8; }
        g.beginPath(); g.ellipse(x, side * (h / 2 + 5), 2.8, 3.8, 0, 0, TAU); g.fill(); g.shadowBlur = 0; } }
      g.globalAlpha = 1; } },
  { id: "rainbowglow", name: "Rainbow Glow", desc: "A halo that cycles through every color", rim: "#ffd23f", color: "#ffd23f", price: 50,
    draw(g, w, h, t = 0) { const c = `hsl(${(t * 90) % 360}, 95%, 65%)`; g.shadowColor = c; g.shadowBlur = 16; g.strokeStyle = c; g.lineWidth = 4;
      rrectG(g, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, Math.min(w, h) / 2); g.stroke(); g.shadowBlur = 0; } },
  { id: "lava", name: "Lava Glow", desc: "Warm, pulsing orange glow 🌋", rim: "#ff7a2e", color: "#ff9a3c", price: 45,
    draw(g, w, h, t = 0) { g.shadowColor = "#ff5a1f"; g.shadowBlur = 10 + 8 * Math.abs(Math.sin(t * 2.5)); const gr = g.createLinearGradient(-w / 2, 0, w / 2, 0);
      gr.addColorStop(0, "#ff3d2e"); gr.addColorStop(0.5, "#ffd23f"); gr.addColorStop(1, "#ff3d2e"); g.strokeStyle = gr; g.lineWidth = 5;
      rrectG(g, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, Math.min(w, h) / 2); g.stroke(); g.shadowBlur = 0; } },
  { id: "unicorn", name: "Unicorn Sparkle", desc: "Pastel swirl with twinkly sparkles 🦄", rim: "#ffa8e8", color: "#ffa8e8", price: 55,
    draw(g, w, h, t = 0) { const gr = g.createLinearGradient(-w / 2, 0, w / 2, 0); PASTEL.forEach((c, i) => gr.addColorStop(i / (PASTEL.length - 1), c));
      g.strokeStyle = gr; g.lineWidth = 5; rrectG(g, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, Math.min(w, h) / 2); g.stroke();
      for (let i = 0; i < 5; i++) { g.save(); g.translate(-w / 2 + (i + 0.5) * w / 5, (i % 2 ? -1 : 1) * (h / 2 + 5)); g.rotate(t * 2 + i); g.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i));
        g.fillStyle = "#fff"; starP(g, 5, 1.8, 4); g.fill(); g.restore(); }
      g.globalAlpha = 1; } },
  { id: "hearts", name: "Lovey Hearts", desc: "Little hearts hugging your paddle 💖", rim: "#ff5d8f", color: "#ff8ab5", price: 40,
    draw(g, w, h, t = 0) { g.strokeStyle = "#ff8ab5"; g.lineWidth = 3; rrectG(g, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, Math.min(w, h) / 2); g.stroke();
      g.fillStyle = "#ff5d8f"; for (let i = 0; i < 5; i++) { const s = 6 + Math.sin(t * 4 + i) * 1.2; g.save(); g.translate(-w / 2 + (i + 0.5) * w / 5, (i % 2 ? -1 : 1) * (h / 2 + 5)); heartP(g, s); g.fill(); g.restore(); } } },
  { id: "feather", name: "Fluffy Feathers", desc: "Soft as a chicken hug 🐔", rim: "#fff1d0", color: "#ffe0a0", price: 45,
    draw(g, w, h) { g.fillStyle = "#fffaf0"; const pts = 14;
      for (let i = 0; i < pts; i++) { const x = -w / 2 + (i + 0.5) * w / pts; for (const side of [-1, 1]) { g.beginPath(); g.arc(x, side * (h / 2 + 2), 5, 0, TAU); g.fill(); } }
      for (const side of [-1, 1]) { g.beginPath(); g.arc(side * (w / 2 + 2), 0, h / 2 + 4, 0, TAU); g.fill(); }
      g.fillStyle = "#ff4d4d"; for (const dx of [-6, 0, 6]) { g.beginPath(); g.arc(dx, -h / 2 - 7, 3.4, 0, TAU); g.fill(); } } },
);

PADDLES.push(
  { id: "chicken", name: "Chicken Buddy", desc: "A fluffy hen with a red comb 🐔", c1: "#ffffff", c2: "#f1e6d2", price: 45,
    draw(g, w, h) { rrectG(g, -w / 2, -h / 2, w, h, Math.min(w, h) / 2); g.fillStyle = grad(g, w, h, this.c1, this.c2); g.fill();
      g.fillStyle = "#ff4d4d"; for (const dx of [0.22, 0.3, 0.38]) { g.beginPath(); g.arc(w * dx, -h / 2, h * 0.26, 0, TAU); g.fill(); }
      g.fillStyle = "#ffa21f"; g.beginPath(); g.moveTo(w / 2 - 2, -h * 0.15); g.lineTo(w / 2 + h * 0.5, 0); g.lineTo(w / 2 - 2, h * 0.15); g.closePath(); g.fill();
      g.fillStyle = "#2a1a4e"; g.beginPath(); g.arc(w * 0.38, -h * 0.08, h * 0.11, 0, TAU); g.fill();
      g.fillStyle = "#ead9bb"; g.beginPath(); g.ellipse(-w * 0.12, h * 0.06, w * 0.16, h * 0.28, 0, 0, TAU); g.fill();
      g.fillStyle = "#fff"; for (const dx of [-0.5, -0.46]) { g.beginPath(); g.arc(w * dx, -h * 0.3, h * 0.3, 0, TAU); g.fill(); } } },
  { id: "candycane", name: "Candy Cane", desc: "Peppermint stripes for the holidays 🎄", c1: "#ffffff", c2: "#e8464a", price: 35,
    draw(g, w, h) { rrectG(g, -w / 2, -h / 2, w, h, Math.min(w, h) / 2); g.save(); g.clip(); g.fillStyle = "#fff"; g.fillRect(-w / 2, -h / 2, w, h);
      for (let i = -8; i < 10; i++) { if (!(i & 1)) continue; g.fillStyle = (i & 3) === 1 ? "#e8464a" : "#2fbf71"; g.save(); g.rotate(-0.6); g.fillRect(i * 9 - 30, -h * 2, 9, h * 4); g.restore(); }
      g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(-w / 2, -h / 2 + 2, w, h * 0.22); g.restore(); } },
  { id: "gingerbread", name: "Gingerbread", desc: "Cookie with icing & gumdrop buttons", c1: "#c27a3c", c2: "#9a5a26", price: 40,
    draw(g, w, h) { rrectG(g, -w / 2, -h / 2, w, h, Math.min(w, h) / 2); g.fillStyle = grad(g, w, h, this.c1, this.c2); g.fill();
      g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); for (let x = -w / 2 + 6; x <= w / 2 - 6; x += 2) g.lineTo(x, -h * 0.28 + Math.sin(x / 4) * 2); g.stroke();
      g.beginPath(); for (let x = -w / 2 + 6; x <= w / 2 - 6; x += 2) g.lineTo(x, h * 0.28 + Math.sin(x / 4) * 2); g.stroke();
      const bc = ["#ff4d4d", "#2fbf71", "#ffd23f"]; for (let i = 0; i < 3; i++) { g.fillStyle = bc[i]; g.beginPath(); g.arc(-w * 0.2 + i * w * 0.2, 0, h * 0.16, 0, TAU); g.fill(); } } },
  { id: "unicorn", name: "Unicorn", desc: "Pastel rainbow with a golden horn 🦄", c1: "#ffc8ec", c2: "#bdb2ff", price: 55,
    draw(g, w, h) { rrectG(g, -w / 2, -h / 2, w, h, Math.min(w, h) / 2); const gr = g.createLinearGradient(-w / 2, 0, w / 2, 0); PASTEL.forEach((c, i) => gr.addColorStop(i / (PASTEL.length - 1), c)); g.fillStyle = gr; g.fill();
      g.fillStyle = "#ffd23f"; g.beginPath(); g.moveTo(-h * 0.3, -h / 2 + 1); g.lineTo(0, -h * 1.3); g.lineTo(h * 0.3, -h / 2 + 1); g.closePath(); g.fill();
      g.fillStyle = "#fff"; for (let i = 0; i < 4; i++) { g.save(); g.translate(-w * 0.36 + i * w * 0.24, h * 0.05); starP(g, h * 0.28, h * 0.11, 4); g.fill(); g.restore(); } } },
  { id: "lava", name: "Lava Rock", desc: "Dark stone with glowing cracks 🌋", c1: "#3a2a2a", c2: "#1e1414", price: 50,
    draw(g, w, h, t = 0) { rrectG(g, -w / 2, -h / 2, w, h, Math.min(w, h) / 2); g.save(); g.clip(); g.fillStyle = grad(g, w, h, this.c1, this.c2); g.fillRect(-w / 2, -h / 2, w, h);
      g.strokeStyle = `rgba(255,${120 + 60 * Math.abs(Math.sin(t * 2))},40,.95)`; g.shadowColor = "#ff6a1f"; g.shadowBlur = 6; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w * 0.3, -h * 0.25); g.lineTo(-w * 0.1, h * 0.2); g.lineTo(w * 0.1, -h * 0.2); g.lineTo(w * 0.3, h * 0.25); g.lineTo(w / 2, 0); g.stroke();
      g.shadowBlur = 0; g.restore(); } },
  { id: "pizza", name: "Pizza Slice", desc: "Cheesy with pepperoni & a crispy crust 🍕", c1: "#ffd35a", c2: "#f2b53a", price: 45,
    draw(g, w, h) { rrectG(g, -w / 2, -h / 2, w, h, Math.min(w, h) / 2); g.save(); g.clip(); g.fillStyle = grad(g, w, h, this.c1, this.c2); g.fillRect(-w / 2, -h / 2, w, h);
      g.fillStyle = "#d9893a"; g.fillRect(-w / 2, h * 0.22, w, h * 0.3); for (let i = 0; i < 5; i++) pepperoni(g, -w * 0.38 + i * w * 0.19, -h * 0.05 + (i % 2) * h * 0.08 - h * 0.04, h * 0.2); g.restore(); } },
  { id: "melon", name: "Watermelon", desc: "Juicy summer slice with seeds 🍉", c1: "#ff5d6c", c2: "#e8414f", price: 35,
    draw(g, w, h) { rrectG(g, -w / 2, -h / 2, w, h, Math.min(w, h) / 2); g.save(); g.clip(); g.fillStyle = grad(g, w, h, this.c1, this.c2); g.fillRect(-w / 2, -h / 2, w, h);
      g.fillStyle = "#c8f5b0"; g.fillRect(-w / 2, h * 0.18, w, h * 0.12); g.fillStyle = "#2fa14f"; g.fillRect(-w / 2, h * 0.3, w, h * 0.3);
      g.fillStyle = "#2a1a4e"; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(-w * 0.4 + i * w * 0.13, -h * 0.08 + (i % 2) * h * 0.1, 1.6, 2.6, 0.3, 0, TAU); g.fill(); } g.restore(); } },
);

PUCKS.push(
  { id: "chick", name: "Chicky", desc: "A fluffy yellow baby chick 🐣", c1: "#ffe66b", c2: "#ffc93c", price: 40,
    draw(g, r) { const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.2, 0, 0, r); gr.addColorStop(0, "#fff7b0"); gr.addColorStop(1, this.c2);
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
      g.fillStyle = "#2a1a4e"; for (const dx of [-0.32, 0.32]) { g.beginPath(); g.arc(dx * r, -r * 0.15, r * 0.11, 0, TAU); g.fill(); }
      g.fillStyle = "#ff8a1f"; g.beginPath(); g.moveTo(-r * 0.18, r * 0.05); g.lineTo(r * 0.18, r * 0.05); g.lineTo(0, r * 0.32); g.closePath(); g.fill();
      g.fillStyle = "rgba(255,138,181,.6)"; for (const dx of [-0.55, 0.55]) { g.beginPath(); g.arc(dx * r, r * 0.18, r * 0.13, 0, TAU); g.fill(); }
      g.strokeStyle = this.c2; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * 0.2, -r * 1.35, r * 0.35, -r * 1.1); g.stroke(); } },
  { id: "egg", name: "Golden Egg", desc: "The fanciest egg a hen ever laid ✨", c1: "#fff3a8", c2: "#e0a800", glow: "#ffd23f", price: 80,
    draw(g, r) { const gr = g.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r * 1.1); gr.addColorStop(0, "#fffbe0"); gr.addColorStop(0.5, "#ffd23f"); gr.addColorStop(1, this.c2);
      g.shadowColor = this.glow; g.shadowBlur = r; g.fillStyle = gr; g.beginPath(); g.ellipse(0, r * 0.05, r * 0.82, r * 1.02, 0, 0, TAU); g.fill(); g.shadowBlur = 0;
      g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.ellipse(-r * 0.3, -r * 0.4, r * 0.15, r * 0.25, -0.4, 0, TAU); g.fill(); } },
  { id: "pizza", name: "Pizza", desc: "A whole tiny pizza! 🍕", c1: "#ffd35a", c2: "#d9893a", price: 40,
    draw(g, r) { g.fillStyle = this.c2; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.fillStyle = this.c1; g.beginPath(); g.arc(0, 0, r * 0.82, 0, TAU); g.fill();
      for (const [a, d] of [[0.3, 0.45], [2.2, 0.5], [4.1, 0.45], [0, 0]]) pepperoni(g, Math.cos(a) * d * r, Math.sin(a) * d * r, r * 0.2);
      g.strokeStyle = "rgba(160,90,30,.35)"; g.lineWidth = 1.2; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(-Math.cos(a) * r * 0.82, -Math.sin(a) * r * 0.82); g.lineTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82); g.stroke(); } } },
  { id: "snowball", name: "Snowball", desc: "Soft, sparkly and wintery ❄️", c1: "#ffffff", c2: "#bcd9f5", glow: "#d8ecff", price: 30,
    draw(g, r) { const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.2, 0, 0, r); gr.addColorStop(0, "#fff"); gr.addColorStop(1, this.c2);
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
      g.fillStyle = "rgba(160,200,240,.5)"; for (let i = 0; i < 5; i++) { const s = stars[i + 70]; g.beginPath(); g.arc((s.x - 0.5) * r * 1.3, (s.y - 0.5) * r * 1.3, 1.6, 0, TAU); g.fill(); } } },
  { id: "ornament", name: "Ornament", desc: "A shiny holiday tree bauble 🎄", c1: "#ff5d5d", c2: "#b3122a", glow: "#ff8a8a", price: 45,
    draw(g, r) { const gr = g.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r); gr.addColorStop(0, "#ffd0d0"); gr.addColorStop(0.4, this.c1); gr.addColorStop(1, this.c2);
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
      g.strokeStyle = "#ffd23f"; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, r, r * 0.3, 0, 0, TAU); g.stroke();
      g.fillStyle = "#ffd23f"; g.fillRect(-r * 0.25, -r * 1.2, r * 0.5, r * 0.3); g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.arc(-r * 0.4, -r * 0.4, r * 0.16, 0, TAU); g.fill(); } },
  { id: "unicorn", name: "Unicorn Puff", desc: "A spinning pastel swirl 🦄", c1: "#ffc8ec", c2: "#bdb2ff", glow: "#ffa8e8", rainbow: true, price: 60,
    draw(g, r) { g.shadowColor = this.glow; g.shadowBlur = r * 0.8;
      for (let i = 0; i < PASTEL.length; i++) { g.fillStyle = PASTEL[i]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, i * TAU / PASTEL.length, (i + 1) * TAU / PASTEL.length); g.closePath(); g.fill(); }
      g.shadowBlur = 0; g.fillStyle = "#fff"; starP(g, r * 0.45, r * 0.18, 4); g.fill(); } },
  { id: "lava", name: "Lava Blob", desc: "Glowy and warm like a lava lamp 🌋", c1: "#ffd23f", c2: "#ff3d2e", glow: "#ff7a2e", price: 50,
    draw(g, r) { const gr = g.createRadialGradient(0, 0, 1, 0, 0, r); gr.addColorStop(0, "#fff3a8"); gr.addColorStop(0.5, this.c1); gr.addColorStop(1, this.c2);
      g.shadowColor = this.glow; g.shadowBlur = r * 1.3; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.shadowBlur = 0;
      g.fillStyle = "rgba(120,20,10,.45)"; for (const [x, y, s] of [[-0.35, 0.2, 0.2], [0.3, -0.3, 0.15], [0.25, 0.4, 0.12]]) { g.beginPath(); g.arc(x * r, y * r, s * r, 0, TAU); g.fill(); } } },
  { id: "planet", name: "Ringed Planet", desc: "A stripy planet with a sparkly ring 🪐", c1: "#ffb36b", c2: "#c4643a", glow: "#ffcf8a", price: 70,
    draw(g, r) { g.strokeStyle = "rgba(255,240,200,.85)"; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, r * 1.55, r * 0.42, -0.35, Math.PI, TAU); g.stroke();
      g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); g.fillStyle = this.c1; g.fillRect(-r, -r, r * 2, r * 2);
      g.fillStyle = this.c2; for (let i = -2; i <= 2; i++) g.fillRect(-r, i * r * 0.4 - r * 0.08, r * 2, r * 0.16); g.fillStyle = "rgba(255,255,255,.3)"; g.beginPath(); g.arc(-r * 0.35, -r * 0.35, r * 0.4, 0, TAU); g.fill(); g.restore();
      g.beginPath(); g.ellipse(0, 0, r * 1.55, r * 0.42, -0.35, 0, Math.PI); g.stroke(); } },
);

// --------------------------------------------------------------------------
//  Puck trails — draw(g, s, i, t): one trail sample s {x, y, t 0..0.35}, i
//  = its index (older = smaller). `glow` is free and matches the old look.
// --------------------------------------------------------------------------
export const TRAILS = [
  { id: "glow", name: "Soft Glow", desc: "A gentle glowing streak", color: null,
    draw(g, s, i, t, col) { g.fillStyle = col; g.beginPath(); g.arc(s.x, s.y, 14 * s.t * 2.2, 0, TAU); g.fill(); } },
  { id: "sparkle", name: "Sparkle Dust", desc: "Twinkly little stars ✨", price: 30,
    draw(g, s, i, t) { if (i % 2) return; g.save(); g.translate(s.x + Math.sin(i * 7) * 8, s.y + Math.cos(i * 5) * 8); g.rotate(t * 3 + i); g.fillStyle = i % 4 ? "#fff8c0" : "#ffe066"; starP(g, 10 * s.t * 2.4, 3.5 * s.t * 2.4, 4); g.fill(); g.restore(); } },
  { id: "rainbow", name: "Rainbow Road", desc: "Every color streams behind the puck 🌈", price: 45,
    draw(g, s, i, t) { g.fillStyle = PARTY[i % PARTY.length]; g.beginPath(); g.arc(s.x, s.y, 13 * s.t * 2.4, 0, TAU); g.fill(); } },
  { id: "hearts", name: "Heart Trail", desc: "A trail of little hearts 💖", price: 40,
    draw(g, s, i) { if (i % 3) return; g.save(); g.translate(s.x, s.y); g.fillStyle = i % 2 ? "#ff8ab5" : "#ff5d8f"; heartP(g, 12 * s.t * 2.6); g.fill(); g.restore(); } },
  { id: "bubbles", name: "Bubbles", desc: "Bubbly floaty circles 🫧", price: 30,
    draw(g, s, i) { if (i % 2) return; g.strokeStyle = "rgba(200,240,255,.95)"; g.lineWidth = 2; g.beginPath(); g.arc(s.x + Math.sin(i * 3) * 9, s.y + Math.cos(i * 2) * 9, 4 + (0.35 - s.t) * 30, 0, TAU); g.stroke(); } },
  { id: "feathers", name: "Chicken Feathers", desc: "Fluffy feathers float behind 🐔", price: 45,
    draw(g, s, i, t) { if (i % 3) return; g.save(); g.translate(s.x + Math.sin(i * 5) * 10, s.y + Math.cos(i * 3) * 6); g.rotate(i + t); g.fillStyle = "#fffaf0"; featherF(g, 9 * s.t * 2.6); g.restore(); } },
  { id: "snow", name: "Snowflakes", desc: "A flurry of tiny snowflakes ❄️", price: 35,
    draw(g, s, i, t) { if (i % 2) return; g.save(); g.translate(s.x + Math.sin(i * 7) * 9, s.y + Math.cos(i * 4) * 9); g.rotate(t + i); g.strokeStyle = "#eaf6ff"; flakeS(g, 8 * s.t * 2.4); g.restore(); } },
];

// --------------------------------------------------------------------------
//  Score pops — the burst when someone scores. draw(g, p) draws particle p
//  at the current transform origin; `colors` tint the bits. sparks is free.
// --------------------------------------------------------------------------
export const POPS = [
  { id: "sparks", name: "Sparks", desc: "Bright bouncy dots", colors: null,
    draw(g, p) { g.beginPath(); g.arc(0, 0, p.size, 0, TAU); g.fill(); } },
  { id: "confetti", name: "Confetti", desc: "A party of paper bits 🎊", price: 30, colors: PARTY,
    draw(g, p) { g.rotate(p.spin); g.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size); } },
  { id: "stars", name: "Star Shower", desc: "Golden stars everywhere ⭐", price: 35, colors: ["#ffe066", "#fff8c0", "#ffd23f"],
    draw(g, p) { g.rotate(p.spin); starP(g, p.size * 1.6, p.size * 0.7); g.fill(); } },
  { id: "hearts", name: "Heart Burst", desc: "Hearts pop out! 💖", price: 40, colors: ["#ff5d8f", "#ff8ab5", "#ffc8ec"],
    draw(g, p) { heartP(g, p.size * 1.5); g.fill(); } },
  { id: "snow", name: "Snow Puff", desc: "A poof of snowflakes ❄️", price: 35, colors: ["#ffffff", "#dff3ff", "#bfe6ff"],
    draw(g, p) { g.rotate(p.spin); g.strokeStyle = g.fillStyle; flakeS(g, p.size * 1.5); } },
  { id: "feathers", name: "Feather Poof", desc: "Like a happy chicken flapping 🐔", price: 45, colors: ["#fffaf0", "#fff1d0", "#ffe0a0"],
    draw(g, p) { g.rotate(p.spin); featherF(g, p.size * 1.6); } },
  { id: "chicks", name: "Chick Party", desc: "Baby chicks hop out to cheer! 🐣", price: 60, colors: ["#fff"],
    draw(g, p) { g.font = `${Math.round(p.size * 4)}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(p.i % 3 ? "🐣" : "🐥", 0, 0); } },
];

// --------------------------------------------------------------------------
//  Bot difficulty — 16 levels. speed = paddle px/s, err = aim wobble in px,
//  react = how far ahead it predicts (0..1 of the way to the puck), lag =
//  seconds between decisions, puck = serve speed, max = top puck speed.
//  Higher level = smarter + faster + first to more. All levels are open.
// --------------------------------------------------------------------------
export const LEVELS = [
  { lv: 1, name: "Tiny Tap", desc: "Super gentle — the puck takes its time", speed: 200, err: 85, react: 0.25, lag: 0.65, first: 3, puck: 300, max: 560 },
  { lv: 2, name: "Sunny Start", desc: "Nice & easy — great for warming up", speed: 240, err: 70, react: 0.35, lag: 0.55, first: 5, puck: 320, max: 600 },
  { lv: 3, name: "Breezy", desc: "A gentle rally with a friendly bot", speed: 290, err: 58, react: 0.45, lag: 0.48, first: 5, puck: 335, max: 630 },
  { lv: 4, name: "Bubbly", desc: "Bouncy and cheerful, still easy-peasy", speed: 315, err: 52, react: 0.5, lag: 0.44, first: 5, puck: 345, max: 650 },
  { lv: 5, name: "Cheery", desc: "The bot is starting to bounce back!", speed: 340, err: 46, react: 0.55, lag: 0.4, first: 7, puck: 355, max: 670 },
  { lv: 6, name: "Hoppy", desc: "Hops around a bit faster now", speed: 365, err: 41, react: 0.6, lag: 0.36, first: 7, puck: 365, max: 690 },
  { lv: 7, name: "Zippy", desc: "Quick feet and a sparkle in its eye", speed: 390, err: 36, react: 0.65, lag: 0.33, first: 7, puck: 375, max: 710 },
  { lv: 8, name: "Comet", desc: "Whooshes across the field!", speed: 415, err: 31, react: 0.7, lag: 0.3, first: 7, puck: 385, max: 725 },
  { lv: 9, name: "Super", desc: "Now we're ponging for real", speed: 440, err: 27, react: 0.74, lag: 0.27, first: 7, puck: 395, max: 740 },
  { lv: 10, name: "Rocket", desc: "Zooms like a rocket ship", speed: 470, err: 23, react: 0.78, lag: 0.24, first: 9, puck: 400, max: 750 },
  { lv: 11, name: "Mega", desc: "Zoomy! Keep your paddle ready", speed: 500, err: 19, react: 0.82, lag: 0.21, first: 9, puck: 405, max: 760 },
  { lv: 12, name: "Super Nova", desc: "Bright, fast and super smart", speed: 530, err: 16, react: 0.86, lag: 0.18, first: 9, puck: 410, max: 770 },
  { lv: 13, name: "Ultra", desc: "A really tricky rally partner", speed: 560, err: 13, react: 0.9, lag: 0.16, first: 9, puck: 415, max: 780 },
  { lv: 14, name: "Starblazer", desc: "Blazing past the stars!", speed: 600, err: 10, react: 0.93, lag: 0.13, first: 11, puck: 420, max: 790 },
  { lv: 15, name: "Mega Champion", desc: "The ultimate ponging challenge!", speed: 640, err: 7, react: 0.97, lag: 0.11, first: 11, puck: 425, max: 800 },
  { lv: 16, name: "Legend", desc: "Only true pong legends win this one 👑", speed: 690, err: 5, react: 0.99, lag: 0.09, first: 11, puck: 430, max: 820 },
];
// saves from before there were 16 levels: old level n → its new number
export const OLD_LEVELS = [0, 2, 3, 5, 7, 9, 11, 13, 15];

export const themeById = (id) => THEMES.find((t) => t.id === id) || THEMES[0];
export const rimById = (id) => RIMS.find((r) => r.id === id) || RIMS[0];
export const paddleById = (id) => PADDLES.find((p) => p.id === id) || PADDLES[0];
export const puckById = (id) => PUCKS.find((p) => p.id === id) || PUCKS[0];
export const trailById = (id) => TRAILS.find((p) => p.id === id) || TRAILS[0];
export const popById = (id) => POPS.find((p) => p.id === id) || POPS[0];

// --------------------------------------------------------------------------
//  Preview cards — little canvases for the Style It menu and the shop.
// --------------------------------------------------------------------------
export function previewCanvas(kind, item, t = 0) {
  const c = document.createElement("canvas");
  if (kind === "theme") { c.width = 148; c.height = 84; const g = c.getContext("2d"); item.draw(g, c.width, c.height, t); }
  else if (kind === "rim") { c.width = 148; c.height = 84; const g = c.getContext("2d");
    g.fillStyle = "#241546"; g.fillRect(0, 0, c.width, c.height); g.save(); g.translate(c.width / 2, c.height / 2);
    item.draw(g, 120, 20, t); g.restore(); }
  else if (kind === "paddle") { c.width = 148; c.height = 84; const g = c.getContext("2d");
    g.fillStyle = "#241546"; g.fillRect(0, 0, c.width, c.height); g.save(); g.translate(c.width / 2, c.height / 2);
    item.draw(g, 120, 22, t); g.restore(); }
  else if (kind === "trail") { c.width = 148; c.height = 84; const g = c.getContext("2d");
    g.fillStyle = "#241546"; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 24; i++) { const f = i / 23, s = { x: 14 + f * 104, y: 42 + Math.sin(f * 5) * 16, t: 0.06 + f * 0.29 };
      g.save(); g.globalAlpha = Math.min(1, s.t * 1.4); item.draw(g, s, i, t, "#b98cff"); g.restore(); }
    g.save(); g.translate(124, 42 + Math.sin(5) * 16); PUCKS[1].draw(g, 13); g.restore(); }
  else if (kind === "pop") { c.width = 148; c.height = 84; const g = c.getContext("2d");
    g.fillStyle = "#241546"; g.fillRect(0, 0, c.width, c.height); const cols = item.colors || ["#ffd23f"];
    for (let i = 0; i < 14; i++) { const a = i * 2.4, d = 12 + (i * 7) % 26, p = { size: 3.4 + (i % 3), spin: a, i };
      g.save(); g.translate(74 + Math.cos(a) * d * 1.6, 42 + Math.sin(a) * d); g.fillStyle = cols[i % cols.length]; item.draw(g, p); g.restore(); } }
  else { c.width = 148; c.height = 84; const g = c.getContext("2d");
    g.fillStyle = "#241546"; g.fillRect(0, 0, c.width, c.height); g.save(); g.translate(c.width / 2, c.height / 2);
    item.draw(g, 24); g.restore(); }
  return c;
}