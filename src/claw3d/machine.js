// ==========================================================================
//  Clawmania — the claw machine. A real-scale cabinet (metres): car-paint
//  body, chrome posts, reflective glass, chasing LED strips, a glowing
//  marquee, a joystick + drop button that move when you play, and a 3-prong
//  claw on a swaying cable. Inside, capsules are little physics spheres that
//  roll, stack, get nudged by the prongs and can slip out of a weak grip —
//  and anything that drops through the prize chute is YOURS.
// ==========================================================================
import { THREE, MAT, canvasTex, signTex, clamp, damp } from "./stage.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { makeCapsule, capsuleInstances, CAP_R } from "./models.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---- dimensions --------------------------------------------------------------
export const PF = 0.92;                     // playfield floor height
const IW = 0.92, ID = 0.74, IH = 1.0;      // inside width / depth / glass height
const CW = 1.12, CD = 0.94;                // cabinet outside
const R = CAP_R, GRAV = 9.8, BOUNCE = 0.22;
export const HOME = { x: -0.33, z: 0.24 }; // the claw rests over the prize chute
const HOLE = { x0: -0.46, x1: -0.205, z0: 0.115, z1: 0.37 };
const GUARD_H = 0.16;
const GUARDS = [{ min: V(-0.212, -0.6, 0.115), max: V(-0.198, GUARD_H, 0.37) }, { min: V(-0.46, -0.6, 0.103), max: V(-0.198, GUARD_H, 0.117) }];
export const CLAW_TOP = 0.84; const PRONG_LEN = 0.17, HUB_R = 0.035, TIP_R = 0.014, PALM_R = 0.045;
export const OPEN = 0.58, SHUT = -0.26;
export { TIP_R, PALM_R, HOLE };

