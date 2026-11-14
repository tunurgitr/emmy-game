// ==========================================================================
//  Emmy's Pet Pals 3D — every pet is built from round, squishy toy shapes.
//
//  makePet(speciesId, { look, baby, hat, shiny }) → pet
//    pet.root   — put it in the world (position / rotation.y)
//    pet.trick  — a group the yard spins / flips for tricks
//    pet.update(dt, t, speed, mode) — mode: idle · walk · eat · sleep · happy · love
//    pet.setHat(id) / pet.height (where hearts float) / pet.dispose()
//  thumb(speciesId, look) → a dataURL portrait for cards and the Pet Book.
//
//  Shares the cel-shaded + soft outline toon kit with Pizza Plus, but every
//  pet gets its own curved face sticker (big shiny eyes, blush, tiny mouth).
// ==========================================================================
import { THREE, part, ball, capsule, pill, torus, toon, blobShadow, canvasTex, dyn, mergeStatic, rnd, rrect } from "../pizza3d/toon.js";
import { SPECIES_BY_ID } from "./catalog.js";
export { THREE };

const RED = 0xff5a5f, GOLD = 0xffc21a, ORANGE = 0xff9a3c, PINK_IN = 0xffb3c8, DARK = 0x3a2a30;
const cone = (r, h, s = 14) => new THREE.ConeGeometry(r, h, s);

// --------------------------------------------------------------------------
//  Faces — painted on a canvas, wrapped round the front of the head
// --------------------------------------------------------------------------
const faceCache = new Map();
function heart(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.7, y - s * 1.3, x, y - s * 0.45); g.bezierCurveTo(x + s * 0.7, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9); g.fill(); }
export function faceTex(style, mood = "happy", closed = false) {
  const key = `${style}|${mood}|${closed}`; if (faceCache.has(key)) return faceCache.get(key);
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.lineCap = g.lineJoin = "round";
  const ex = 54, ey = 112, eye = "#2e1a14";
  if (style === "mask") { g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(128 - 40, 120, 62, 70, 0.2, 0, 7); g.ellipse(128 + 40, 120, 62, 70, -0.2, 0, 7); g.fill(); }
  if (style === "panda" || style === "sloth") { g.fillStyle = style === "panda" ? "#2f2a33" : "#6b5440"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * ex, ey + 8, style === "panda" ? 34 : 46, style === "panda" ? 42 : 26, s * (style === "panda" ? -0.5 : 0.25), 0, 7); g.fill(); } }
  g.fillStyle = "rgba(255,120,160,.5)"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 88, 156, 24, 14, 0, 0, 7); g.fill(); }
  const dark = style === "panda" || style === "sloth";
  g.fillStyle = eye; g.strokeStyle = dark ? "#fff7f0" : eye; g.lineWidth = 11;
  for (const s of [-1, 1]) {
    const x = 128 + s * ex;
    if (closed || mood === "sleep") { g.beginPath(); g.arc(x, ey - 4, 19, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); continue; }
    if (mood === "joy") { g.beginPath(); g.arc(x, ey + 12, 20, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); continue; }
    if (mood === "love") { g.fillStyle = "#ff4f86"; heart(g, x, ey + 4, 22); g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 9, ey - 6, 5, 0, 7); g.fill(); g.fillStyle = eye; continue; }
    if (dark) { g.fillStyle = "#fff7f0"; g.beginPath(); g.ellipse(x, ey, 24, 30, 0, 0, 7); g.fill(); g.fillStyle = eye; }
    g.beginPath(); g.ellipse(x, ey, 20, 26, 0, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 6, ey - 10, 8.5, 0, 7); g.fill(); g.beginPath(); g.arc(x + 7, ey + 8, 4, 0, 7); g.fill(); g.fillStyle = eye;
  }
  const open = mood === "joy" || mood === "love";
  g.strokeStyle = "#5a2a24"; g.fillStyle = "#5a2a24"; g.lineWidth = 7;
  const omega = (y) => { g.beginPath(); g.arc(128 - 11, y, 11, 0.1, Math.PI - 0.1); g.stroke(); g.beginPath(); g.arc(128 + 11, y, 11, 0.1, Math.PI - 0.1); g.stroke(); };
  const openMouth = (y) => { g.fillStyle = "#7a2a2a"; g.beginPath(); g.moveTo(108, y); g.quadraticCurveTo(128, y + 34, 148, y); g.closePath(); g.fill(); g.fillStyle = "#ff8aa0"; g.beginPath(); g.ellipse(128, y + 14, 9, 6, 0, 0, 7); g.fill(); };
  if (style === "nose" || style === "panda" || style === "sloth") { g.fillStyle = "#3a2420"; g.beginPath(); g.ellipse(128, 150, 15, 10, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(123, 147, 3.5, 0, 7); g.fill(); open ? openMouth(166) : omega(160); }
  else if (style === "cat") { g.fillStyle = "#ff7aa0"; g.beginPath(); g.moveTo(118, 146); g.lineTo(138, 146); g.lineTo(128, 157); g.closePath(); g.fill(); open ? openMouth(164) : omega(157);
    g.strokeStyle = "rgba(90,42,36,.55)"; g.lineWidth = 4; for (const s of [-1, 1]) for (const k of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 60, 160 + k * 4); g.lineTo(128 + s * 104, 152 + k * 12); g.stroke(); } }
  else if (style === "pig") { g.fillStyle = "#ff8fb0"; g.beginPath(); g.ellipse(128, 160, 32, 22, 0, 0, 7); g.fill(); g.fillStyle = "#d8587e"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 11, 160, 5, 8, 0, 0, 7); g.fill(); } if (open) openMouth(186); }
  else if (style === "frog") { g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 54, 0.35 * Math.PI, 0.65 * Math.PI); g.stroke(); if (open) openMouth(176); }
  // bird + mask styles: the beak is a real 3D beak
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; faceCache.set(key, t); return t;
}
// a slice of a sphere that hugs the head, so the face curves with it
function makeFace(r, style) {
  const geo = new THREE.SphereGeometry(r * 1.012, 24, 16, Math.PI / 2 - 0.78, 1.56, Math.PI / 2 - 0.7, 1.4);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: faceTex(style), transparent: true, alphaTest: 0.05, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  m.renderOrder = 2; m.raycast = () => {}; m.userData.face = true; return m;
}

