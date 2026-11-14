// ==========================================================================
//  Emmy's Pet Pals — YOU! A walking-around person in a style all its own.
//
//  Every other game uses cel shading + chunky outlines (or modelled faces).
//  Pet Pals people are soft "clay chibis": smooth, rounded, no outlines,
//  a giant head with a painted face, and a cozy animal ONESIE (bunny, kitty,
//  bear, chicken, frog, dino, unicorn…) with the hood up.
//
//  makeAvatar(look) → { root, update(dt, t, speed, mode), dispose }
//    mode: idle · walk · pet (reach out and pat) · wave · hug · cheer
//  LOOK (the options) / DEFAULT_LOOK / avatarPreview(canvas) → { set(look), stop() }
// ==========================================================================
import { THREE, canvasTex } from "../pizza3d/toon.js";

export const LOOK = {
  skin: [0xffe0c8, 0xf6c9a4, 0xe2a77c, 0xc4865a, 0x96603e, 0x6a4128],
  hair: [0x5a3420, 0x2a1a14, 0xf0c35a, 0xc0502a, 0xff86b3, 0x9a7aff, 0x6ec6ff, 0xf4f0ea],
  hairStyle: ["bob", "pigtails", "long", "bun", "short", "curly"],
  onesie: ["none", "bunny", "kitty", "bear", "chicken", "frog", "dino", "unicorn", "panda"],
  color: [0xffb3d6, 0xbfe8ff, 0xfff0a0, 0xc9f2c0, 0xd8c2ff, 0xffd0a8, 0xffffff, 0xff8a9a],
  bottom: ["pants", "shorts", "skirt"],
  shoes: [0xff6fae, 0x4aa8ff, 0xffffff, 0xffd23f, 0x6a4a3a, 0x9a6bff],
  eyes: ["sparkle", "happy", "lashes"],
  extra: ["none", "glasses", "bow", "flower", "freckles"],
};
export const DEFAULT_LOOK = { skin: 0xffe0c8, hair: 0x5a3420, hairStyle: "pigtails", onesie: "bunny", color: 0xffb3d6, bottom: "pants", shoes: 0xff6fae, eyes: "sparkle", extra: "none" };
export const ONESIE_NAMES = { none: "No onesie", bunny: "🐰 Bunny", kitty: "🐱 Kitty", bear: "🐻 Bear", chicken: "🐔 Chicken", frog: "🐸 Frog", dino: "🦖 Dino", unicorn: "🦄 Unicorn", panda: "🐼 Panda" };

// soft clay: smooth, a touch of sheen, no outlines at all
const clayCache = new Map();
function clay(color, { em = 0, rough = 0.62 } = {}) { const k = `${color}|${em}|${rough}`; if (!clayCache.has(k)) clayCache.set(k, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, emissive: em })); return clayCache.get(k); }
const S = (r, ws = 28, hs = 20) => new THREE.SphereGeometry(r, ws, hs);
function mesh(geo, mat, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); return m; }
const shade = (c, k) => { const col = new THREE.Color(c); col.offsetHSL(0, 0, k); return col.getHex(); };

// a painted face: big round eyes with two shines, rosy cheeks, a tiny smile
const faceCache = new Map();
function faceTex(eyes, extra, closed) {
  const key = `${eyes}|${extra}|${closed}`; if (faceCache.has(key)) return faceCache.get(key);
  const t = canvasTex(256, 256, (g) => {
    g.lineCap = "round"; const ey = 120, ex = 50;
    g.fillStyle = "rgba(255,110,140,.42)"; for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 78, 160, 22, 0, 7); g.fill(); }
    if (extra === "freckles") { g.fillStyle = "rgba(170,90,50,.55)"; for (const s of [-1, 1]) for (const [dx, dy] of [[-10, -6], [6, -2], [-2, 8], [12, 10]]) { g.beginPath(); g.arc(128 + s * 78 + dx, 152 + dy, 3, 0, 7); g.fill(); } }
    g.fillStyle = "#3a2018"; g.strokeStyle = "#3a2018"; g.lineWidth = 9;
    for (const s of [-1, 1]) {
      const x = 128 + s * ex;
      if (closed || eyes === "happy") { g.beginPath(); g.arc(x, ey + 8, 17, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); continue; }
      g.beginPath(); g.ellipse(x, ey, 17, 21, 0, 0, 7); g.fill();
      const gr = g.createLinearGradient(0, ey - 20, 0, ey + 21); gr.addColorStop(0, "rgba(120,70,40,0)"); gr.addColorStop(1, "rgba(200,120,80,.55)"); g.fillStyle = gr; g.beginPath(); g.ellipse(x, ey, 17, 21, 0, 0, 7); g.fill(); g.fillStyle = "#3a2018";
      g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 6, ey - 8, 7, 0, 7); g.fill(); g.beginPath(); g.arc(x + 6, ey + 7, 3.5, 0, 7); g.fill(); g.fillStyle = "#3a2018";
      if (eyes === "lashes") { g.lineWidth = 5; for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(x + s * (10 + k * 4), ey - 16 + k * 6); g.lineTo(x + s * (20 + k * 5), ey - 24 + k * 6); g.stroke(); } g.lineWidth = 9; }
    }
    g.lineWidth = 7; g.strokeStyle = "#8a3a3a"; g.beginPath(); g.arc(128, 150, 13, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
  }, 1);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; faceCache.set(key, t); return t;
}