// --------------------------------------------------------------------------
//  Physics — capsules are spheres in a glass box with a hole in one corner
// --------------------------------------------------------------------------
export function stepPhysics(caps, h, cols = [], onHit = null) {
  const W2 = IW / 2 - R, D2 = ID / 2 - R;
  for (const c of caps) { if (c.held || c.gone) continue; c.v.y -= GRAV * h; c.v.multiplyScalar(1 - 0.6 * h); c.p.addScaledVector(c.v, h); if (c.ghost > 0) c.ghost -= h; }
  const n = V(), t = V(), dv = V();
  for (let i = 0; i < caps.length; i++) {
    const a = caps[i]; if (a.gone) continue;
    for (let j = i + 1; j < caps.length; j++) {
      const b = caps[j]; if (b.gone) continue; const ia = a.held ? 0 : 1, ib = b.held ? 0 : 1; if (!ia && !ib) continue;
      n.subVectors(b.p, a.p); const d2 = n.lengthSq(); if (d2 >= 4 * R * R || d2 < 1e-10) continue;
      const d = Math.sqrt(d2); n.multiplyScalar(1 / d); const pen = 2 * R - d, w = ia + ib;
      a.p.addScaledVector(n, (-pen * ia) / w); b.p.addScaledVector(n, (pen * ib) / w);
      dv.subVectors(b.v, a.v); const vr = dv.dot(n);
      if (vr < 0) { const imp = (-(1 + BOUNCE) * vr) / w; a.v.addScaledVector(n, -imp * ia); b.v.addScaledVector(n, imp * ib); if (onHit && vr < -0.35) onHit(-vr);
        t.copy(dv).addScaledVector(n, -vr); a.v.addScaledVector(t, 0.08 * ia); b.v.addScaledVector(t, -0.08 * ib); }
    }
  }
  for (const col of cols) for (const c of caps) {
    if (c.held || c.gone || (col.tip && c.ghost > 0)) continue;
    n.subVectors(c.p, col.p); const d = n.length(), min = R + col.r; if (d >= min || d < 1e-8) continue;
    n.multiplyScalar(1 / d); const ny = n.y;
    if (col.tip) { n.y *= 0.25; n.normalize(); } // prong tips shove capsules sideways instead of standing on them
    c.p.copy(col.p).addScaledVector(n, min); dv.subVectors(c.v, col.v); const vn = dv.dot(n); if (vn < 0) c.v.addScaledVector(n, -vn * 1.1);
    col.contacts.push({ c, ny });
  }
  for (const c of caps) {
    if (c.held || c.gone) continue; const p = c.p, v = c.v;
    if (p.x < -W2) { p.x = -W2; if (v.x < 0) v.x *= -BOUNCE; } if (p.x > W2) { p.x = W2; if (v.x > 0) v.x *= -BOUNCE; }
    if (p.z < -D2) { p.z = -D2; if (v.z < 0) v.z *= -BOUNCE; } if (p.z > D2) { p.z = D2; if (v.z > 0) v.z *= -BOUNCE; }
    const overHole = p.x > HOLE.x0 && p.x < HOLE.x1 && p.z > HOLE.z0 && p.z < HOLE.z1;
    if (!overHole && p.y < R) { p.y = R; if (v.y < 0) { if (onHit && v.y < -0.5) onHit(-v.y); v.y *= -BOUNCE; } v.x *= 1 - 5 * h; v.z *= 1 - 5 * h; }
    for (const gd of GUARDS) { t.set(clamp(p.x, gd.min.x, gd.max.x), clamp(p.y, gd.min.y, gd.max.y), clamp(p.z, gd.min.z, gd.max.z)); n.subVectors(p, t); const d = n.length(); if (d < R) { if (d < 1e-6) { p.y = gd.max.y + R; continue; } n.multiplyScalar(1 / d); p.copy(t).addScaledVector(n, R); const vn = v.dot(n); if (vn < 0) v.addScaledVector(n, -vn * (1 + BOUNCE)); } }
    if (p.y < -0.28) c.gone = true;
    if (v.lengthSq() < 0.0006) v.multiplyScalar(0.85);
  }
}
const pileCache = new Map();
export function settledPile(M, count = M.cost >= 15 ? 30 : 34) {
  if (pileCache.has(M.id)) return pileCache.get(M.id).map((c) => ({ ...c, p: c.p.clone(), q: c.q.clone(), v: V() }));
  const caps = []; let tries = 0;
  while (caps.length < count && tries++ < 500) {
    const x = (Math.random() - 0.5) * (IW - 2 * R - 0.02), z = (Math.random() - 0.5) * (ID - 2 * R - 0.02); if (x < -0.14 && z > 0.05) continue;
    caps.push({ p: V(x, 0.1 + caps.length * 0.03, z), v: V(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6)), color: M.caps[caps.length % M.caps.length], golden: caps.length === 7, ghost: 0 });
  }
  for (let i = 0; i < 1100; i++) stepPhysics(caps, 1 / 240);
  const kept = caps.filter((c) => !c.gone); kept.forEach((c) => c.v.set(0, 0, 0)); pileCache.set(M.id, kept);
  return settledPile(M, count);
}
export function spawnCapsule(M, golden = false) { return { p: V(0.05 + Math.random() * 0.3, 0.75, (Math.random() - 0.5) * 0.4), v: V(0, -0.2, 0), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random() * 6, Math.random() * 6, 0)), color: M.caps[Math.floor(Math.random() * M.caps.length)], golden, ghost: 0 }; }

