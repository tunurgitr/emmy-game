// ==========================================================================
//  Emmy's Pet Pals 3D — Pet Town: a plaza down the path from your yard,
//  with five stores you can walk inside.
//
//  buildTown(scene) → { shops, obstacles, hits, update(dt, t) }
//    shops[i] = { ...SHOPS[i], x, z, yaw, door: {x, z}, out: {x, z} }   (out = where you pop out)
//  buildInterior(def, { adopt }) → { scene, keeper, talk: {x, z}, bounds, exitZ, setAdopt(list), stage, update(dt, t, me) }
//  inWorld / clampWorld — the walkable places: your yard, the path, the plaza
//
//  Every shopkeeper is a pet (a chicken bakes the cupcakes, of course).
// ==========================================================================
import { THREE, rnd, pick, part, rbox, ball, capsule, pill, torus, toon, blobShadow, canvasTex, emojiTex, emojiSprite, addLights, mergeStatic, signBoard } from "../pizza3d/toon.js";
import { makePet, makeHat } from "./models.js";

export const R_YARD = 11, PLAZA = { x: 0, z: 31, r: 11.5 }, PATH = { w: 1.6, z0: 9, z1: 21 };
const R_SHOP = 15.2;
export const SHOPS = [
  { id: "adopt", name: "Adoption Center", ico: "🏠", who: "Nurse Penny", keeper: ["bunny", 0, null], wall: 0xfff0f6, roof: 0x8fd8ff, style: "cone", theta: -112, floor: ["#ffe6f0", "#fff6fa"], paper: 0xffe0ec },
  { id: "boutique", name: "Pet Boutique", ico: "🎀", who: "Madame Fluff", keeper: ["puppy", 1, "bow"], wall: 0xffe0f0, roof: 0xff86b3, style: "dome", theta: -56, floor: ["#f6e0ff", "#fff0fb"], paper: 0xf2dcff },
  { id: "show", name: "Pet Show Tent", ico: "🎪", who: "DJ Cluck", keeper: ["discochicken", 0, null], wall: 0xffffff, roof: 0xff5a5f, style: "tent", theta: 0, floor: ["#ffe9a8", "#fff6d6"], paper: 0xffd6d6 },
  { id: "bakery", name: "Treat Bakery", ico: "🧁", who: "Baker Bawkley", keeper: ["chefchicken", 0, null], wall: 0xfff4dc, roof: 0xd8945a, style: "cone", theta: 56, floor: ["#ffe2c4", "#fff4e6"], paper: 0xfff0c8 },
  { id: "library", name: "Pet Book Library", ico: "📖", who: "Professor Hoot", keeper: ["owl", 0, "tophat"], wall: 0xe8e0ff, roof: 0x9a6bff, style: "dome", theta: 112, floor: ["#e2e8ff", "#f4f6ff"], paper: 0xdde6ff },
];

// ---- where you're allowed to walk ------------------------------------------------
export function inWorld(x, z) { return Math.hypot(x, z) <= R_YARD + 0.3 || (Math.abs(x) <= PATH.w && z >= PATH.z0 && z <= PATH.z1) || Math.hypot(x - PLAZA.x, z - PLAZA.z) <= PLAZA.r; }
export function clampWorld(p) {
  if (inWorld(p.x, p.z)) return;
  const c = [];
  { const r = Math.hypot(p.x, p.z) || 1, k = (R_YARD + 0.3) / r; c.push([p.x * k, p.z * k]); }
  c.push([Math.max(-PATH.w, Math.min(PATH.w, p.x)), Math.max(PATH.z0, Math.min(PATH.z1, p.z))]);
  { const dx = p.x - PLAZA.x, dz = p.z - PLAZA.z, r = Math.hypot(dx, dz) || 1, k = PLAZA.r / r; c.push([PLAZA.x + dx * k, PLAZA.z + dz * k]); }
  let best = c[0], bd = Infinity; for (const q of c) { const d = Math.hypot(q[0] - p.x, q[1] - p.z); if (d < bd) { bd = d; best = q; } }
  p.x = best[0]; p.z = best[1];
}

