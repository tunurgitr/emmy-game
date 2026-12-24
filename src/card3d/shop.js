// ==========================================================================
//  Card Catastrophe — THE CARD SHOP. A cozy little hobby shop you walk
//  around in: oak floor, green wallpaper, warm pendant lamps, Christmas
//  lights, snow outside the windows. Six pack stands (three on each side),
//  Penny Pecks the shopkeeper hen behind the glass counter, a binder nook,
//  a card-sorting job table, the Golden Islee in a glass case, and chickens.
//
//  Walk with the joystick (touch, left side), arrow keys / WASD, or tap the
//  floor. Tap a stand to walk over to it. Drag to look around.
//  You are your Pet Pals person (emmy.pets.avatar) if you've made one!
// ==========================================================================
import { THREE, MAT, canvasTex, signTex, blobShadow, clamp, damp } from "./stage.js";
import { makeChicken } from "../claw3d/models.js";
import { makeAvatar, DEFAULT_LOOK } from "../pet3d/avatar.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { makePack, makeCard, packTex, tickHolo } from "./meshes.js";
import { PACKS, RARITIES } from "./data.js";
import { SFX } from "./audio.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const HX = 7.0, HZ = 5.7, HY = 4.2, ME_R = 0.3; // a roomy shop with lots of space to walk around
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
function mesh(geo, mat, x = 0, y = 0, z = 0, p = null) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (p) p.add(m); return m; }
const box = (w, h, d, mat, x, y, z, p, r = 0.015) => mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), mat, x, y, z, p);
const cyl = (rt, rb, h, mat, x, y, z, p, seg = 24) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y, z, p);
const plane = (w, h, mat, x, y, z, p) => mesh(new THREE.PlaneGeometry(w, h), mat, x, y, z, p);

// --------------------------------------------------------------------------
//  Textures: oak planks, wood grain, wallpaper, rug, the snowy view outside
// --------------------------------------------------------------------------
function planks() {
  return canvasTex(1024, 1024, (g) => {
    const cols = ["#8a5630", "#7a4a28", "#9a6338", "#6e4224", "#84522e"];
    for (let row = 0; row < 16; row++) { let x = -Math.random() * 300; while (x < 1024) { const len = 220 + Math.random() * 260; g.fillStyle = cols[Math.floor(Math.random() * cols.length)]; g.fillRect(x, row * 64, len, 64);
      for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(40,20,8,${0.08 + Math.random() * 0.12})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const yy = row * 64 + 6 + Math.random() * 52; g.moveTo(x, yy); g.bezierCurveTo(x + len * 0.3, yy + (Math.random() - 0.5) * 8, x + len * 0.7, yy + (Math.random() - 0.5) * 8, x + len, yy); g.stroke(); }
      g.fillStyle = "rgba(30,14,6,.55)"; g.fillRect(x, row * 64, 3, 64); x += len; }
      g.fillStyle = "rgba(30,14,6,.6)"; g.fillRect(0, row * 64, 1024, 3); }
  }, { repeat: [3, 2.5] });
}
const grainTex = (base) => canvasTex(256, 256, (g) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(30,14,6,${Math.random() * 0.18})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const y = Math.random() * 256; g.moveTo(0, y); g.bezierCurveTo(80, y + (Math.random() - 0.5) * 14, 170, y + (Math.random() - 0.5) * 14, 256, y); g.stroke(); } });
function wallpaper() {
  return canvasTex(256, 256, (g) => { g.fillStyle = "#24483f"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#2b5348"; g.fillRect(0, 0, 128, 256);
    g.fillStyle = "rgba(232,190,100,.22)"; g.fillRect(126, 0, 4, 256); g.fillRect(-2, 0, 4, 256);
    for (const [x, y] of [[64, 64], [64, 192], [192, 128]]) { g.save(); g.translate(x, y); g.fillStyle = "rgba(232,190,100,.18)"; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.ellipse(0, -12, 6, 12, 0, 0, 7); g.fill(); } g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill(); g.restore(); }
  }, { repeat: [7, 2] });
}
const rugTex = () => canvasTex(512, 384, (g, w, h) => {
  g.fillStyle = "#7a1f2b"; g.fillRect(0, 0, w, h); g.strokeStyle = "#e8b860"; g.lineWidth = 10; g.strokeRect(22, 22, w - 44, h - 44); g.fillStyle = "#1f2f5a"; g.fillRect(40, 40, w - 80, h - 80);
  g.strokeStyle = "#e8b860"; g.lineWidth = 4; g.strokeRect(56, 56, w - 112, h - 112); g.save(); g.translate(w / 2, h / 2); for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillStyle = i % 2 ? "#b8323f" : "#e8b860"; g.beginPath(); g.ellipse(0, -60, 18, 50, 0, 0, 7); g.fill(); } g.fillStyle = "#e8b860"; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.fill(); g.restore();
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
});
const outsideTex = () => canvasTex(512, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0c1840"); gr.addColorStop(0.7, "#2a3f7a"); gr.addColorStop(1, "#5a6fa8"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "#1a2650"; for (let i = 0; i < 6; i++) { const x = i * 95 - 20, hh = 120 + Math.random() * 120; g.fillRect(x, h - hh, 80, hh); g.fillStyle = "#ffd98a"; for (let k = 0; k < 5; k++) g.fillRect(x + 12 + (k % 2) * 34, h - hh + 20 + Math.floor(k / 2) * 34, 16, 18); g.fillStyle = "#1a2650"; }
  g.fillStyle = "#eef6ff"; g.fillRect(0, h - 40, w, 40); for (let i = 0; i < 260; i++) { g.globalAlpha = 0.5 + Math.random() * 0.5; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.5, 0, 7); g.fill(); } g.globalAlpha = 1;
});
function paperTex(w, h, draw) { return canvasTex(w, h, draw); }
const FONT = (s, wt = 700) => `${wt} ${s}px Fredoka, "Segoe UI", system-ui, sans-serif`;