export function makeAvatar(look = DEFAULT_LOOK) {
  const L = { ...DEFAULT_LOOK, ...look };
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const skin = clay(L.skin), hair = clay(L.hair, { rough: 0.5 }), suitC = L.onesie === "panda" ? 0xffffff : L.onesie === "frog" ? 0x9fdc7a : L.onesie === "dino" ? 0x8fdc8a : L.onesie === "chicken" ? 0xfff6e6 : L.color;
  const suit = clay(suitC), suitDk = clay(shade(suitC, -0.08)), shoe = clay(L.shoes, { rough: 0.45 });
  const pantsC = L.onesie !== "none" ? suitC : shade(L.color, -0.18), pants = clay(pantsC);
  const hooded = L.onesie !== "none";
  // ---- torso (a soft bean) + belly patch
  body.add(mesh(new THREE.CapsuleGeometry(0.27, 0.22, 10, 20), suit, { y: 0.62 }));
  if (hooded) body.add(mesh(S(0.2), clay(L.onesie === "panda" ? 0xffffff : shade(suitC, 0.08)), { y: 0.58, z: 0.14, sx: 1, sy: 1.1, sz: 0.55 }));
  else { body.add(mesh(S(0.06, 12, 8), clay(0xffffff), { y: 0.78, z: 0.25 })); }
  if (L.bottom === "skirt" && !hooded) body.add(mesh(new THREE.CylinderGeometry(0.26, 0.38, 0.22, 24), pants, { y: 0.42 }));
  // ---- legs + shoes
  const legs = [];
  for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.12, 0.36, 0);
    const lc = L.bottom === "shorts" && !hooded ? skin : L.bottom === "skirt" && !hooded ? skin : L.onesie === "panda" ? clay(0x3a3440) : pants;
    l.add(mesh(new THREE.CapsuleGeometry(0.085, 0.14, 8, 14), lc, { y: -0.13 }));
    if (L.bottom === "shorts" && !hooded) l.add(mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.1, 16), pants, { y: -0.02 }));
    l.add(mesh(S(0.105, 16, 12), shoe, { y: -0.3, z: 0.04, sy: 0.7, sz: 1.3 })); legs.push(l); body.add(l); }
  // ---- arms (mitten hands)
  const arms = [];
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.3, 0.78, 0);
    a.add(mesh(new THREE.CapsuleGeometry(0.07, 0.2, 8, 14), L.onesie === "panda" ? clay(0x3a3440) : suit, { y: -0.14 }));
    a.add(mesh(S(0.08, 16, 12), skin, { y: -0.3 })); a.rotation.z = s * 0.25; arms.push(a); body.add(a); }
  // ---- head
  const head = new THREE.Group(); head.position.set(0, 1.18, 0); body.add(head);
  const HR = 0.4; head.add(mesh(S(HR, 32, 24), skin));
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTex(L.eyes, L.extra, false), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  const face = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.01, 24, 16, Math.PI / 2 - 0.75, 1.5, Math.PI / 2 - 0.62, 1.3), faceMat); face.renderOrder = 2; head.add(face);
  // hair: bangs always peek out, the rest depends on the style (and the hood)
  head.add(mesh(new THREE.SphereGeometry(HR * 1.04, 28, 14, Math.PI * 0.18, Math.PI * 0.64, 0, Math.PI * 0.33), hair, { ry: Math.PI, rx: -0.12 }));
  if (!hooded) {
    head.add(mesh(new THREE.SphereGeometry(HR * 1.06, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, { rx: -0.25, y: 0.02 }));
    const st = L.hairStyle;
    if (st === "pigtails") for (const s of [-1, 1]) { head.add(mesh(S(0.14), hair, { x: s * 0.42, y: 0.02, z: -0.08, sy: 1.25 })); head.add(mesh(S(0.05, 10, 8), clay(0xff6fae), { x: s * 0.36, y: 0.12, z: -0.06 })); }
    if (st === "long") head.add(mesh(new THREE.CapsuleGeometry(0.34, 0.3, 8, 18), hair, { y: -0.3, z: -0.14, sz: 0.55 }));
    if (st === "bob") head.add(mesh(S(HR * 1.1, 28, 16), hair, { y: -0.08, z: -0.06, sy: 0.85, sz: 0.95 }));
    if (st === "bun") head.add(mesh(S(0.16), hair, { y: 0.4, z: -0.14 }));
    if (st === "curly") for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; head.add(mesh(S(0.12, 12, 10), hair, { x: Math.cos(a) * 0.38, y: 0.12 + Math.sin(a) * 0.3 * 0.8, z: -0.1 + (Math.sin(a) > 0 ? 0 : 0.0) })); }
  } else {
    // the HOOD: a big soft dome with a rim round the face, plus ears/horn/comb
    const hood = clay(suitC);
    // tipped back so the face peeks out of the opening
    head.add(mesh(new THREE.SphereGeometry(HR * 1.16, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), hood, { rx: -0.9, y: 0.0, z: -0.03 }));
    head.add(mesh(new THREE.SphereGeometry(HR * 1.17, 30, 6, 0, Math.PI * 2, Math.PI * 0.57, Math.PI * 0.05), suitDk, { rx: -0.9, y: 0.0, z: -0.03 }));
    const O = L.onesie, ears = (geo, mat, o) => { for (const s of [-1, 1]) head.add(mesh(geo, mat, { ...o, x: s * o.x, rz: -s * (o.rz || 0) })); };
    if (O === "bunny") ears(new THREE.CapsuleGeometry(0.08, 0.36, 8, 14), hood, { x: 0.17, y: 0.6, z: -0.05, rz: 0.18, sz: 0.6 });
    if (O === "kitty") ears(new THREE.ConeGeometry(0.13, 0.24, 18), hood, { x: 0.26, y: 0.46, rz: 0.4 });
    if (O === "bear") ears(S(0.12), hood, { x: 0.3, y: 0.38, sz: 0.6 });
    if (O === "panda") ears(S(0.12), clay(0x3a3440), { x: 0.3, y: 0.38, sz: 0.6 });
    if (O === "frog") ears(S(0.13), hood, { x: 0.18, y: 0.46, z: 0.08 }), ears(S(0.055, 12, 10), clay(0x2a2228), { x: 0.18, y: 0.48, z: 0.2 });
    if (O === "chicken") { for (let i = 0; i < 3; i++) head.add(mesh(S(0.08, 12, 10), clay(0xff5a5f), { y: 0.5 + (i === 1 ? 0.05 : 0), z: -0.06 + (i - 1) * 0.09, sx: 0.6 })); head.add(mesh(new THREE.ConeGeometry(0.06, 0.14, 12), clay(0xffc21a), { y: 0.38, z: 0.42, rx: Math.PI / 2 + 0.4 })); }
    if (O === "dino") { for (let i = 0; i < 4; i++) head.add(mesh(new THREE.ConeGeometry(0.07, 0.15, 10), clay(0xffd23f), { y: 0.48 - i * 0.12, z: -0.06 - i * 0.12, rx: -0.6 - i * 0.3 })); for (let i = 0; i < 3; i++) body.add(mesh(new THREE.ConeGeometry(0.06, 0.13, 10), clay(0xffd23f), { y: 0.8 - i * 0.14, z: -0.26 - (i === 1 ? 0.02 : 0), rx: -1.4 })); body.add(mesh(new THREE.ConeGeometry(0.12, 0.42, 16), suit, { y: 0.36, z: -0.3, rx: -2.1 })); }
    if (O === "unicorn") { head.add(mesh(new THREE.ConeGeometry(0.06, 0.3, 14), clay(0xffd23f, { em: 0x332200 }), { y: 0.58, z: 0.14, rx: 0.35 })); [0xff9ec7, 0xffe066, 0x8fe3a0, 0x8fc8ff, 0xc99cff].forEach((c, i) => head.add(mesh(S(0.08, 12, 10), clay(c), { y: 0.46 - i * 0.11, z: -0.2 - i * 0.06 }))); ears(new THREE.ConeGeometry(0.08, 0.16, 14), hood, { x: 0.22, y: 0.46, rz: 0.4 }); }
    if (O === "bunny" || O === "bear" || O === "panda" || O === "kitty") body.add(mesh(S(0.09, 14, 10), clay(O === "panda" ? 0x3a3440 : 0xffffff), { y: 0.42, z: -0.27 }));
  }
  if (L.extra === "glasses") { const m = clay(0x4a3a6a, { rough: 0.3 }); for (const s of [-1, 1]) head.add(mesh(new THREE.TorusGeometry(0.085, 0.016, 8, 24), m, { x: s * 0.13, y: 0.04, z: 0.4 })); head.add(mesh(new THREE.CapsuleGeometry(0.012, 0.06, 4, 8), m, { y: 0.06, z: 0.41, rz: Math.PI / 2 })); }
  if (L.extra === "bow") { const m = clay(0xff4f8e); for (const s of [-1, 1]) head.add(mesh(new THREE.ConeGeometry(0.08, 0.16, 14), m, { x: 0.2 + s * 0.08, y: hooded ? 0.48 : 0.4, z: 0.08, rz: (s * Math.PI) / 2, sz: 0.5 })); head.add(mesh(S(0.045, 10, 8), m, { x: 0.2, y: hooded ? 0.48 : 0.4, z: 0.08 })); }
  if (L.extra === "flower") { [0, 1, 2, 3, 4].forEach((i) => { const a = (i / 5) * Math.PI * 2; head.add(mesh(S(0.05, 10, 8), clay(0xffffff), { x: -0.24 + Math.cos(a) * 0.06, y: (hooded ? 0.44 : 0.36) + Math.sin(a) * 0.06, z: 0.16 })); }); head.add(mesh(S(0.04, 10, 8), clay(0xffd23f), { x: -0.24, y: hooded ? 0.44 : 0.36, z: 0.19 })); }
  // soft round shadow
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.36, 24), new THREE.MeshBasicMaterial({ color: 0x5a3020, transparent: true, opacity: 0.18, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.015; root.add(sh);
  root.scale.setScalar(1.05);

  let ph = 0, blink = 2.5; const open = faceTex(L.eyes, L.extra, false), shut = faceTex(L.eyes, L.extra, true);
  function update(dt, t, speed = 0, mode = "idle") {
    const w = Math.min(1, speed); ph += dt * (4 + speed * 5);
    const sw = Math.sin(ph * 1.5) * 0.7 * w;
    legs[0].rotation.x = sw; legs[1].rotation.x = -sw;
    body.position.y = Math.abs(Math.sin(ph * 1.5)) * 0.06 * w + (mode === "cheer" ? Math.abs(Math.sin(t * 9)) * 0.2 : 0);
    body.rotation.z = Math.sin(ph * 1.5) * 0.04 * w;
    let aL = -sw * 0.8, aR = sw * 0.8, zL = 0.25, zR = -0.25;
    if (mode === "pet") { aR = -1.3 + Math.sin(t * 10) * 0.25; zR = -0.1; }
    if (mode === "wave") { aR = Math.PI * 0.95; zR = -0.35 + Math.sin(t * 12) * 0.35; }
    if (mode === "hug") { aL = aR = -1.2; zL = -0.35; zR = 0.35; }
    if (mode === "cheer") { aL = aR = Math.PI * 0.9; zL = 0.4 + Math.sin(t * 9) * 0.15; zR = -zL; }
    if (mode === "idle") { zL = 0.25 + Math.sin(t * 2) * 0.03; zR = -zL; }
    const k = Math.min(1, dt * 12);
    arms[0].rotation.x += (aL - arms[0].rotation.x) * k; arms[1].rotation.x += (aR - arms[1].rotation.x) * k;
    arms[0].rotation.z += (zL - arms[0].rotation.z) * k; arms[1].rotation.z += (zR - arms[1].rotation.z) * k;
    head.rotation.z = Math.sin(t * 1.3) * 0.05 + (mode === "pet" ? Math.sin(t * 3) * 0.08 : 0); head.rotation.x = mode === "pet" || mode === "hug" ? 0.18 : 0;
    blink -= dt; if (blink < 0) { faceMat.map = shut; if (blink < -0.12) { faceMat.map = open; blink = 2 + Math.random() * 3; } }
    if (mode === "cheer" || mode === "hug") faceMat.map = shut; // happy squinty eyes
  }
  function dispose() { root.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); faceMat.dispose(); }
  return { root, update, dispose, height: 1.75 };
}

// a little turning preview for the "My look" mirror
export function avatarPreview(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.outputColorSpace = THREE.SRGBColorSpace; r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  const scene = new THREE.Scene(); scene.add(new THREE.HemisphereLight(0xfff3e0, 0xffc7d8, 1.4)); const d = new THREE.DirectionalLight(0xfff6e8, 2.2); d.position.set(3, 5, 6); scene.add(d);
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 30); cam.position.set(0, 1.3, 4.6); cam.lookAt(0, 0.95, 0);
  let av = null, run = true, last = performance.now(), turn = 0.4;
  function set(look) { if (av) { scene.remove(av.root); av.dispose(); } av = makeAvatar(look); scene.add(av.root); }
  function frame(now) { if (!run) return; requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; const w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== Math.round(w * r.getPixelRatio())) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } turn += dt * 0.5; if (av) { av.root.rotation.y = Math.sin(turn) * 0.7; av.update(dt, now / 1000, 0, Math.sin(now / 1600) > 0.85 ? "wave" : "idle"); } r.render(scene, cam); }
  requestAnimationFrame(frame);
  return { set, stop() { run = false; }, start() { if (!run) { run = true; last = performance.now(); requestAnimationFrame(frame); } } };
}