// ---- a striped awning texture -----------------------------------------------------
const awnCache = new Map();
function awningTex(c) { if (awnCache.has(c)) return awnCache.get(c); const t = canvasTex(128, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#" + c.toString(16).padStart(6, "0"); g.fillRect((i * w) / 8, 0, w / 8 + 1, h); } }, 1); awnCache.set(c, t); return t; }

function building(S) {
  const g = new THREE.Group(), W = 6.4, D = 5, H = 3.4;
  if (S.style === "tent") {
    const tex = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#ff5a5f"; c.fillRect((i * w) / 12, 0, w / 12 + 1, h); } }, 1);
    const walls = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.5, H, 24, 1), toon(0xffffff, { map: tex })); walls.position.y = H / 2; g.add(walls);
    g.add(part(new THREE.ConeGeometry(3.9, 2.8, 24), 0xff5a5f, { y: H + 1.4 }));
    g.add(part(ball(0.22, 10, 8), 0xffd23f, { y: H + 2.9 }));
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.45), toon(0xffd23f, { side: THREE.DoubleSide })); flag.position.set(0.38, H + 3.3, 0); g.add(flag); g.add(part(capsule(0.03, 0.8), 0x8a6a4a, { y: H + 3.1, ol: 0.5 }));
  } else {
    g.add(part(rbox(W, H, D, 0.25), S.wall, { y: H / 2 }));
    if (S.style === "cone") g.add(part(new THREE.ConeGeometry(4.9, 2.6, 4), S.roof, { y: H + 1.25, ry: Math.PI / 4, sx: 1.05, sz: 0.82 }));
    else { g.add(part(new THREE.SphereGeometry(3.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), S.roof, { y: H - 0.05, sx: 1.05, sz: 0.85 })); g.add(part(ball(0.3, 10, 8), 0xffd23f, { y: H + 2.8 })); }
    for (const s of [-1, 1]) { g.add(part(rbox(1.1, 1, 0.16, 0.08), 0xbfe8ff, { x: s * 2.05, y: 1.85, z: D / 2 })); g.add(part(rbox(1.3, 0.14, 0.3, 0.05), 0xffffff, { x: s * 2.05, y: 1.3, z: D / 2 + 0.06, ol: 0.6 })); }
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.4, 1.1), toon(0xffffff, { map: awningTex(S.roof), side: THREE.DoubleSide })); aw.position.set(0, 2.75, D / 2 + 0.45); aw.rotation.x = -0.9; g.add(aw);
  }
  const front = S.style === "tent" ? 3.4 : D / 2;
  g.add(part(rbox(1.3, 2.1, 0.2, 0.18), 0xb5764a, { y: 1.05, z: front + 0.02 }));
  g.add(part(ball(0.07, 8, 6), 0xffd23f, { x: 0.42, y: 1.05, z: front + 0.16, ol: 0.5 }));
  g.add(part(pill(0.9, 0.9, 0.06, 0.02), 0xff86b3, { y: 0.03, z: front + 0.9, ol: 0.5 }));
  const sign = signBoard([`${S.ico} ${S.name}`], 4.4, 0.9, { bg: "#fff8f0", fg: "#e0508f", size: 54 }); sign.position.set(0, S.style === "tent" ? 3.0 : 3.3, front + 0.12); g.add(sign);
  const big = emojiSprite(S.ico, 1.5); big.position.set(0, S.style === "tent" ? 7.2 : S.style === "cone" ? 6.2 : 6.6, 0); big.raycast = () => {}; g.add(big);
  for (const s of [-1, 1]) { g.add(part(pill(0.42, 0.34, 0.5, 0.1), 0xd8a07a, { x: s * 1.6, y: 0.25, z: front + 0.7 })); for (let i = 0; i < 4; i++) g.add(part(ball(0.13, 8, 6), pick([0xff86b3, 0xffe066, 0xffffff, 0xc99cff]), { x: s * 1.6 + (i - 1.5) * 0.18, y: 0.6, z: front + 0.7 + (i % 2) * 0.1, ol: 0.5 })); }
  return { g, front };
}