// --------------------------------------------------------------------------
//  The shop
// --------------------------------------------------------------------------
export function createShop(stage, ev = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#1a120c"); scene.environment = stage.envTex; scene.environmentIntensity = 0.32;
  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.05, 40);
  stage.renderer.shadowMap.enabled = true;
  const M = {
    oak: new THREE.MeshStandardMaterial({ map: grainTex("#8a5630"), roughness: 0.55 }),
    dark: new THREE.MeshStandardMaterial({ map: grainTex("#4a2c18"), roughness: 0.5 }),
    trim: new THREE.MeshStandardMaterial({ color: "#d9b46a", metalness: 0.9, roughness: 0.3 }),
    cream: new THREE.MeshStandardMaterial({ color: "#efe4cf", roughness: 0.85 }),
    glass: MAT.glass("#e8f6ff", 0.16),
  };
  // ---- room shell
  const floor = plane(HX * 2, HZ * 2, new THREE.MeshStandardMaterial({ map: planks(), roughness: 0.42, metalness: 0 }), 0, 0, 0, scene); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  const wallMat = new THREE.MeshStandardMaterial({ map: wallpaper(), roughness: 0.9 });
  const walls = [[0, HY / 2, -HZ, 0, HX * 2], [0, HY / 2, HZ, Math.PI, HX * 2], [-HX, HY / 2, 0, Math.PI / 2, HZ * 2], [HX, HY / 2, 0, -Math.PI / 2, HZ * 2]];
  for (const [x, y, z, ry, w] of walls) { const m = plane(w, HY, wallMat, x, y, z, scene); m.rotation.y = ry; m.receiveShadow = true;
    const wain = box(w, 0.95, 0.06, M.dark, x, 0.475, z, scene, 0.01); wain.rotation.y = ry; wain.position.add(V(Math.sin(ry) * 0.03, 0, Math.cos(ry) * 0.03)); wain.receiveShadow = true;
    const rail = box(w, 0.06, 0.1, M.oak, x, 0.97, z, scene, 0.01); rail.rotation.y = ry; rail.position.add(V(Math.sin(ry) * 0.05, 0, Math.cos(ry) * 0.05));
    const crown = box(w, 0.12, 0.12, M.oak, x, HY - 0.06, z, scene, 0.01); crown.rotation.y = ry; crown.position.add(V(Math.sin(ry) * 0.06, 0, Math.cos(ry) * 0.06)); }
  const ceil = plane(HX * 2, HZ * 2, new THREE.MeshStandardMaterial({ color: "#3a2a1e", roughness: 0.9 }), 0, HY, 0, scene); ceil.rotation.x = Math.PI / 2;
  for (let i = -2; i <= 2; i++) box(0.22, 0.16, HZ * 2, M.dark, i * 2.9, HY - 0.08, 0, scene, 0.01);
  const rug = plane(5.8, 4.4, new THREE.MeshStandardMaterial({ map: rugTex(), roughness: 0.95 }), 0, 0.006, 0.6, scene); rug.rotation.x = -Math.PI / 2; rug.receiveShadow = true;

  // ---- lights: warm and cozy, with real contrast (not washed out!)
  scene.add(new THREE.HemisphereLight("#ffe3c0", "#2a1a10", 0.62));
  const sun = new THREE.DirectionalLight("#ffe0b0", 1.25); sun.position.set(2.5, 7, 3.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7.5, bottom: -7.5, near: 1, far: 20 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.02; scene.add(sun);
  const lampMat = new THREE.MeshStandardMaterial({ color: "#1f4a3a", metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide }), bulbMat = MAT.glow("#ffd8a0", 2.2);
  for (const [x, z] of [[-3.4, -0.4], [3.4, -0.4], [0, -3.0], [0, 3.1]]) {
    cyl(0.008, 0.008, 0.4, MAT.ink(), x, HY - 0.2, z, scene, 6); cyl(0.06, 0.26, 0.22, lampMat, x, HY - 0.48, z, scene, 28); mesh(new THREE.SphereGeometry(0.07, 16, 12), bulbMat, x, HY - 0.56, z, scene);
    const L = new THREE.PointLight("#ffc98a", 8, 10.5, 1.6); L.position.set(x, HY - 0.7, z); scene.add(L);
  }
  // Christmas lights along the top of the walls
  { const cols = ["#ff4d5e", "#ffd23f", "#4dd07a", "#4da6ff", "#ff7ad9"], n = 160, inst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff" }), n); let k = 0; const m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const t = i / n, per = (HX + HZ) * 4, d = t * per; let x, z; if (d < HX * 2) { x = -HX + d; z = -HZ + 0.08; } else if (d < HX * 2 + HZ * 2) { x = HX - 0.08; z = -HZ + (d - HX * 2); } else if (d < HX * 4 + HZ * 2) { x = HX - (d - HX * 2 - HZ * 2); z = HZ - 0.08; } else { x = -HX + 0.08; z = HZ - (d - HX * 4 - HZ * 2); }
      m4.makeTranslation(x, HY - 0.22 - Math.abs(Math.sin(i * 0.9)) * 0.1, z); inst.setMatrixAt(k, m4); inst.setColorAt(k, new THREE.Color(cols[i % cols.length])); k++; }
    scene.add(inst); }

  // ---- collision boxes [x0, x1, z0, z1] and stations (where you stand to use something)
  const solids = [], stations = [], tapTargets = [];
  const solid = (x0, x1, z0, z1) => solids.push([x0, x1, z0, z1]);
  const station = (s) => { stations.push(s); return s; };

  // ---- the six pack stands (three per side wall)
  const STAND_Z = [-2.9, -0.1, 2.7], heroes = [];
  PACKS.forEach((P, i) => {
    const left = i < 3, z0 = STAND_Z[i % 3], g = new THREE.Group(); g.position.set(left ? -HX : HX, 0, z0); g.rotation.y = left ? Math.PI / 2 : -Math.PI / 2; scene.add(g);
    // back board in the set's colors + wooden shelves full of packs
    const board = box(1.7, 1.6, 0.06, new THREE.MeshStandardMaterial({ color: P.colors[0], roughness: 0.6 }), 0, 1.85, 0.05, g, 0.01); board.receiveShadow = true;
    box(1.8, 0.06, 0.1, M.oak, 0, 2.66, 0.07, g); for (const x of [-0.87, 0.87]) box(0.06, 1.7, 0.36, M.oak, x, 1.85, 0.2, g);
    const ptex = packTex(P.id), pmat = new THREE.MeshStandardMaterial({ map: ptex, metalness: 0.45, roughness: 0.32 }), shelfY = [1.3, 1.85], N = 7;
    const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.27, 0.025), pmat, shelfY.length * N + 9); let k = 0; const o = new THREE.Object3D();
    for (const y of shelfY) { box(1.68, 0.035, 0.34, M.oak, 0, y, 0.22, g, 0.008); for (let n = 0; n < N; n++) { o.position.set(-0.69 + n * 0.23, y + 0.155, 0.2); o.rotation.set(-0.12, (Math.random() - 0.5) * 0.08, (Math.random() - 0.5) * 0.04); o.updateMatrix(); inst.setMatrixAt(k++, o.matrix); } }
    // the low ledge with an open display box of packs and the big hero pack
    const ledge = box(1.7, 0.85, 0.62, M.dark, 0, 0.425, 0.4, g, 0.02); ledge.castShadow = true; ledge.receiveShadow = true; box(1.76, 0.04, 0.68, M.oak, 0, 0.87, 0.4, g, 0.01);
    const dbx = new THREE.Group(); dbx.position.set(-0.45, 0.89, 0.42); g.add(dbx); box(0.62, 0.12, 0.3, new THREE.MeshStandardMaterial({ color: P.colors[1], roughness: 0.5 }), 0, 0.06, 0, dbx, 0.01); box(0.62, 0.3, 0.02, new THREE.MeshStandardMaterial({ map: ptex, roughness: 0.4 }), 0, 0.2, -0.15, dbx, 0.005);
    for (let n = 0; n < 9; n++) { o.position.set(-0.45 + (n - 4) * 0.055, 0.99 - Math.abs(n - 4) * 0.008, 0.33 + n * 0.014); o.rotation.set(-0.1, 0, -(n - 4) * 0.07); o.scale.set(0.9, 0.8, 1); o.updateMatrix(); inst.setMatrixAt(k++, o.matrix); }
    inst.castShadow = true; g.add(inst);
    const hero = makePack(P.id, { lite: true }); hero.group.scale.setScalar(0.4); hero.group.position.set(0.35, 1.18, 0.45); g.add(hero.group); heroes.push(hero.group);
    // header sign + price tag
    const sign = plane(1.66, 0.4, new THREE.MeshStandardMaterial({ map: signTex(P.name, { emoji: P.emoji, glow: P.accent, font: 120, bg: "#1c1410" }), roughness: 0.5, emissive: "#ffffff", emissiveIntensity: 0.35 }), 0, 2.92, 0.08, g); sign.material.emissiveMap = sign.material.map;
    box(1.74, 0.46, 0.05, M.trim, 0, 2.92, 0.04, g, 0.01);
    const tag = plane(0.5, 0.22, new THREE.MeshStandardMaterial({ map: paperTex(256, 112, (c, w, h) => { c.fillStyle = "#fff6e0"; c.fillRect(0, 0, w, h); c.strokeStyle = P.accent; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = "#2a1a10"; c.font = FONT(56); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(`🪙 ${P.price}`, w / 2, h / 2 + 3); }), roughness: 0.7 }), 0, 0.62, 0.715, g);
    if (P.isNew) { const nb = plane(0.42, 0.42, new THREE.MeshStandardMaterial({ map: paperTex(128, 128, (c) => { c.fillStyle = "#ff2f5f"; c.beginPath(); for (let q = 0; q < 24; q++) { const a = (q / 24) * 6.283, r = q % 2 ? 50 : 63; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.fill(); c.fillStyle = "#fff"; c.font = FONT(34); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("NEW!", 64, 66); }), transparent: true, roughness: 0.6, emissive: "#ff2f5f", emissiveIntensity: 0.3 }), 0.7, 2.62, 0.14, g); nb.rotation.z = -0.25; }
    g.traverse((m) => { if (m.isMesh && m !== board) m.castShadow = true; });
    const sx = left ? -HX + 1.0 + 0.55 : HX - 1.0 - 0.55;
    solid(left ? -HX : HX - 0.75, left ? -HX + 0.75 : HX, z0 - 0.9, z0 + 0.9);
    g.userData.station = station({ id: "pack_" + P.id, kind: "pack", pack: P, x: sx, z: z0, face: left ? -Math.PI / 2 : Math.PI / 2, obj: g }); tapTargets.push(g);
  });

  // ---- the glass counter, the till, Penny Pecks the shopkeeper hen, and the back shelves
  {
    const g = new THREE.Group(); g.position.set(0, 0, -HZ + 1.25); scene.add(g);
    const body = box(4.4, 0.55, 0.78, M.dark, 0, 0.275, 0, g, 0.02); body.castShadow = body.receiveShadow = true;
    box(4.46, 0.04, 0.84, M.oak, 0, 0.56, 0, g, 0.01);
    for (const x of [-2.18, 2.18]) box(0.05, 0.38, 0.76, M.trim, x, 0.76, 0, g, 0.01);
    for (const z of [-0.38, 0.38]) box(4.4, 0.025, 0.025, M.trim, 0, 0.95, z, g, 0.005);
    const gl = box(4.3, 0.36, 0.74, M.glass, 0, 0.765, 0, g, 0.01); gl.renderOrder = 3;
    // shiny cards inside the glass case
    const shown = ["islee_22", "jingle_23", "cluck_21", "space_20", "dream_17", "sweets_19", "islee_17", "cluck_17"];
    shown.forEach((id, i) => { const c = makeCard(id); c.group.scale.setScalar(0.42); c.group.rotation.x = -1.1; c.group.position.set(-1.75 + i * 0.5, 0.72, 0.08); g.add(c.group); });
    // till + bell + a chicken-shaped tip jar (it's empty… chickens don't take tips)
    const till = new THREE.Group(); till.position.set(1.35, 0.97, -0.05); g.add(till); box(0.42, 0.16, 0.34, MAT.metal("#2a2a33", 0.35), 0, 0.08, 0, till); const scr = box(0.3, 0.18, 0.04, MAT.ink(), 0, 0.26, -0.08, till); scr.rotation.x = -0.4;
    plane(0.26, 0.13, new THREE.MeshStandardMaterial({ map: paperTex(128, 64, (c) => { c.fillStyle = "#103a20"; c.fillRect(0, 0, 128, 64); c.fillStyle = "#6dff9a"; c.font = FONT(30); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("THANKS!", 64, 34); }), emissive: "#ffffff", emissiveIntensity: 0.5 }), 0, 0.26, -0.055, till).rotation.x = -0.4;
    const bell = new THREE.Group(); bell.position.set(-1.3, 0.97, 0.15); g.add(bell); cyl(0.07, 0.08, 0.015, MAT.metal("#2a2a33"), 0, 0.008, 0, bell); const dome = mesh(new THREE.SphereGeometry(0.06, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), MAT.metal("#e8c060", 0.15), 0, 0.015, 0, bell); dome.castShadow = true;
    // Penny Pecks
    const penny = makeChicken("#f1e4d0"); penny.group.scale.setScalar(2.6); penny.group.position.set(-0.2, 0.42, -0.75); g.add(penny.group); cyl(0.32, 0.36, 0.42, M.oak, -0.2, 0.21, -0.75, g);
    const gm = MAT.metal("#c89a3a", 0.25); for (const s of [-1, 1]) { const ring = mesh(new THREE.TorusGeometry(0.026, 0.004, 8, 24), gm, s * 0.05, 0.02, 0.07, penny.head); ring.rotation.y = s * 0.3; } mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.04, 6), gm, 0, 0.022, 0.085, penny.head).rotation.z = Math.PI / 2;
    const bow = new THREE.Group(); bow.position.set(0, 0.33, 0.15); penny.body.add(bow); for (const s of [-1, 1]) { const w = mesh(new THREE.ConeGeometry(0.03, 0.05, 12), MAT.gloss("#c8283c"), s * 0.025, 0, 0, bow); w.rotation.z = s * Math.PI / 2; } mesh(new THREE.SphereGeometry(0.013, 12, 8), MAT.gloss("#c8283c"), 0, 0, 0.004, bow);
    // the back wall: shelves of booster boxes + the big shop sign
    const shelf = box(4.6, 2.0, 0.36, M.dark, 0, 1.5, -1.05, g, 0.02); shelf.receiveShadow = true;
    for (const y of [1.0, 1.65]) { box(4.5, 0.04, 0.4, M.oak, 0, y, -0.85, g, 0.01); PACKS.forEach((P, k) => { const bx = box(0.62, 0.42, 0.3, new THREE.MeshStandardMaterial({ map: packTex(P.id), roughness: 0.4, metalness: 0.2 }), -1.9 + k * 0.76, y + 0.23, -0.88, g, 0.015); bx.rotation.y = (Math.random() - 0.5) * 0.12; bx.castShadow = true; }); }
    const big = plane(3.6, 0.72, new THREE.MeshStandardMaterial({ map: signTex("CARD CATASTROPHE", { emoji: "🐱", glow: "#ff7ad9", font: 128, bg: "#1c1410", w: 1280, h: 256 }), roughness: 0.5, emissive: "#ffffff", emissiveIntensity: 0.5 }), 0, 2.85, -1.18, g); big.material.emissiveMap = big.material.map;
    box(3.7, 0.8, 0.05, M.trim, 0, 2.85, -1.22, g, 0.01);
    solid(-2.35, 2.35, -HZ, -HZ + 1.7);
    var pennyRef = penny, bellRef = bell;
    g.userData.station = station({ id: "counter", kind: "counter", x: 0.85, z: -HZ + 2.3, face: Math.PI, obj: g }); tapTargets.push(g);
  }

  // ---- the Golden Islee in a glass case (the shop's chase card!)
  let showcase;
  {
    const g = new THREE.Group(); g.position.set(0, 0, 0.3); scene.add(g);
    const base = cyl(0.36, 0.42, 0.95, M.dark, 0, 0.475, 0, g, 32); base.castShadow = base.receiveShadow = true; cyl(0.4, 0.4, 0.04, M.trim, 0, 0.96, 0, g, 32);
    const dome = cyl(0.34, 0.34, 0.9, M.glass, 0, 1.43, 0, g, 32); dome.renderOrder = 3; cyl(0.36, 0.36, 0.03, M.trim, 0, 1.89, 0, g, 32);
    const c = makeCard("islee_24"); c.group.scale.setScalar(0.62); c.group.position.set(0, 1.42, 0); g.add(c.group); showcase = c.group;
    const plaque = plane(0.5, 0.18, new THREE.MeshStandardMaterial({ map: paperTex(256, 92, (cx, w, h) => { cx.fillStyle = "#e8c060"; cx.fillRect(0, 0, w, h); cx.fillStyle = "#3a2410"; cx.font = FONT(26); cx.textAlign = "center"; cx.fillText("THE GOLDEN ISLEE", w / 2, 38); cx.font = FONT(20, 600); cx.fillText("Can YOU find one?", w / 2, 70); }), metalness: 0.5, roughness: 0.4 }), 0, 0.75, 0.42, g); plaque.rotation.x = -0.15;
    solid(-0.48, 0.48, -0.2, 0.8); tapTargets.push(g); g.userData.showcase = true;
  }

  // ---- the binder nook (comfy chair + reading table with a giant binder)
  {
    const g = new THREE.Group(); g.position.set(-HX + 1.9, 0, HZ - 0.75); scene.add(g); const velvet = MAT.plush("#8a1f3a");
    const chair = new THREE.Group(); chair.position.set(-0.55, 0, 0.1); chair.rotation.y = 0.5; g.add(chair);
    box(0.8, 0.42, 0.75, velvet, 0, 0.3, 0, chair, 0.08); box(0.8, 0.7, 0.2, velvet, 0, 0.75, -0.3, chair, 0.08); for (const s of [-1, 1]) box(0.16, 0.55, 0.75, velvet, s * 0.42, 0.42, 0, chair, 0.07);
    for (const [x, z] of [[-0.33, -0.3], [0.33, -0.3], [-0.33, 0.3], [0.33, 0.3]]) cyl(0.03, 0.025, 0.1, M.dark, x, 0.05, z, chair, 8);
    cyl(0.42, 0.42, 0.04, M.oak, 0.55, 0.68, 0, g, 32); cyl(0.05, 0.08, 0.66, M.dark, 0.55, 0.33, 0, g, 12); cyl(0.25, 0.28, 0.03, M.dark, 0.55, 0.015, 0, g, 24);
    const binder = new THREE.Group(); binder.position.set(0.55, 0.72, 0); binder.rotation.y = -0.4; g.add(binder);
    box(0.5, 0.07, 0.62, MAT.plastic("#5a2fa8"), 0, 0.035, 0, binder, 0.02);
    plane(0.42, 0.52, new THREE.MeshStandardMaterial({ map: paperTex(256, 320, (c, w, h) => { c.fillStyle = "#5a2fa8"; c.fillRect(0, 0, w, h); c.strokeStyle = "#ffd25f"; c.lineWidth = 8; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = "#ffd25f"; c.font = FONT(40); c.textAlign = "center"; c.fillText("MY", w / 2, 110); c.fillText("BINDER", w / 2, 160); c.font = `90px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`; c.fillText("📖", w / 2, 270); }), roughness: 0.4 }), 0, 0.072, 0, binder).rotation.x = -Math.PI / 2;
    // a little lamp
    cyl(0.015, 0.015, 0.45, MAT.metal("#c89a3a"), 0.8, 0.92, -0.2, g, 8); cyl(0.07, 0.15, 0.16, MAT.glow("#ffd9a0", 0.6), 0.8, 1.17, -0.2, g, 20);
    g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    solid(-HX + 0.75, -HX + 2.9, HZ - 1.3, HZ);
    g.userData.station = station({ id: "binder", kind: "binder", x: -HX + 2.45, z: HZ - 1.85, face: -0.46, obj: g }); tapTargets.push(g);
  }

  // ---- the card sorting job table
  let sortCards;
  {
    const g = new THREE.Group(); g.position.set(HX - 2.0, 0, HZ - 0.75); scene.add(g);
    box(1.8, 0.05, 0.8, M.oak, 0, 0.76, 0, g, 0.01); for (const [x, z] of [[-0.8, -0.32], [0.8, -0.32], [-0.8, 0.32], [0.8, 0.32]]) box(0.06, 0.74, 0.06, M.dark, x, 0.37, z, g, 0.01);
    const binCols = ["#ff6b6b", "#4dabf7", "#69db7c", "#ffd43b", "#b197fc"]; binCols.forEach((c, i) => { const b = box(0.28, 0.14, 0.3, MAT.plastic(c), -0.62 + i * 0.31, 0.86, 0.12, g, 0.02); b.castShadow = true; });
    sortCards = new THREE.Group(); g.add(sortCards);
    { const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.004, 0.17), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.5 }), 18), o = new THREE.Object3D(); let n = 0; // three little piles of card backs
      for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) { o.position.set(-0.5 + i * 0.25 + (Math.random() - 0.5) * 0.02, 0.79 + k * 0.006, -0.22 + (Math.random() - 0.5) * 0.02); o.rotation.set(0, (Math.random() - 0.5) * 0.3, 0); o.updateMatrix(); inst.setMatrixAt(n, o.matrix); inst.setColorAt(n++, new THREE.Color(["#5a2fa8", "#7a3fc8", "#4a2490"][i])); }
      sortCards.add(inst); }
    const sign = plane(1.4, 0.7, new THREE.MeshStandardMaterial({ map: paperTex(512, 256, (c, w, h) => { c.fillStyle = "#fff6e0"; c.fillRect(0, 0, w, h); c.strokeStyle = "#ff7a3d"; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14); c.fillStyle = "#2a1a10"; c.textAlign = "center"; c.font = FONT(56); c.fillText("HELP WANTED!", w / 2, 78); c.font = FONT(36, 600); c.fillText("Sort cards into boxes", w / 2, 140); c.fillText("and earn 🪙 coins!", w / 2, 192); }), roughness: 0.7, emissive: "#ffffff", emissiveIntensity: 0.12 }), 0, 1.75, 0.68, g);
    sign.rotation.y = Math.PI; sign.material.emissiveMap = sign.material.map;
    g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    solid(HX - 3.0, HX - 1.0, HZ - 1.25, HZ);
    g.userData.station = station({ id: "sort", kind: "sort", x: HX - 2.0, z: HZ - 1.85, face: 0, obj: g }); tapTargets.push(g);
  }

  // ---- the Christmas tree + the chickens' cozy nest box
  {
    const g = new THREE.Group(); g.position.set(-HX + 1.2, 0, -HZ + 0.65); scene.add(g); const needle = new THREE.MeshStandardMaterial({ color: "#1f5a34", roughness: 0.8 });
    cyl(0.25, 0.3, 0.32, MAT.gloss("#a8202f"), 0, 0.16, 0, g); cyl(0.06, 0.06, 0.4, M.dark, 0, 0.45, 0, g, 8);
    [[0.75, 0.9, 0.7], [0.6, 0.8, 1.2], [0.45, 0.7, 1.65], [0.28, 0.6, 2.05]].forEach(([r, h, y]) => { const c = mesh(new THREE.ConeGeometry(r, h, 18), needle, 0, y, 0, g); c.castShadow = true; });
    { const cols = ["#ff4d5e", "#ffd23f", "#4da6ff", "#ff7ad9", "#ffffff"], geo = new THREE.SphereGeometry(0.035, 10, 8), lights = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: "#ffffff" }), 27), balls = new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.12, clearcoat: 1 }), 13), m4 = new THREE.Matrix4(); let a1 = 0, a2 = 0;
      for (let i = 0; i < 40; i++) { const y = 0.55 + Math.random() * 1.6, rmax = 0.75 * (1 - (y - 0.4) / 2.0), a = Math.random() * 6.28; m4.makeTranslation(Math.cos(a) * rmax * 0.85, y, Math.sin(a) * rmax * 0.85); const c = new THREE.Color(cols[i % 5]); if (i % 3) { lights.setMatrixAt(a1, m4); lights.setColorAt(a1++, c); } else { balls.setMatrixAt(a2, m4); balls.setColorAt(a2++, c); } }
      g.add(lights, balls); }
    const starM = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), MAT.glow("#ffd23f", 2)); starM.position.set(0, 2.42, 0); g.add(starM);
    for (let i = 0; i < 4; i++) { const p = box(0.26, 0.2, 0.26, MAT.gloss(["#c8283c", "#2f6fe8", "#2fa865", "#8a3cf0"][i]), Math.cos(i * 1.6 + 0.5) * 0.65, 0.1, Math.sin(i * 1.6 + 0.5) * 0.65, g, 0.02); p.rotation.y = i; p.castShadow = true; box(0.27, 0.21, 0.05, MAT.gloss("#ffd23f"), 0, 0, 0, p, 0.01); }
    const L = new THREE.PointLight("#ffb070", 1.8, 3, 2); L.position.set(0.4, 1.4, 0.6); g.add(L);
    solid(-HX, -HX + 2.0, -HZ, -HZ + 1.4);
    const n = new THREE.Group(); n.position.set(HX - 1.2, 0, -HZ + 0.6); scene.add(n);
    box(1.1, 0.3, 0.8, M.oak, 0, 0.15, 0, n, 0.02); { const straw = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.006, 0.006, 0.3, 4), new THREE.MeshStandardMaterial({ color: "#e8c46a", roughness: 1 }), 30), o = new THREE.Object3D(); for (let i = 0; i < 30; i++) { o.position.set((Math.random() - 0.5) * 0.9, 0.31, (Math.random() - 0.5) * 0.6); o.rotation.set(Math.random() * 3, Math.random() * 3, Math.PI / 2); o.updateMatrix(); straw.setMatrixAt(i, o.matrix); } n.add(straw); }
    mesh(new THREE.SphereGeometry(0.05, 16, 12), MAT.gloss("#fff8ee"), 0.2, 0.34, 0.1, n).scale.y = 1.3; mesh(new THREE.SphereGeometry(0.05, 16, 12), MAT.metal("#ffcf4a", 0.2), 0.32, 0.34, 0.0, n).scale.y = 1.3;
    plane(0.8, 0.3, new THREE.MeshStandardMaterial({ map: paperTex(256, 96, (c, w, h) => { c.fillStyle = "#fff6e0"; c.fillRect(0, 0, w, h); c.fillStyle = "#6a3a1a"; c.font = FONT(36); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("🐔 Chicken Nap Spot", w / 2, h / 2); }), roughness: 0.8 }), 0, 0.15, 0.41, n);
    solid(HX - 1.8, HX, -HZ, -HZ + 1.1);
  }

  // ---- front wall: the shop door + two windows looking at a snowy street; posters everywhere
  {
    const out = new THREE.MeshStandardMaterial({ map: outsideTex(), emissive: "#ffffff", emissiveIntensity: 0.55, roughness: 1 }); out.emissiveMap = out.map;
    for (const x of [-3.0, 3.0]) { const w = plane(1.6, 1.2, out, x, 1.75, HZ - 0.02, scene); w.rotation.y = Math.PI; const fr = new THREE.Group(); fr.position.set(x, 1.75, HZ - 0.05); scene.add(fr); for (const [w2, h2, px, py] of [[1.7, 0.07, 0, 0.62], [1.7, 0.07, 0, -0.62], [0.07, 1.3, 0.82, 0], [0.07, 1.3, -0.82, 0], [0.05, 1.2, 0, 0], [1.6, 0.05, 0, 0]]) box(w2, h2, 0.06, M.cream, px, py, 0, fr, 0.01); box(1.8, 0.06, 0.2, M.cream, 0, -0.68, -0.06, fr, 0.01); }
    const door = plane(1.1, 2.3, out, 0, 1.15, HZ - 0.02, scene); door.rotation.y = Math.PI;
    const df = new THREE.Group(); df.position.set(0, 1.15, HZ - 0.05); scene.add(df); for (const [w2, h2, px, py] of [[1.24, 0.08, 0, 1.17], [0.08, 2.34, 0.6, 0], [0.08, 2.34, -0.6, 0], [1.1, 0.5, 0, -0.9]]) box(w2, h2, 0.07, M.dark, px, py, 0, df, 0.01);
    const open = plane(0.5, 0.2, new THREE.MeshStandardMaterial({ map: paperTex(256, 100, (c, w, h) => { c.fillStyle = "#1a0d06"; c.fillRect(0, 0, w, h); c.fillStyle = "#ff6a8a"; c.shadowColor = "#ff2f6a"; c.shadowBlur = 14; c.font = FONT(64); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("OPEN", w / 2, h / 2 + 3); }), emissive: "#ffffff", emissiveIntensity: 0.9 }), 0, 1.75, HZ - 0.08, scene); open.rotation.y = Math.PI; open.material.emissiveMap = open.material.map;
    const wreath = mesh(new THREE.TorusGeometry(0.2, 0.06, 10, 28), new THREE.MeshStandardMaterial({ color: "#1f5a34", roughness: 0.8 }), 0, 2.05, HZ - 0.1, scene); wreath.rotation.y = Math.PI; mesh(new THREE.SphereGeometry(0.035, 10, 8), MAT.gloss("#c8283c"), 0, 1.86, HZ - 0.15, scene);
    const poster = (x, z, ry, y, draw) => { const p = plane(0.9, 1.25, new THREE.MeshStandardMaterial({ map: paperTex(360, 500, draw), roughness: 0.7 }), x, y, z, scene); p.rotation.y = ry; return p; };
    poster(-HX + 1.3, HZ - 0.02, Math.PI, 2.0, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#ff8a5c"); gr.addColorStop(0.6, "#14b7b0"); gr.addColorStop(1, "#0b5a6a"); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = FONT(30); c.fillText("NOW IN STORE", w / 2, 50); c.font = FONT(64); c.lineWidth = 10; c.strokeStyle = "#24124a"; c.strokeText("THE ISLEE", w / 2, 130); c.fillStyle = "#ffe07a"; c.fillText("THE ISLEE", w / 2, 130); c.font = `160px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`; c.fillText("🏝️", w / 2, 320); c.fillStyle = "#fff"; c.font = FONT(26, 600); c.fillText("What lives on the island?", w / 2, 440); });
    poster(HX - 1.3, HZ - 0.02, Math.PI, 2.0, (c, w, h) => { c.fillStyle = "#1f5a34"; c.fillRect(0, 0, w, h); c.fillStyle = "#c8283c"; c.fillRect(0, 0, w, 90); c.fillStyle = "#fff"; c.textAlign = "center"; c.font = FONT(44); c.fillText("NEW! 🎄", w / 2, 62); c.font = FONT(50); c.fillText("Jolly", w / 2, 160); c.fillText("Jingle", w / 2, 215); c.font = `130px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`; c.fillText("🎅", w / 2, 360); c.font = FONT(26, 600); c.fillText("Christmas cards are here!", w / 2, 460); });
    // a rarity chart next to the counter so the odds are on the wall too
    poster(-3.4, -HZ + 0.02, 0, 2.0, (c, w, h) => { c.fillStyle = "#fff6e0"; c.fillRect(0, 0, w, h); c.fillStyle = "#24124a"; c.textAlign = "center"; c.font = FONT(34); c.fillText(`${RARITIES.length} RARITIES`, w / 2, 46); const rh = 392 / RARITIES.length; RARITIES.forEach((R, i) => { c.fillStyle = R.color; c.beginPath(); c.roundRect ? c.roundRect(30, 66 + i * rh, w - 60, rh - 5, (rh - 5) / 2) : c.rect(30, 66 + i * rh, w - 60, rh - 5); c.fill(); c.fillStyle = "#fff"; c.font = FONT(20); c.fillText(`${R.icon} ${R.name}`, w / 2, 66 + i * rh + rh / 2 + 4); }); c.fillStyle = "#24124a"; c.font = FONT(20, 600); c.fillText("The shiny ones are SUPER rare!", w / 2, 488); });
    poster(3.4, -HZ + 0.02, 0, 2.0, (c, w, h) => { c.fillStyle = "#fff2c8"; c.fillRect(0, 0, w, h); c.fillStyle = "#6a3a1a"; c.textAlign = "center"; c.font = FONT(40); c.fillText("CLUCK CLUB", w / 2, 60); c.font = `200px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`; c.fillText("🐔", w / 2, 280); c.font = FONT(28, 600); c.fillText("The chickens", w / 2, 400); c.fillText("say hi! Bawk!", w / 2, 440); });
  }

  // ---- chickens wandering the shop floor (tap one!)
  const chickens = ["#ffffff", "#c8743a", "#ffcf4a"].map((c, i) => { const ch = makeChicken(c); ch.group.scale.setScalar(1.25); ch.group.add(blobShadow(0.22, 0.45)); scene.add(ch.group); ch.golden = c === "#ffcf4a"; ch.pos = V(-1.5 + i * 1.5, 0, 1.8); ch.tgt = ch.pos.clone(); ch.wait = Math.random() * 2; ch.walk = 0; ch.peck = 0; ch.cool = 0; ch.yaw = 0; ch.hop = 0; ch.group.userData.chicken = ch; return ch; });
  const eggs = [];
  function layEgg(ch) {
    const golden = ch.golden, egg = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), (golden ? MAT.metal("#ffcf4a", 0.15) : MAT.gloss("#fff8ee")).clone()); egg.material.transparent = true; egg.scale.set(1, 1.3, 1);
    egg.position.copy(ch.pos).add(V(Math.sin(ch.yaw + Math.PI) * 0.2, 0.06, Math.cos(ch.yaw + Math.PI) * 0.2)); egg.castShadow = true; scene.add(egg); eggs.push({ m: egg, t: 0 });
  }

  // ---- YOU
  const look = (() => { try { return { ...DEFAULT_LOOK, ...JSON.parse(localStorage.getItem("emmy.pets.avatar") || "{}") }; } catch { return { ...DEFAULT_LOOK }; } })();
  let av = null; const dressUp = (l) => { if (av) { scene.remove(av.root); av.dispose(); } av = makeAvatar(l); av.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); av.root.add(blobShadow(0.38, 0.4)); scene.add(av.root); }; dressUp(look);
  const me = { x: 1.0, z: 1.5, yaw: Math.PI, speed: 0, tx: null, tz: null, goal: null, mode: "idle", modeT: 0 };
  const blocked = (x, z, r = ME_R) => x < -HX + r || x > HX - r || z < -HZ + r || z > HZ - r || solids.some(([a, b, c, d]) => x > a - r && x < b + r && z > c - r && z < d + r);
  function push() { // slide out of furniture
    me.x = clamp(me.x, -HX + ME_R, HX - ME_R); me.z = clamp(me.z, -HZ + ME_R, HZ - ME_R);
    for (const [a, b, c, d] of solids) { const x0 = a - ME_R, x1 = b + ME_R, z0 = c - ME_R, z1 = d + ME_R; if (me.x > x0 && me.x < x1 && me.z > z0 && me.z < z1) { const dl = me.x - x0, dr = x1 - me.x, dn = me.z - z0, df = z1 - me.z, m = Math.min(dl, dr, dn, df); if (m === dl) me.x = x0; else if (m === dr) me.x = x1; else if (m === dn) me.z = z0; else me.z = z1; } }
  }

  // ---- camera: over your shoulder, drag to look around, never leaves the room
  const cam = { yaw: 0, pitch: 0.5, dist: 3.7, x: 0, y: 2.6, z: 7 }; let camYawT = 0;
  function placeCamera(dt, snap) {
    const sh = 0.42 * Math.min(1, camera.aspect), tx = clamp(me.x + Math.cos(cam.yaw) * sh, -HX + 0.3, HX - 0.3), ty = 1.05, tz = clamp(me.z - Math.sin(cam.yaw) * sh, -HZ + 0.3, HZ - 0.3), asp = camera.aspect, // over your right shoulder
      d = cam.dist + (asp < 0.8 ? (0.8 - asp) * 2.4 : 0);
    let dx = Math.sin(cam.yaw) * Math.cos(cam.pitch), dy = Math.sin(cam.pitch), dz = Math.cos(cam.yaw) * Math.cos(cam.pitch), t = d;
    const lim = (p, v, lo, hi) => (v > 0 ? (hi - p) / v : v < 0 ? (lo - p) / v : Infinity);
    t = Math.min(t, lim(tx, dx, -HX + 0.25, HX - 0.25), lim(tz, dz, -HZ + 0.25, HZ - 0.25));
    // squeezed by a wall? go UP and look down instead of bumping into your own head
    const hz = Math.hypot(dx, dz) * t, up = t < d ? Math.sqrt(Math.max(0, d * d - hz * hz)) : dy * d;
    const px = tx + dx * t, py = Math.min(HY - 0.45, ty + up), pz = tz + dz * t, k = snap ? 1 : 1 - Math.exp(-dt * 7);
    cam.x += (px - cam.x) * k; cam.y += (py - cam.y) * k; cam.z += (pz - cam.z) * k;
    camera.position.set(cam.x, cam.y, cam.z); camera.lookAt(tx, ty + 0.15, tz);
  }

  // ---- input: joystick (touch, left side) · keys · tap to walk · drag to look
  const joyEl = document.createElement("div"), knob = document.createElement("div");
  joyEl.style.cssText = "position:fixed;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;background:rgba(255,255,255,.22);border:3px solid rgba(255,255,255,.5);display:none;pointer-events:none;z-index:6;backdrop-filter:blur(3px)";
  knob.style.cssText = "position:absolute;left:32px;top:32px;width:50px;height:50px;border-radius:50%;background:#ffd25f;border:3px solid #24124a"; joyEl.appendChild(knob); document.body.appendChild(joyEl);
  const joy = { id: null, cx: 0, cy: 0, x: 0, y: 0 }, keys = new Set(); let locked = false, active = false, down = null;
  const KEYS = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"];
  addEventListener("keydown", (e) => { if (!active || locked) return; const k = e.key.toLowerCase(); if (KEYS.includes(k)) { keys.add(k); e.preventDefault(); } });
  addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase())); addEventListener("blur", () => keys.clear());
  const endJoy = () => { joy.id = null; joy.x = joy.y = 0; joyEl.style.display = "none"; };
  function pointer(type, e) {
    if (locked) { endJoy(); down = null; return; }
    if (type === "down") {
      if (e.pointerType !== "mouse" && joy.id == null && e.clientX < innerWidth * 0.42 && e.clientY > innerHeight * 0.35) { joy.id = e.pointerId; joy.cx = e.clientX; joy.cy = e.clientY; joy.x = joy.y = 0; joyEl.style.left = e.clientX + "px"; joyEl.style.top = e.clientY + "px"; joyEl.style.display = "block"; knob.style.transform = ""; return; }
      down = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: camYawT, pitch: cam.pitch, moved: 0 };
    } else if (type === "move") {
      if (e.pointerId === joy.id) { let dx = e.clientX - joy.cx, dy = e.clientY - joy.cy; const d = Math.hypot(dx, dy); if (d > 46) { dx *= 46 / d; dy *= 46 / d; } joy.x = dx / 46; joy.y = dy / 46; knob.style.transform = `translate(${dx}px,${dy}px)`; return; }
      if (down && down.id === e.pointerId) { const dx = e.clientX - down.x, dy = e.clientY - down.y; down.moved = Math.max(down.moved, Math.hypot(dx, dy)); if (down.moved > 8) { camYawT = down.yaw - dx * 0.006; cam.pitch = clamp(down.pitch + dy * 0.003, 0.18, 0.85); } }
    } else if (type === "up" || type === "cancel") {
      if (e.pointerId === joy.id) { endJoy(); return; }
      const tapped = type === "up" && down && down.moved <= 8; down = null; if (tapped) tapAt(e);
    }
  }
  function tapAt(e) {
    const hit = stage.pick(e, [...chickens.map((c) => c.group), ...tapTargets, floor]); if (!hit) return;
    let o = hit.object; while (o && !o.userData.chicken && !o.userData.station && !o.userData.showcase && o !== floor) o = o.parent;
    if (!o) return;
    if (o.userData.chicken) { const ch = o.userData.chicken; ch.tgt.copy(ch.pos); ch.wait = 1.2; ch.hop = 1; SFX.bawk(); if (ch.cool > 0) { ev.chickenBusy && ev.chickenBusy(); return; } ch.cool = 20; ch.peck = 0.8; setTimeout(() => { layEgg(ch); SFX.eggPop(); ev.egg && ev.egg(ch.golden ? 8 : 2 + Math.floor(Math.random() * 2), screenOf(ch.pos.clone().add(V(0, 0.3, 0)))); }, 650); return; }
    if (o.userData.showcase) { ev.showcase && ev.showcase(); return; }
    if (o.userData.station) { const S = o.userData.station; if (near === S) { ev.open && ev.open(S); return; } walkTo(S); return; }
    if (o === floor) { const p = hit.point; me.tx = clamp(p.x, -HX + 0.4, HX - 0.4); me.tz = clamp(p.z, -HZ + 0.4, HZ - 0.4); me.goal = null; ev.walk && ev.walk(); }
  }
  function walkTo(S) { me.tx = S.x; me.tz = S.z; me.goal = S; SFX.tap(); }
  function screenOf(v) { const p = v.clone().project(camera); return { x: ((p.x + 1) / 2) * innerWidth, y: ((1 - p.y) / 2) * innerHeight }; }

  // ---- the frame loop
  let near = null, stepT = 0;
  function update(dt, t) {
    tickHolo(t);
    // move: joystick / keys are relative to the camera
    let ix = joy.x, iy = -joy.y;
    if (keys.has("a") || keys.has("arrowleft")) ix -= 1; if (keys.has("d") || keys.has("arrowright")) ix += 1; if (keys.has("w") || keys.has("arrowup")) iy += 1; if (keys.has("s") || keys.has("arrowdown")) iy -= 1;
    const mag = Math.min(1, Math.hypot(ix, iy)); let moving = false;
    if (!locked && mag > 0.12) {
      me.tx = null; me.goal = null; const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
      const vx = (rx * ix + fx * iy) / (mag || 1), vz = (rz * ix + fz * iy) / (mag || 1), sp = 3.3 * mag;
      const nx = me.x + vx * sp * dt, nz = me.z + vz * sp * dt; if (!blocked(nx, me.z)) me.x = nx; if (!blocked(me.x, nz)) me.z = nz;
      me.yaw += wrapA(Math.atan2(vx, vz) - me.yaw) * Math.min(1, dt * 12); me.speed = mag; moving = true;
    } else if (!locked && me.tx != null) {
      const dx = me.tx - me.x, dz = me.tz - me.z, d = Math.hypot(dx, dz);
      if (d < 0.08) { me.tx = null; me.speed = 0; if (me.goal) { const S = me.goal; me.goal = null; me.yaw = S.face; camYawT = cam.yaw + wrapA(S.face + Math.PI - cam.yaw); ev.arrive && ev.arrive(S); } }
      else { const st = Math.min(d, 3.3 * dt), nx = me.x + (dx / d) * st, nz = me.z + (dz / d) * st; const ox = me.x, oz = me.z; if (!blocked(nx, me.z)) me.x = nx; if (!blocked(me.x, nz)) me.z = nz;
        if (Math.hypot(me.x - ox, me.z - oz) < st * 0.2) { // stuck on furniture: slide around it
          const sx = -dz / d, sz = dx / d; for (const s of [1, -1]) { const ax = me.x + sx * s * st, az = me.z + sz * s * st; if (!blocked(ax, az)) { me.x = ax; me.z = az; break; } } }
        me.yaw += wrapA(Math.atan2(dx, dz) - me.yaw) * Math.min(1, dt * 10); me.speed = 1; moving = true; }
    } else me.speed = 0;
    push();
    if (moving) { stepT += dt; if (stepT > 0.32) { stepT = 0; SFX.step(); } }
    av.root.position.set(me.x, 0, me.z); av.root.rotation.y = me.yaw;
    if (me.modeT > 0) { me.modeT -= dt; if (me.modeT <= 0) me.mode = "idle"; }
    av.update(dt, t, me.speed, moving ? "walk" : me.mode);
    const fov = camera.aspect < 1 ? Math.min(74, 55 + (1 - camera.aspect) * 40) : 55; if (Math.abs(camera.fov - fov) > 0.1) { camera.fov = fov; camera.updateProjectionMatrix(); } // portrait screens see a bit wider
    sun.castShadow = stage.quality > 0; // the slowest tier skips real shadows (the blob shadows stay)
    // the camera swings round behind you to look the way you're heading (not when you walk backwards toward it, or while you drag to look)
    if (moving && !(down && down.moved > 8)) { const want = me.yaw + Math.PI, off = wrapA(want - camYawT), k = Math.min(1, Math.max(0, 0.5 + Math.cos(off))); camYawT += off * k * Math.min(1, dt * 3.2); }
    cam.yaw += wrapA(camYawT - cam.yaw) * Math.min(1, dt * 8); placeCamera(dt, false);
    // which station are you standing at?
    let best = null, bd = 1.15; for (const S of stations) { const d = Math.hypot(S.x - me.x, S.z - me.z); if (d < bd) { bd = d; best = S; } }
    if (best !== near) { near = best; ev.near && ev.near(near); if (near && near.kind === "counter") { SFX.cluck(); pennyHi = 1.2; } }
    // shop life: hero packs turn, the chase card spins, Penny bobs and says hi
    heroes.forEach((h, i) => { h.rotation.y = Math.sin(t * 0.8 + i) * 0.5; h.position.y = 1.18 + Math.sin(t * 1.6 + i) * 0.015; });
    showcase.rotation.y = t * 0.6;
    pennyHi = Math.max(0, pennyHi - dt); pennyRef.head.rotation.x = pennyHi > 0 ? Math.sin(pennyHi * 12) * 0.25 : Math.sin(t * 0.7) * 0.06; pennyRef.body.rotation.z = Math.sin(t * 1.1) * 0.03;
    pennyRef.group.rotation.y = damp(pennyRef.group.rotation.y, Math.atan2(me.x - (-0.2), me.z - (-HZ + 0.5)) * 0.6, 3, dt);
    for (const ch of chickens) {
      const d = ch.tgt.clone().sub(ch.pos); d.y = 0; const dist = d.length();
      if (ch.peck > 0) { ch.peck -= dt; ch.head.rotation.x = Math.max(0, Math.sin(ch.peck * 14)) * 0.9; ch.body.rotation.x = Math.max(0, Math.sin(ch.peck * 14)) * 0.25; }
      else if (dist > 0.05 && ch.wait <= 0) { const step = d.normalize().multiplyScalar(Math.min(dist, 0.5 * dt)); const nx = ch.pos.x + step.x, nz = ch.pos.z + step.z; if (blocked(nx, nz, 0.2)) { ch.tgt.copy(ch.pos); } else { ch.pos.x = nx; ch.pos.z = nz; } ch.yaw = Math.atan2(step.x, step.z); ch.walk += dt * 12; ch.head.rotation.x = 0; ch.body.rotation.x = 0; }
      else { ch.wait -= dt; if (ch.wait <= 0 && dist <= 0.05) { for (let k = 0; k < 6; k++) { const nx = (Math.random() - 0.5) * (HX * 2 - 3), nz = -HZ + 2.6 + Math.random() * (HZ * 2 - 4); if (!blocked(nx, nz, 0.25)) { ch.tgt.set(nx, 0, nz); break; } } ch.wait = 0.6 + Math.random() * 3; if (Math.random() < 0.3) ch.peck = 0.9; } ch.head.rotation.x = damp(ch.head.rotation.x, 0, 6, dt); }
      ch.hop = Math.max(0, ch.hop - dt * 2.5); ch.cool = Math.max(0, ch.cool - dt);
      ch.group.position.set(ch.pos.x, Math.abs(Math.sin(ch.walk)) * 0.025 + Math.sin(ch.hop * Math.PI) * 0.2, ch.pos.z); ch.group.rotation.y = damp(ch.group.rotation.y, ch.yaw, 8, dt);
      ch.legs[0].rotation.x = Math.sin(ch.walk) * 0.5; ch.legs[1].rotation.x = -Math.sin(ch.walk) * 0.5;
      if (active && Math.random() < dt * 0.03) SFX.cluck();
    }
    for (let i = eggs.length - 1; i >= 0; i--) { const e = eggs[i]; e.t += dt; e.m.rotation.z = Math.sin(e.t * 25) * 0.25 * Math.min(1, e.t * 2); if (e.t > 0.9) { const s = 1 + (e.t - 0.9) * 6; e.m.scale.set(s, s * 1.3, s); e.m.material.opacity = Math.max(0, 1 - (e.t - 0.9) * 5); } if (e.t > 1.15) { scene.remove(e.m); e.m.material.dispose(); eggs.splice(i, 1); } }
  }
  let pennyHi = 0;
  placeCamera(0, true);
  return {
    setLook: (l) => dressUp(l),
    scene, camera, bloom: 0.28, bloomThreshold: 1.0, update, pointer, stations, chickens, me,
    enter() { active = true; placeCamera(0, true); }, leave() { active = false; keys.clear(); endJoy(); },
    set locked(v) { locked = v; if (v) { keys.clear(); endJoy(); me.tx = null; } }, get locked() { return locked; },
    get near() { return near; }, walkTo, cheer(s = 1.6) { me.mode = "cheer"; me.modeT = s; }, wave(s = 1.2) { me.mode = "wave"; me.modeT = s; },
    teleport(x, z) { me.x = x; me.z = z; me.tx = null; push(); placeCamera(0, true); },
    goTo(id) { const S = stations.find((s) => s.id === id); if (S) { me.x = S.x; me.z = S.z; me.yaw = S.face; me.tx = null; camYawT = cam.yaw = S.face + Math.PI; push(); placeCamera(0, true); } return S; },
    setYaw(y) { camYawT = cam.yaw = y; placeCamera(0, true); }, blocked,
  };
}