// --------------------------------------------------------------------------
//  The cabinet
// --------------------------------------------------------------------------
function paint(c) { return new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.45, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06 }); }
const rbox = (w, h, d, mat, x, y, z, parent, r = 0.02) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat); m.position.set(x, y, z); parent.add(m); return m; };
const cylm = (rt, rb, h, mat, x, y, z, parent, seg = 24) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); parent.add(m); return m; };
const THEME_ICONS = { toy: ["🧸", "⭐", "🎈", "🌞"], chick: ["🐔", "🐤", "🥚", "🌽"], candy: ["🍭", "🍬", "🧁", "🍩"], ocean: ["🐙", "🐚", "🐠", "🫧"], xmas: ["🎄", "⛄", "🎁", "❄️"], space: ["🚀", "🪐", "⭐", "👽"], all: ["⭐", "💎", "✨", "🎁"] };
function backTex(M) {
  return canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, M.trim); gr.addColorStop(1, M.body); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (M.rainbow) { const cols = ["#ff5d8f", "#ffb347", "#ffe066", "#7cffb0", "#6ec6ff", "#b18cff"]; cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, (i / 6) * h, w, h / 6 + 1); }); }
    g.globalAlpha = 0.9; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "64px 'Segoe UI Emoji','Apple Color Emoji',sans-serif"; const ic = THEME_ICONS[M.theme];
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) g.fillText(ic[(x + y) % ic.length], 52 + x * 102 + (y % 2) * 50, 52 + y * 102);
    g.globalAlpha = 1; g.fillStyle = "rgba(255,255,255,.85)"; g.font = "700 46px Fredoka, sans-serif"; g.fillText("WIN A PRIZE!", w / 2, h - 40);
  });
}
function ledTex() { return canvasTex(64, 16, (g) => { g.fillStyle = "#222"; g.fillRect(0, 0, 64, 16); for (let i = 0; i < 4; i++) { const gr = g.createRadialGradient(8 + i * 16, 8, 0, 8 + i * 16, 8, 7); gr.addColorStop(0, "#fff"); gr.addColorStop(0.6, i % 2 ? "#fff" : "#666"); gr.addColorStop(1, "#222"); g.fillStyle = gr; g.fillRect(i * 16, 0, 16, 16); } }, { repeat: [12, 1] }); }
let streakTex = null;
function glassStreaks() { if (!streakTex) streakTex = canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.fillStyle = "rgba(255,255,255,.55)"; g.save(); g.translate(128, 128); g.rotate(-0.6); g.fillRect(-160, -60, 320, 22); g.fillRect(-160, -20, 320, 7); g.fillRect(-160, 70, 320, 12); g.restore(); }, { srgb: false }); return streakTex; }