export function buildTown(scene) {
  const T = new THREE.Group(); scene.add(T);
  // the path from your gate and the round plaza (pastel cobbles)
  const cob = canvasTex(256, 256, (g, w) => { g.fillStyle = "#f6e6d8"; g.fillRect(0, 0, w, w); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = ["#fbe0e8", "#fff2dc", "#e8eefc", "#f2e4d4"][(i * 3 + j) % 4]; g.beginPath(); g.ellipse(i * 32 + 16 + (j % 2) * 6, j * 32 + 16, 13, 12, 0, 0, 7); g.fill(); } }, 8);
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(PLAZA.r + 5.5, 64), toon(0xffffff, { map: cob })); plaza.rotation.x = -Math.PI / 2; plaza.position.set(PLAZA.x, 0.012, PLAZA.z); T.add(plaza);
  const pathT = canvasTex(64, 256, (g, w, h) => { g.fillStyle = "#f2dcb4"; g.fillRect(0, 0, w, h); g.fillStyle = "#e8cc9c"; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 6, 4, 0, 0, 7); g.fill(); } }, 1);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(PATH.w * 2 + 0.8, PATH.z1 - PATH.z0 + 2), toon(0xffffff, { map: pathT })); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.014, (PATH.z0 + PATH.z1) / 2); T.add(path);
  for (const s of [-1, 1]) for (let z = 13; z <= 21; z += 2) { T.add(part(capsule(0.08, 0.9), 0xfff4dc, { x: s * 2.3, y: 0.5, z, ol: 0.5 })); T.add(part(ball(0.13, 8, 6), pick([0xff86b3, 0xffe066, 0xc99cff]), { x: s * 2.3, y: 1.05, z, ol: 0.5 })); }
  const home = signBoard(["🏡 Home Sweet Home"], 2.6, 0.6, { bg: "#fff8f0", fg: "#e0508f", size: 54 }); home.position.set(-2.3, 1.7, 13.2); home.rotation.y = 0.3; T.add(home); T.add(part(capsule(0.06, 1.3), 0xb07a4a, { x: -2.3, y: 0.7, z: 13.1 }));
  const town = signBoard(["🏘️ Pet Town"], 2.4, 0.6, { bg: "#fff8f0", fg: "#4a8ae0", size: 58 }); town.position.set(2.3, 1.7, 19.6); town.rotation.y = -0.3; town.rotation.y += Math.PI; T.add(town); T.add(part(capsule(0.06, 1.3), 0xb07a4a, { x: 2.3, y: 0.7, z: 19.7 }));
  // the heart fountain in the middle
  const F = new THREE.Group(); F.position.set(PLAZA.x, 0, PLAZA.z); T.add(F);
  F.add(part(pill(2.2, 2.3, 0.6, 0.2), 0xfff4f8, { y: 0.3 })); F.add(part(pill(1.95, 1.95, 0.08, 0.03), 0x8fd8ff, { y: 0.58, ol: 0 }));
  F.add(part(pill(0.4, 0.55, 1.5, 0.15), 0xffd6e8, { y: 1.1 })); F.add(part(pill(0.9, 0.9, 0.2, 0.08), 0xfff4f8, { y: 1.85 }));
  const heart = emojiSprite("💖", 1.3); heart.position.y = 2.8; heart.raycast = () => {}; F.add(heart);
  const obstacles = [{ x: PLAZA.x, z: PLAZA.z, r: 2.6 }], hits = [];
  // the five stores, all facing the fountain
  const shops = SHOPS.map((S) => {
    const a = (S.theta * Math.PI) / 180, x = PLAZA.x + Math.sin(a) * R_SHOP, z = PLAZA.z + Math.cos(a) * R_SHOP, yaw = Math.atan2(-Math.sin(a), -Math.cos(a));
    const { g, front } = building(S); g.position.set(x, 0, z); g.rotation.y = yaw; T.add(g);
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(6.6, 6, 5.4), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(x, 3, z); hit.rotation.y = yaw; hit.userData.shop = S.id; scene.add(hit); hits.push(hit);
    obstacles.push({ x, z, r: 3.3 });
    return { ...S, x, z, yaw, door: { x: x + fx * (front + 0.55), z: z + fz * (front + 0.55) }, out: { x: x + fx * (front + 1.9), z: z + fz * (front + 1.9) } };
  });
  // trees, benches and lamp posts round the edge
  for (let i = 0; i < 10; i++) { const a = ((i + 0.5) / 10) * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < 0.5) continue; const x = PLAZA.x + Math.sin(a) * (PLAZA.r + 6.5), z = PLAZA.z + Math.cos(a) * (PLAZA.r + 6.5); T.add(part(capsule(0.22, 1.2), 0xb07a4a, { x, y: 0.8, z })); T.add(part(ball(1.2, 12, 8), pick([0x7fd36a, 0xffb3d1, 0x8fe07a]), { x, y: 2.5, z })); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.5, x = PLAZA.x + Math.sin(a) * 6.2, z = PLAZA.z + Math.cos(a) * 6.2; if (z < PLAZA.z - 5) continue; T.add(part(capsule(0.07, 2.2), 0x6a5a8a, { x, y: 1.2, z })); T.add(part(ball(0.28, 12, 8), 0xfff3b0, { x, y: 2.5, z, emissive: 0x6a5a20 })); }
  mergeStatic(T);
  // chickens wander the plaza (they're not pets — just friendly townsfolk)
  const folks = [];
  for (let i = 0; i < 6; i++) { const c = makePet(i % 3 === 2 ? "chick" : i === 4 ? "silkie" : "chicken", { look: i % 3, baby: i % 3 === 2 }); const a = rnd(0, 6.28), r = rnd(4, 9); const f = { c, x: PLAZA.x + Math.cos(a) * r, z: PLAZA.z + Math.sin(a) * r, tx: 0, tz: 0, wait: rnd(0, 3), yaw: 0 }; f.tx = f.x; f.tz = f.z; scene.add(c.root); folks.push(f); }
  function update(dt, t) {
    heart.position.y = 2.8 + Math.sin(t * 2) * 0.15; heart.material.rotation = Math.sin(t) * 0.1;
    for (const f of folks) {
      let sp = 0; if (f.wait > 0) f.wait -= dt; else { const dx = f.tx - f.x, dz = f.tz - f.z, d = Math.hypot(dx, dz); if (d < 0.1) { f.wait = rnd(1, 4); const a = rnd(0, 6.28), r = rnd(3.5, 10); f.tx = PLAZA.x + Math.cos(a) * r; f.tz = PLAZA.z + Math.sin(a) * r; } else { f.x += (dx / d) * dt * 0.9; f.z += (dz / d) * dt * 0.9; f.yaw = Math.atan2(dx, dz); sp = 0.7; } }
      f.c.root.position.set(f.x, 0, f.z); f.c.root.rotation.y = f.yaw; f.c.update(dt, t, sp, "idle");
    }
  }
  return { shops, obstacles, hits, update };
}