// --------------------------------------------------------------------------
//  Special fur: rainbow stripes and a starry galaxy
// --------------------------------------------------------------------------
let rainbowT = null, galaxyT = null;
function rainbowTex() { return rainbowT || (rainbowT = canvasTex(64, 256, (g, w, h) => { const C = ["#ff8fb0", "#ffb36b", "#ffe066", "#8fe3a0", "#8fc8ff", "#b9a0ff", "#ff8fb0"]; C.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, (i * h) / 6.5, w, h / 6.5 + 1); }); }, 1)); }
function galaxyTex() { return galaxyT || (galaxyT = canvasTex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#5a4ad6"); gr.addColorStop(0.5, "#2f2a8a"); gr.addColorStop(1, "#7a3ccf"); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,${200 + Math.random() * 55},${0.5 + Math.random() * 0.5})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, Math.random() * 2.6 + 0.6, 0, 7); g.fill(); } }, 1)); }
let glowT = null;
export function glowTex() { return glowT || (glowT = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,250,220,.55)"); gr.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }, 1)); }
export function glowSprite(color = 0xffffff, s = 1, op = 0.8) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(s); sp.raycast = () => {}; return sp; }

// --------------------------------------------------------------------------
//  Hats & accessories (all sized for a head of radius 0.4)
// --------------------------------------------------------------------------
let stripeT = null;
const stripes = () => stripeT || (stripeT = canvasTex(64, 64, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ffd23f" : "#4aa8ff"; g.fillRect(0, i * 8, 64, 8); } g.fillStyle = "#ff86b3"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(8 + i * 12, 20 + (i % 2) * 24, 4, 0, 7); g.fill(); } }, 1));
export function makeHat(id) {
  const g = new THREE.Group();
  if (id === "bow") { for (const s of [-1, 1]) g.add(part(cone(0.1, 0.2, 12), 0xff6fae, { x: s * 0.1, rz: (s * Math.PI) / 2, sz: 0.5 })); g.add(part(ball(0.06, 10, 8), 0xff4f8e, {})); g.position.set(0.18, 0.02, 0.06); g.rotation.z = -0.4; }
  else if (id === "flowers") { const C = [0xff86b3, 0xffe066, 0xffffff, 0xc99cff]; for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; g.add(part(ball(0.065, 10, 8), C[i % 4], { x: Math.cos(a) * 0.26, z: Math.sin(a) * 0.26, ol: 0.6 })); } g.add(part(torus(0.26, 0.025), 0x5fbf5a, { rx: Math.PI / 2, ol: 0 })); g.position.y = -0.04; }
  else if (id === "party") { const c = new THREE.Mesh(cone(0.16, 0.4, 20), toon(0xffffff, { map: stripes() })); c.position.y = 0.2; g.add(c); g.add(part(ball(0.06, 10, 8), 0xff86b3, { y: 0.42 })); g.rotation.z = 0.2; }
  else if (id === "shades") { for (const s of [-1, 1]) g.add(part(pill(0.1, 0.1, 0.04, 0.015), 0x2a2238, { x: s * 0.13, rx: Math.PI / 2 })); g.add(part(capsule(0.015, 0.08), 0x2a2238, { rz: Math.PI / 2 })); g.userData.face = true; }
  else if (id === "beanie") { g.add(part(new THREE.SphereGeometry(0.33, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0xff5a5f, { y: -0.08 })); g.add(part(torus(0.31, 0.05), 0xfff4dc, { rx: Math.PI / 2, y: -0.08, ol: 0.6 })); g.add(part(ball(0.08, 12, 10), 0xfff4dc, { y: 0.27 })); }
  else if (id === "tophat") { g.add(part(pill(0.3, 0.3, 0.04, 0.015), 0x2a2238, {})); g.add(part(pill(0.18, 0.2, 0.32, 0.03), 0x2a2238, { y: 0.17 })); g.add(part(pill(0.205, 0.205, 0.06, 0.01), 0xff5a5f, { y: 0.06, ol: 0 })); }
  else if (id === "chef") { g.add(part(pill(0.22, 0.22, 0.14, 0.03), 0xffffff, { y: 0.04 })); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; g.add(part(ball(0.13, 12, 10), 0xffffff, { x: Math.cos(a) * 0.1, z: Math.sin(a) * 0.1, y: 0.2 })); } g.add(part(ball(0.14, 12, 10), 0xffffff, { y: 0.26 })); }
  else if (id === "crown") { g.add(part(pill(0.2, 0.18, 0.12, 0.02), GOLD, { emissive: 0x4a3000 })); for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; g.add(part(cone(0.05, 0.12, 8), GOLD, { x: Math.cos(a) * 0.17, z: Math.sin(a) * 0.17, y: 0.11, emissive: 0x4a3000, ol: 0.6 })); g.add(part(ball(0.03, 8, 6), i % 2 ? 0xff4f86 : 0x4aa8ff, { x: Math.cos(a) * 0.2, z: Math.sin(a) * 0.2, ol: 0 })); } g.position.y = 0.02; }
  return g;
}

// --------------------------------------------------------------------------
//  The pet builder
// --------------------------------------------------------------------------
export function makePet(spId, { look = 0, baby = false, hat = null, shiny = false } = {}) {
  const sp = SPECIES_BY_ID[spId] || SPECIES_BY_ID.puppy, X = new Set(sp.extras || []);
  const [mc, ac, bc] = sp.looks[look % sp.looks.length];
  const root = new THREE.Group(), trick = new THREE.Group(), body = new THREE.Group(); root.add(trick); trick.add(body);
  const legs = [], wings = [], ears = [], spin = []; let tail = null, fins = null;
  const fur = sp.tex === "rainbow" ? toon(0xffffff, { map: rainbowTex() }) : sp.tex === "galaxy" ? toon(0xffffff, { map: galaxyTex(), emissive: 0x1a1450 }) : X.has("gold") ? toon(mc, { emissive: 0x5a3a00 }) : X.has("glow") ? toon(mc, { emissive: 0x2a2010 }) : null;
  const M = (o = {}) => ({ ...o, mat: fur });
  const plan = sp.plan, floaty = plan === "float" || plan === "whale";
  let HR = 0.4, head = new THREE.Group(), torso;

  // ---- body plans --------------------------------------------------------
  if (plan === "quad") {
    torso = part(ball(0.4, 24, 18), mc, M({ y: 0.5, sy: 0.85, sz: 1.12 })); body.add(torso);
    body.add(part(ball(0.3, 18, 14), bc, { ol: 0, y: 0.45, z: 0.2, sx: 0.92, sy: 0.85, sz: 0.8 }));
    const lc = sp.id === "panda" || sp.id === "redpanda" ? ac : mc;
    for (const [x, z] of [[-0.2, 0.22], [0.2, 0.22], [-0.2, -0.22], [0.2, -0.22]]) { const l = new THREE.Group(); l.position.set(x, 0.3, z); l.add(part(capsule(0.1, 0.12), lc, lc === mc ? M({ y: -0.13 }) : { y: -0.13 })); legs.push(dyn(l)); body.add(l); }
    if (sp.neck) { body.add(part(capsule(0.17, 0.5), mc, M({ y: 0.95, z: 0.34, rx: 0.15 }))); head.position.set(0, 1.42, 0.42); HR = 0.34; }
    else head.position.set(0, 1.0, 0.3);
    tail = new THREE.Group(); tail.position.set(0, 0.6, -0.46);
  } else if (plan === "bird") {
    torso = part(ball(0.36, 22, 16), mc, M({ y: 0.48, sz: 1.15 })); body.add(torso);
    body.add(part(ball(0.27, 16, 12), bc, { ol: 0, y: 0.43, z: 0.17, sy: 0.9, sz: 0.8 }));
    HR = 0.31; head.position.set(0, 0.95, 0.12);
    for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.33, 0.56, 0); w.add(part(ball(0.17, 12, 10), X.has("flippers") ? ac : ac, fur && !X.has("gold") ? M({ y: -0.06, sx: 0.32, sy: 0.85, sz: 1.05 }) : { y: -0.06, sx: 0.32, sy: 0.85, sz: 1.05, emissive: X.has("gold") ? 0x5a3a00 : 0 })); wings.push(dyn(w)); body.add(w); }
    for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.12, 0.2, 0.02); l.add(part(capsule(0.03, 0.14), ORANGE, { y: -0.1 })); l.add(part(ball(0.06, 10, 8), ORANGE, { y: -0.19, z: 0.04, sy: 0.4, sz: 1.5 }));
      if (X.has("boots")) { l.add(part(pill(0.075, 0.07, 0.15, 0.03), 0xffd23f, { y: -0.13 })); l.add(part(ball(0.075, 10, 8), 0xffd23f, { y: -0.19, z: 0.05, sy: 0.5, sz: 1.5 })); }
      legs.push(dyn(l)); body.add(l); }
    tail = new THREE.Group(); tail.position.set(0, 0.6, -0.36);
  } else if (plan === "float") {
    torso = part(ball(0.34, 22, 16), mc, M({ y: 0.5, sz: 1.05 })); body.add(torso);
    body.add(part(ball(0.25, 16, 12), bc, { ol: 0, y: 0.46, z: 0.15, sy: 0.9, sz: 0.8 }));
    head.position.set(0, 0.98, 0.12); HR = 0.38;
    tail = new THREE.Group(); tail.position.set(0, 0.42, -0.3);
  } else { // whale
    torso = part(ball(0.55, 26, 18), mc, M({ y: 0.75, sy: 0.82, sz: 1.3 })); body.add(torso);
    body.add(part(ball(0.42, 18, 14), bc, { ol: 0, y: 0.6, z: 0.22, sy: 0.6, sz: 1.05 }));
    for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(s * 0.5, 0.58, 0.18); f.add(part(ball(0.16, 12, 10), ac, { x: s * 0.1, sx: 1.4, sy: 0.25, sz: 0.8 })); wings.push(dyn(f)); body.add(f); }
    tail = new THREE.Group(); tail.position.set(0, 0.8, -0.68);
    for (const s of [-1, 1]) tail.add(part(ball(0.2, 12, 10), ac, { x: s * 0.17, z: -0.12, sx: 1.2, sy: 0.2, sz: 0.65, ry: s * 0.4 }));
    tail.add(part(capsule(0.12, 0.2), mc, M({ rx: Math.PI / 2, z: 0.05 })));
  }

  // ---- head + face ---------------------------------------------------------
  if (plan !== "whale") {
    head.add(part(ball(HR, 26, 20), mc, M()));
    const f = makeFace(HR, sp.face); head.add(f); head.userData.faceMesh = f;
    body.add(dyn(head));
  } else {
    const f = makeFace(0.55, sp.face); f.position.copy(torso.position); f.scale.copy(torso.scale); body.add(f); head.userData.faceMesh = f;
    head.position.set(0, 1.1, 0.2); body.add(dyn(head)); HR = 0.36;
  }
  const face = head.userData.faceMesh;
  const faceOn = { open: faceTex(sp.face, "happy"), shut: faceTex(sp.face, "happy", true) };

  // ---- ears --------------------------------------------------------------------
  const E = (o) => { const e = new THREE.Group(); e.add(o); ears.push(dyn(e)); head.add(e); return e; };
  for (const s of [-1, 1]) {
    if (sp.ear === "floppy") { const e = E(part(ball(0.15, 12, 10), ac, { y: -0.12, sx: 0.55, sy: 1.25, sz: 0.75 })); e.position.set(s * HR * 0.86, HR * 0.38, -0.02); e.rotation.z = s * 0.25; }
    else if (sp.ear === "pointy") { const g = new THREE.Group(); g.add(part(cone(0.14, 0.28), mc, M({ y: 0.12 }))); g.add(part(cone(0.08, 0.17, 10), PINK_IN, { ol: 0, y: 0.09, z: 0.06 })); const e = E(g); e.position.set(s * HR * 0.55, HR * 0.7, -0.02); e.rotation.z = -s * 0.38; }
    else if (sp.ear === "long") { const g = new THREE.Group(); g.add(part(capsule(0.085, 0.36), mc, M({ y: 0.22, sz: 0.6 }))); g.add(part(capsule(0.045, 0.28), PINK_IN, { ol: 0, y: 0.22, z: 0.04, sz: 0.5 })); const e = E(g); e.position.set(s * 0.14, HR * 0.78, 0); e.rotation.z = -s * 0.16; }
    else if (sp.ear === "round" || sp.ear === "tiny") { const r = sp.ear === "round" ? 0.12 : 0.075; const e = E(part(ball(r, 12, 10), sp.ear === "round" ? ac : mc, sp.ear === "round" ? { sz: 0.55 } : M({ sz: 0.6 }))); e.position.set(s * HR * 0.66, HR * 0.72, -0.02); }
    else if (sp.ear === "llama") { const e = E(part(capsule(0.055, 0.16), mc, M({ y: 0.08 }))); e.position.set(s * 0.17, HR * 0.8, -0.04); e.rotation.z = -s * 0.25; }
    else if (sp.ear === "horns") { const e = E(part(cone(0.06, 0.18, 10), ac, { y: 0.08 })); e.position.set(s * 0.15, HR * 0.85, -0.06); e.rotation.set(-0.3, 0, -s * 0.25); }
    else if (sp.ear === "antennae") { const g = new THREE.Group(); g.add(part(capsule(0.016, 0.3), DARK, { y: 0.15, ol: 0.5 })); g.add(part(ball(0.05, 10, 8), ac, { y: 0.33 })); const e = E(g); e.position.set(s * 0.12, HR * 0.86, 0.02); e.rotation.set(0.25, 0, -s * 0.35); }
  }

  // ---- tails ---------------------------------------------------------------------
  if (tail && plan !== "whale") {
    const T = sp.tail;
    if (T === "wag") tail.add(part(capsule(0.06, 0.22), mc, M({ y: 0.12 }))), (tail.rotation.x = -0.6);
    else if (T === "long") { tail.add(part(capsule(0.045, 0.5), mc, M({ y: 0.25 }))); tail.add(part(ball(0.06, 10, 8), ac, { y: 0.52 })); tail.rotation.x = -0.9; }
    else if (T === "puff") tail.add(part(ball(0.12, 12, 10), sp.id === "cloudpuppy" ? 0xffffff : bc, { z: -0.04 }));
    else if (T === "curly") tail.add(part(torus(0.07, 0.025), mc, { ry: Math.PI / 2, y: 0.05 }));
    else if (T === "fluffy") { tail.add(part(ball(0.17, 14, 12), mc, M({ y: 0.12, z: -0.12, sx: 0.8, sy: 0.85, sz: 1.6, rx: -0.6 }))); tail.add(part(ball(0.11, 12, 10), sp.id === "redpanda" ? ac : 0xffffff, { y: 0.32, z: -0.32 })); }
    else if (T === "flat") tail.add(part(capsule(0.08, 0.28), ac, { y: 0.0, z: -0.18, rx: -1.3, sx: 1.3, sz: 0.45 }));
    else if (T === "dragon") { tail.add(part(cone(0.12, 0.55, 14), mc, M({ z: -0.24, y: -0.12, rx: -Math.PI / 2 - 0.35 }))); tail.add(part(cone(0.08, 0.14, 4), ac, { z: -0.52, y: -0.22, rx: -Math.PI / 2 })); }
    else if (T === "mane") { [0xff9ec7, 0xffd23f, 0x8fe3a0, 0x8fb8ff, 0xc99cff].forEach((c, i) => tail.add(part(ball(0.09, 10, 8), c, { y: -i * 0.07, z: -0.05 - i * 0.05, ol: 0.6 }))); }
    else if (T === "fan") { for (let i = -1; i <= 1; i++) tail.add(part(ball(0.11, 10, 8), i ? ac : mc, i ? { x: i * 0.09, y: 0.1, rz: -i * 0.4, rx: -0.6, sx: 0.5, sy: 1.4, emissive: X.has("gold") ? 0x5a3a00 : 0 } : M({ y: 0.12, rx: -0.6, sx: 0.5, sy: 1.5 }))); }
    else if (T === "stub") tail.add(part(ball(0.09, 10, 8), ac, { sy: 0.5, sz: 1.3, z: -0.03 }));
    else if (T === "flame") { [[ORANGE, 0, 0.35], [GOLD, -0.12, 0.26], [GOLD, 0.12, 0.26], [RED, 0, 0.2]].forEach(([c, x, h], i) => tail.add(part(cone(0.07, h, 10), c, { x, y: h / 2, z: -0.05 - i * 0.02, rx: -0.7, emissive: 0x6a2a00, ol: 0.6 }))); }
    else if (T === "fishtail") { tail.add(part(cone(0.2, 0.4, 16), ac, { y: -0.12, z: -0.05, rx: Math.PI - 0.5 })); for (const s of [-1, 1]) tail.add(part(ball(0.13, 12, 10), ac, { x: s * 0.12, y: -0.38, z: -0.18, sx: 1.2, sy: 0.25, sz: 0.7, rz: s * 0.5 })); }
    if (tail.children.length) body.add(dyn(tail)); else tail = null;
  } else if (tail) body.add(dyn(tail));

  // ---- extras (horns, wings, halos and other fancy bits) ---------------------------
  const top = HR * 0.92;
  if (plan === "bird") {
    if (X.has("duckbill")) head.add(part(ball(0.1, 12, 10), ORANGE, { y: -0.06, z: HR * 0.95, sx: 1.2, sy: 0.35, sz: 1.1 }));
    else head.add(part(cone(0.065, 0.15, 10), GOLD, { rx: Math.PI / 2, y: -0.06, z: HR + 0.04 }));
  }
  if (X.has("comb") && !X.has("afro")) { for (let i = 0; i < 3; i++) head.add(part(ball(0.06, 10, 8), RED, { y: top + (i === 1 ? 0.05 : 0.02), z: (i - 1) * 0.07, sx: 0.6, ol: 0.6 })); head.add(part(ball(0.04, 8, 6), RED, { y: -0.17, z: HR * 0.8, sy: 1.4, ol: 0.5 })); }
  if (X.has("afro")) { head.add(part(ball(HR * 0.82, 16, 12), 0xff6fae, { y: HR * 0.62, z: -0.08 })); }
  if (X.has("shades")) { const s = makeHat("shades"); s.scale.setScalar(HR / 0.4); s.position.set(0, HR * 0.1, HR * 0.98); head.add(s); }
  if (X.has("crest")) [[ORANGE, 0, 0.3], [GOLD, -0.08, 0.22], [RED, 0.08, 0.22]].forEach(([c, x, h]) => head.add(part(cone(0.06, h, 10), c, { x, y: top + h / 2 - 0.04, z: -0.04, rx: -0.3, emissive: 0x6a2a00, ol: 0.6 })));
  if (X.has("horn")) head.add(part(cone(0.06, 0.34, 12), GOLD, { y: top + 0.08, z: HR * 0.35, rx: 0.45, emissive: 0x5a3a00 }));
  if (X.has("mane")) [0xff9ec7, 0xffd23f, 0x8fe3a0, 0x8fb8ff, 0xc99cff].forEach((c, i) => head.add(part(ball(0.1, 10, 8), c, { y: top - i * 0.12 + 0.04, z: -HR * 0.35 - i * 0.07, ol: 0.6 })));
  if (X.has("eyebumps")) for (const s of [-1, 1]) head.add(part(ball(0.12, 12, 10), mc, M({ x: s * 0.17, y: top - 0.04, z: 0.06 })));
  if (X.has("cheeks")) for (const s of [-1, 1]) head.add(part(ball(0.12, 12, 10), bc, { x: s * HR * 0.72, y: -HR * 0.3, z: HR * 0.42, sz: 0.7, ol: 0.6 }));
  if (X.has("gills")) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) head.add(part(capsule(0.03, 0.16), ac, { x: s * (HR + 0.04), y: 0.1 - i * 0.1, z: -0.04, rz: -s * (0.9 - i * 0.45), ol: 0.6 }));
  if (X.has("orange")) { head.add(part(ball(0.13, 14, 12), ORANGE, { y: top + 0.08 })); head.add(part(ball(0.05, 8, 6), 0x5fbf5a, { y: top + 0.21, x: 0.04, sx: 1.6, sy: 0.4, ol: 0.5 })); }
  if (X.has("helmet")) { const h = new THREE.Mesh(ball(HR * 1.42, 24, 18), new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: 0.22, depthWrite: false })); h.raycast = () => {}; h.position.y = 0.06; head.add(h); head.add(part(torus(HR * 1.05, 0.05), 0xd8dcef, { rx: Math.PI / 2, y: -HR * 0.85 })); }
  if (X.has("spikes")) for (let i = 0; i < 16; i++) { const a = (i % 5) / 4 - 0.5, b = Math.floor(i / 5) / 3; const p = new THREE.Vector3(a * 0.75, 0.85 - b * 0.12, 0.15 - b * 0.42); const c = part(cone(0.07, 0.22, 8), ac, { x: p.x, y: p.y, z: p.z, ol: 0.6 }); c.lookAt(p.x * 2, p.y + 0.6, p.z - 0.4); c.rotateX(Math.PI / 2); body.add(c); }
  if (X.has("backspikes")) for (let i = 0; i < 4; i++) body.add(part(cone(0.07, 0.16, 8), ac, { y: 0.85 - i * 0.04, z: 0.2 - i * 0.18, rx: -0.4, ol: 0.6 }));
  if (X.has("wings")) for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.3, plan === "bird" ? 0.66 : 0.78, -0.05); for (let i = 0; i < 3; i++) w.add(part(ball(0.13, 10, 8), 0xffffff, { x: s * (0.12 + i * 0.1), y: 0.1 - i * 0.03, z: -i * 0.04, sx: 1.3, sy: 0.45 - i * 0.08, sz: 0.6, rz: s * 0.4, emissive: 0x202020 })); wings.push(dyn(w)); body.add(w); }
  if (X.has("batwings")) for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.25, 0.8, -0.08); w.add(part(ball(0.2, 12, 10), ac, { x: s * 0.2, y: 0.08, sx: 1.2, sy: 0.7, sz: 0.14, rz: s * 0.5, ry: s * 0.3 })); wings.push(dyn(w)); body.add(w); }
  if (X.has("mothwings")) for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.18, 0.6, -0.2); w.add(part(ball(0.3, 14, 10), ac, { x: s * 0.28, y: 0.18, sx: 1.1, sy: 1, sz: 0.12, ry: s * 0.4 })); w.add(part(ball(0.2, 12, 8), mc, { x: s * 0.24, y: -0.18, sx: 1, sy: 0.9, sz: 0.12, ry: s * 0.4 })); w.add(part(ball(0.08, 10, 8), 0xffffff, { x: s * 0.32, y: 0.2, z: 0.05, sz: 0.3, ol: 0.4 })); wings.push(dyn(w)); body.add(w); }
  if (X.has("fluff")) for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; body.add(part(ball(0.1, 10, 8), 0xffffff, { x: Math.cos(a) * 0.24, z: Math.sin(a) * 0.2 + 0.05, y: 0.74, ol: 0.5 })); }
  if (X.has("cloud")) for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; body.add(part(ball(0.16, 12, 10), 0xffffff, { x: Math.cos(a) * 0.36, z: Math.sin(a) * 0.42, y: 0.5 + (i % 3) * 0.08, ol: 0.6 })); }
  if (X.has("starspots")) for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 0.4 + (i % 3) * 0.12; const sp2 = part(ball(0.035, 8, 6), 0xfff3a0, { ol: 0, emissive: 0xfff3a0, x: Math.cos(a) * 0.38, y: plan === "whale" ? y + 0.25 : y + 0.05, z: Math.sin(a) * 0.4 }); body.add(sp2); }
  if (X.has("tusk")) { const t = part(cone(0.045, 0.6, 12), 0xfff8e0, { emissive: 0x2a2010 }); t.position.set(0, 0.95, 0.88); t.rotation.x = 1.1; body.add(t); }
  let halo = null, rays = null, aura = null;
  if (X.has("halo")) { halo = dyn(new THREE.Group()); halo.add(part(torus(0.17, 0.035), GOLD, { rx: Math.PI / 2, emissive: 0x8a6a00, ol: 0.5 })); halo.position.y = top + 0.26; head.add(halo); }
  if (X.has("sunrays")) { rays = dyn(new THREE.Group()); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; rays.add(part(cone(0.06, 0.16, 8), GOLD, { x: Math.cos(a) * (HR + 0.14), y: Math.sin(a) * (HR + 0.14), rz: a - Math.PI / 2, emissive: 0x6a4a00, ol: 0.5 })); } rays.position.z = -0.12; head.add(rays); }
  if (X.has("glow") || shiny) { aura = glowSprite(shiny ? 0xfff0a8 : 0xfff6dc, 2.2, shiny ? 0.55 : 0.4); aura.position.y = 0.7; body.add(aura); }
  const sparkles = [];
  if (shiny) for (let i = 0; i < 4; i++) { const s = glowSprite(0xffffff, 0.22, 1); sparkles.push(s); body.add(s); }

  // ---- hat slot ----------------------------------------------------------------------
  const hatSlot = dyn(new THREE.Group()); head.add(hatSlot);
  let hatObj = null;
  function setHat(id) {
    if (hatObj) { hatSlot.remove(hatObj); hatObj = null; } if (!id) return;
    hatObj = makeHat(id); const k = HR / 0.4;
    if (hatObj.userData.face) { hatObj.position.set(0, HR * 0.1, HR * 0.98 + 0.01); hatObj.scale.setScalar(k); }
    else { hatObj.position.y += top - 0.02 + (X.has("afro") ? HR * 0.7 : X.has("comb") ? 0.06 : 0); hatObj.position.multiplyScalar(1); hatObj.scale.setScalar(k * (X.has("helmet") ? 0.9 : 1)); if (X.has("helmet")) hatObj.position.y += 0.1; }
    hatSlot.add(hatObj);
  }
  setHat(hat);

  root.add(blobShadow(plan === "whale" ? 0.75 : 0.5, 0.25));
  mergeStatic(body);

  // ---- babies are small with big heads -------------------------------------------------
  const scale = baby ? 0.62 : 1; root.scale.setScalar(scale); if (baby) head.scale.setScalar(1.2);
  const height = (plan === "whale" ? 1.45 : head.position.y + HR + (sp.ear === "long" ? 0.45 : 0.25)) * scale + (floaty ? 0.3 : 0);

  // ---- animation --------------------------------------------------------------------------
  let ph = rnd(0, 6), blinkT = rnd(1, 4), mood = "happy", wagT = 0;
  const headY = head.position.y, headRX = 0;
  function setMood(m) { if (m === mood) return; mood = m; faceOn.open = faceTex(sp.face, m); faceOn.shut = faceTex(sp.face, m, true); face.material.map = faceOn.open; }
  function update(dt, t, speed = 0, mode = "idle") {
    const walk = Math.min(1, speed);
    ph += dt * (3 + speed * 5);
    // legs + hop
    const sw = Math.sin(ph * 1.6) * 0.55 * walk;
    if (plan === "quad") legs.forEach((l, i) => (l.rotation.x = (i === 0 || i === 3 ? sw : -sw)));
    else if (plan === "bird") legs.forEach((l, i) => (l.rotation.x = i ? sw : -sw));
    let by = Math.abs(Math.sin(ph * 1.6)) * 0.07 * walk, sq = 1;
    if (mode === "happy") { const h = Math.abs(Math.sin(t * 9)); by += h * 0.22; sq = 1 + (1 - h) * 0.08; }
    if (mode === "love") by += Math.abs(Math.sin(t * 4)) * 0.06;
    if (floaty) by += 0.3 + Math.sin(t * 1.8 + ph * 0.1) * 0.08;
    body.position.y = by; body.scale.set(1 / Math.sqrt(sq), mode === "sleep" ? 0.88 : sq, 1 / Math.sqrt(sq));
    // breathing
    if (mode === "idle" || mode === "sleep") body.scale.y *= 1 + Math.sin(t * (mode === "sleep" ? 1.6 : 2.4) + ph) * 0.02;
    // head
    let hx = 0, hz = Math.sin(t * 0.7 + ph) * 0.06;
    if (mode === "eat") hx = 0.35 + Math.max(0, Math.sin(t * 12)) * 0.25;
    else if (mode === "sleep") { hx = 0.3; hz = 0.15; }
    else if (mode === "love") hz = Math.sin(t * 3) * 0.18;
    else if (mode === "happy") hz = Math.sin(t * 8) * 0.12;
    head.rotation.x += (hx - head.rotation.x) * Math.min(1, dt * 10); head.rotation.z += (hz - head.rotation.z) * Math.min(1, dt * 8);
    head.position.y = headY + (mode === "sleep" ? -0.12 : 0);
    // tail wag
    wagT += dt * (mode === "happy" || mode === "love" ? 18 : walk > 0.1 ? 9 : 3);
    if (tail) { if (plan === "whale") tail.rotation.x = Math.sin(wagT * 0.4) * 0.25; else tail.rotation.y = Math.sin(wagT) * (mode === "happy" || mode === "love" ? 0.6 : 0.25); }
    // ears: a little twitch
    ears.forEach((e, i) => (e.rotation.x = Math.sin(t * 2.2 + i) * 0.06 + (mode === "happy" ? Math.sin(t * 14 + i) * 0.12 : 0)));
    // wings + fins
    const flap = mode === "happy" ? Math.sin(t * 26) * 0.6 + 0.5 : floaty ? Math.sin(t * 3) * 0.25 : Math.sin(t * 1.8 + ph) * 0.06;
    wings.forEach((w, i) => (w.rotation.z = (i % 2 ? -1 : 1) * flap * (X.has("mothwings") ? 0.6 : 1)));
    if (halo) halo.position.y = top + 0.26 + Math.sin(t * 2) * 0.03, (halo.rotation.y = t);
    if (rays) rays.rotation.z = t * 0.5;
    if (aura) aura.material.opacity = (shiny ? 0.45 : 0.32) + Math.sin(t * 2.5) * 0.12;
    sparkles.forEach((s, i) => { const a = t * 1.4 + (i * Math.PI) / 2; s.position.set(Math.cos(a) * 0.65, 0.6 + Math.sin(t * 2 + i) * 0.35, Math.sin(a) * 0.65); s.material.opacity = 0.5 + Math.sin(t * 6 + i) * 0.5; });
    // blink
    if (mode !== "sleep") { blinkT -= dt; if (blinkT < 0) { face.material.map = faceOn.shut; if (blinkT < -0.13) { face.material.map = faceOn.open; blinkT = rnd(2, 5); } } }
  }
  function dispose() { root.traverse((o) => { if (o.userData.face && o.geometry) o.geometry.dispose(); if (o.material && o.material.isSpriteMaterial) o.material.dispose(); }); }
  return { root, trick, body, head, sp, update, setMood, setHat, height, HR, floaty, baby, dispose };
}

