// ==========================================================================
//  Clawmania — procedural 3D models: every prize (from its `m` spec in
//  data.js), the mystery capsules, and the arcade chickens. All built from
//  primitives + physically based materials (stage.js MAT) — no image files.
//  buildPrize(spec) → { group, parts } where parts hold the bits a play
//  behavior animates (eyes, spin, glow mats, snow flakes, keys…).
// ==========================================================================
import { THREE, MAT, canvasTex } from "./stage.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const geoCache = new Map();
const sph = (r, seg = 32) => { const k = `s${r}|${seg}`; if (!geoCache.has(k)) geoCache.set(k, new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.7)))); return geoCache.get(k); };
function mesh(geo, mat, x = 0, y = 0, z = 0, parent = null) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (parent) parent.add(m); return m; }
const S = (r, mat, x, y, z, p, seg) => mesh(sph(r, seg), mat, x, y, z, p);
const cyl = (rt, rb, h, mat, x, y, z, p, seg = 32) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, p);
const box = (w, h, d, mat, x, y, z, p, r = 0.02) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), mat, x, y, z, p);
const cone = (r, h, mat, x, y, z, p, seg = 24) => mesh(new THREE.ConeGeometry(r, h, seg), mat, x, y, z, p);
const torus = (R, r, mat, x, y, z, p, arc = Math.PI * 2) => mesh(new THREE.TorusGeometry(R, r, 12, 40, arc), mat, x, y, z, p);
const lathe = (pts, mat, x, y, z, p, seg = 40) => mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), mat, x, y, z, p);
const tube = (pts, r, mat, p, closed = false) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([a, b, c]) => V(a, b, c)), closed), 48, r, 10, closed), mat, 0, 0, 0, p);
function glowMat(c, base = 0.25) { const m = MAT.glow(c, base); m.userData.base = base; m.userData.color = new THREE.Color(c); return m; }
const onSph = (r, ax, ay) => V(Math.sin(ax) * Math.cos(ay) * r, Math.sin(ay) * r, Math.cos(ax) * Math.cos(ay) * r);

// --------------------------------------------------------------------------
//  A cute face on a sphere (centre c, radius r, facing +z) — eyes sit ON the
//  surface, with a sparkle highlight, rosy cheeks and a smile (or a beak).
// --------------------------------------------------------------------------
export function addFace(parent, c, r, { gap = 0.36, ey = 0.12, beak = null, smile = true, big = 1, cheeks = true, nose = null } = {}) {
  const eyes = [];
  for (const s of [-1, 1]) {
    const p = onSph(r * 0.99, s * gap, ey), e = S(r * 0.12 * big, MAT.ink(), c.x + p.x, c.y + p.y, c.z + p.z, parent, 20);
    e.scale.set(1, 1.18, 0.5); e.lookAt(c.x + p.x * 2, c.y + p.y * 2, c.z + p.z * 2); eyes.push(e);
    const h = onSph(r * 1.035, s * gap - 0.045 * big, ey + 0.05 * big); S(r * 0.04 * big, MAT.white(), c.x + h.x, c.y + h.y, c.z + h.z, parent, 10);
    if (cheeks) { const q = onSph(r * 0.975, s * (gap + 0.24), ey - 0.17), k = S(r * 0.085, MAT.matte("#ff8fb3"), c.x + q.x, c.y + q.y, c.z + q.z, parent, 14); k.scale.set(1, 0.62, 0.3); k.lookAt(c.x + q.x * 2, c.y + q.y * 2, c.z + q.z * 2); }
  }
  if (beak) { const p = onSph(r * 0.93, 0, ey - 0.16), b = mesh(new THREE.ConeGeometry(r * 0.15, r * 0.34, 18).rotateX(Math.PI / 2), MAT.gloss(beak), c.x + p.x, c.y + p.y, c.z + p.z, parent); b.lookAt(c.x + p.x * 2, c.y + p.y * 2, c.z + p.z * 2); b.scale.set(1, 0.8, 1); }
  else if (nose) { const p = onSph(r * 0.98, 0, ey - 0.12); S(r * 0.09, MAT.gloss(nose), c.x + p.x, c.y + p.y, c.z + p.z, parent, 16); }
  if (smile && !beak) { const p = onSph(r * 0.995, 0, ey - (nose ? 0.27 : 0.17)), m = mesh(new THREE.TorusGeometry(r * 0.085, r * 0.02, 8, 18, Math.PI).rotateZ(Math.PI), MAT.ink(), c.x + p.x, c.y + p.y, c.z + p.z, parent); m.lookAt(c.x + p.x * 2, c.y + p.y * 2, c.z + p.z * 2); }
  return eyes;
}
function windKey(parent, x, y, z) {
  const k = new THREE.Group(); k.position.set(x, y, z); parent.add(k); const gold = MAT.metal("#ffcf4a", 0.25);
  cyl(0.025, 0.025, 0.12, gold, 0, 0, -0.06, k, 12).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const t = torus(0.05, 0.016, gold, s * 0.055, 0, -0.13, k); t.rotation.y = Math.PI / 2; }
  return k;
}