export function buildMachine(M, { lite = false } = {}) {
  const g = new THREE.Group(), body = paint(M.body), trim = MAT.gloss(M.trim), chrome = MAT.chrome(), black = new THREE.MeshPhysicalMaterial({ color: "#121018", roughness: 0.4, clearcoat: 0.6 });
  // base cabinet
  rbox(CW, PF - 0.08, CD, body, 0, PF / 2 + 0.04, 0, g, 0.03); rbox(CW - 0.02, 0.08, CD - 0.02, black, 0, 0.04, 0, g, 0.01);
  rbox(CW + 0.01, 0.05, CD + 0.01, trim, 0, PF - 0.07, 0, g, 0.02); rbox(CW + 0.01, 0.035, CD + 0.01, trim, 0, 0.12, 0, g, 0.015);
  if (M.rainbow) ["#ff5d8f", "#ffb347", "#ffe066", "#7cffb0", "#6ec6ff", "#b18cff"].forEach((c, i) => rbox(CW + 0.012, 0.05, CD + 0.012, MAT.gloss(c), 0, 0.2 + i * 0.1, 0, g, 0.02));
  // prize door (front-left, under the chute) + coin slot (front-right)
  rbox(0.3, 0.24, 0.04, black, HOME.x, 0.34, CD / 2 + 0.005, g, 0.015); const flap = rbox(0.26, 0.2, 0.012, new THREE.MeshPhysicalMaterial({ color: "#3a3050", roughness: 0.15, transparent: true, opacity: 0.85, clearcoat: 1 }), HOME.x, 0.34, CD / 2 + 0.03, g, 0.01);
  const doorLbl = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.06), new THREE.MeshBasicMaterial({ map: signTex("PRIZE", { w: 512, h: 128, font: 90, glow: M.led }), transparent: true })); doorLbl.position.set(HOME.x, 0.5, CD / 2 + 0.027); g.add(doorLbl);
  rbox(0.16, 0.22, 0.03, chrome, 0.3, 0.55, CD / 2 + 0.005, g, 0.012); const slot = rbox(0.012, 0.07, 0.01, MAT.glow("#ff4a4a", 2.2), 0.3, 0.58, CD / 2 + 0.024, g, 0.004); const slotLbl = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.035), new THREE.MeshBasicMaterial({ map: signTex(`${M.cost} COINS`, { w: 512, h: 128, font: 80, glow: "#ff4a4a" }), transparent: true })); slotLbl.position.set(0.3, 0.49, CD / 2 + 0.022); g.add(slotLbl);
  // control panel with joystick + drop button
  const panel = new THREE.Group(); panel.position.set(0, PF - 0.06, CD / 2 + 0.08); panel.rotation.x = 0.28; g.add(panel);
  rbox(CW - 0.06, 0.07, 0.2, body, 0, 0, 0, panel, 0.02); rbox(CW - 0.1, 0.01, 0.16, black, 0, 0.037, 0, panel, 0.004);
  const joy = new THREE.Group(); joy.position.set(-0.2, 0.04, 0); panel.add(joy); cylm(0.035, 0.04, 0.012, chrome, 0, 0, 0, joy); cylm(0.007, 0.007, 0.1, chrome, 0, 0.05, 0, joy, 12); const knob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 24, 18), MAT.gloss("#ff3b3b")); knob.position.y = 0.1; joy.add(knob);
  const btnRing = cylm(0.045, 0.045, 0.012, chrome, 0.2, 0.042, 0, panel, 32); const btnMat = MAT.glow("#ff3b3b", 1.2); btnMat.roughness = 0.2; const btn = cylm(0.036, 0.036, 0.03, btnMat, 0.2, 0.055, 0, panel, 32);
  const dropLbl = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.025), new THREE.MeshBasicMaterial({ map: signTex("DROP", { w: 512, h: 128, font: 100, glow: "#ff3b3b" }), transparent: true })); dropLbl.rotation.x = -Math.PI / 2; dropLbl.position.set(0.2, 0.043, 0.065); panel.add(dropLbl);
  // playfield floor (with the hole) + chute + guard
  const floorMat = new THREE.MeshPhysicalMaterial({ color: M.rainbow ? "#ffffff" : M.trim, roughness: 0.25, metalness: 0.2, clearcoat: 0.8 });
  rbox(IW / 2 - HOLE.x1, 0.02, ID, floorMat, (HOLE.x1 + IW / 2) / 2, PF - 0.01, 0, g, 0.004);
  rbox(HOLE.x1 - HOLE.x0, 0.02, HOLE.z0 + ID / 2, floorMat, (HOLE.x0 + HOLE.x1) / 2, PF - 0.01, (HOLE.z0 - ID / 2) / 2, g, 0.004);
  rbox(HOLE.x1 - HOLE.x0, 0.3, HOLE.z1 - HOLE.z0, new THREE.MeshStandardMaterial({ color: "#0a0810", roughness: 0.9, side: THREE.BackSide }), (HOLE.x0 + HOLE.x1) / 2, PF - 0.15, (HOLE.z0 + HOLE.z1) / 2, g, 0.002);
  const acrylic = new THREE.MeshPhysicalMaterial({ color: "#dff6ff", roughness: 0.05, transparent: true, opacity: 0.28, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  for (const gd of GUARDS) { const w = gd.max.x - gd.min.x, d = gd.max.z - gd.min.z; const m = new THREE.Mesh(new THREE.BoxGeometry(w, GUARD_H, d), acrylic); m.position.set((gd.min.x + gd.max.x) / 2, PF + GUARD_H / 2, (gd.min.z + gd.max.z) / 2); m.renderOrder = 2; g.add(m); rbox(Math.max(w, 0.018), 0.012, Math.max(d, 0.018), chrome, m.position.x, PF + GUARD_H, m.position.z, g, 0.004); }
  const chuteLed = new THREE.Mesh(new THREE.PlaneGeometry(HOLE.x1 - HOLE.x0 - 0.02, HOLE.z1 - HOLE.z0 - 0.02), MAT.glow(M.led, 0.9)); chuteLed.rotation.x = -Math.PI / 2; chuteLed.position.set((HOLE.x0 + HOLE.x1) / 2, PF - 0.28, (HOLE.z0 + HOLE.z1) / 2); g.add(chuteLed);
  // back panel art, chrome posts, glass
  const back = new THREE.Mesh(new THREE.PlaneGeometry(IW + 0.06, IH), new THREE.MeshStandardMaterial({ map: backTex(M), roughness: 0.5, emissive: "#ffffff", emissiveMap: null, emissiveIntensity: 0 })); back.material.emissiveMap = back.material.map; back.material.emissiveIntensity = 0.25; back.position.set(0, PF + IH / 2, -ID / 2 - 0.02); g.add(back);
  for (const x of [-1, 1]) { const side = new THREE.Mesh(new THREE.PlaneGeometry(0.06, IH), body); side.position.set(x * (IW / 2 + 0.03), PF + IH / 2, -ID / 2 - 0.02); g.add(side); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) cylm(0.024, 0.024, IH, chrome, x * (IW / 2 + 0.05), PF + IH / 2, z * (ID / 2 + 0.05), g, 20);
  const glass = MAT.glass("#eaf6ff", lite ? 0.1 : 0.06), streak = new THREE.MeshBasicMaterial({ map: glassStreaks(), transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending });
  const pane = (w, x, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, IH), glass); p.position.set(x, PF + IH / 2, z); p.rotation.y = ry; p.renderOrder = 3; g.add(p); const s = new THREE.Mesh(p.geometry, streak); s.position.copy(p.position); s.rotation.y = ry; s.renderOrder = 4; s.position.x += Math.sin(ry) * 0.002; s.position.z += Math.cos(ry) * 0.002; g.add(s); return p; };
  const front = pane(IW + 0.1, 0, ID / 2 + 0.05, 0); pane(ID + 0.1, -(IW / 2 + 0.05), 0, -Math.PI / 2); pane(ID + 0.1, IW / 2 + 0.05, 0, Math.PI / 2);
  // canopy, interior light, marquee
  rbox(CW, 0.09, CD, body, 0, PF + IH + 0.045, 0, g, 0.02); rbox(CW + 0.01, 0.03, CD + 0.01, trim, 0, PF + IH + 0.01, 0, g, 0.01);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(IW - 0.3, 0.06), MAT.glow("#fff8ee", 1.4)); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, PF + IH - 0.002, 0); g.add(ceil);
  const marq = new THREE.Group(); marq.position.set(0, PF + IH + 0.24, CD / 2 - 0.1); g.add(marq);
  rbox(CW, 0.32, 0.2, body, 0, 0, 0, marq, 0.04); const signT = signTex(M.name, { emoji: M.emoji, glow: M.led, font: 130 });
  const signMat = new THREE.MeshStandardMaterial({ color: "#ffffff", map: signT, emissive: "#ffffff", emissiveMap: signT, emissiveIntensity: 1.2, transparent: true });
  const signBg = rbox(CW - 0.06, 0.25, 0.01, new THREE.MeshPhysicalMaterial({ color: "#0d0a16", roughness: 0.2, clearcoat: 1 }), 0, 0, 0.1, marq, 0.02);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(CW - 0.1, (CW - 0.1) / 4), signMat); sign.position.z = 0.107; marq.add(sign);
  if (M.isNew) { const nb = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.08), new THREE.MeshStandardMaterial({ map: signTex("NEW!", { w: 512, h: 160, bg: "#ffd000", color: "#6a4a00", glow: "#ffd000", font: 120 }), emissive: "#ffd000", emissiveIntensity: 0.3 })); nb.position.set(0.48, 0.17, 0.11); nb.rotation.z = -0.3; marq.add(nb); }
  if (M.theme === "chick" || M.id === "jingle") { const top = M.theme === "chick" ? "🐔" : "🎄"; const em = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (c) => { c.font = "200px 'Segoe UI Emoji','Apple Color Emoji',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(top, 128, 140); }), transparent: true })); em.position.set(0, 0.3, 0.02); marq.add(em); }
  // LED strips (chasing lights)
  const ledT = ledTex(), ledMat = new THREE.MeshStandardMaterial({ color: "#111", emissive: M.led, emissiveMap: ledT, emissiveIntensity: 2.2 });
  const leds = [];
  for (const x of [-1, 1]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.018, IH, 0.012), ledMat); s.position.set(x * (IW / 2 + 0.05), PF + IH / 2, ID / 2 + 0.078); g.add(s); leds.push(s); }
  const ledTop = new THREE.Mesh(new THREE.BoxGeometry(CW - 0.02, 0.018, 0.012), ledMat); ledTop.position.set(0, PF + IH + 0.07, CD / 2 + 0.008); g.add(ledTop);
  const ledM = new THREE.Mesh(new THREE.BoxGeometry(CW - 0.02, 0.016, 0.012), ledMat); ledM.position.set(0, -0.15, 0.105); marq.add(ledM);
  // gantry + claw
  const gantry = new THREE.Group(); g.add(gantry); const rail = MAT.metal("#8a93a6", 0.35);
  for (const x of [-1, 1]) rbox(0.03, 0.03, ID, rail, x * (IW / 2 - 0.02), PF + 0.955, 0, gantry, 0.006);
  const bridge = rbox(IW - 0.02, 0.025, 0.04, rail, 0, PF + 0.955, 0, gantry, 0.006);
  const carriage = rbox(0.08, 0.05, 0.08, MAT.metal("#c8ccd6", 0.25), 0, PF + 0.93, 0, gantry, 0.01);
  const claw = buildClaw(); g.add(claw.hang);
  g.traverse((o) => { if (o.isMesh && !o.material.transparent) { o.castShadow = !lite; o.receiveShadow = !lite; } });
  const field = new THREE.Group(); field.position.y = PF; g.add(field);
  let t0 = Math.random() * 10;
  return {
    group: g, field, claw, bridge, carriage, joy, btn, btnMat, ledMat, ledT, signMat, flap, slot, front,
    setClaw(x, z, y, sway) { bridge.position.z = z; carriage.position.set(x, PF + 0.93, z); claw.set(x, z, y, sway); },
    tick(dt, party = 0) {
      t0 += dt; ledT.offset.x = (t0 * (party ? 3 : 0.6)) % 1;
      if (party) { const c = new THREE.Color().setHSL((t0 * 0.8) % 1, 1, 0.6); ledMat.emissive.copy(c); ledMat.emissiveIntensity = 3 + Math.sin(t0 * 20) * 1.2; signMat.emissiveIntensity = 1.6 + Math.sin(t0 * 14) * 0.5; }
      else { if (M.rainbow) ledMat.emissive.setHSL((t0 * 0.15) % 1, 1, 0.6); else ledMat.emissive.set(M.led); ledMat.emissiveIntensity = 2.0 + Math.sin(t0 * 2) * 0.3; signMat.emissiveIntensity = 1.15 + Math.sin(t0 * 1.3) * 0.08; }
    },
  };
}

