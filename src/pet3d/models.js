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
import { THREE, part, ball, capsule, pill, torus, rbox, toon, blobShadow, canvasTex, dyn, mergeStatic, rnd, rrect } from "../pizza3d/toon.js";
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
  if (style === "raccoon") { g.fillStyle = "#3a3440"; g.beginPath(); g.ellipse(128, ey + 4, 104, 34, 0, 0, 7); g.fill(); }
  if (style === "owl") { for (const s of [-1, 1]) { g.fillStyle = "#fff8ee"; g.beginPath(); g.arc(128 + s * 50, ey + 6, 46, 0, 7); g.fill(); g.strokeStyle = "rgba(160,110,70,.6)"; g.lineWidth = 6; g.stroke(); } }
  g.fillStyle = "rgba(255,120,160,.5)"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 88, 156, 24, 14, 0, 0, 7); g.fill(); }
  const dark = style === "panda" || style === "sloth" || style === "raccoon";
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
  if (style === "plain") { open ? openMouth(150) : (g.beginPath(), g.arc(128, 142, 14, 0.15 * Math.PI, 0.85 * Math.PI), g.stroke()); }
  else if (style === "nose" || style === "panda" || style === "sloth" || style === "raccoon") { g.fillStyle = "#3a2420"; g.beginPath(); g.ellipse(128, 150, 15, 10, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(123, 147, 3.5, 0, 7); g.fill(); open ? openMouth(166) : omega(160); }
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
// patterned fur painted from a pet's own two colors: stripes, bands, spots, hearts, candy swirls, diamond facets
const patCache = new Map();
const hex = (c) => "#" + c.toString(16).padStart(6, "0");
function patternTex(kind, mc, ac) {
  const key = `${kind}|${mc}|${ac}`; if (patCache.has(key)) return patCache.get(key);
  const t = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = hex(mc); g.fillRect(0, 0, w, h); g.fillStyle = hex(ac);
    if (kind === "stripes") for (let i = 0; i < 9; i++) { const x = (i / 9) * w; g.beginPath(); g.moveTo(x, h * 0.12); g.quadraticCurveTo(x + 14, h * 0.5, x - 4, h * 0.88); g.lineTo(x + 9, h * 0.88); g.quadraticCurveTo(x + 24, h * 0.5, x + 9, h * 0.12); g.fill(); }
    else if (kind === "bands") for (let i = 0; i < 4; i++) g.fillRect(0, h * (0.2 + i * 0.2), w, h * 0.09);
    else if (kind === "spots") { let s = 7; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(R() * w, h * 0.1 + R() * h * 0.8, 8 + R() * 12, 7 + R() * 10, R() * 3, 0, 7); g.fill(); } }
    else if (kind === "hearts") { g.fillStyle = hex(ac); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) heart(g, (i + (j % 2) * 0.5) * (w / 6) + 10, 40 + j * 56, 11); }
    else if (kind === "candy") { const C = ["#ff9ec7", "#ffffff", "#9fe3ff", "#ffffff", "#fff0a0", "#ffffff"]; for (let i = -8; i < 16; i++) { g.fillStyle = C[(i + 24) % 6]; g.beginPath(); g.moveTo(i * 24, 0); g.lineTo(i * 24 + 24, 0); g.lineTo(i * 24 + 24 + 120, h); g.lineTo(i * 24 + 120, h); g.fill(); } }
    else if (kind === "diamond") { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, "#e8fbff"); gr.addColorStop(0.5, hex(ac)); gr.addColorStop(1, "#ffffff"); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 16, h / 2); g.lineTo(i * 32, h); g.moveTo(0, i * 32); g.lineTo(w, i * 32 + 10); g.stroke(); } g.fillStyle = "rgba(255,255,255,.95)"; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 2.5, 0, 7); g.fill(); } }
  }, 1);
  patCache.set(key, t); return t;
}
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
  else if (id === "wizard") { g.add(part(pill(0.34, 0.34, 0.04, 0.015), 0x6a4ad6, {})); const c = part(cone(0.2, 0.55, 20), 0x7a5ae6, { y: 0.29, rz: 0.12 }); g.add(c); for (const [x, y] of [[0.06, 0.2], [-0.07, 0.34], [0.03, 0.45]]) g.add(part(ball(0.03, 8, 6), 0xffe066, { x, y, z: 0.13 - y * 0.15, ol: 0, emissive: 0x806000 })); }
  else if (id === "sunhat") { g.add(part(pill(0.46, 0.46, 0.035, 0.015), 0xf6dca0, {})); g.add(part(pill(0.21, 0.23, 0.18, 0.06), 0xf6dca0, { y: 0.09 })); g.add(part(pill(0.235, 0.235, 0.05, 0.01), 0xff86b3, { y: 0.04, ol: 0 })); g.add(part(ball(0.06, 10, 8), 0xffe066, { x: 0.22, y: 0.07, z: 0.08, ol: 0.5 })); }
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
  const legs = [], wings = [], ears = [], segs = [], wigglers = []; let tail = null, cape = null;
  const fur = sp.tex === "rainbow" ? toon(0xffffff, { map: rainbowTex() }) : sp.tex === "galaxy" ? toon(0xffffff, { map: galaxyTex(), emissive: 0x1a1450 })
    : sp.tex ? toon(0xffffff, { map: patternTex(sp.tex, mc, ac), emissive: sp.tex === "diamond" ? 0x203040 : X.has("glow") ? 0x2a2010 : 0 })
    : X.has("gold") ? toon(mc, { emissive: 0x5a3a00 }) : X.has("glow") ? toon(mc, { emissive: 0x2a2010 }) : null;
  const M = (o = {}) => ({ ...o, mat: fur });
  const plan = sp.plan, floaty = plan === "float" || plan === "whale", lift = X.has("longlegs") ? 0.3 : 0;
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
    if (X.has("birdneck")) { HR = 0.27; head.position.set(0, 1.28, 0.22); body.add(part(capsule(0.1, 0.42), sp.head || mc, { y: 0.98, z: 0.16, rx: 0.15 })); }
    for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.33, 0.56, 0); w.add(part(ball(0.17, 12, 10), X.has("flippers") ? ac : ac, fur && !X.has("gold") ? M({ y: -0.06, sx: 0.32, sy: 0.85, sz: 1.05 }) : { y: -0.06, sx: 0.32, sy: 0.85, sz: 1.05, emissive: X.has("gold") ? 0x5a3a00 : 0 })); wings.push(dyn(w)); body.add(w); }
    for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.12, 0.2, 0.02); l.add(part(capsule(0.03, 0.14 + lift), lift ? (sp.id === "flamingo" ? 0xff86b3 : 0x8a8a9e) : ORANGE, { y: -0.1 - lift / 2 })); l.add(part(ball(0.06, 10, 8), lift ? (sp.id === "flamingo" ? 0xff86b3 : 0x8a8a9e) : ORANGE, { y: -0.19 - lift, z: 0.04, sy: 0.4, sz: 1.5 }));
      if (X.has("boots")) { l.add(part(pill(0.075, 0.07, 0.15, 0.03), 0xffd23f, { y: -0.13 })); l.add(part(ball(0.075, 10, 8), 0xffd23f, { y: -0.19, z: 0.05, sy: 0.5, sz: 1.5 })); }
      legs.push(dyn(l)); body.add(l); }
    tail = new THREE.Group(); tail.position.set(0, 0.6, -0.36);
  } else if (plan === "float") {
    torso = part(ball(0.34, 22, 16), mc, M({ y: 0.5, sz: 1.05 })); body.add(torso);
    body.add(part(ball(0.25, 16, 12), bc, { ol: 0, y: 0.46, z: 0.15, sy: 0.9, sz: 0.8 }));
    head.position.set(0, 0.98, 0.12); HR = 0.38;
    tail = new THREE.Group(); tail.position.set(0, 0.42, -0.3);
  } else if (plan === "blob") { // one big jiggly ball — the face goes right on it
    torso = part(ball(0.45, 26, 18), mc, M({ y: 0.42, sy: 0.88 })); body.add(torso);
    head.position.set(0, 0.8, 0); HR = 0.34;
  } else if (plan === "worm") { // a wiggly line of round segments with teeny feet
    head.position.set(0, 0.55, 0.42); HR = 0.32;
    for (let i = 0; i < 4; i++) { const s = new THREE.Group(); s.position.set(0, 0, 0.12 - i * 0.3); s.add(part(ball(0.25 - i * 0.025, 16, 12), i % 2 ? ac : mc, i % 2 ? { y: 0.3 } : M({ y: 0.3 }))); for (const k of [-1, 1]) s.add(part(ball(0.05, 8, 6), ac, { x: k * 0.14, y: 0.06, ol: 0.5 })); segs.push(dyn(s)); body.add(s); }
    torso = segs[0].children[0];
  } else { // whale
    torso = part(ball(0.55, 26, 18), mc, M({ y: 0.75, sy: 0.82, sz: 1.3 })); body.add(torso);
    body.add(part(ball(0.42, 18, 14), bc, { ol: 0, y: 0.6, z: 0.22, sy: 0.6, sz: 1.05 }));
    for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(s * 0.5, 0.58, 0.18); f.add(part(ball(0.16, 12, 10), ac, { x: s * 0.1, sx: 1.4, sy: 0.25, sz: 0.8 })); wings.push(dyn(f)); body.add(f); }
    tail = new THREE.Group(); tail.position.set(0, 0.8, -0.68);
    for (const s of [-1, 1]) tail.add(part(ball(0.2, 12, 10), ac, { x: s * 0.17, z: -0.12, sx: 1.2, sy: 0.2, sz: 0.65, ry: s * 0.4 }));
    tail.add(part(capsule(0.12, 0.2), mc, M({ rx: Math.PI / 2, z: 0.05 })));
  }

  // ---- head + face ---------------------------------------------------------
  if (plan !== "whale" && plan !== "blob") {
    head.add(part(ball(HR, 26, 20), sp.head || mc, sp.head ? {} : M()));
    const f = makeFace(HR, sp.face); head.add(f); head.userData.faceMesh = f;
    body.add(dyn(head));
  } else {
    const f = makeFace(plan === "blob" ? 0.45 : 0.55, sp.face); f.position.copy(torso.position); f.scale.copy(torso.scale); body.add(f); head.userData.faceMesh = f;
    if (plan === "blob") { head.position.set(0, 0.5, 0); HR = 0.34; } else { head.position.set(0, 1.1, 0.2); HR = 0.36; }
    body.add(dyn(head));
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
    else if (sp.ear === "big") { const g = new THREE.Group(); g.add(part(ball(0.24, 16, 12), mc, M({ x: s * 0.14, y: 0.04, sx: 1, sy: 1.05, sz: 0.22 }))); g.add(part(ball(0.17, 12, 10), PINK_IN, { x: s * 0.15, y: 0.04, z: 0.04, sz: 0.12, ol: 0 })); const e = E(g); e.position.set(s * HR * 0.72, HR * 0.38, -0.06); e.rotation.y = -s * 0.35; }
    else if (sp.ear === "fluffy") { const g = new THREE.Group(); g.add(part(ball(0.17, 14, 12), mc, M({ sz: 0.55 }))); g.add(part(ball(0.12, 12, 10), ac, { z: 0.05, sz: 0.4, ol: 0 })); const e = E(g); e.position.set(s * HR * 0.82, HR * 0.62, -0.04); }
    else if (sp.ear === "tufts") { const e = E(part(cone(0.07, 0.2, 8), ac, { y: 0.08 })); e.position.set(s * HR * 0.55, HR * 0.8, 0.02); e.rotation.z = -s * 0.55; }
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
    else if (T === "bushy") { tail.add(part(ball(0.2, 14, 12), mc, M({ y: 0.28, z: -0.12, sx: 0.8, sy: 1.5, sz: 0.9, rx: 0.3 }))); tail.add(part(ball(0.16, 12, 10), ac, { y: 0.56, z: 0.0, sx: 0.8, sz: 0.8, ol: 0.6 })); }
    else if (T === "ninetails") { for (let i = -2; i <= 2; i++) { const g = new THREE.Group(); g.rotation.z = i * 0.38; g.add(part(ball(0.13, 12, 10), mc, M({ y: 0.2, z: -0.1, sx: 0.75, sy: 1.6, sz: 0.75, rx: -0.5 }))); g.add(part(ball(0.08, 10, 8), ac, { y: 0.4, z: -0.2, ol: 0.5 })); tail.add(g); } }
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
    else if (!X.has("bigbeak")) head.add(part(cone(0.065, 0.15, 10), GOLD, { rx: Math.PI / 2, y: -0.06, z: HR + 0.04 }));
  }
  if (X.has("beak")) head.add(part(cone(0.08, 0.18, 10), GOLD, { rx: Math.PI / 2, y: -0.06, z: HR + 0.05 }));
  if (X.has("bigbeak")) { head.add(part(cone(0.12, 0.42, 14), ORANGE, { rx: Math.PI / 2, y: -0.08, z: HR + 0.17, sx: 0.85 })); head.add(part(ball(0.05, 8, 6), 0x3a2a30, { y: -0.08, z: HR + 0.37, ol: 0.4 })); }
  // ---- the new bits: wool, shells, horns, antlers, trunks, manes, tentacles, capes and fancy wings
  const ON = (geo, c, o) => body.add(part(geo, c, o));
  if (X.has("wool") || X.has("puffy")) { const wc = X.has("wool") ? 0xffffff : mc; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ON(ball(0.17, 12, 10), wc, { x: Math.cos(a) * 0.32, z: Math.sin(a) * 0.36 + (plan === "bird" ? 0 : 0), y: (plan === "bird" ? 0.45 : 0.55) + (i % 3) * 0.07, ol: 0.6 }); } for (let i = 0; i < 4; i++) head.add(part(ball(0.11, 10, 8), wc, { x: (i - 1.5) * 0.1, y: top + 0.0, z: -0.05 + (i % 2) * 0.06, ol: 0.5 })); }
  if (X.has("casque")) head.add(part(ball(0.13, 14, 10), 0xb08a5a, { y: top + 0.04, z: 0.02, sx: 0.55, sy: 1.25, sz: 1.2, rx: -0.2 }));
  if (X.has("wattle")) for (const s2 of [-1, 1]) head.add(part(ball(0.06, 10, 8), 0xff4a5a, { x: s2 * 0.05, y: -HR - 0.06, z: HR * 0.3, sy: 1.7, ol: 0.5 }));
  if (X.has("shaggy")) for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; body.add(part(capsule(0.05, 0.22), mc, { x: Math.cos(a) * 0.3, z: Math.sin(a) * 0.36 - 0.04, y: 0.4 + (i % 2) * 0.12, rz: Math.cos(a) * 0.4, rx: -Math.sin(a) * 0.4, ol: 0.5 })); }
  if (X.has("patch")) head.add(part(ball(HR * 0.55, 12, 10), ac, { x: HR * 0.45, y: HR * 0.35, z: -0.02, ol: 0 }));
  if (X.has("shell")) { ON(new THREE.SphereGeometry(0.46, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2), ac, { y: 0.5, sy: 0.85, sz: 1.12 }); ON(torus(0.45, 0.05), mc, { y: 0.5, rx: Math.PI / 2, sy: 1.12 }); for (const [x, z] of [[0, 0], [0.2, 0.15], [-0.2, 0.15], [0.18, -0.2], [-0.18, -0.2]]) ON(ball(0.09, 10, 8), bc, { x, z, y: 0.85 - Math.hypot(x, z) * 0.45, sy: 0.4, ol: 0 }); }
  if (X.has("snailshell")) { ON(torus(0.2, 0.11), ac, { y: 0.8, z: -0.12, ry: Math.PI / 2 }); ON(torus(0.09, 0.06), bc, { x: 0.02, y: 0.8, z: -0.12, ry: Math.PI / 2 }); ON(ball(0.06, 8, 6), ac, { x: 0.04, y: 0.8, z: -0.12, ol: 0.5 }); }
  if (X.has("smallhorns")) for (const s of [-1, 1]) head.add(part(cone(0.04, 0.12, 8), 0xfff4dc, { x: s * 0.2, y: top - 0.02, rz: -s * 0.5, ol: 0.5 }));
  if (X.has("goathorns")) for (const s of [-1, 1]) head.add(part(torus(0.08, 0.03, Math.PI * 1.2), ac, { x: s * 0.16, y: top - 0.02, z: -0.06, ry: Math.PI / 2, rz: 0.4, ol: 0.5 }));
  if (X.has("beard")) head.add(part(ball(0.07, 10, 8), 0xffffff, { y: -HR * 0.85, z: HR * 0.55, sy: 1.6, ol: 0.5 }));
  if (X.has("ossicones")) for (const s of [-1, 1]) { head.add(part(capsule(0.03, 0.12), mc, M({ x: s * 0.1, y: top + 0.06, ol: 0.5 }))); head.add(part(ball(0.045, 8, 6), ac, { x: s * 0.1, y: top + 0.15, ol: 0.5 })); }
  if (X.has("antlers")) for (const s of [-1, 1]) { const g = new THREE.Group(); const c = 0xc89a6a; g.add(part(capsule(0.03, 0.26), c, { y: 0.13, ol: 0.5 })); g.add(part(capsule(0.025, 0.12), c, { x: s * 0.06, y: 0.16, rz: -s * 0.9, ol: 0.5 })); g.add(part(capsule(0.025, 0.1), c, { x: -s * 0.04, y: 0.26, rz: s * 0.7, ol: 0.5 })); g.position.set(s * 0.14, top - 0.04, -0.04); g.rotation.z = -s * 0.35; head.add(g); }
  if (X.has("flowercrown")) { const f = makeHat("flowers"); f.scale.setScalar((HR / 0.4) * 0.85); f.position.y = top - 0.06; head.add(f); }
  if (X.has("trunk")) { head.add(part(capsule(0.075, 0.2), mc, M({ y: -0.16, z: HR * 0.95, rx: 0.5 }))); head.add(part(capsule(0.065, 0.12), mc, M({ y: -0.3, z: HR * 1.12, rx: -0.4 }))); }
  if (X.has("lionmane")) for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; head.add(part(ball(0.12, 10, 8), ac, { x: Math.cos(a) * HR * 0.95, y: Math.sin(a) * HR * 0.95, z: -0.08, ol: 0.5 })); }
  if (X.has("darkmane")) for (let i = 0; i < 6; i++) head.add(part(ball(0.07, 8, 6), ac, { y: top - i * 0.09 + 0.03, z: -HR * 0.3 - i * 0.06, ol: 0.5 }));
  if (X.has("dots")) for (const [x, z] of [[0.15, 0.1], [-0.12, -0.05], [0.05, -0.25], [-0.18, 0.2], [0.2, -0.15]]) ON(ball(0.05, 8, 6), 0xffffff, { x, z, y: 0.82, sy: 0.5, ol: 0 });
  if (X.has("tentacles")) for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3, g = new THREE.Group(); g.position.set(Math.cos(a) * 0.2, 0.32, Math.sin(a) * 0.2); g.add(part(capsule(0.06, 0.26), mc, { y: -0.16 })); g.add(part(ball(0.06, 8, 6), ac, { y: -0.3, ol: 0.4 })); g.userData.a = a; wigglers.push(dyn(g)); body.add(g); }
  if (X.has("dorsal")) ON(cone(0.14, 0.32, 4), ac, { y: 1.18, z: -0.1, rx: -0.4, sx: 0.35 });
  if (X.has("cape")) { cape = dyn(new THREE.Group()); cape.position.set(0, 0.78, -0.22); cape.add(part(rbox(0.5, 0.5, 0.03, 0.01), 0xff5a5f, { y: -0.25 })); cape.add(part(ball(0.06, 8, 6), 0xffd23f, { y: 0.0, z: 0.03, ol: 0.5 })); body.add(cape); }
  if (X.has("scarf")) { head.add(part(torus(HR * 0.8, 0.07), 0xff5a5f, { y: -HR * 0.8, rx: Math.PI / 2 })); head.add(part(capsule(0.06, 0.18), 0xff5a5f, { x: 0.18, y: -HR - 0.12, z: HR * 0.45, rz: 0.2 })); }
  if (X.has("icecrown")) for (let i = 0; i < 5; i++) head.add(part(cone(0.05, 0.16 + (i === 2 ? 0.08 : 0), 6), 0xbff0ff, { x: (i - 2) * 0.08, y: top + 0.06, emissive: 0x204060, ol: 0.5 }));
  if (X.has("gem")) head.add(part(new THREE.OctahedronGeometry(0.07), 0xff6fae, { y: HR * 0.55, z: HR * 0.82, emissive: 0x501030, ol: 0.5 }));
  if (X.has("softspikes")) for (let i = 0; i < 18; i++) { const u = (i * 2.4) % 6.28, v = 0.35 + (i % 4) * 0.35; const p = new THREE.Vector3(Math.cos(u) * Math.sin(v), Math.cos(v), Math.sin(u) * Math.sin(v)); if (p.z > 0.6) continue; const c = part(cone(0.05, 0.12, 6), ac, { x: p.x * 0.45, y: 0.42 + p.y * 0.4, z: p.z * 0.45, ol: 0.4 }); c.lookAt(p.x * 2, 0.42 + p.y * 2, p.z * 2); c.rotateX(Math.PI / 2); body.add(c); }
  if (X.has("fins")) for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(s * 0.44, 0.4, 0); f.add(part(ball(0.12, 10, 8), ac, { x: s * 0.06, sx: 0.4, sy: 0.9, sz: 0.6 })); wings.push(dyn(f)); body.add(f); }
  if (X.has("tinywings")) for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.16, 0.78, -0.12); w.add(new THREE.Mesh(ball(0.17, 12, 8), new THREE.MeshBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.6, depthWrite: false }))); w.children[0].position.x = s * 0.15; w.children[0].scale.set(1, 0.55, 0.12); w.children[0].raycast = () => {}; wings.push(dyn(w)); body.add(w); }
  if (X.has("fairywings")) for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.18, 0.82, -0.2); for (const [y, r, c] of [[0.16, 0.24, 0xffc1e3], [-0.12, 0.17, 0xbfe8ff]]) { const m = new THREE.Mesh(ball(r, 14, 10), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.7, depthWrite: false })); m.position.set(s * r * 0.95, y, 0); m.scale.set(1, 0.75, 0.1); m.raycast = () => {}; w.add(m); } wings.push(dyn(w)); body.add(w); }
  if (X.has("heartwings")) for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * 0.22, 0.85, -0.18); w.add(part(ball(0.13, 12, 10), 0xff86b3, { x: s * 0.12, y: 0.1, sz: 0.25 })); w.add(part(ball(0.13, 12, 10), 0xff86b3, { x: s * 0.28, y: 0.1, sz: 0.25 })); w.add(part(cone(0.2, 0.26, 3), 0xff86b3, { x: s * 0.2, y: -0.08, rz: Math.PI, sz: 0.25, ry: Math.PI / 2 })); wings.push(dyn(w)); body.add(w); }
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
  if (X.has("glow") || shiny || X.has("sparkles")) { aura = glowSprite(shiny ? 0xfff0a8 : 0xfff6dc, 2.2, shiny ? 0.55 : 0.4); aura.position.y = 0.7; body.add(aura); }
  const sparkles = [];
  if (shiny || X.has("sparkles")) for (let i = 0; i < 4; i++) { const s = glowSprite(0xffffff, 0.22, 1); sparkles.push(s); body.add(s); }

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
  setHat(hat || sp.wear);

  root.add(blobShadow(plan === "whale" ? 0.75 : 0.5, 0.25));
  mergeStatic(body);

  // ---- babies are small with big heads -------------------------------------------------
  const scale = baby ? 0.62 : 1; root.scale.setScalar(scale); if (baby) head.scale.setScalar(1.2);
  const height = lift + (plan === "whale" ? 1.45 : plan === "blob" ? 0.95 : head.position.y + HR + (sp.ear === "long" ? 0.45 : 0.25)) * scale + (floaty ? 0.3 : 0);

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
    if (plan === "blob") { const j = Math.sin(t * 3 + ph) * 0.04 + (walk > 0.1 ? Math.abs(Math.sin(ph * 1.6)) * 0.1 : 0); sq *= 1 - j; }
    body.position.y = by + lift; body.scale.set(1 / Math.sqrt(sq), mode === "sleep" ? 0.88 : sq, 1 / Math.sqrt(sq));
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
    segs.forEach((sg, i) => { sg.position.x = Math.sin(t * 4 + ph - i * 0.9) * 0.06 * (0.4 + walk); sg.position.y = Math.max(0, Math.sin(ph * 1.6 - i * 0.9)) * 0.06 * walk; });
    wigglers.forEach((w, i) => { w.rotation.x = Math.sin(t * 2.6 + i) * 0.25 * Math.sin(w.userData.a); w.rotation.z = -Math.sin(t * 2.6 + i) * 0.25 * Math.cos(w.userData.a); });
    if (cape) cape.rotation.x = 0.15 + walk * 0.5 + Math.sin(t * 6) * 0.06;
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
    const box = new THREE.Box3(); p.root.updateMatrixWorld(true); p.body.traverse((o) => { if (o.isMesh && o.geometry && !o.userData.face) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } }); const c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() * 0.5;
    tCam.position.set(c.x + r * 1.1, c.y + r * 0.7, c.z + r * 3.4); tCam.lookAt(c.x, c.y - r * 0.05, c.z); tR.render(tScene, tCam);
    const url = tR.domElement.toDataURL("image/png"); tScene.remove(p.root); p.dispose(); thumbs.set(key, url); return url;
  } catch { return null; }
}