// --------------------------------------------------------------------------
//  Little portraits for the cards (one tiny renderer, cached per look)
// --------------------------------------------------------------------------
let tR = null, tScene = null, tCam = null; const thumbs = new Map();
export function thumb(spId, look = 0, size = 160) {
  const key = `${spId}|${look}|${size}`; if (thumbs.has(key)) return thumbs.get(key);
  try {
    if (!tR) { const c = document.createElement("canvas"); tR = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true }); tR.outputColorSpace = THREE.SRGBColorSpace; tScene = new THREE.Scene(); tScene.add(new THREE.HemisphereLight(0xfff3e0, 0xffc7a8, 1.3)); const d = new THREE.DirectionalLight(0xfff6e8, 2.2); d.position.set(3, 6, 6); tScene.add(d); tCam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); }
    tR.setSize(size, size, false); tR.setPixelRatio(1); tR.setClearColor(0x000000, 0);
    const p = makePet(spId, { look }); p.update(0, 0.4, 0, "idle"); tScene.add(p.root);
    const box = new THREE.Box3().setFromObject(p.body), c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() * 0.5;
    tCam.position.set(c.x + r * 1.1, c.y + r * 0.7, c.z + r * 3.4); tCam.lookAt(c.x, c.y - r * 0.05, c.z); tR.render(tScene, tCam);
    const url = tR.domElement.toDataURL("image/png"); tScene.remove(p.root); p.dispose(); thumbs.set(key, url); return url;
  } catch { return null; }
}