// --------------------------------------------------------------------------
//  The claw: a cable, a chrome hub with a spring, three curved prongs on hinges
// --------------------------------------------------------------------------
function buildClaw() {
  const hang = new THREE.Group(), chrome = MAT.chrome(), steel = MAT.metal("#b9c0cc", 0.18);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 8).translate(0, -0.5, 0), MAT.metal("#606878", 0.4)); hang.add(cable);
  const head = new THREE.Group(); hang.add(head);
  cylm(0.045, 0.04, 0.07, chrome, 0, 0, 0, head, 32); cylm(0.026, 0.026, 0.06, steel, 0, 0.06, 0, head, 20);
  for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.004, 6, 20), steel); t.rotation.x = Math.PI / 2; t.position.y = 0.04 + i * 0.012; head.add(t); }
  cylm(0.03, 0.045, 0.015, MAT.metal("#ffcf4a", 0.2), 0, -0.04, 0, head, 32);
  const prongGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.035, -0.05, 0), V(0.05, -0.11, 0), V(0.035, -0.155, 0), V(0.01, PRONG_LEN * -1, 0)]), 32, 0.008, 10);
  const pivots = [], tips = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6, arm = new THREE.Group(); arm.rotation.y = a; head.add(arm);
    const piv = new THREE.Group(); piv.position.set(HUB_R, -0.035, 0); arm.add(piv);
    const pr = new THREE.Mesh(prongGeo, chrome); piv.add(pr); const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.024, 12), steel); hinge.rotation.x = Math.PI / 2; piv.add(hinge);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(TIP_R, 14, 10), MAT.rubber("#2a2a33")); tip.position.set(0.01, -PRONG_LEN, 0); piv.add(tip);
    pivots.push(piv); tips.push(tip);
  }
  hang.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const palm = new THREE.Object3D(); palm.position.y = -0.045; head.add(palm);
  const angles = [OPEN, OPEN, OPEN];
  return {
    hang, head, cable, pivots, tips, palm, angles,
    set(x, z, y, sway = { x: 0, z: 0 }) { const len = 0.93 - y; hang.position.set(x, PF + 0.93, z); hang.rotation.set(sway.z, 0, sway.x); cable.scale.y = Math.max(0.01, len - 0.07); head.position.y = -len; },
    setAngles() { pivots.forEach((p, i) => (p.rotation.z = angles[i])); },
  };
}

