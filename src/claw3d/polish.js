// ==========================================================================
//  Clawmania — 🧽 Polish the Glass (a job that pays coins). Smudges and
//  sticky candy spots appear on a machine's front glass; rub them away
//  before the timer runs out. Every sparkly-clean spot = 1 coin, and a
//  completely clean window earns a bonus.
// ==========================================================================
import { SFX } from "./audio.js";
export function createPolish(canvas, ev = {}) {
  const g = canvas.getContext("2d"); let spots = [], rect = null, running = false, t = 0, raf = 0, last = 0, earned = 0, rounds = 0, shines = [], down = false, px = 0, py = 0;
  const TIME = 30;
  function fill() {
    const n = 8 + Math.min(4, rounds * 2); spots = [];
    for (let i = 0; i < n; i++) { const r = 26 + Math.random() * 26; spots.push({ x: rect.x0 + r + Math.random() * (rect.x1 - rect.x0 - 2 * r), y: rect.y0 + r + Math.random() * (rect.y1 - rect.y0 - 2 * r), r, a: 1, kind: ["finger", "sticky", "dust"][i % 3], rot: Math.random() * 6, hue: [330, 45, 190, 280][i % 4] }); }
    rounds++;
  }
  function draw() {
    g.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of spots) { if (s.a <= 0) continue; g.save(); g.globalAlpha = s.a; g.translate(s.x, s.y); g.rotate(s.rot);
      if (s.kind === "finger") { g.strokeStyle = "rgba(90,80,100,.55)"; g.lineWidth = 2; for (let k = 3; k < s.r; k += 4) { g.beginPath(); g.ellipse(0, 0, k * 0.75, k, 0, 0, Math.PI * 2); g.stroke(); } }
      else if (s.kind === "sticky") { const gr = g.createRadialGradient(0, 0, 2, 0, 0, s.r); gr.addColorStop(0, `hsla(${s.hue},80%,65%,.75)`); gr.addColorStop(1, `hsla(${s.hue},80%,65%,0)`); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, s.r, s.r * 0.8, 0, 0, Math.PI * 2); g.fill(); }
      else { g.fillStyle = "rgba(160,150,140,.4)"; for (let k = 0; k < 40; k++) { const a = k * 2.4, d = (k / 40) * s.r; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, 2 + (k % 3), 0, 7); g.fill(); } const gr = g.createRadialGradient(0, 0, 2, 0, 0, s.r); gr.addColorStop(0, "rgba(170,160,150,.35)"); gr.addColorStop(1, "rgba(170,160,150,0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, s.r, 0, 7); g.fill(); }
      g.restore(); }
    for (const sh of shines) { g.save(); g.globalAlpha = Math.max(0, 1 - sh.t); g.translate(sh.x, sh.y); g.strokeStyle = "#fff"; g.lineWidth = 4; g.shadowColor = "#fff"; g.shadowBlur = 12; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 4); const l = 14 + sh.t * 30; g.beginPath(); g.moveTo(-l, 0); g.lineTo(l, 0); g.stroke(); } g.restore(); }
    if (down) { g.save(); g.font = "54px 'Segoe UI Emoji','Apple Color Emoji',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🧽", px, py); g.restore(); }
  }
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!running) return;
    t -= dt; shines.forEach((s) => (s.t += dt * 1.6)); shines = shines.filter((s) => s.t < 1); ev.tick && ev.tick(Math.max(0, t), earned);
    if (t <= 0) { stop(); ev.end && ev.end(earned); return; }
    draw(); raf = requestAnimationFrame(loop);
  }
  function rub(x, y, dist) {
    for (const s of spots) { if (s.a <= 0) continue; if (Math.hypot(x - s.x, y - s.y) < s.r + 22) { s.a -= dist * (s.kind === "sticky" ? 0.0035 : 0.005); if (Math.random() < 0.15) SFX.squeegee();
        if (s.a <= 0.06) { s.a = 0; earned++; shines.push({ x: s.x, y: s.y, t: 0 }); SFX.coin(); ev.clean && ev.clean(earned, s.x, s.y); } } }
    if (spots.every((s) => s.a <= 0)) { earned += 3; SFX.sparkle(); ev.allClean && ev.allClean(earned); fill(); }
  }
  canvas.addEventListener("pointerdown", (e) => { if (!running) return; down = true; px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => { if (!running || !down) return; const d = Math.hypot(e.clientX - px, e.clientY - py); px = e.clientX; py = e.clientY; rub(px, py, d); });
  const up = () => { down = false; }; canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  function start(r) { rect = r; canvas.width = innerWidth; canvas.height = innerHeight; earned = 0; rounds = 0; shines = []; t = TIME; fill(); running = true; canvas.style.display = "block"; last = performance.now(); raf = requestAnimationFrame(loop); }
  function stop() { running = false; cancelAnimationFrame(raf); g.clearRect(0, 0, canvas.width, canvas.height); canvas.style.display = "none"; down = false; }
  return { start, stop, get running() { return running; }, get spots() { return spots; }, finish() { t = 0.0001; }, cleanAll() { for (const s of spots) if (s.a > 0) rub(s.x, s.y, 999); } };
}
