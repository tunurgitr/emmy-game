// ==========================================================================
//  Card Catastrophe — little effects shared by the 3D views: a sparkle
//  particle pool (one draw call), spinning light rays, and a soft backdrop.
// ==========================================================================
import { THREE, canvasTex } from "./stage.js";

let starTex = null, rayTex = null;
const star = () => starTex || (starTex = canvasTex(64, 64, (g) => {
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,.7)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.moveTo(32, 2); g.lineTo(35, 29); g.lineTo(62, 32); g.lineTo(35, 35); g.lineTo(32, 62); g.lineTo(29, 35); g.lineTo(2, 32); g.lineTo(29, 29); g.fill();
}, { srgb: false }));

export function makeSparks(scene, max = 360) {
  const pos = new Float32Array(max * 3), col = new Float32Array(max * 3), geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size: 0.07, map: star(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, toneMapped: false });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);
  const P = Array.from({ length: max }, () => ({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, c: new THREE.Color(), g: 0 }));
  let head = 0;
  function burst(at, color = "#ffffff", n = 30, { speed = 1.6, up = 0.5, life = 1.1, g = -1.2, spread = 0.05 } = {}) {
    const base = new THREE.Color(color);
    for (let i = 0; i < n; i++) {
      const p = P[head]; head = (head + 1) % max; const a = Math.random() * 6.283, b = Math.acos(Math.random() * 2 - 1), s = speed * (0.35 + Math.random() * 0.65);
      p.x = at.x + (Math.random() - 0.5) * spread; p.y = at.y + (Math.random() - 0.5) * spread; p.z = at.z + (Math.random() - 0.5) * spread;
      p.vx = Math.sin(b) * Math.cos(a) * s; p.vy = Math.cos(b) * s + up; p.vz = Math.sin(b) * Math.sin(a) * s * 0.6; p.life = p.max = life * (0.6 + Math.random() * 0.6); p.g = g;
      p.c.copy(base).lerp(new THREE.Color("#ffffff"), Math.random() * 0.5);
    }
  }
  function update(dt) {
    for (let i = 0; i < max; i++) {
      const p = P[i];
      if (p.life > 0) { p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 0.985; p.vz *= 0.985; }
      const k = p.life > 0 ? Math.min(1, p.life / p.max * 1.6) : 0;
      pos[i * 3] = p.x; pos[i * 3 + 1] = p.life > 0 ? p.y : -999; pos[i * 3 + 2] = p.z; col[i * 3] = p.c.r * k; col[i * 3 + 1] = p.c.g * k; col[i * 3 + 2] = p.c.b * k;
    }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
  }
  return { burst, update, points: pts, clear() { P.forEach((p) => (p.life = 0)); } };
}

// spinning god-rays behind a big reveal
export function makeRays(size = 7) {
  if (!rayTex) rayTex = canvasTex(512, 512, (g) => {
    g.translate(256, 256); for (let i = 0; i < 20; i++) { g.rotate(6.283 / 20); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, "rgba(255,255,255,.9)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, -22); g.lineTo(256, 22); g.fill(); }
    const c = g.createRadialGradient(0, 0, 0, 0, 0, 120); c.addColorStop(0, "rgba(255,255,255,.8)"); c.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = c; g.fillRect(-256, -256, 512, 512);
  }, { srgb: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  m.renderOrder = -1; return m;
}

// a soft velvet backdrop (radial gradient) for the opening table
export function backdrop(c0 = "#3a1f63", c1 = "#0d0718", size = 16) {
  const t = canvasTex(512, 512, (g) => { const gr = g.createRadialGradient(256, 230, 10, 256, 256, 300); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.025})`; g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); return m;
}