// --------------------------------------------------------------------------
//  Critters: plush friends (chick, hen, rooster, bear, unicorn, reindeer,
//  alien, penguin, dragon, octopus)
// --------------------------------------------------------------------------
function critter(m, parts) {
  const g = new THREE.Group(), [cb, cl, ca] = m.c, k = m.kind;
  const mat = (c) => (m.jelly ? MAT.jelly(c) : m.holo ? MAT.holo(c) : m.shiny ? MAT.gloss(c) : MAT.plush(c));
  const chicken = k === "hen" || k === "rooster", orange = MAT.gloss("#ff9a1a"), red = MAT.gloss("#ff3b3b");
  if (k === "octo") {
    S(0.34, mat(cb), 0, 0.5, 0, g, 40).scale.set(1, 1.05, 0.95);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.2, ox = Math.sin(a), oz = Math.cos(a); tube([[ox * 0.2, 0.32, oz * 0.2], [ox * 0.32, 0.12, oz * 0.32], [ox * 0.44, 0.05, oz * 0.44], [ox * 0.5, 0.1, oz * 0.5]], 0.055, mat(i % 2 ? cb : cl), g); }
    parts.eyes = addFace(g, V(0, 0.52, 0), 0.34, { ey: 0.08 }); parts.head = g; return g;
  }
  if (k === "chick") {
    S(0.34, mat(cb), 0, 0.34, 0, g, 40);
    for (let i = -1; i <= 1; i++) { const t = cone(0.03, 0.12, mat(cb), i * 0.04, 0.7, 0, g, 10); t.rotation.z = -i * 0.4; }
    for (const s of [-1, 1]) { const w = S(0.12, mat(cl), s * 0.31, 0.32, 0.02, g); w.scale.set(0.45, 1, 0.9); w.rotation.z = s * 0.4; }
    for (const s of [-1, 1]) S(0.07, orange, s * 0.12, 0.03, 0.1, g, 16).scale.set(1, 0.45, 1.5);
    parts.eyes = addFace(g, V(0, 0.38, 0), 0.34, { beak: ca, ey: 0.15, gap: 0.33 }); parts.head = g; return g;
  }
  if (chicken) {
    const body = S(0.32, mat(cb), 0, 0.32, -0.02, g, 40); body.scale.set(1, 0.88, 1.08);
    S(0.2, mat(cl), 0, 0.27, 0.13, g).scale.set(1, 1, 0.8);
    const head = new THREE.Group(); head.position.set(0, 0.6, 0.12); g.add(head); S(0.2, mat(cb), 0, 0, 0, head, 32);
    const combN = k === "rooster" ? 4 : 3; for (let i = 0; i < combN; i++) S(k === "rooster" ? 0.07 : 0.055, red, 0, 0.19 + Math.sin((i / (combN - 1)) * Math.PI) * 0.04, 0.08 - i * 0.07, head, 14);
    S(0.04, red, 0, -0.12, 0.19, head, 12).scale.set(0.8, 1.3, 0.8);
    parts.eyes = addFace(head, V(0, 0, 0), 0.2, { beak: ca, ey: 0.15, gap: 0.42, cheeks: true }); parts.head = head;
    for (const s of [-1, 1]) { const w = S(0.17, mat(cl), s * 0.3, 0.33, -0.03, g); w.scale.set(0.35, 0.8, 1.1); w.rotation.x = 0.3; }
    const tail = k === "rooster" ? [ca, cl, "#ff5d8f", "#3ef0ff"] : [cb, cb, cl];
    tail.forEach((c, i) => { const t = S(0.1, k === "rooster" ? MAT.holo(c) : mat(c), (i - (tail.length - 1) / 2) * 0.07, 0.5 + (i % 2) * 0.04, -0.33, g); t.scale.set(0.45, 1.6, 0.5); t.rotation.x = -0.5; });
    for (const s of [-1, 1]) { cyl(0.022, 0.022, 0.1, orange, s * 0.1, 0.05, 0.02, g, 10); S(0.06, orange, s * 0.1, 0.01, 0.07, g, 14).scale.set(1, 0.35, 1.5); }
    if (m.hat === "disco") { const d = mesh(new THREE.IcosahedronGeometry(0.08, 2), MAT.chrome(), 0, 0.32, -0.02, head); d.material = MAT.metal("#e8eef8", 0.05); }
    if (m.big) g.scale.setScalar(1.15);
    return g;
  }
  // round plush body + head
  const tall = k === "penguin";
  const body = S(0.3, mat(cb), 0, 0.3, 0, g, 40); body.scale.set(1, tall ? 1.15 : 0.92, 0.88);
  const belly = S(0.22, mat(cl), 0, tall ? 0.3 : 0.27, 0.11, g); belly.scale.set(1, tall ? 1.3 : 1, 0.62);
  const hr = k === "alien" ? 0.32 : 0.27, hy = tall ? 0.72 : 0.7;
  const head = new THREE.Group(); head.position.set(0, hy, 0.02); g.add(head); S(hr, mat(cb), 0, 0, 0, head, 40);
  if (tall) S(0.2, mat(cl), 0, -0.04, 0.12, head).scale.set(1.1, 0.9, 0.7);
  parts.head = head;
  const ear = (x, y, z, r, c) => S(r, mat(c), x, y, z, head, 20);
  if (k === "bear") { for (const s of [-1, 1]) { ear(s * 0.19, 0.19, -0.02, 0.09, cb); ear(s * 0.19, 0.19, 0.02, 0.05, cl).scale.z = 0.5; } S(0.11, mat(cl), 0, -0.07, 0.21, head).scale.set(1.2, 0.85, 0.7); }
  if (k === "unicorn") {
    for (const s of [-1, 1]) cone(0.05, 0.13, mat(cb), s * 0.14, 0.23, -0.02, head, 12).rotation.z = -s * 0.3;
    const horn = mesh(new THREE.ConeGeometry(0.045, 0.26, 24, 6), m.holo ? glowMat(ca, 0.6) : MAT.metal("#ffcf4a", 0.2), 0, 0.33, 0.06, head); horn.rotation.x = 0.25; if (m.holo) parts.glow = [horn.material];
    for (let i = 0; i < 6; i++) S(0.07, mat(i % 2 ? ca : "#ff9ad5"), 0, 0.2 - i * 0.07, -0.18 - i * 0.015, head, 16);
    S(0.12, mat(cl), 0, -0.08, 0.2, head).scale.set(1.15, 0.8, 0.7);
  }
  if (k === "reindeer") {
    for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.12, 0.22, -0.02); head.add(a); const brown = MAT.matte("#7a5030"); cyl(0.02, 0.025, 0.24, brown, s * 0.03, 0.1, 0, a, 10).rotation.z = -s * 0.3; cyl(0.016, 0.018, 0.11, brown, s * 0.1, 0.13, 0, a, 10).rotation.z = -s * 1.1; cyl(0.016, 0.018, 0.1, brown, s * 0.02, 0.2, 0.04, a, 10).rotation.x = 0.6;
      const e = S(0.06, mat(cb), s * 0.25, 0.06, 0, head); e.scale.set(1.6, 0.6, 0.8); }
    S(0.12, mat(cl), 0, -0.07, 0.2, head).scale.set(1.15, 0.85, 0.7);
  }
  if (k === "alien") { for (const s of [-1, 1]) { cyl(0.012, 0.012, 0.2, MAT.gloss(cb), s * 0.12, 0.36, 0, head, 8).rotation.z = -s * 0.35; const b = S(0.045, glowMat(ca, 0.8), s * 0.16, 0.46, 0, head, 16); (parts.glow = parts.glow || []).push(b.material); } }
  if (k === "dragon") {
    for (const s of [-1, 1]) { const h = cone(0.04, 0.16, MAT.gloss(ca), s * 0.12, 0.25, -0.05, head, 14); h.rotation.z = -s * 0.35; h.rotation.x = -0.3; const w = cone(0.14, 0.26, mat(cl), s * 0.33, 0.42, -0.12, g, 3); w.rotation.z = -s * 1.2; w.scale.z = 0.25; }
    for (let i = 0; i < 4; i++) cone(0.04, 0.09, MAT.gloss(ca), 0, 0.55 - i * 0.12, -0.25 + i * 0.01, g, 10).rotation.x = -0.9;
    S(0.12, mat(cl), 0, -0.07, 0.21, head).scale.set(1.2, 0.85, 0.7); const t = cone(0.1, 0.3, mat(cb), 0, 0.12, -0.32, g, 16); t.rotation.x = -1.9;
  }
  const faceOpts = { bear: { nose: "#3a2418", ey: 0.12 }, unicorn: { nose: null, ey: 0.14 }, reindeer: { nose: ca, ey: 0.12 }, alien: { big: 1.6, gap: 0.4, ey: 0.05 }, penguin: { beak: ca, ey: 0.12 }, dragon: { nose: null, ey: 0.13 } }[k] || {};
  if (k === "reindeer") { const p = onSph(0.27 * 0.99, 0, 0.02); S(0.055, MAT.gloss(ca), p.x, p.y - 0.06, p.z + 0.05, head, 18); faceOpts.nose = null; }
  parts.eyes = addFace(head, V(0, 0, 0), hr, faceOpts);
  if (tall) for (const s of [-1, 1]) { const f = S(0.14, mat(cb), s * 0.3, 0.38, 0, g); f.scale.set(0.3, 1, 0.6); f.rotation.z = s * 0.35; }
  else for (const s of [-1, 1]) { const a = S(0.09, mat(cb), s * 0.27, 0.36, 0.08, g); a.scale.set(0.8, 1.3, 0.8); a.rotation.z = s * 0.5; }
  for (const s of [-1, 1]) S(0.1, tall ? orange : mat(k === "bear" || k === "reindeer" ? cl : cb), s * 0.14, 0.06, 0.1, g, 20).scale.set(1, 0.6, 1.25);
  if (m.jelly) parts.jelly = true;
  return g;
}