// --------------------------------------------------------------------------
//  Inside a store: a cosy room, a counter and a shopkeeper (a pet!)
// --------------------------------------------------------------------------
const bookColors = [0xff86b3, 0x8fc8ff, 0xffd23f, 0x8fe3a0, 0xc99cff, 0xff9a6b];
export function buildInterior(S) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xfff2e6); addLights(scene, { key: 1.9, fill: 1.5 });
  const R = new THREE.Group(); scene.add(R);
  const floorT = canvasTex(128, 128, (g, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? S.floor[0] : S.floor[1]; g.fillRect(i * 32, j * 32, 32, 32); } }, 6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(13, 11), toon(0xffffff, { map: floorT })); floor.rotation.x = -Math.PI / 2; R.add(floor);
  R.add(part(rbox(13, 5, 0.4, 0.1), S.paper, { y: 2.5, z: -5.5 }));
  for (const s of [-1, 1]) R.add(part(rbox(0.4, 5, 11, 0.1), S.paper, { x: s * 6.5, y: 2.5 }));
  R.add(part(rbox(12.6, 0.5, 0.3, 0.05), 0xffffff, { y: 0.25, z: -5.25, ol: 0.6 }));
  const sign = signBoard([`${S.ico} ${S.name}`], 5, 1, { bg: "#fff8f0", fg: "#e0508f", size: 54 }); sign.position.set(0, S.id === "show" ? 3.35 : 3.9, -5.28); R.add(sign);
  // the way out: a door mat at the front
  R.add(part(pill(1.1, 1.1, 0.05, 0.02), 0x8fe07a, { y: 0.03, z: 4.6, sx: 1.3, ol: 0.6 }));
  const exitS = emojiSprite("🚪", 0.8); exitS.position.set(0, 0.6, 4.9); exitS.raycast = () => {}; R.add(exitS);
  const hits = [];
  let talk = { x: 0, z: -1.4 }, keeperAt = { x: 0, y: 0.45, z: -3.6 };
  if (S.id === "show") {
    // a big stage with curtains — your pet performs here
    R.add(part(pill(3.4, 3.5, 0.6, 0.15), 0xb5764a, { y: 0.3, z: -2.6 })); R.add(part(pill(3.2, 3.2, 0.06, 0.02), 0xffd23f, { y: 0.62, z: -2.6, ol: 0 }));
    for (const s of [-1, 1]) R.add(part(rbox(1.6, 4.6, 0.4, 0.2), 0xe03a4a, { x: s * 4, y: 2.3, z: -4.6 }));
    R.add(part(rbox(9.6, 0.8, 0.4, 0.2), 0xe03a4a, { y: 4.4, z: -4.6 }));
    for (let i = 0; i < 6; i++) R.add(part(ball(0.18, 10, 8), [0xffd23f, 0xff86b3, 0x8fc8ff][i % 3], { x: -3 + i * 1.2, y: 4.1, z: -4.3, emissive: 0x404020, ol: 0.5 }));
    for (let i = 0; i < 5; i++) R.add(part(rbox(1.2, 0.5, 0.6, 0.12), 0xff86b3, { x: -4.2 + i * 2.1, y: 0.25, z: 2.4 }));
    keeperAt = { x: 4.8, y: 0, z: 0.3 }; talk = { x: 3.4, z: 1.6 };
  } else {
    R.add(part(rbox(4.2, 1.1, 1, 0.18), 0xffffff, { y: 0.55, z: -2.7 })); R.add(part(rbox(4.4, 0.14, 1.2, 0.06), S.roof, { y: 1.14, z: -2.7 }));
    R.add(part(pill(0.5, 0.5, 0.45, 0.05), 0xd8c2a0, { y: 0.22, z: -3.6, ol: 0.5 }));
  }
  if (S.id === "boutique") { const ids = ["bow", "flowers", "party", "beanie", "sunhat", "tophat", "wizard", "crown"]; ids.forEach((id, i) => { const x = -5.2 + (i % 4) * 0.9 + (i >= 4 ? 7.6 : 0), z = -4.4 + Math.floor((i % 4) / 2) * 0.0; R.add(part(pill(0.32, 0.36, 1, 0.08), 0xffffff, { x, y: 0.5, z: -4.6 + (i % 2) * 0.0 })); const h = makeHat(id); h.position.set(x, 1.05, -4.6); h.scale.setScalar(0.9); R.add(h); }); R.add(part(rbox(1.6, 2.6, 0.12, 0.1), 0xbfe8ff, { x: -6.25, y: 1.6, z: 1.5, ry: Math.PI / 2 })); }
  if (S.id === "bakery") { for (let i = 0; i < 5; i++) { const x = -1.6 + i * 0.8; R.add(part(pill(0.18, 0.14, 0.18, 0.05), 0xff86b3, { x, y: 1.3, z: -2.7, ol: 0.5 })); R.add(part(ball(0.17, 10, 8), [0xfff4dc, 0xffc1e3, 0x8fd8ff, 0xc99cff, 0xffe066][i], { x, y: 1.45, z: -2.7, sy: 0.8, ol: 0.5 })); R.add(part(ball(0.05, 8, 6), 0xff4a5a, { x, y: 1.6, z: -2.7, ol: 0.4 })); }
    R.add(part(rbox(2.2, 2.2, 1.4, 0.2), 0xd8dce8, { x: 4.6, y: 1.1, z: -4.4 })); R.add(part(rbox(1.2, 0.8, 0.1, 0.1), 0xffb04a, { x: 4.6, y: 1.1, z: -3.66, emissive: 0x6a3000 })); }
  if (S.id === "library") for (const s of [-1, 1]) for (let row = 0; row < 3; row++) { R.add(part(rbox(3.4, 0.12, 0.8, 0.03), 0xb5764a, { x: s * 4.3, y: 0.4 + row * 1.1, z: -4.9, ol: 0.6 })); for (let b = 0; b < 9; b++) R.add(part(rbox(0.3, 0.75, 0.6, 0.04), bookColors[(b + row) % 6], { x: s * 4.3 - 1.4 + b * 0.35, y: 0.85 + row * 1.1, z: -4.9, ol: 0.4 })); }
  if (S.id === "library") R.add(part(pill(2.4, 2.4, 0.04, 0.02), 0xc99cff, { y: 0.03, z: 1.2, ol: 0.5 }));
  if (S.id === "adopt") { R.add(part(rbox(2, 1.4, 0.1, 0.1), 0xffffff, { x: -3.5, y: 3, z: -5.25 })); const h = emojiSprite("💕", 0.9); h.position.set(-3.5, 3, -5.1); R.add(h); }
  mergeStatic(R);
  // the shopkeeper
  const [ksp, klook, khat] = S.keeper; const keeper = makePet(ksp, { look: klook, hat: khat }); keeper.root.position.set(keeperAt.x, keeperAt.y, keeperAt.z); keeper.root.scale.multiplyScalar(1.15); scene.add(keeper.root);
  const kh = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), new THREE.MeshBasicMaterial({ visible: false })); kh.position.set(keeperAt.x, keeperAt.y + 0.9, keeperAt.z); kh.userData.talk = true; scene.add(kh); hits.push(kh);
  // adoption: the pets you can adopt wait on comfy cushions
  const cushions = [[-4.6, -0.6], [-4.6, 2], [4.6, -0.6], [4.6, 2]], waiting = [];
  function setAdopt(list = []) {
    waiting.forEach((w) => { scene.remove(w.g); w.m.dispose(); }); waiting.length = 0;
    list.slice(0, 4).forEach((a, i) => { const [x, z] = cushions[i]; const g = new THREE.Group(); g.position.set(x, 0, z); g.add(part(pill(0.75, 0.7, 0.25, 0.1), [0xffb3d1, 0xbfe8ff, 0xfff0a0, 0xd8c2ff][i])); const m = makePet(a.sp, { look: a.look, shiny: a.shiny }); m.root.position.y = 0.25; m.root.rotation.y = x < 0 ? 1.2 : -1.2; g.add(m.root); const hh = new THREE.Mesh(new THREE.SphereGeometry(0.8, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); hh.position.y = 0.8; hh.userData.talk = true; g.add(hh); scene.add(g); waiting.push({ g, m, hh }); });
  }
  // the show stage spot (your pet goes here)
  const stage = { x: 0, y: 0.62, z: -2.6 };
  function update(dt, t, me) {
    keeper.root.rotation.y = Math.atan2(me.x - keeperAt.x, me.z - keeperAt.z) * 0.8;
    keeper.update(dt, t, 0, Math.hypot(me.x - talk.x, me.z - talk.z) < 1.6 ? "happy" : "idle");
    waiting.forEach((w, i) => w.m.update(dt, t, 0, Math.sin(t * 0.8 + i * 2) > 0.7 ? "happy" : "idle"));
    exitS.position.y = 0.6 + Math.sin(t * 3) * 0.08;
  }
  return { scene, keeper, talk, bounds: { x: 5.7, z0: S.id === "show" ? 1.1 : -1.9, z1: 4.9 }, exitZ: 4.75, setAdopt, stage, hits: () => [...hits, ...waiting.map((w) => w.hh)], update };
}