// --------------------------------------------------------------------------
//  The arcade room (carpet, walls, neon) — shared by every scene
// --------------------------------------------------------------------------
function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
export function carpetTex() {
  const r = rng(7);
  return canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#16103a"; g.fillRect(0, 0, w, h); const neon = ["#ff3fa4", "#3ef0ff", "#ffe14a", "#7cff6a", "#b06bff", "#ff8a3c"];
    for (let i = 0; i < 70; i++) {
      const x = r() * w, y = r() * h, c = neon[i % neon.length], s = 10 + r() * 18, k = i % 5; g.strokeStyle = g.fillStyle = c; g.lineWidth = 5; g.save(); g.translate(x, y); g.rotate(r() * 6);
      if (k === 0) { g.beginPath(); g.arc(0, 0, s, 0, 7); g.stroke(); } else if (k === 1) { g.beginPath(); for (let j = 0; j < 5; j++) g.lineTo(j * 9 - 18, j % 2 ? -8 : 8); g.stroke(); } else if (k === 2) { g.beginPath(); g.moveTo(0, -s); g.lineTo(s, s); g.lineTo(-s, s); g.closePath(); g.stroke(); } else if (k === 3) { g.beginPath(); for (let j = 0; j < 10; j++) { const a = (j / 10) * 6.283, rr = j % 2 ? s * 0.4 : s; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.fill(); } else { g.fillRect(-s / 2, -3, s, 6); g.fillRect(-3, -s / 2, 6, s); }
      g.restore();
    }
  }, { repeat: [12, 12] });
}
export function buildRoom(scene, { radius = 7.5 } = {}) {
  const room = new THREE.Group(); scene.add(room);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(radius + 0.5, 64), new THREE.MeshStandardMaterial({ map: carpetTex(), roughness: 0.95 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; room.add(floor);
  const wallT = canvasTex(1024, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1a0f33"); gr.addColorStop(1, "#2c1650"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.04)"; for (let i = 0; i < 32; i++) g.fillRect(i * 32, 0, 3, h); }, { repeat: [6, 1] });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 4.6, 64, 1, true), new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.9, side: THREE.BackSide })); wall.position.y = 2.3; room.add(wall);
  const ceil = new THREE.Mesh(new THREE.CircleGeometry(radius, 48), new THREE.MeshStandardMaterial({ color: "#0c0818", roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 4.6; room.add(ceil);
  const neonCols = ["#ff3fa4", "#3ef0ff", "#ffe14a", "#b06bff"];
  neonCols.forEach((c, i) => { const t = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.05, 0.025, 8, 160), MAT.glow(c, 2.4)); t.rotation.x = Math.PI / 2; t.position.y = 3.3 + i * 0.16; room.add(t); });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, p = new THREE.Mesh(new THREE.CircleGeometry(0.35, 24), MAT.glow("#fff4e0", 1.6)); p.rotation.x = Math.PI / 2; p.position.set(Math.sin(a) * 3.2, 4.58, Math.cos(a) * 3.2); room.add(p); }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), new THREE.MeshStandardMaterial({ map: signTex("CLAWMANIA", { emoji: "🕹️", glow: "#ff3fa4", font: 170 }), emissive: "#ffffff", emissiveIntensity: 1.3, transparent: true }));
  sign.material.emissiveMap = sign.material.map; sign.position.set(0, 3.0, -(radius - 0.12)); room.add(sign);
  scene.add(new THREE.HemisphereLight("#b9a6ff", "#2a1640", 0.9));
  return room;
}