// --------------------------------------------------------------------------
//  Everything else
// --------------------------------------------------------------------------
const B = {
  ball(m, p) { const tex = ballTex(m); const mat = m.pat === "glow" ? Object.assign(glowMat(m.c[0], 0.3), { map: tex }) : new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 }); if (m.pat === "glow") p.glow = [mat]; const g = new THREE.Group(); S(0.35, mat, 0, 0.35, 0, g, 48); p.ballR = 0.35; return g; },
  blob(m, p) { const g = new THREE.Group(); const soft = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color("#ffffff"), clearcoat: 0.2 });
    if (m.n === 1) { const b = S(0.36, soft(m.c[0]), 0, 0.27, 0, g, 48); b.scale.set(1, 0.75, 1); }
    else { const pts = [[0, 0.3, 0, 0.26], [0.22, 0.24, 0.05, 0.2], [-0.22, 0.24, 0.04, 0.2], [0.1, 0.42, -0.04, 0.18], [-0.12, 0.42, 0.02, 0.17], [0.32, 0.18, -0.06, 0.13], [-0.32, 0.18, -0.05, 0.13]].slice(0, Math.max(3, m.n)); pts.forEach(([x, y, z, r], i) => S(r, m.c[i % m.c.length] === m.c[0] ? MAT.plush(m.c[0]) : MAT.plush(m.c[i % m.c.length]), x, y, z, g, 32)); }
    p.squish = g; return g; },
  spinner(m, p) { const g = new THREE.Group(), s = new THREE.Group(); g.add(s); const body = MAT.gloss(m.c[0]), chrome = MAT.chrome();
    cyl(0.1, 0.1, 0.07, body, 0, 0, 0, s, 32); cyl(0.06, 0.06, 0.09, chrome, 0, 0, 0, s, 24);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2, x = Math.sin(a) * 0.24, z = Math.cos(a) * 0.24; cyl(0.11, 0.11, 0.06, body, x, 0, z, s, 32); cyl(0.07, 0.07, 0.075, chrome, x, 0, z, s, 24); const arm = box(0.1, 0.055, 0.2, body, Math.sin(a) * 0.12, 0, Math.cos(a) * 0.12, s, 0.02); arm.rotation.y = a; }
    g.rotation.x = 1.15; g.position.y = 0.35; p.spin = s; p.spinAxis = "y"; const w = new THREE.Group(); w.add(g); return w; },
  star(m, p) { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.17 : 0.4; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); } sh.closePath();
    const depth = m.puffy ? 0.1 : 0.06, geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: m.puffy ? 0.08 : 0.04, bevelSize: m.puffy ? 0.07 : 0.03, bevelSegments: 6, curveSegments: 4 }); geo.translate(0, 0, -depth / 2);
    const mat = m.glow ? glowMat(m.c[0], 0.2) : MAT.plush(m.c[0]); if (m.glow) { mat.roughness = 0.2; p.glow = [mat]; }
    const g = new THREE.Group(), s = mesh(geo, mat, 0, 0.45, 0, g); if (m.face) p.eyes = addFace(g, V(0, 0.42, -0.05), 0.2, { gap: 0.4, ey: 0.15 }); s.castShadow = true; return g; },
  robot(m, p) { const g = new THREE.Group(), [cb, ca, cc] = m.c, body = MAT.metal(cb, 0.3), glow = glowMat(ca, 0.9);
    if (m.dog) { box(0.5, 0.26, 0.28, body, 0, 0.3, 0, g, 0.06); const h = new THREE.Group(); h.position.set(0, 0.5, 0.25); g.add(h); box(0.3, 0.26, 0.26, body, 0, 0, 0, h, 0.06); for (const s of [-1, 1]) { box(0.05, 0.14, 0.08, MAT.gloss(cc), s * 0.15, 0.12, -0.03, h, 0.02).rotation.z = s * 0.4; const e = S(0.035, glow, s * 0.07, 0.03, 0.135, h, 16); } box(0.1, 0.06, 0.06, MAT.ink(), 0, -0.05, 0.14, h, 0.02);
      for (const x of [-0.18, 0.18]) for (const z of [-0.09, 0.09]) cyl(0.04, 0.035, 0.2, MAT.metal("#9aa6b8", 0.3), x, 0.1, z, g, 12); cyl(0.02, 0.02, 0.18, MAT.gloss(cc), 0, 0.45, -0.2, g, 8).rotation.x = -0.6; p.head = h; p.glow = [glow]; p.key = windKey(g, 0, 0.42, -0.15); return g; }
    box(0.38, 0.36, 0.3, body, 0, 0.36, 0, g, 0.05); const h = new THREE.Group(); h.position.set(0, 0.69, 0); g.add(h); box(0.32, 0.26, 0.28, body, 0, 0, 0, h, 0.06);
    for (const s of [-1, 1]) S(0.045, glow, s * 0.075, 0.02, 0.14, h, 16); box(0.12, 0.03, 0.02, MAT.ink(), 0, -0.07, 0.14, h, 0.01); cyl(0.012, 0.012, 0.12, MAT.chrome(), 0, 0.18, 0, h, 8); S(0.035, MAT.gloss(ca), 0, 0.25, 0, h, 14);
    box(0.18, 0.12, 0.02, MAT.gloss(cc), 0, 0.4, 0.155, g, 0.01); for (const s of [-1, 1]) { cyl(0.04, 0.04, 0.24, MAT.metal("#9aa6b8", 0.3), s * 0.25, 0.38, 0, g, 12).rotation.z = s * 0.25; box(0.12, 0.18, 0.16, body, s * 0.1, 0.09, 0, g, 0.04); }
    p.head = h; p.glow = [glow]; p.key = windKey(g, 0, 0.4, -0.15); return g; },
  heart(m, p) { const sh = new THREE.Shape(); sh.moveTo(0, -0.32); sh.bezierCurveTo(0.12, -0.18, 0.42, -0.02, 0.36, 0.17); sh.bezierCurveTo(0.31, 0.34, 0.08, 0.36, 0, 0.18); sh.bezierCurveTo(-0.08, 0.36, -0.31, 0.34, -0.36, 0.17); sh.bezierCurveTo(-0.42, -0.02, -0.12, -0.18, 0, -0.32);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 8, curveSegments: 24 }); geo.translate(0, 0, -0.05);
    const mat = new THREE.MeshPhysicalMaterial({ color: m.c[0], roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.82, emissive: m.c[0], emissiveIntensity: 0.25, iridescence: 0.6, iridescenceIOR: 1.4 }); mat.userData = { base: 0.25, color: new THREE.Color(m.c[0]) }; p.glow = [mat];
    const g = new THREE.Group(); mesh(geo, mat, 0, 0.42, 0, g); return g; },
  egg(m, p) { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24, a = t * Math.PI; pts.push([Math.sin(a) * 0.27 * (1 - 0.18 * t), -Math.cos(a) * 0.36]); } const mat = MAT.metal(m.c[0], 0.12).clone(); mat.emissive = new THREE.Color(m.c[0]); mat.emissiveIntensity = 0.05; mat.userData = { base: 0.05, color: new THREE.Color(m.c[0]) }; p.glow = [mat];
    const g = new THREE.Group(); lathe(pts, mat, 0, 0.37, 0, g, 48); const nest = torus(0.24, 0.07, MAT.matte("#d9a75a"), 0, 0.05, 0, g); nest.rotation.x = Math.PI / 2; return g; },
  lolly(m, p) { const g = new THREE.Group(); cyl(0.022, 0.022, 0.5, MAT.plastic("#ffffff"), 0, 0.25, 0, g, 12); const s = new THREE.Group(); s.position.set(0, 0.62, 0); g.add(s);
    const tex = canvasTex(256, 256, (c) => { const cx = 128; for (let i = 0; i < 6; i++) { c.fillStyle = m.c[i % m.c.length]; c.beginPath(); c.moveTo(cx, cx); for (let a = 0; a <= 1.05; a += 0.02) { const ang = (i / 6) * Math.PI * 2 + a * Math.PI * 2.2, rr = a * 128; c.lineTo(cx + Math.cos(ang) * rr, cx + Math.sin(ang) * rr); } for (let a = 1.05; a >= 0; a -= 0.02) { const ang = ((i + 1) / 6) * Math.PI * 2 + a * Math.PI * 2.2, rr = a * 128; c.lineTo(cx + Math.cos(ang) * rr, cx + Math.sin(ang) * rr); } c.fill(); } });
    const disc = mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 64), [new THREE.MeshPhysicalMaterial({ color: m.c[0], roughness: 0.1, clearcoat: 1 }), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.08, clearcoat: 1 }), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.08, clearcoat: 1 })], 0, 0, 0, s); disc.rotation.x = Math.PI / 2;
    p.spin = s; p.spinAxis = "z"; return g; },
  donut(m, p) { const g = new THREE.Group(), s = new THREE.Group(); s.position.y = 0.2; s.rotation.x = 0.9; g.add(s); torus(0.22, 0.12, MAT.matte(m.c[0]), 0, 0, 0, s).material = new THREE.MeshPhysicalMaterial({ color: m.c[0], roughness: 0.75, sheen: 0.5, sheenColor: new THREE.Color("#ffe0b0") });
    const fr = mesh(new THREE.TorusGeometry(0.22, 0.125, 16, 48), MAT.gloss(m.c[1]), 0, 0, 0.025, s); fr.scale.set(1.02, 1.02, 0.75);
    const cols = ["#ffffff", "#ffe066", "#7ae0ff", "#7be08a", "#b18cff", "#ff5a4a"]; for (let i = 0; i < 40; i++) { const a = Math.random() * Math.PI * 2, rr = 0.22 + (Math.random() - 0.5) * 0.16, sp = cyl(0.008, 0.008, 0.04, MAT.gloss(cols[i % 6]), Math.cos(a) * rr, Math.sin(a) * rr, 0.115, s, 6); sp.rotation.set(Math.PI / 2, 0, Math.random() * 3); sp.rotation.x = Math.random() * 3; }
    p.spin = s; p.spinAxis = "z"; return g; },
  cupcake(m, p) { const g = new THREE.Group(), [cf, cl, ch] = m.c; const liner = cyl(0.26, 0.19, 0.26, MAT.plastic(cl), 0, 0.13, 0, g, 24); liner.material = new THREE.MeshPhysicalMaterial({ color: cl, roughness: 0.4, flatShading: true, clearcoat: 0.4 });
    S(0.3, MAT.plush(cf), 0, 0.36, 0, g, 40).scale.set(1, 0.75, 1); S(0.22, MAT.plush(cf), 0, 0.5, 0, g, 32).scale.set(1, 0.8, 1); S(0.13, MAT.plush(cf), 0, 0.62, 0, g, 24); S(0.07, MAT.gloss(ch), 0, 0.76, 0, g, 24);
    p.eyes = addFace(g, V(0, 0.38, 0), 0.3, { ey: 0.05, gap: 0.33 }); p.head = g; return g; },
  lamp(m, p) { const g = new THREE.Group(); cyl(0.2, 0.25, 0.12, MAT.gloss(m.c[1]), 0, 0.06, 0, g, 40); const dome = S(0.27, MAT.glass("#ffffff", 0.2), 0, 0.36, 0, g, 40); dome.renderOrder = 2;
    const gm = glowMat(m.c[0], 0.6); const moon = mesh(new THREE.TorusGeometry(0.11, 0.05, 16, 40, Math.PI * 1.3), gm, 0, 0.36, 0, g); moon.rotation.z = 2.1; const st = S(0.035, gm, 0.08, 0.45, 0.02, g, 12); p.glow = [gm]; p.spin = moon; p.spinAxis = "y"; return g; },
  shell(m, p) { const g = new THREE.Group(); for (let i = 0; i < 9; i++) { const a = -1.15 + (i / 8) * 2.3, r = S(0.12, MAT.gloss(i % 2 ? m.c[0] : m.c[1]), Math.sin(a) * 0.17, 0.08 + Math.cos(a) * 0.17, 0, g, 20); r.scale.set(0.55, 2.2, 0.55); r.rotation.z = -a; }
    S(0.08, MAT.gloss(m.c[1]), 0, 0.04, 0.02, g, 16).scale.set(1.6, 0.8, 0.8); g.rotation.x = -0.25; const w = new THREE.Group(); w.add(g); g.position.y = 0.05; p.head = g; return w; },
  pearl(m, p) { const g = new THREE.Group(); for (const s of [0, 1]) { const h = mesh(new THREE.SphereGeometry(0.3, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: "#f3e6ff", roughness: 0.3, side: THREE.DoubleSide, iridescence: 1, iridescenceIOR: 1.3, clearcoat: 1 }), 0, 0.1, 0, g); if (s) { h.rotation.x = -1.1; h.position.set(0, 0.12, -0.12); } else h.rotation.x = Math.PI; h.scale.y = 0.45; }
    const pm = MAT.pearl(m.c[0]).clone(); pm.emissive = new THREE.Color(m.c[1]); pm.emissiveIntensity = 0.05; pm.userData = { base: 0.05, color: new THREE.Color(m.c[1]) }; S(0.14, pm, 0, 0.22, 0.02, g, 48); p.glow = [pm]; return g; },
  jellyfish(m, p) { const g = new THREE.Group(), gm = glowMat(m.c[0], 0.35); gm.transparent = true; gm.opacity = 0.8; const dome = mesh(new THREE.SphereGeometry(0.3, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), gm, 0, 0.55, 0, g); dome.scale.y = 0.85;
    const tm = glowMat(m.c[1], 0.4); p.tent = []; for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, x = Math.sin(a) * 0.18, z = Math.cos(a) * 0.18; const t = tube([[x, 0.55, z], [x * 1.1, 0.4, z * 1.1], [x * 0.9, 0.25, z * 0.9], [x * 1.15, 0.08, z * 1.15]], 0.018, tm, g); p.tent.push(t); }
    p.eyes = addFace(g, V(0, 0.55, 0), 0.3, { ey: 0.3, gap: 0.3 }); p.glow = [gm, tm]; p.head = g; return g; },
  musicbox(m, p) { const g = new THREE.Group(), [cb, ct] = m.c, gold = MAT.metal("#ffcf4a", 0.25); box(0.56, 0.26, 0.4, MAT.gloss(cb), 0, 0.13, 0, g, 0.03); box(0.58, 0.03, 0.42, gold, 0, 0.27, 0, g, 0.01); box(0.58, 0.03, 0.42, gold, 0, 0.02, 0, g, 0.01);
    const crank = new THREE.Group(); crank.position.set(0.3, 0.14, 0); g.add(crank); cyl(0.015, 0.015, 0.06, gold, 0.02, 0, 0, crank, 8).rotation.z = Math.PI / 2; box(0.02, 0.1, 0.02, gold, 0.05, 0.04, 0, crank, 0.008); S(0.025, MAT.gloss(ct), 0.07, 0.09, 0, crank, 12); p.key = crank;
    const top = new THREE.Group(); top.position.y = 0.29; g.add(top); cyl(0.12, 0.12, 0.02, gold, 0, 0.01, 0, top, 32);
    if (m.top === "whale") { const blue = MAT.plush("#4a7dff"); const w = S(0.12, blue, 0, 0.13, -0.01, top, 32); w.scale.set(1, 0.9, 1.15); S(0.09, MAT.plush("#d6ecff"), 0, 0.09, 0.05, top, 24).scale.set(1.05, 0.7, 0.9);
      for (const s of [-1, 1]) { const f = S(0.06, blue, s * 0.07, 0.2, -0.17, top, 16); f.scale.set(1, 0.3, 0.6); f.rotation.z = s * 0.5; } S(0.035, blue, 0, 0.15, -0.14, top, 12);
      const sp = glowMat("#9be7ff", 0.5); for (let i = 0; i < 3; i++) S(0.018, sp, (i - 1) * 0.025, 0.27 + (i % 2) * 0.03, 0, top, 10); (p.glow = p.glow || []).push(sp);
      p.eyes = addFace(top, V(0, 0.14, 0.02), 0.12, { gap: 0.42, ey: 0.08 }); }
    else if (m.top === "moon") { const gm = glowMat("#ffe066", 0.5); const mo = mesh(new THREE.TorusGeometry(0.08, 0.035, 16, 40, Math.PI * 1.3), gm, 0, 0.13, 0, top); mo.rotation.z = 2.1; for (let i = 0; i < 3; i++) S(0.02, gm, Math.sin(i * 2) * 0.1, 0.22 + i * 0.03, Math.cos(i * 2) * 0.05, top, 10); p.glow = [gm]; }
    else { cone(0.08, 0.12, MAT.plush(cb), 0, 0.09, 0, top, 24); cyl(0.025, 0.03, 0.1, MAT.plush("#ffe0cc"), 0, 0.19, 0, top, 12); S(0.045, MAT.plush("#ffe0cc"), 0, 0.27, 0, top, 20); S(0.03, MAT.plush("#7a4a2a"), 0, 0.3, -0.015, top, 14); for (const s of [-1, 1]) cyl(0.01, 0.01, 0.1, MAT.plush("#ffe0cc"), s * 0.05, 0.24, 0, top, 6).rotation.z = s * 2.3; }
    p.spin = top; p.spinAxis = "y"; return g; },
  globe(m, p) { const g = new THREE.Group(), R = 0.3, cy = m.orb ? 0.36 : 0.44;
    if (m.orb) { torus(0.13, 0.035, MAT.metal("#ffcf4a", 0.25), 0, 0.04, 0, g).rotation.x = Math.PI / 2; cyl(0.15, 0.18, 0.06, MAT.gloss("#2b1f6b"), 0, 0.03, 0, g, 32); }
    else { cyl(0.26, 0.3, 0.16, MAT.gloss(m.c[1]), 0, 0.08, 0, g, 48); torus(0.26, 0.015, MAT.metal("#ffcf4a", 0.25), 0, 0.16, 0, g).rotation.x = Math.PI / 2; }
    const inner = new THREE.Group(); inner.position.y = cy; g.add(inner);
    if (!m.orb) { const ground = mesh(new THREE.SphereGeometry(R * 0.97, 40, 16, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), MAT.plush("#ffffff"), 0, 0, 0, inner); }
    const fy = -R * 0.55;
    if (m.inner === "tree") { for (let i = 0; i < 3; i++) cone(0.11 - i * 0.025, 0.12, MAT.plush("#1d8a4a"), 0, fy + 0.07 + i * 0.07, 0, inner, 20); S(0.025, glowMat("#ffd23f", 1.2), 0, fy + 0.27, 0, inner, 12); box(0.07, 0.06, 0.07, MAT.gloss("#e8283c"), 0.13, fy + 0.03, 0.05, inner, 0.01); box(0.06, 0.05, 0.06, MAT.gloss("#3d8bff"), -0.12, fy + 0.03, 0.07, inner, 0.01); }
    if (m.inner === "house") { box(0.15, 0.11, 0.12, MAT.matte("#ffd9a8"), 0, fy + 0.06, 0, inner, 0.01); const roof = cone(0.13, 0.1, MAT.matte("#e8283c"), 0, fy + 0.16, 0, inner, 4); roof.rotation.y = Math.PI / 4; box(0.03, 0.04, 0.01, glowMat("#ffd23f", 1), 0, fy + 0.06, 0.062, inner, 0.005); for (const x of [-0.15, 0.16]) cone(0.04, 0.12, MAT.plush("#1d8a4a"), x, fy + 0.06, -0.05, inner, 14); }
    if (m.inner === "tail") { const t = S(0.07, MAT.holo("#3ef0c0"), 0, fy + 0.1, 0, inner, 24); t.scale.set(0.8, 1.7, 0.8); const f = cone(0.07, 0.08, MAT.holo("#3ef0c0"), 0, fy + 0.24, 0, inner, 3); f.rotation.z = Math.PI; f.scale.z = 0.3; S(0.06, MAT.pearl("#fff4fb"), 0.12, fy + 0.03, 0.05, inner, 20); }
    if (m.inner === "santa") { box(0.16, 0.07, 0.09, MAT.gloss("#e8283c"), 0, fy + 0.07, 0, inner, 0.02); tube([[-0.1, fy + 0.02, 0.05], [0.09, fy + 0.02, 0.05], [0.12, fy + 0.06, 0.05]], 0.008, MAT.metal("#ffcf4a"), inner); tube([[-0.1, fy + 0.02, -0.05], [0.09, fy + 0.02, -0.05], [0.12, fy + 0.06, -0.05]], 0.008, MAT.metal("#ffcf4a"), inner); S(0.04, MAT.plush("#e8283c"), -0.02, fy + 0.14, 0, inner, 16); S(0.03, MAT.plush("#ffe0cc"), -0.02, fy + 0.19, 0, inner, 14); cone(0.03, 0.05, MAT.plush("#e8283c"), -0.02, fy + 0.23, 0, inner, 12); box(0.05, 0.05, 0.05, MAT.gloss("#1d8a4a"), 0.05, fy + 0.13, 0, inner, 0.01); }
    if (m.inner === "stars") { const gms = ["#ffe066", "#ff9ad5", "#3ef0ff"].map((c) => glowMat(c, 1.4)); for (let i = 0; i < 14; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(Math.random() * R * 0.7); S(0.012 + Math.random() * 0.015, gms[i % 3], v.x, v.y, v.z, inner, 8); } const neb = S(R * 0.6, new THREE.MeshBasicMaterial({ color: "#7a3cff", transparent: true, opacity: 0.25, depthWrite: false }), 0, 0, 0, inner, 24); p.glow = gms; }
    // snow / glitter flakes — Points that swirl when shaken
    const N = 160, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(Math.cbrt(Math.random()) * R * 0.88); pos.set([v.x, m.orb ? v.y : fy + 0.01 + Math.random() * 0.03, v.z], i * 3); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); const flakes = new THREE.Points(pg, new THREE.PointsMaterial({ color: m.flake || "#fff", size: 0.018, transparent: true, opacity: 0.95, depthWrite: false })); inner.add(flakes);
    const glass = S(R, MAT.glass("#e8f6ff", 0.16), 0, cy, 0, g, 48); glass.renderOrder = 3;
    if (m.orb) { const tint = S(R * 0.995, new THREE.MeshPhysicalMaterial({ color: m.c[0], transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false, side: THREE.BackSide }), 0, cy, 0, g, 40); }
    else { const water = S(R * 0.99, new THREE.MeshPhysicalMaterial({ color: m.c[0], transparent: true, opacity: 0.1, roughness: 0, depthWrite: false, side: THREE.BackSide }), 0, cy, 0, g, 40); }
    p.flakes = { pts: flakes, pos, vel, R: R * 0.88, floor: m.orb ? null : fy + 0.01 }; return g; },
  bell(m, p) { const g = new THREE.Group(), pts = [[0.001, 0.48], [0.06, 0.47], [0.12, 0.43], [0.15, 0.35], [0.17, 0.22], [0.22, 0.12], [0.27, 0.07], [0.28, 0.05], [0.001, 0.05]]; const b = new THREE.Group(); g.add(b); lathe(pts, MAT.metal(m.c[0], 0.18), 0, 0, 0, b, 48); S(0.06, MAT.metal(m.c[0], 0.2), 0, 0.04, 0, b, 20);
    torus(0.04, 0.015, MAT.metal(m.c[0], 0.2), 0, 0.51, 0, b); const red = MAT.plush(m.c[1]); for (const s of [-1, 1]) { const l = S(0.08, red, s * 0.08, 0.5, 0.03, b, 20); l.scale.set(1.3, 0.7, 0.5); const t = S(0.05, red, s * 0.07, 0.38, 0.05, b, 16); t.scale.set(0.6, 1.6, 0.4); } S(0.04, red, 0, 0.5, 0.05, b, 16);
    p.head = b; return g; },
  cane(m, p) { const g = new THREE.Group(), s = new THREE.Group(); s.position.y = 0.05; g.add(s); const tex = canvasTex(512, 64, (c) => { c.fillStyle = m.c[0]; c.fillRect(0, 0, 512, 64); c.fillStyle = m.c[1]; for (let i = -2; i < 24; i++) { c.beginPath(); c.moveTo(i * 24, 0); c.lineTo(i * 24 + 12, 0); c.lineTo(i * 24 + 44, 64); c.lineTo(i * 24 + 32, 64); c.fill(); } });
    const pts = [V(0, 0, 0), V(0, 0.3, 0), V(0, 0.6, 0), V(0.05, 0.74, 0), V(0.16, 0.8, 0), V(0.27, 0.74, 0), V(0.3, 0.63, 0)]; mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.05, 16), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.15, clearcoat: 1 }), -0.15, 0, 0, s); p.spin = s; p.spinAxis = "y"; return g; },
  ginger(m, p) { const g = new THREE.Group(), [cc, ci, cb] = m.c, cookie = new THREE.MeshPhysicalMaterial({ color: cc, roughness: 0.8, sheen: 0.4, sheenColor: new THREE.Color("#ffcf8a") }), icing = MAT.gloss(ci);
    const head = new THREE.Group(); head.position.set(0, 0.62, 0); g.add(head); S(0.17, cookie, 0, 0, 0, head, 32).scale.z = 0.45; const body = S(0.2, cookie, 0, 0.34, 0, g, 32); body.scale.set(1, 1.1, 0.42);
    for (const s of [-1, 1]) { const a = S(0.08, cookie, s * 0.24, 0.4, 0, g, 20); a.scale.set(1.6, 0.85, 0.5); a.rotation.z = s * 0.3; const l = S(0.085, cookie, s * 0.11, 0.1, 0, g, 20); l.scale.set(0.9, 1.6, 0.5); torus(0.05, 0.01, icing, s * 0.3, 0.42, 0.04, g, Math.PI).rotation.z = s * 0.3 + Math.PI / 2; }
    for (let i = 0; i < 3; i++) S(0.025, MAT.gloss(i === 1 ? "#3fbf62" : cb), 0, 0.42 - i * 0.08, 0.085, g, 14);
    p.eyes = addFace(head, V(0, 0, -0.08), 0.17, { gap: 0.35, ey: 0.1, cheeks: true }); for (const e of p.eyes) e.position.z = Math.max(e.position.z, 0.07); p.head = head; return g; },
  snowman(m, p) { const g = new THREE.Group(), snow = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.75, sheen: 1, sheenColor: new THREE.Color("#cfe8ff") }); S(0.26, snow, 0, 0.24, 0, g, 40); S(0.2, snow, 0, 0.6, 0, g, 40);
    const head = new THREE.Group(); head.position.set(0, 0.9, 0); g.add(head); S(0.15, snow, 0, 0, 0, head, 32); const nose = cone(0.025, 0.12, MAT.gloss(m.c[2]), 0, -0.01, 0.19, head, 14); nose.rotation.x = Math.PI / 2;
    p.eyes = addFace(head, V(0, 0, 0), 0.15, { ey: 0.15, gap: 0.33 }); cyl(0.12, 0.12, 0.02, MAT.ink(), 0, 0.12, 0, head, 32); cyl(0.08, 0.08, 0.14, MAT.ink(), 0, 0.19, 0, head, 32); cyl(0.082, 0.082, 0.025, MAT.gloss(m.c[1]), 0, 0.15, 0, head, 32);
    torus(0.15, 0.035, MAT.plush(m.c[1]), 0, 0.76, 0, g).rotation.x = Math.PI / 2; const tail = box(0.06, 0.16, 0.03, MAT.plush(m.c[1]), 0.08, 0.68, 0.14, g, 0.01); tail.rotation.z = 0.2;
    for (let i = 0; i < 3; i++) S(0.02, MAT.ink(), 0, 0.68 - i * 0.07, 0.19 - Math.abs(i - 1) * 0.005, g, 10);
    p.head = head; p.key = windKey(g, 0, 0.45, -0.22); return g; },
  tree(m, p) { const g = new THREE.Group(); cyl(0.05, 0.06, 0.1, MAT.matte("#7a4a2a"), 0, 0.05, 0, g, 16); box(0.2, 0.06, 0.2, MAT.gloss("#e8283c"), 0, 0.03, 0, g, 0.01);
    for (let i = 0; i < 3; i++) cone(0.3 - i * 0.07, 0.3, MAT.plush(m.c[0]), 0, 0.22 + i * 0.17, 0, g, 32);
    const lc = ["#ff4a5a", "#ffd23f", "#3d8bff", "#3fbf62", "#ff9ad5"], lm = lc.map((c) => glowMat(c, 0.5)); for (let i = 0; i < 18; i++) { const t = i / 18, y = 0.14 + t * 0.52, r = 0.27 - t * 0.2, a = i * 2.4; S(0.022, lm[i % 5], Math.sin(a) * r, y, Math.cos(a) * r, g, 10); }
    const star = mesh(B.star({ c: [m.c[1]], glow: true }, {}).children[0].geometry.clone().scale(0.28, 0.28, 0.28), glowMat(m.c[1], 0.8), 0, 0.8, 0, g); p.glow = [...lm, star.material]; p.lights = lm; return g; },
  planet(m, p) { const g = new THREE.Group(), s = new THREE.Group(); s.position.y = 0.38; s.rotation.z = 0.4; g.add(s);
    const tex = canvasTex(256, 128, (c) => { const bands = [m.c[0], m.c[1], "#ff8a5c", m.c[1], m.c[0], "#ffd9a8", m.c[0]]; bands.forEach((b, i) => { c.fillStyle = b; c.fillRect(0, (i / bands.length) * 128, 256, 128 / bands.length + 1); }); });
    S(0.26, new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.5, clearcoat: 0.3 }), 0, 0, 0, s, 48);
    const ring = mesh(new THREE.RingGeometry(0.34, 0.48, 64), new THREE.MeshPhysicalMaterial({ color: "#ffe9c2", roughness: 0.4, transparent: true, opacity: 0.85, side: THREE.DoubleSide, iridescence: 0.6 }), 0, 0, 0, s); ring.rotation.x = Math.PI / 2;
    p.spin = s; p.spinAxis = "y"; return g; },
  slime(m, p) { const g = new THREE.Group(); const jar = lathe([[0.001, 0], [0.24, 0], [0.26, 0.03], [0.26, 0.34], [0.22, 0.38], [0.22, 0.4]], MAT.glass("#ffffff", 0.25), 0, 0, 0, g); jar.renderOrder = 2;
    const goo = new THREE.Group(); goo.position.y = 0.2; g.add(goo);
    if (m.rainbow) { ["#ff5d8f", "#ffb347", "#ffe066", "#7cffb0", "#6ec6ff", "#b18cff"].forEach((c, i) => { const s = S(0.22, MAT.jelly(c), 0, -0.14 + i * 0.07, 0, goo, 32); s.scale.set(1, 0.3, 1); }); S(0.17, MAT.jelly("#ff9ad5"), 0, 0.27, 0, goo, 32).scale.set(1, 0.6, 1); }
    else { S(0.23, MAT.jelly(m.c[0]), 0, 0, 0, goo, 40).scale.set(1, 0.9, 1); S(0.16, MAT.jelly(m.c[0]), 0.06, 0.22, 0.02, goo, 32); const gl = glowMat(m.c[1], 1.4); for (let i = 0; i < 16; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(0.2); S(0.01, gl, v.x, v.y * 0.8, v.z, goo, 6); } }
    p.squish = goo; return g; },
  rocket(m, p) { const g = new THREE.Group(), [cb, cn, cw] = m.c; const pts = [[0.001, 0], [0.13, 0.02], [0.17, 0.15], [0.17, 0.45], [0.13, 0.6], [0.07, 0.7], [0.001, 0.74]]; lathe(pts, MAT.gloss(cb), 0, 0.12, 0, g); lathe([[0.001, 0.6], [0.13, 0.6], [0.07, 0.7], [0.001, 0.74]], MAT.gloss(cn), 0, 0.12, 0, g);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2, f = box(0.03, 0.16, 0.14, MAT.gloss(cn), Math.sin(a) * 0.17, 0.2, Math.cos(a) * 0.17, g, 0.01); f.rotation.y = a; }
    const win = S(0.065, MAT.glass(cw, 0.7), 0, 0.5, 0.15, g, 24); win.scale.z = 0.4; torus(0.065, 0.012, MAT.chrome(), 0, 0.5, 0.16, g); cyl(0.09, 0.12, 0.06, MAT.metal("#9aa6b8"), 0, 0.1, 0, g, 24);
    const fl = cone(0.07, 0.14, glowMat("#ffb347", 1.6), 0, 0.02, 0, g, 16); fl.rotation.x = Math.PI; p.flame = fl; p.key = windKey(g, 0, 0.35, -0.16); return g; },
  ufo(m, p) { const g = new THREE.Group(); const disc = S(0.38, MAT.metal(m.c[0], 0.18), 0, 0.32, 0, g, 48); disc.scale.set(1, 0.25, 1); const dome = S(0.17, MAT.glass("#9be7ff", 0.45), 0, 0.38, 0, g, 32); dome.scale.y = 0.85;
    const al = S(0.07, MAT.plush("#7be08a"), 0, 0.38, 0, g, 20); const gms = ["#3ef0ff", "#ff6ad5", "#ffe066"].map((c) => glowMat(c, 0.5)); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; S(0.025, gms[i % 3], Math.sin(a) * 0.34, 0.31, Math.cos(a) * 0.34, g, 10); }
    const beam = cone(0.28, 0.3, new THREE.MeshBasicMaterial({ color: m.c[1], transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0.15, 0, g, 32); p.beam = beam; p.glow = gms; p.spin = g; return g; },
  top(m, p) { const g = new THREE.Group(), s = new THREE.Group(); g.add(s); lathe([[0.001, 0], [0.05, 0.04], [0.26, 0.2], [0.28, 0.25], [0.18, 0.3], [0.04, 0.32], [0.03, 0.45], [0.001, 0.46]], MAT.gloss(m.c[0]), 0, 0, 0, s); torus(0.27, 0.025, MAT.gloss(m.c[1]), 0, 0.23, 0, s).rotation.x = Math.PI / 2; p.spin = s; p.spinAxis = "y"; return g; },
  kazoo(m, p) { const g = new THREE.Group(), k = new THREE.Group(); k.position.y = 0.18; k.rotation.z = Math.PI / 2; g.add(k); lathe([[0.06, -0.32], [0.08, -0.25], [0.1, 0.1], [0.14, 0.3], [0.13, 0.32]], new THREE.MeshPhysicalMaterial({ color: m.c[0], roughness: 0.3, clearcoat: 0.6, side: THREE.DoubleSide }), 0, 0, 0, k); cyl(0.05, 0.05, 0.06, MAT.gloss(m.c[1]), 0, 0.02, -0.11, k, 20).rotation.x = Math.PI / 2; p.head = k; return g; },
  wand(m, p) { const g = new THREE.Group(), w = new THREE.Group(); g.add(w); cyl(0.025, 0.025, 0.5, MAT.gloss(m.c[0]), 0, 0.25, 0, w, 12); torus(0.15, 0.025, MAT.gloss(m.c[0]), 0, 0.65, 0, w); S(0.035, MAT.gloss(m.c[1]), 0, 0.02, 0, w, 14);
    const film = mesh(new THREE.CircleGeometry(0.14, 40), new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.25, iridescence: 1, iridescenceIOR: 1.3, roughness: 0, side: THREE.DoubleSide, depthWrite: false }), 0, 0.65, 0, w); p.head = w; p.bubbleAt = V(0, 0.65, 0); return g; },
  ring(m, p) { const g = new THREE.Group(), gm = glowMat(m.c[0], 0.7); gm.transparent = true; gm.opacity = 0.9; const t = torus(0.28, 0.05, gm, 0, 0.36, 0, g); const c = cyl(0.05, 0.05, 0.08, MAT.plastic("#ffffff"), 0, 0.08, 0, g, 16); c.rotation.z = Math.PI / 2; p.glow = [gm]; p.spin = t; p.spinAxis = "y"; return g; },
  yoyo(m, p) { const g = new THREE.Group(), s = new THREE.Group(); s.position.y = 0.33; g.add(s); for (const z of [-0.07, 0.07]) { const d = cyl(0.3, 0.3, 0.1, MAT.gloss(m.c[0]), 0, 0, z, s, 48); d.rotation.x = Math.PI / 2; const c = cyl(0.12, 0.12, 0.105, glowMat(m.c[1], 0.3), 0, 0, z, s, 32); c.rotation.x = Math.PI / 2; (p.glow = p.glow || []).push(c.material); } cyl(0.03, 0.03, 0.06, MAT.chrome(), 0, 0, 0, s, 12).rotation.x = Math.PI / 2; p.spin = s; p.spinAxis = "z"; return g; },
  disco(m, p) { const g = new THREE.Group(), s = new THREE.Group(); s.position.y = 0.4; g.add(s); const ball = mesh(new THREE.IcosahedronGeometry(0.32, 3), new THREE.MeshStandardMaterial({ color: "#f2f6ff", metalness: 1, roughness: 0.04, flatShading: true }), 0, 0, 0, s); cyl(0.04, 0.05, 0.06, MAT.chrome(), 0, 0.33, 0, s, 12); p.spin = s; p.spinAxis = "y"; p.disco = true; return g; },
  lava(m, p) { const g = new THREE.Group(); lathe([[0.001, 0], [0.18, 0], [0.1, 0.22], [0.11, 0.24]], MAT.metal("#c0c8d8", 0.2), 0, 0, 0, g); const glass = lathe([[0.1, 0.24], [0.16, 0.5], [0.08, 0.82]], MAT.glass(m.c[1], 0.3), 0, 0, 0, g); glass.renderOrder = 2; lathe([[0.08, 0.82], [0.06, 0.92], [0.001, 0.93]], MAT.metal("#c0c8d8", 0.2), 0, 0, 0, g);
    const gm = glowMat(m.c[0], 0.6); p.blobs = []; for (let i = 0; i < 5; i++) { const b = S(0.04 + Math.random() * 0.03, gm, (Math.random() - 0.5) * 0.08, 0.3 + i * 0.1, (Math.random() - 0.5) * 0.06, g, 20); b.userData.ph = Math.random() * 6; p.blobs.push(b); } p.glow = [gm]; return g; },
  crown(m, p) { const g = new THREE.Group(), gold = MAT.metal(m.c[0], 0.15); const band = mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.16, 48, 1, true), gold, 0, 0.08, 0, g); band.material = gold; band.material.side = THREE.DoubleSide;
    const gm = new THREE.MeshPhysicalMaterial({ color: m.c[1], roughness: 0.02, transparent: true, opacity: 0.85, emissive: m.c[1], emissiveIntensity: 0.2, iridescence: 0.7, clearcoat: 1 }); gm.userData = { base: 0.2, color: new THREE.Color(m.c[1]) };
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; cone(0.06, 0.18, gold, Math.sin(a) * 0.29, 0.25, Math.cos(a) * 0.29, g, 12); S(0.025, gold, Math.sin(a) * 0.29, 0.35, Math.cos(a) * 0.29, g, 10); mesh(new THREE.OctahedronGeometry(0.04), gm, Math.sin(a) * 0.3, 0.09, Math.cos(a) * 0.3, g); } p.glow = [gm]; return g; },
  sleigh(m, p) { const g = new THREE.Group(), gold = MAT.metal(m.c[1], 0.2); for (const z of [-0.17, 0.17]) tube([[-0.35, 0.02, z], [0.25, 0.02, z], [0.38, 0.1, z], [0.34, 0.2, z]], 0.018, gold, g);
    box(0.52, 0.2, 0.36, MAT.gloss(m.c[0]), -0.02, 0.18, 0, g, 0.05); box(0.14, 0.18, 0.36, MAT.gloss(m.c[0]), -0.22, 0.34, 0, g, 0.04); box(0.4, 0.03, 0.37, gold, -0.02, 0.28, 0, g, 0.01);
    [["#3fbf62", 0.02, 0.36], ["#3d8bff", 0.14, 0.34], ["#ffd23f", 0.06, 0.45]].forEach(([c, x, y]) => box(0.11, 0.1, 0.11, MAT.gloss(c), x, y, 0, g, 0.01)); p.key = windKey(g, -0.3, 0.2, 0); p.key.rotation.y = -Math.PI / 2; return g; },
  trophy(m, p) { const g = new THREE.Group(), gm = MAT.metal(m.c[0], 0.1).clone(); gm.emissive = new THREE.Color(m.c[0]); gm.emissiveIntensity = 0.05; gm.userData = { base: 0.05, color: new THREE.Color(m.c[0]) };
    box(0.3, 0.1, 0.3, MAT.gloss("#2a2016"), 0, 0.05, 0, g, 0.02); lathe([[0.001, 0.1], [0.06, 0.1], [0.04, 0.2], [0.04, 0.3], [0.12, 0.34], [0.18, 0.5], [0.2, 0.66], [0.19, 0.67]], gm, 0, 0, 0, g, 48);
    for (const s of [-1, 1]) torus(0.07, 0.015, gm, s * 0.2, 0.52, 0, g).rotation.y = Math.PI / 2;
    const claw = new THREE.Group(); claw.position.y = 0.75; g.add(claw); cyl(0.04, 0.04, 0.05, gm, 0, 0, 0, claw, 16); for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2, pr = tube([[0, 0, 0], [Math.sin(a) * 0.06, -0.04, Math.cos(a) * 0.06], [Math.sin(a) * 0.05, -0.1, Math.cos(a) * 0.05]], 0.01, gm, claw); }
    S(0.05, MAT.gloss("#ff5d8f"), 0, 0.66, 0, g, 20); p.glow = [gm]; return g; },
  piano(m, p) { const g = new THREE.Group(), blk = MAT.gloss(m.c[0]); box(0.62, 0.18, 0.4, blk, 0, 0.3, -0.04, g, 0.03); for (const x of [-0.27, 0.27]) cyl(0.025, 0.02, 0.22, blk, x, 0.11, -0.12, g, 12); cyl(0.025, 0.02, 0.22, blk, 0, 0.11, 0.08, g, 12);
    const lid = box(0.6, 0.02, 0.38, blk, 0, 0.5, -0.1, g, 0.01); lid.rotation.x = -0.55; box(0.6, 0.03, 0.1, blk, 0, 0.32, 0.2, g, 0.01);
    p.keys = []; for (let i = 0; i < 10; i++) { const k = box(0.05, 0.025, 0.1, new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.2, clearcoat: 1, emissive: m.c[1], emissiveIntensity: 0 }), -0.255 + i * 0.057, 0.345, 0.22, g, 0.005); p.keys.push(k); }
    for (const i of [0, 1, 3, 4, 5, 7, 8]) box(0.028, 0.025, 0.06, MAT.ink(), -0.226 + i * 0.057, 0.365, 0.2, g, 0.004);
    const sm = glowMat(m.c[1], 1.2); for (let i = 0; i < 6; i++) S(0.015, sm, -0.25 + i * 0.1, 0.62 + Math.sin(i) * 0.05, -0.15, g, 8); p.glow = [sm]; return g; },
};
function ballTex(m) {
  return canvasTex(512, 256, (c) => { const [a, b] = m.c; c.fillStyle = a; c.fillRect(0, 0, 512, 256);
    if (m.pat === "stripe") { c.fillStyle = b; c.fillRect(0, 108, 512, 40); c.fillRect(0, 40, 512, 14); c.fillRect(0, 202, 512, 14); }
    if (m.pat === "star" || m.pat === "glow") { c.fillStyle = b; c.font = "48px sans-serif"; for (let i = 0; i < 18; i++) { c.save(); c.translate((i * 97) % 512, 30 + ((i * 53) % 200)); c.beginPath(); for (let k = 0; k < 10; k++) { const ang = (k / 10) * Math.PI * 2, r = k % 2 ? 9 : 22; c.lineTo(Math.cos(ang) * r, Math.sin(ang) * r); } c.fill(); c.restore(); } }
    if (m.pat === "gloss") { c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(0, 120, 512, 16); }
  });
}

// --------------------------------------------------------------------------
//  buildPrize: model spec → normalized group (≈1 unit tall, sitting on y=0)
// --------------------------------------------------------------------------
export function buildPrize(spec, size = 1) {
  const parts = {}, inner = spec.k === "critter" ? critter(spec, parts) : B[spec.k](spec, parts);
  inner.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const bb = new THREE.Box3().setFromObject(inner), sz = bb.getSize(V(0, 0, 0)), s = size / Math.max(sz.x, sz.y, sz.z);
  const group = new THREE.Group(), pivot = new THREE.Group(); pivot.add(inner); group.add(pivot);
  inner.scale.multiplyScalar(s); inner.position.set(-((bb.min.x + bb.max.x) / 2) * s, -bb.min.y * s, -((bb.min.z + bb.max.z) / 2) * s);
  parts.pivot = pivot; parts.height = sz.y * s; parts.scale = s;
  return { group, parts };
}

// --------------------------------------------------------------------------
//  Mystery capsules: a coloured bottom, a clear top and a paper-wrapped
//  surprise inside so you can never quite see what it is.
// --------------------------------------------------------------------------
export const CAP_R = 0.072;
const capGeo = { top: null, bot: null, band: null, wrap: null };
function capGeos() {
  if (capGeo.top) return capGeo; const R = CAP_R;
  capGeo.top = new THREE.SphereGeometry(R, 24, 9, 0, Math.PI * 2, 0, Math.PI / 2); capGeo.bot = new THREE.SphereGeometry(R, 24, 9, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  capGeo.band = new THREE.TorusGeometry(R * 0.995, R * 0.06, 6, 28).rotateX(Math.PI / 2); capGeo.wrap = new THREE.IcosahedronGeometry(R * 0.62, 1); return capGeo;
}
const wrapMat = () => new THREE.MeshPhysicalMaterial({ color: "#fdf7ff", roughness: 0.95, flatShading: true, sheen: 0.4 });
export function makeCapsule(color, golden = false) {
  const g = capGeos(), cap = new THREE.Group();
  const bot = new THREE.Mesh(g.bot, golden ? MAT.metal("#ffcf4a", 0.12) : MAT.gloss(color)), top = new THREE.Mesh(g.top, golden ? MAT.glass("#ffe9a0", 0.45) : MAT.glass("#ffffff", 0.32));
  const band = new THREE.Mesh(g.band, golden ? MAT.metal("#fff2b0", 0.15) : MAT.plastic("#ffffff")), wrap = new THREE.Mesh(g.wrap, wrapMat()); wrap.rotation.set(Math.random() * 3, Math.random() * 3, 0);
  top.renderOrder = 2; cap.add(bot, wrap, top, band); bot.castShadow = band.castShadow = wrap.castShadow = true; bot.receiveShadow = true;
  if (golden) { const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.012), MAT.glow("#fff6c0", 3)); sp.position.set(0.03, 0.05, 0.05); cap.add(sp); cap.userData.sparkle = sp; }
  cap.userData.halves = { top, bot, band, wrap };
  return cap;
}
// lots of capsules at once (for the hall's machines): instanced = one draw call
export function capsuleInstances(list) {
  const g = capGeos(), n = list.length, group = new THREE.Group();
  const bot = new THREE.InstancedMesh(g.bot, new THREE.MeshPhysicalMaterial({ roughness: 0.15, clearcoat: 1 }), n), top = new THREE.InstancedMesh(g.top, MAT.glass("#ffffff", 0.3), n), wrap = new THREE.InstancedMesh(g.wrap, wrapMat(), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1);
  list.forEach((c, i) => { q.copy(c.q); m.compose(c.p, q, s); bot.setMatrixAt(i, m); top.setMatrixAt(i, m); wrap.setMatrixAt(i, m); bot.setColorAt(i, new THREE.Color(c.golden ? "#ffcf4a" : c.color)); });
  top.renderOrder = 2; group.add(bot, wrap, top); return group;
}

// --------------------------------------------------------------------------
//  An arcade chicken 🐔 — a fluffy, life-like hen that wanders the carpet
// --------------------------------------------------------------------------
export function makeChicken(color = "#ffffff") {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); const feather = MAT.plush(color), red = MAT.gloss("#ff3434"), orange = MAT.gloss("#ffa020");
  const torso = S(0.16, feather, 0, 0.24, 0, body, 32); torso.scale.set(0.85, 0.85, 1.15); S(0.11, feather, 0, 0.2, 0.08, body).scale.set(0.9, 1, 0.9);
  for (let i = 0; i < 4; i++) { const t = S(0.06, feather, (i - 1.5) * 0.03, 0.34 + (i % 2) * 0.03, -0.17, body, 16); t.scale.set(0.5, 1.6, 0.6); t.rotation.x = -0.6; }
  for (const s of [-1, 1]) { const w = S(0.1, feather, s * 0.12, 0.25, -0.01, body, 20); w.scale.set(0.3, 0.75, 1.2); }
  const head = new THREE.Group(); head.position.set(0, 0.4, 0.14); body.add(head); S(0.075, feather, 0, 0, 0, head, 24);
  for (let i = 0; i < 3; i++) S(0.025, red, 0, 0.07 + Math.sin(i) * 0.01, 0.03 - i * 0.03, head, 10); S(0.018, red, 0, -0.055, 0.06, head, 10).scale.y = 1.5;
  const bk = cone(0.022, 0.06, orange, 0, -0.005, 0.085, head, 12); bk.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { S(0.014, MAT.ink(), s * 0.05, 0.02, 0.05, head, 10); S(0.005, MAT.white(), s * 0.054, 0.027, 0.06, head, 6); }
  const legs = []; for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.05, 0.12, 0); g.add(l); cyl(0.01, 0.01, 0.12, orange, 0, -0.06, 0, l, 8); for (const a of [-0.5, 0, 0.5]) { const t = cyl(0.006, 0.006, 0.05, orange, Math.sin(a) * 0.02, -0.118, 0.02, l, 6); t.rotation.x = Math.PI / 2; t.rotation.z = a; } legs.push(l); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { group: g, body, head, legs };
}
export { box as rbox, cyl, S as sphere, torus, cone, tube, mesh, glowMat };
