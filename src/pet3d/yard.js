// ==========================================================================
//  Emmy's Pet Pals 3D — the backyard.
//
//  createYard(canvas, hooks) → yard
//    yard.add(pet) / remove(uid) / rebuild(pet)    — pet = the saved pet record
//    yard.select(uid) / deselect()                  — zoom in on one pet (it turns to look at you)
//    yard.feed(uid, emo) · play(uid) · nap(uid) · trick(uid, id) — each returns a Promise
//    yard.bath(uid, on) / rinse(uid)                — rub to make bubbles, then a sparkly rinse
//    yard.breed(a, b, baby) → Promise               — hearts, a light from the sky, a new baby!
//    yard.walk(uid, { onTick, onFind }) → Promise   — a short trot down a flowery path
//    yard.hearts(uid, n) / thought(uid, emo) / say(uid, emo) / sparkle(uid)
//  hooks: onTap(uid) · onPet(uid) · onScrub(uid) · onCoin() · onBg()
//
//  No walking around: the whole yard fits on one screen. Tap a pet to say hi.
// ==========================================================================
import { THREE, rnd, clamp, pick, LOW_TIER, part, rbox, ball, capsule, pill, torus, toon, blobShadow, canvasTex, emojiTex, addLights, mergeStatic, rrect } from "../pizza3d/toon.js";
import { makePet, glowSprite, glowTex } from "./models.js";
import { SFX, speak } from "./audio.js";
import { makeAvatar } from "./avatar.js";
import { buildTown, buildInterior, clampWorld } from "./town.js";

const R_YARD = 11;
export const NEST = new THREE.Vector3(-7, 0, -5.6);
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function createYard(canvas, hooks = {}, look = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(LOW_TIER ? Math.min(1.5, devicePixelRatio || 1) : Math.min(2, devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = skyTex(); scene.fog = new THREE.Fog(0xffeaf4, 38, 90);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
  const lights = addLights(scene, { key: 2.1, fill: 1.35 });
  buildYard(scene);
  const town = buildTown(scene); let world = scene; // world = the scene you're in right now (outside, or inside a store)
  const ambient = buildAmbient(scene);

  // ---- pets --------------------------------------------------------------------------
  const pets = new Map(); let sel = null;
  const hitGeo = new THREE.SphereGeometry(1, 10, 8), hitMat = new THREE.MeshBasicMaterial({ visible: false });
  function spawn(d, at) {
    const m = makePet(d.sp, { look: d.look, baby: d.baby, hat: d.hat, shiny: d.shiny });
    const a = rnd(0, 6.28), r = rnd(1.5, R_YARD - 1.5);
    const P = { uid: d.uid, d, m, x: at ? at.x : Math.cos(a) * r, z: at ? at.z : Math.sin(a) * r, yaw: rnd(-3, 3), tx: 0, tz: 0, wait: rnd(0, 3), speed: 0, mode: "idle", act: null, bubble: null, modeT: 0 };
    const k = d.baby ? 0.62 : 1, big = m.sp.plan === "whale" ? 1.3 : 1;
    const hit = new THREE.Mesh(hitGeo, hitMat); hit.scale.setScalar(0.85 * k * big); hit.position.y = (m.floaty ? 0.9 : 0.65) * k; hit.userData.uid = d.uid; m.root.add(hit); P.hit = hit;
    P.tx = P.x; P.tz = P.z; m.root.position.set(P.x, 0, P.z); scene.add(m.root); pets.set(d.uid, P); return P;
  }
  function add(d) { const P = spawn(d); return P; }
  function remove(uid) { const P = pets.get(uid); if (!P) return; scene.remove(P.m.root); P.m.dispose(); pets.delete(uid); if (sel === P) sel = null; }
  function rebuild(d) { const P = pets.get(d.uid); if (!P) return; const keep = { x: P.x, z: P.z }, yaw = P.yaw, wasSel = sel === P; remove(d.uid); const N = spawn(d, keep); N.yaw = yaw; if (wasSel) sel = N; if (P.bubble) thought(d.uid, P.bubbleEmo); return N; }

  // ---- YOU: walk around with the joystick, the arrow keys / WASD, or tap the grass -----------------
  let curLook = look, you = makeAvatar(look); scene.add(you.root);
  const me = { x: 0, z: 7, yaw: Math.PI, speed: 0, tx: null, tz: null, auto: null, act: null, actT: 0 };
  function setLook(l) { curLook = l; scene.remove(you.root); you.dispose(); you = makeAvatar(l); scene.add(you.root); }
  function gesture(mode, t = 1) { me.act = mode; me.actT = t; }
  function meMove(tx, tz, spd, dt) { const dx = tx - me.x, dz = tz - me.z, d = Math.hypot(dx, dz); if (d < 0.1) { me.speed = 0; return true; } const st = Math.min(d, spd * dt); me.x += (dx / d) * st; me.z += (dz / d) * st; me.yaw += wrapA(Math.atan2(dx, dz) - me.yaw) * Math.min(1, dt * 12); me.speed = spd / 2.6; return false; }

  // ---- camera: follows you around, or snuggles in close on one pet -------------------------------
  const cam = { yaw: 0, pitch: 0.5, dist: 10.5, fx: 0, fy: 0.9, fz: 7 }, camT = { ...cam };
  let userYaw = 0, override = null;
  function overview() { Object.assign(camT, { pitch: 0.5, dist: 10.5, fx: me.x, fy: 0.9, fz: me.z }); camT.yaw = userYaw; }
  overview(); Object.assign(cam, camT);
  function focusOn(P, dist = 4.4) { const k = P.d.baby ? 0.62 : 1; camT.fx = P.x * 0.72 + me.x * 0.28; camT.fz = P.z * 0.72 + me.z * 0.28; camT.fy = (P.m.floaty ? 0.95 : 0.6) * k + (P.m.sp.plan === "whale" ? 0.3 : 0); camT.dist = (P.m.sp.plan === "whale" ? 5.6 : dist) * (P.d.baby ? 0.8 : 1); camT.pitch = 0.3; }
  function select(uid) { const P = pets.get(uid); if (!P) return; sel = P; P.tx = P.x; P.tz = P.z; P.mode = "idle"; P.callT = 0; P.visit = false;
    // walk over and stand next to your pet (on the camera side, a little to the right)
    const vx = camera.position.x - P.x, vz = camera.position.z - P.z, vl = Math.hypot(vx, vz) || 1, k = (P.d.baby ? 0.75 : 1) * (P.m.sp.plan === "whale" ? 1.4 : 1); me.auto = { x: P.x + (vx / vl) * 0.15 * k + (vz / vl) * 1.35 * k, z: P.z + (vz / vl) * 0.15 * k - (vx / vl) * 1.35 * k, P }; me.tx = null; }
  function deselect() { sel = null; overview(); }

  // ---- little effects (emoji sprites that float, fall or pop) ---------------------------------
  const fx = [];
  function emit(ch, pos, { n = 1, spread = 0.4, up = 1.4, life = 1.2, size = 0.4, g = -0.5, grow = 0.3 } = {}) {
    for (let i = 0; i < n; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex(Array.isArray(ch) ? pick(ch) : ch), transparent: true, depthWrite: false })); sp.raycast = () => {};
      sp.position.set(pos.x + rnd(-spread, spread), pos.y + rnd(-0.1, 0.2), pos.z + rnd(-spread, spread)); sp.scale.setScalar(size * rnd(0.8, 1.15)); world.add(sp);
      fx.push({ sc: world, sp, vx: rnd(-0.3, 0.3), vy: up * rnd(0.7, 1.2), vz: rnd(-0.3, 0.3), life, max: life, g, grow, s: sp.scale.x });
    }
  }
  function updateFx(dt) {
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.life -= dt; f.vy += f.g * dt; f.sp.position.x += f.vx * dt; f.sp.position.y += f.vy * dt; f.sp.position.z += f.vz * dt;
      const k = f.life / f.max; f.sp.material.opacity = Math.min(1, k * 2.5); f.sp.scale.setScalar(f.s * (1 + (1 - k) * f.grow));
      if (f.life <= 0) { f.sc.remove(f.sp); f.sp.material.dispose(); fx.splice(i, 1); } }
  }
  const headPos = (P, extra = 0) => new THREE.Vector3(P.x, P.m.height + extra, P.z);
  function hearts(uid, n = 3) { const P = pets.get(uid); if (P) emit(["💕", "❤️", "💖", "💗"], headPos(P, -0.1), { n, spread: 0.45, up: 1.3, life: 1.3, size: 0.38, g: -0.2 }); }
  function sparkle(uid, n = 10) { const P = pets.get(uid); if (P) emit(["✨", "⭐", "🌟"], headPos(P, -0.5), { n, spread: 0.8, up: 2, life: 1.2, size: 0.32, g: -1.5 }); }
  function say(uid, ch) { const P = pets.get(uid); if (P) emit(ch, headPos(P, 0.1), { n: 1, spread: 0.05, up: 0.9, life: 1.4, size: 0.5, g: -0.3, grow: 0.1 }); }

  // thought bubbles: a gentle "I'd love a snack!" over a pet's head
  const bubbleCache = new Map();
  function bubbleTex(ch) { if (bubbleCache.has(ch)) return bubbleCache.get(ch); const t = canvasTex(128, 128, (g) => { g.fillStyle = "#4a2a1a"; g.beginPath(); g.ellipse(64, 56, 54, 46, 0, 0, 7); g.fill(); g.beginPath(); g.arc(34, 112, 9, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(64, 56, 49, 41, 0, 0, 7); g.fill(); g.beginPath(); g.arc(34, 112, 6, 0, 7); g.fill(); g.font = `54px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 64, 60); }, 1); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; bubbleCache.set(ch, t); return t; }
  function thought(uid, ch) {
    const P = pets.get(uid); if (!P) return; P.bubbleEmo = ch;
    if (!ch) { if (P.bubble) { P.m.root.remove(P.bubble); P.bubble.material.dispose(); P.bubble = null; } return; }
    if (!P.bubble) { P.bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex(ch), transparent: true, depthWrite: false })); P.bubble.raycast = () => {}; P.bubble.scale.setScalar(0.62 / (P.d.baby ? 0.62 : 1)); P.m.root.add(P.bubble); }
    P.bubble.material.map = bubbleTex(ch); P.bubble.position.set(0.35 / (P.d.baby ? 0.62 : 1), (P.m.height + 0.35) / (P.d.baby ? 0.62 : 1), 0);
  }

  // ---- props that pop in for actions --------------------------------------------------------
  const bowl = new THREE.Group(); bowl.add(part(pill(0.26, 0.2, 0.14, 0.05), 0xff86b3)); bowl.add(part(pill(0.2, 0.2, 0.03, 0.01), 0xc98a4a, { y: 0.07, ol: 0 })); bowl.add(blobShadow(0.32, 0.2));
  const food = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false })); food.position.y = 0.32; food.scale.setScalar(0.45); bowl.add(food);
  const ballM = part(ball(0.13, 16, 12), 0xff5a8a); ballM.add(part(torus(0.13, 0.02), 0xffe066, { ol: 0 }));
  const bed = new THREE.Group(); bed.add(part(pill(0.85, 0.8, 0.22, 0.1), 0x9a8cff)); bed.add(part(pill(0.68, 0.68, 0.06, 0.03), 0xd8c2ff, { y: 0.1, ol: 0 })); bed.add(part(capsule(0.12, 0.9), 0xfff4dc, { y: 0.16, z: -0.5, rz: Math.PI / 2 }));
  const tub = new THREE.Group(); tub.add(part(pill(0.95, 0.8, 0.45, 0.14), 0xffffff, { y: 0.22 })); tub.add(part(pill(0.85, 0.85, 0.05, 0.02), 0x8fd8ff, { y: 0.38, ol: 0 })); for (const s of [-1, 1]) for (const t of [-1, 1]) tub.add(part(ball(0.08, 8, 6), 0xffd23f, { x: s * 0.55, z: t * 0.45, y: 0.03 }));
  const bubbles = [];

  // ---- actions (each runs a little script on a pet, then resolves) ------------------------------
  function run(uid, step) { const P = pets.get(uid); if (!P) return Promise.resolve(); return new Promise((res) => { P.act = { t: 0, step, res }; }); }
  function faceCam(P, dt) { const want = Math.atan2(camera.position.x - P.x, camera.position.z - P.z); P.yaw += wrapA(want - P.yaw) * Math.min(1, dt * 6); }
  function moveTo(P, tx, tz, spd, dt) { const dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz); if (d < 0.08) { P.speed = 0; return true; } const st = Math.min(d, spd * dt); P.x += (dx / d) * st; P.z += (dz / d) * st; P.yaw += wrapA(Math.atan2(dx, dz) - P.yaw) * Math.min(1, dt * 10); P.speed = spd / 1.4; return false; }
  function frontOf(P, d = 0.7) { return { x: P.x + Math.sin(P.yaw) * d * (P.d.baby ? 0.7 : 1), z: P.z + Math.cos(P.yaw) * d * (P.d.baby ? 0.7 : 1) }; }

  function feed(uid, emo) {
    const P = pets.get(uid); if (!P) return Promise.resolve();
    food.material.map = emojiTex(emo); food.scale.setScalar(0.45); let nomT = 0;
    return run(uid, (A, dt) => {
      if (A.t === dt) { const f = frontOf(P, P.m.sp.plan === "whale" ? 1.2 : 0.75); bowl.position.set(f.x, 0, f.z); bowl.scale.setScalar(0.01); scene.add(bowl); }
      bowl.scale.setScalar(Math.min(1, A.t * 4)); P.mode = A.t > 0.4 ? "eat" : "idle";
      if (A.t > 0.4) { nomT -= dt; if (nomT < 0) { nomT = 0.28; SFX.nom(); emit(["✨", "·"], new THREE.Vector3(bowl.position.x, 0.4, bowl.position.z), { n: 1, spread: 0.2, up: 1, life: 0.5, size: 0.18, g: -3 }); } food.scale.setScalar(0.45 * Math.max(0.05, 1 - (A.t - 0.4) / 2.2)); }
      if (A.t > 2.7) { scene.remove(bowl); P.mode = "happy"; P.modeT = 1.2; speak(P.m.sp.voice, P.d.baby); hearts(uid, 4); return true; }
    });
  }
  function play(uid) {
    const P = pets.get(uid); if (!P) return Promise.resolve();
    const home = { x: P.x, z: P.z }; let phase = 0, bx = 0, bz = 0, by = 0, vy = 0, sx = 0, sz = 0, flight = 0;
    return run(uid, (A, dt) => {
      if (phase === 0) { // throw from the camera side
        const a = rnd(0, 6.28), r = rnd(2.5, 4.5); let tx = P.x + Math.cos(a) * r, tz = P.z + Math.sin(a) * r; const rr = Math.hypot(tx, tz); if (rr > R_YARD - 0.8) { tx *= (R_YARD - 0.8) / rr; tz *= (R_YARD - 0.8) / rr; }
        sx = camera.position.x * 0.6 + P.x * 0.4; sz = camera.position.z * 0.6 + P.z * 0.4; bx = tx; bz = tz; flight = 0; scene.add(ballM); SFX.throw(); phase = 1; P.mode = "happy"; P.modeT = 0.6;
      }
      if (phase === 1) { flight += dt / 0.8; const k = Math.min(1, flight); ballM.position.set(sx + (bx - sx) * k, 1.6 * Math.sin(k * Math.PI) + 0.13 + (1 - k) * 1.2, sz + (bz - sz) * k); camT.fx = (P.x + bx) / 2; camT.fz = (P.z + bz) / 2; camT.dist = 8; camT.pitch = 0.5; if (k >= 1) { SFX.bounce(); phase = 2; vy = 2; by = 0.13; } }
      if (phase === 2) { vy -= 9 * dt; by += vy * dt; if (by < 0.13) { by = 0.13; vy = Math.abs(vy) * 0.5; } ballM.position.y = by; if (moveTo(P, bx, bz, 3.4, dt)) { phase = 3; SFX.pop(); } }
      if (phase === 3) { // carry it home in your mouth
        const f = frontOf(P, 0.42); ballM.position.set(f.x, (P.m.floaty ? 0.85 : 0.62) * (P.d.baby ? 0.62 : 1) + 0.2, f.z);
        camT.fx = P.x; camT.fz = P.z; if (moveTo(P, home.x, home.z, 2.6, dt)) { phase = 4; A.t2 = 0; }
      }
      if (phase === 4) { A.t2 += dt; faceCam(P, dt); P.speed = 0; if (A.t2 > 0.4) { scene.remove(ballM); P.mode = "happy"; P.modeT = 1.2; speak(P.m.sp.voice, P.d.baby); hearts(uid, 5); return true; } }
    });
  }
  function nap(uid) {
    const P = pets.get(uid); if (!P) return Promise.resolve(); let z = 0;
    return run(uid, (A, dt) => {
      if (A.t === dt) { bed.position.set(P.x, 0, P.z); bed.rotation.y = P.yaw; bed.scale.setScalar(0.01); scene.add(bed); P.m.setMood("sleep"); }
      bed.scale.setScalar(Math.min(1, A.t * 3) * (P.d.baby ? 0.7 : 1) * (P.m.sp.plan === "whale" ? 1.4 : 1)); P.m.root.position.y = 0.16; P.mode = "sleep"; P.speed = 0;
      z -= dt; if (z < 0) { z = 0.9; emit("💤", headPos(P, -0.2), { n: 1, spread: 0.1, up: 0.6, life: 1.8, size: 0.4, g: 0, grow: 0.6 }); SFX.snore(); }
      if (A.t > 6) { scene.remove(bed); P.m.root.position.y = 0; P.m.setMood("joy"); setTimeout(() => P.m.setMood("happy"), 1400); P.mode = "happy"; P.modeT = 1; speak(P.m.sp.voice, P.d.baby); sparkle(uid, 8); return true; }
    });
  }
  function trick(uid, id) {
    const P = pets.get(uid); if (!P) return Promise.resolve(); const T = P.m.trick; const dur = { spin: 1, jump: 1, dance: 2.2, roll: 1.4, flip: 1.4 }[id] || 1;
    return run(uid, (A) => {
      const k = Math.min(1, A.t / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; P.speed = 0;
      if (id === "spin") T.rotation.y = e * Math.PI * 2;
      if (id === "jump") T.position.y = Math.sin(k * Math.PI) * 1.4;
      if (id === "dance") { T.rotation.z = Math.sin(A.t * 10) * 0.3; T.position.y = Math.abs(Math.sin(A.t * 10)) * 0.25; T.rotation.y = Math.sin(A.t * 5) * 0.5; if (Math.random() < 0.05) emit(["🎵", "🎶"], headPos(P), { size: 0.35 }); }
      if (id === "roll") { T.rotation.z = e * Math.PI * 2; T.position.y = Math.sin(k * Math.PI) * 0.5; }
      if (id === "flip") { T.position.y = Math.sin(k * Math.PI) * 1.8; T.rotation.x = -e * Math.PI * 2; if (Math.random() < 0.3) emit(["✨", "⭐"], headPos(P, -0.4), { size: 0.3, up: 0.5 }); }
      if (k >= 1) { T.rotation.set(0, 0, 0); T.position.set(0, 0, 0); P.mode = "happy"; P.modeT = 1; hearts(uid, 3); speak(P.m.sp.voice, P.d.baby); return true; }
    });
  }
  let bathP = null;
  function bath(uid, on) {
    const P = pets.get(uid); if (on && P) { bathP = P; tub.position.set(P.x, 0, P.z); tub.scale.setScalar((P.d.baby ? 0.75 : 1.1) * (P.m.sp.plan === "whale" ? 1.4 : 1)); scene.add(tub); P.m.root.position.y = 0.32 * (P.d.baby ? 0.7 : 1); }
    else { scene.remove(tub); if (bathP) bathP.m.root.position.y = 0; bubbles.forEach((b) => { b.parent && b.parent.remove(b); b.material.dispose(); }); bubbles.length = 0; bathP = null; }
  }
  function addBubble(P, point) {
    if (bubbles.length > 26) return; const b = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex("🫧"), transparent: true, depthWrite: false })); b.raycast = () => {};
    const local = P.m.root.worldToLocal(point.clone()); b.position.copy(local).add(new THREE.Vector3(rnd(-0.1, 0.1), rnd(-0.05, 0.1), rnd(-0.1, 0.1))); b.scale.setScalar(rnd(0.22, 0.38) / (P.d.baby ? 0.62 : 1)); P.m.root.add(b); bubbles.push(b);
  }
  function rinse(uid) {
    const P = pets.get(uid); if (!P) return Promise.resolve(); let drip = 0;
    return run(uid, (A, dt) => {
      drip -= dt; if (drip < 0) { drip = 0.05; emit("💧", headPos(P, 0.6), { n: 1, spread: 0.6, up: -1, life: 0.7, size: 0.22, g: -6 }); }
      if (A.t < 0.1) SFX.splash();
      if (bubbles.length && Math.random() < dt * 20) { const b = bubbles.pop(); b.parent && b.parent.remove(b); b.material.dispose(); SFX.bubble(); }
      if (A.t > 1.6) { bath(uid, false); P.mode = "happy"; P.modeT = 1.3; sparkle(uid, 14); SFX.sparkle(); speak(P.m.sp.voice, P.d.baby); return true; }
    });
  }

  // ---- 💞 the Love Nest: hearts, then a light from the sky, then a baby! -------------------------
  const beam = buildBeam(); const nestLight = new THREE.PointLight(0xfff2c8, 0, 12, 1.5); nestLight.position.set(NEST.x, 2.5, NEST.z); scene.add(nestLight);
  function breed(uidA, uidB, babyRec) {
    const A = pets.get(uidA), B = pets.get(uidB); if (!A || !B) return Promise.resolve();
    sel = null; override = "breed";
    camT.fx = NEST.x; camT.fy = 1.4; camT.fz = NEST.z; camT.dist = 9; camT.pitch = 0.3; camT.yaw = Math.atan2(-NEST.x, 8 - NEST.z) * 0.6;
    const spots = [{ x: NEST.x - 1.1, z: NEST.z + 0.3 }, { x: NEST.x + 1.1, z: NEST.z + 0.3 }];
    const bigHearts = [];
    return new Promise((res) => {
      let t = 0, phase = 0, baby = null;
      A.act = { t: 0, step: () => false }; B.act = { t: 0, step: () => false };
      const tick = (dt) => {
        t += dt;
        if (phase === 0) { const sp = t > 2.5 ? 7 : 3.4, a = moveTo(A, spots[0].x, spots[0].z, sp, dt), b = moveTo(B, spots[1].x, spots[1].z, sp, dt); if ((a && b) || t > 5) { phase = 1; t = 0; A.speed = B.speed = 0; for (const P of [A, B]) { P.m.setMood("love"); const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex("❤️"), transparent: true, depthWrite: false })); h.raycast = () => {}; scene.add(h); bigHearts.push({ h, P }); } SFX.heart(); } }
        if (phase >= 1) { A.yaw += wrapA(Math.atan2(B.x - A.x, B.z - A.z) - A.yaw) * Math.min(1, dt * 5); B.yaw += wrapA(Math.atan2(A.x - B.x, A.z - B.z) - B.yaw) * Math.min(1, dt * 5); A.mode = B.mode = "love"; }
        bigHearts.forEach(({ h, P }, i) => { const p = 1 + Math.sin(t * 6 + i) * 0.12; h.scale.setScalar(0.7 * p); h.position.set(P.x, P.m.height + 0.45, P.z); });
        if (phase === 1) { if (Math.random() < dt * 6) emit(["💕", "💗", "💖"], new THREE.Vector3(NEST.x, 1.2, NEST.z + 0.3), { n: 1, spread: 1, up: 1, life: 1.4, size: 0.35, g: -0.1 }); if (t > 2.8) { phase = 2; t = 0; scene.add(beam.g); SFX.heaven(); } }
        if (phase === 2) {
          const k = Math.min(1, t / 1.2); beam.set(k, t); nestLight.intensity = k * 9;
          if (Math.random() < dt * 14) emit(["✨", "⭐", "🌟"], new THREE.Vector3(NEST.x, 6, NEST.z + 0.3), { n: 1, spread: 0.7, up: -1.8, life: 2.6, size: 0.3, g: 0 });
          if (t > 2.4 && !baby) { gesture("cheer", 2.2); baby = spawn(babyRec, { x: NEST.x, z: NEST.z + 0.3 }); baby.yaw = Math.atan2(camera.position.x - NEST.x, camera.position.z - NEST.z); baby.act = { t: 0, step: () => false }; baby.m.root.scale.setScalar(0.001); SFX.born(); emit(["✨", "⭐", "🌟", "💖"], new THREE.Vector3(NEST.x, 0.8, NEST.z + 0.3), { n: 16, spread: 0.9, up: 2.6, life: 1.4, size: 0.35, g: -2.5 }); }
          if (baby) { const s = Math.min(1, (t - 2.4) / 0.6), k2 = s < 1 ? 1 + Math.sin(s * Math.PI) * 0.3 : 1; baby.m.root.scale.setScalar(0.62 * s * k2); baby.m.root.position.y = (1 - s) * 1.5; baby.mode = "happy"; }
          if (t > 3.4) { phase = 3; t = 0; }
        }
        if (phase === 3) {
          const k = Math.max(0, 1 - t / 1.4); beam.set(k, t + 4); nestLight.intensity = k * 9; bigHearts.forEach(({ h }) => (h.material.opacity = k));
          if (t > 1.5) {
            scene.remove(beam.g); bigHearts.forEach(({ h }) => { scene.remove(h); h.material.dispose(); }); A.m.setMood("happy"); B.m.setMood("happy");
            A.act = B.act = null; baby.act = null; baby.m.root.position.y = 0; A.mode = B.mode = "happy"; A.modeT = B.modeT = 1.5; override = null; tickers.delete(tick); res(baby.uid); return;
          }
        }
      };
      tickers.add(tick);
    });
  }
  const tickers = new Set();

  // ---- 🦮 walkies: a short trot down a flowery path (about 20 seconds) ---------------------------------
  let walkState = null;
  function walk(uid, { onTick, onFind } = {}) {
    const P0 = pets.get(uid); if (!P0) return Promise.resolve(); const d = P0.d;
    const W = buildWalk(); const m = makePet(d.sp, { look: d.look, baby: d.baby, hat: d.hat, shiny: d.shiny }); W.scene.add(m.root);
    const DUR = 20, SPEED = 2.4; const finds = [];
    const av = makeAvatar(curLook); W.scene.add(av.root);
    const leash = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xff4f8e })); W.scene.add(leash);
    const ws = { W, m, av, leash, t: 0, z: 0, finds, next: 0.6, onTick, onFind, found: 0 };
    // friends along the way: chickens! (and they wave)
    for (let i = 0; i < 6; i++) { const c = makePet(pick(["chicken", "chicken", "duckling", "bunny", "chicken"]), { look: Math.floor(rnd(0, 3)), baby: Math.random() < 0.3 }); const s = i % 2 ? 1 : -1; c.root.position.set(s * rnd(2.6, 3.6), 0, 6 + i * 7.5); c.root.rotation.y = -s * 1.2; W.scene.add(c.root); W.friends.push({ c, said: false }); }
    walkState = ws;
    return new Promise((res) => { ws.res = res; ws.DUR = DUR; ws.SPEED = SPEED; });
  }
  function updateWalk(dt, t) {
    const ws = walkState, { W, m } = ws; ws.t += dt; const k = ws.t / ws.DUR;
    const slow = ws.t > ws.DUR - 1.2 ? Math.max(0, (ws.DUR - ws.t) / 1.2) : 1;
    ws.z += ws.SPEED * dt * slow; const x = Math.sin(ws.z * 0.25) * 0.6;
    m.root.position.set(x, 0, ws.z); m.root.rotation.y = Math.cos(ws.z * 0.25) * 0.15; m.update(dt, t, slow > 0.1 ? 1 : 0, ws.t > ws.DUR - 0.5 ? "happy" : "walk");
    const ax = x - 1.1, done = ws.t > ws.DUR - 0.5; ws.av.root.position.set(ax, 0, ws.z - 0.2); ws.av.root.rotation.y = 0; ws.av.update(dt, t, slow > 0.1 ? 0.9 : 0, done ? "cheer" : "walk");
    { const p = ws.leash.geometry.attributes.position, hy = m.height * 0.55; p.setXYZ(0, ax + 0.32, 0.55, ws.z - 0.05); p.setXYZ(1, (ax + x) / 2 + 0.1, 0.35, ws.z + 0.05); p.setXYZ(2, x - 0.12, hy, ws.z + 0.15); p.needsUpdate = true; }
    W.friends.forEach((f) => { f.c.update(dt, t, 0, Math.abs(f.c.root.position.z - ws.z) < 3 ? "happy" : "idle"); if (!f.said && f.c.root.position.z - ws.z < 2) { f.said = true; speak(f.c.sp.voice, f.c.baby); } });
    // things to find along the path
    ws.next -= dt; if (ws.next < 0 && ws.t < ws.DUR - 2) { ws.next = rnd(0.7, 1.2); const kind = pick(["🌼", "🌷", "🪙", "🪙", "🦋", "🌸", "🍓", "🪙"]); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex(kind), transparent: true, depthWrite: false })); sp.scale.setScalar(0.75); sp.position.set(rnd(-1.8, 1.8), kind === "🦋" ? 1.4 : 0.45, ws.z + rnd(6, 9)); sp.userData = { kind, ph: rnd(0, 6) }; W.scene.add(sp); ws.finds.push(sp); }
    ws.finds.forEach((sp) => { sp.position.y = (sp.userData.kind === "🦋" ? 1.4 + Math.sin(t * 3 + sp.userData.ph) * 0.3 : 0.45 + Math.abs(Math.sin(t * 3 + sp.userData.ph)) * 0.12); if (sp.userData.kind === "🦋") sp.position.x += Math.sin(t * 1.5 + sp.userData.ph) * dt; });
    for (let i = ws.finds.length - 1; i >= 0; i--) if (ws.finds[i].position.z < ws.z - 4) { W.scene.remove(ws.finds[i]); ws.finds.splice(i, 1); }
    W.fx.forEach((f, i) => { f.life -= dt; f.sp.position.y += dt * 1.5; f.sp.material.opacity = Math.max(0, f.life); if (f.life <= 0) { W.scene.remove(f.sp); W.fx.splice(i, 1); } });
    W.camera.position.set(x * 0.5 + 2.4, 3.3, ws.z - 5.4); W.camera.lookAt(x * 0.5 - 0.4, 0.7, ws.z + 3);
    ws.onTick && ws.onTick(Math.min(1, k));
    if (ws.t >= ws.DUR) { const r = ws.res, found = ws.found; walkState = null; W.dispose(); r({ found }); }
  }
  function tapWalk(nx, ny) {
    const ws = walkState; ray.setFromCamera({ x: nx, y: ny }, ws.W.camera); const hits = ray.intersectObjects(ws.finds, false);
    let best = null; if (hits.length) best = hits[0].object; else { // forgiving taps: the closest thing on screen
      let bd = 0.12; for (const sp of ws.finds) { const v = sp.position.clone().project(ws.W.camera); const dd = Math.hypot(v.x - nx, v.y - ny); if (dd < bd && v.z < 1) { bd = dd; best = sp; } } }
    if (!best) return; const i = ws.finds.indexOf(best); ws.finds.splice(i, 1); ws.W.scene.remove(best); ws.found++;
    const pop = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex("✨"), transparent: true, depthWrite: false })); pop.position.copy(best.position); pop.scale.setScalar(0.8); ws.W.scene.add(pop); ws.W.fx.push({ sp: pop, life: 0.8 });
    ws.onFind && ws.onFind(best.userData.kind);
  }

  // ---- 🪙 paw coins that pop up around the yard ---------------------------------------------------
  const coins = []; let coinT = 6;
  function spawnCoin() { const g = new THREE.Group(); g.add(part(pill(0.3, 0.3, 0.1, 0.04), 0xffc21a, { rx: Math.PI / 2, emissive: 0x3a2400 })); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), new THREE.MeshBasicMaterial({ map: emojiTex("🐾"), transparent: true, depthWrite: false })); f.position.z = 0.06; g.add(f); const b = f.clone(); b.rotation.y = Math.PI; b.position.z = -0.06; g.add(b);
    const a = rnd(0, 6.28), r = rnd(2, R_YARD - 1); g.position.set(Math.cos(a) * r, 0.5, Math.sin(a) * r); const hit = new THREE.Mesh(hitGeo, hitMat); hit.scale.setScalar(0.6); hit.userData.coin = g; g.add(hit); g.add(blobShadow(0.25, 0.2)); g.children.at(-1).position.y = -0.48; scene.add(g); coins.push(g); }

  // ---- 📣 "Here, pets!" — everybody comes running to love you --------------------------------------
  function callPets() {
    let i = 0; gesture("cheer", 1.4);
    for (const P of pets.values()) { if (P.act || P === sel) continue; const a = (i++ * 2.4) % 6.28, r = 1.5 + (i % 3) * 0.6; P.callSpot = { x: me.x + Math.cos(a) * r, z: me.z + Math.sin(a) * r }; P.callT = 7; P.modeT = 0; P.wait = 0; }
  }

  // ---- input -------------------------------------------------------------------------------------
  // touch: a joystick on the left side · drag anywhere else to look around · tap the grass to walk there
  const ray = new THREE.Raycaster(); let down = null, strokeAcc = 0, lastPt = null;
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), gp = new THREE.Vector3();
  const joyEl = document.createElement("div"), knob = document.createElement("div");
  joyEl.style.cssText = "position:fixed;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;background:rgba(255,255,255,.35);border:3px solid rgba(74,42,26,.35);display:none;pointer-events:none;z-index:6";
  knob.style.cssText = "position:absolute;left:32px;top:32px;width:50px;height:50px;border-radius:50%;background:#ffb3d6;border:3px solid #4a2a1a"; joyEl.appendChild(knob); document.body.appendChild(joyEl);
  const joy = { id: null, cx: 0, cy: 0, x: 0, y: 0 }, keys = new Set();
  addEventListener("keydown", (e) => { if (e.target.closest && e.target.closest("input,textarea")) return; const k = e.key.toLowerCase(); if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) { keys.add(k); e.preventDefault(); } });
  addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase())); addEventListener("blur", () => keys.clear());
  const ndc = (e) => { const r = canvas.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: -((e.clientY - r.top) / r.height) * 2 + 1 }; };
  function hitPet(n) { ray.setFromCamera(n, camera); const hs = ray.intersectObjects([...pets.values()].map((P) => P.hit), false); return hs[0] || null; }
  canvas.addEventListener("pointerdown", (e) => {
    try { canvas.setPointerCapture(e.pointerId); } catch {} const n = ndc(e);
    if (e.pointerType !== "mouse" && !walkState && !override && joy.id == null && e.clientX < innerWidth * 0.42 && e.clientY > innerHeight * 0.3 && (inside || !hitPet(n)) && !bathP && !locked) {
      joy.id = e.pointerId; joy.cx = e.clientX; joy.cy = e.clientY; joy.x = joy.y = 0; joyEl.style.left = e.clientX + "px"; joyEl.style.top = e.clientY + "px"; joyEl.style.display = "block"; knob.style.transform = ""; return;
    }
    down = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), n, moved: 0, yaw: userYaw }; lastPt = { x: e.clientX, y: e.clientY }; strokeAcc = 0;
  });
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerId === joy.id) { let dx = e.clientX - joy.cx, dy = e.clientY - joy.cy; const d = Math.hypot(dx, dy); if (d > 46) { dx *= 46 / d; dy *= 46 / d; } joy.x = dx / 46; joy.y = dy / 46; knob.style.transform = `translate(${dx}px,${dy}px)`; return; }
    if (!down || e.pointerId !== down.id) return; const dx = e.clientX - lastPt.x, dy = e.clientY - lastPt.y; lastPt = { x: e.clientX, y: e.clientY }; down.moved += Math.hypot(dx, dy);
    if (walkState) return;
    const n = ndc(e);
    if (sel && !sel.act || bathP) { // rubbing a pet = petting (or scrubbing in the bath)
      const target = bathP || sel; ray.setFromCamera(n, camera); const h = ray.intersectObject(target.hit, false)[0];
      if (h) { strokeAcc += Math.hypot(dx, dy); gesture("pet", 0.5); if (strokeAcc > (bathP ? 40 : 70)) { strokeAcc = 0; if (bathP) { addBubble(bathP, h.point); SFX.bubble(); hooks.onScrub && hooks.onScrub(bathP.uid); } else { hooks.onPet && hooks.onPet(sel.uid); } } return; }
    }
    if (!override && !inside && down.moved > 6) { userYaw = down.yaw - (e.clientX - down.x) * 0.006; camT.yaw = userYaw; }
  });
  const endJoy = (e) => { if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; joyEl.style.display = "none"; return true; } return false; };
  const up = (e) => {
    if (endJoy(e)) return;
    if (!down || e.pointerId !== down.id) return; const quick = down.moved < 10 && performance.now() - down.t < 450, n = down.n; down = null;
    if (!quick) return;
    if (walkState) return tapWalk(n.x, n.y);
    if (override) return;
    ray.setFromCamera(n, camera);
    if (inside) { if (locked) return; const hs = ray.intersectObjects(inside.hits(), false); if (hs.length) { me.tx = inside.talk.x; me.tz = inside.talk.z; me.talk = inside.def.id; return; } if (ray.ray.intersectPlane(ground, gp)) { me.tx = gp.x; me.tz = gp.z; me.talk = null; } return; }
    const ch = ray.intersectObjects(coins.map((g) => g.children.find((c) => c.userData.coin)), false)[0];
    if (ch) { grabCoin(ch.object.userData.coin); return; }
    const h = hitPet(n); if (h) { hooks.onTap && hooks.onTap(h.object.userData.uid); return; }
    // tap a store: walk to its door (and in you go)
    const bh = ray.intersectObjects(town.hits, false)[0];
    if (bh && !bathP) { const S = town.shops.find((x) => x.id === bh.object.userData.shop); hooks.onBg && hooks.onBg(); me.tx = S.door.x; me.tz = S.door.z; me.door = S.id; me.auto = null; return; }
    // tap the grass: walk there
    if (bathP) return;
    if (ray.ray.intersectPlane(ground, gp)) { hooks.onBg && hooks.onBg(); me.tx = gp.x; me.tz = gp.z; me.auto = null; me.door = null; emit("✨", new THREE.Vector3(gp.x, 0.2, gp.z), { n: 2, spread: 0.15, up: 0.8, life: 0.6, size: 0.25, g: 0 }); }
    else hooks.onBg && hooks.onBg();
  };
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", (e) => { endJoy(e); down = null; });
  function grabCoin(g) { scene.remove(g); coins.splice(coins.indexOf(g), 1); emit(["✨", "⭐"], g.position, { n: 6, spread: 0.3, up: 2, size: 0.3, g: -3 }); hooks.onCoin && hooks.onCoin(); }

  // ---- 🏘️ Pet Town: walk into a store -------------------------------------------------------------
  const interiors = new Map(); let inside = null, enterCool = 0, adoptList = [], show = null, locked = false, lastNear = false;
  const fadeEl = document.createElement("div"); fadeEl.style.cssText = "position:fixed;inset:0;background:#fff6fa;opacity:0;pointer-events:none;z-index:7"; document.body.appendChild(fadeEl);
  const flash = () => { fadeEl.style.transition = "none"; fadeEl.style.opacity = "1"; requestAnimationFrame(() => requestAnimationFrame(() => { fadeEl.style.transition = "opacity .35s"; fadeEl.style.opacity = "0"; })); };
  function interior(id) { if (!interiors.has(id)) { const S = town.shops.find((x) => x.id === id); const I = buildInterior(S); I.def = S; if (id === "adopt") I.setAdopt(adoptList); interiors.set(id, I); } return interiors.get(id); }
  function enterShop(id) {
    if (inside) exitShop(true);
    if (sel) hooks.onBg && hooks.onBg();
    const I = interior(id); inside = I; world = I.scene; I.scene.add(you.root);
    me.x = 0; me.z = 3.6; me.yaw = Math.PI; me.tx = null; me.auto = null; me.talk = null; me.door = null; cam.yaw = camT.yaw = 0; lastNear = false;
    flash(); SFX.door && SFX.door(); hooks.onEnter && hooks.onEnter(id);
  }
  function exitShop(quiet) {
    if (!inside) return; const S = inside.def; showEnd();
    scene.add(you.root); world = scene; inside = null; locked = false;
    me.x = S.out.x; me.z = S.out.z; me.yaw = S.yaw; me.tx = null; me.auto = null; me.talk = null; me.door = null; enterCool = 1.2;
    userYaw = S.yaw + Math.PI; camT.yaw = userYaw; Object.assign(cam, { fx: me.x, fz: me.z, yaw: userYaw }); Object.assign(camT, { fx: me.x, fz: me.z });
    hooks.onPrompt && hooks.onPrompt(null);
    if (!quiet) { flash(); hooks.onExit && hooks.onExit(); }
  }
  function travel(id) {
    if (id !== "home") return enterShop(id);
    exitShop(true); me.x = 0; me.z = 5; me.yaw = Math.PI; me.tx = null; me.door = null; userYaw = 0; camT.yaw = 0; Object.assign(cam, { fx: 0, fz: 5, yaw: 0 }); flash(); hooks.onExit && hooks.onExit();
  }
  function setAdopt(list) { adoptList = list || []; const I = interiors.get("adopt"); if (I) I.setAdopt(adoptList); }
  // 🎪 the Pet Show: your pet on stage doing tricks
  function showStart(d) { const I = interior("show"); showEnd(); const m = makePet(d.sp, { look: d.look, baby: d.baby, hat: d.hat, shiny: d.shiny }); m.root.position.set(I.stage.x, I.stage.y, I.stage.z); I.scene.add(m.root); show = { m, I, mode: "idle", modeT: 0 }; locked = true; me.tx = -3.6; me.tz = 2.2; me.talk = null; }
  function showEnd() { if (!show) return; show.m.root.parent && show.m.root.parent.remove(show.m.root); show.m.dispose(); show = null; locked = false; }
  function showTrick(id) {
    if (!show) return Promise.resolve(); const s = show, T = s.m.trick, dur = { spin: 0.9, jump: 0.9, dance: 1.3, roll: 1.1 }[id] || 1; let tt = 0;
    return new Promise((res) => { const tick = (dt) => { tt += dt; const k = Math.min(1, tt / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      if (id === "spin") T.rotation.y = e * Math.PI * 2;
      if (id === "jump") T.position.y = Math.sin(k * Math.PI) * 1.3;
      if (id === "dance") { T.rotation.z = Math.sin(tt * 10) * 0.3; T.position.y = Math.abs(Math.sin(tt * 10)) * 0.25; T.rotation.y = Math.sin(tt * 5) * 0.5; }
      if (id === "roll") { T.rotation.z = e * Math.PI * 2; T.position.y = Math.sin(k * Math.PI) * 0.5; }
      if (k >= 1) { T.rotation.set(0, 0, 0); T.position.set(0, 0, 0); tickers.delete(tick); res(); } }; tickers.add(tick); });
  }
  function showCheer(big) { if (!show) return; show.mode = "happy"; show.modeT = big ? 1.6 : 0.8; const p = new THREE.Vector3(show.I.stage.x, 1.8, show.I.stage.z); emit(big ? ["✨", "⭐", "🌟", "💖"] : ["💕", "✨"], p, { n: big ? 14 : 5, spread: 1, up: 2.2, life: 1.3, size: 0.35, g: -2 }); }

  // ---- the loop --------------------------------------------------------------------------------------
  let last = performance.now(), running = false, W0 = 0, H0 = 0;
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (w === W0 && h === H0) return; W0 = w; H0 = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (walkState) { walkState.W.camera.aspect = w / h; walkState.W.camera.updateProjectionMatrix(); } }
  function updateMe(dt, t) {
    // joystick / keys move you relative to the camera
    let ix = joy.x, iy = -joy.y;
    if (keys.has("a") || keys.has("arrowleft")) ix -= 1; if (keys.has("d") || keys.has("arrowright")) ix += 1;
    if (keys.has("w") || keys.has("arrowup")) iy += 1; if (keys.has("s") || keys.has("arrowdown")) iy -= 1;
    const mag = Math.min(1, Math.hypot(ix, iy)); me.speed = 0;
    const busyPet = sel && sel.act;
    if (mag > 0.15 && !override && !busyPet && !bathP && !locked) {
      if (sel) hooks.onBg && hooks.onBg(); me.auto = null; me.tx = null; me.talk = null; me.door = null;
      const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw), il = Math.hypot(ix, iy) || 1;
      const dx = (rx * ix + fx * iy) / il, dz = (rz * ix + fz * iy) / il, spd = 3.8 * mag;
      me.x += dx * spd * dt; me.z += dz * spd * dt; me.yaw += wrapA(Math.atan2(dx, dz) - me.yaw) * Math.min(1, dt * 12); me.speed = mag * 1.4;
    } else if (me.tx != null) { if (!inside && !sel && !(down && down.moved > 6) && Math.hypot(me.tx - me.x, me.tz - me.z) > 2.5) { userYaw += wrapA(me.yaw + Math.PI - userYaw) * Math.min(1, dt * 1.2); camT.yaw = userYaw; } if (meMove(me.tx, me.tz, 3.6, dt)) { me.tx = null; if (me.talk) { const id = me.talk; me.talk = null; hooks.onTalk && hooks.onTalk(id); } if (me.door) { const id = me.door; me.door = null; enterShop(id); } } }
    else if (me.auto) { if (meMove(me.auto.x, me.auto.z, 3.6, dt)) { const P = me.auto.P; me.yaw += wrapA(Math.atan2(P.x - me.x, P.z - me.z) - me.yaw) * Math.min(1, dt * 8); } }
    if (inside) { const B = inside.bounds; me.x = clamp(me.x, -B.x, B.x); me.z = clamp(me.z, B.z0, B.z1); }
    else {
    // stay in the yard / on the path / in the plaza; don't walk through stores, the fountain or the pond
    clampWorld(me); for (const o of town.obstacles) { const dx = me.x - o.x, dz = me.z - o.z, d = Math.hypot(dx, dz); if (d < o.r && d > 0.001) { me.x = o.x + (dx / d) * o.r; me.z = o.z + (dz / d) * o.r; } }
    const px = me.x - 8, pz = (me.z + 5.2) / 0.7, pd = Math.hypot(px, pz); if (pd < 1.9 && pd > 0.001) { me.x = 8 + (px / pd) * 1.9; me.z = -5.2 + (pz / pd) * 1.9 * 0.7; }
    // walk over paw coins to grab them
    for (const g of [...coins]) if (Math.hypot(g.position.x - me.x, g.position.z - me.z) < 0.8) grabCoin(g);
    enterCool -= dt; if (enterCool <= 0) for (const S of town.shops) if (Math.hypot(S.door.x - me.x, S.door.z - me.z) < 0.9) { enterShop(S.id); break; }
    }
    if (me.actT > 0) me.actT -= dt;
    you.root.position.set(me.x, 0, me.z); you.root.rotation.y = me.yaw;
    you.update(dt, t, me.speed, me.actT > 0 ? me.act : me.speed > 0.05 ? "walk" : "idle");
  }
  function frame(now) {
    if (!running) return; requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000; resize();
    if (walkState) { walkState.W.camera.aspect = camera.aspect; walkState.W.camera.updateProjectionMatrix(); updateWalk(dt, t); if (walkState) { renderer.render(walkState.W.scene, walkState.W.camera); return; } }
    tickers.forEach((f) => f(dt));
    updateMe(dt, t);
    if (inside) {
      const I = inside; I.update(dt, t, me); if (show) { show.modeT -= dt; show.m.update(dt, t, 0, show.modeT > 0 ? show.mode : "idle"); }
      updateFx(dt);
      if (inside && me.z > I.exitZ && !locked) exitShop();
      else { const near = Math.hypot(me.x - I.talk.x, me.z - I.talk.z) < 1.8; if (near !== lastNear) { lastNear = near; hooks.onPrompt && hooks.onPrompt(near ? I.def : null); } }
      if (inside) {
        const port = camera.aspect < 0.9 ? 1 + (0.9 - camera.aspect) * 1.3 : 1, fx = me.x * 0.45, fz = Math.min(me.z, 2.5) * 0.35 - 0.6, k = Math.min(1, dt * 4);
        camera.position.x += (fx - camera.position.x) * k; camera.position.y += (1 + 5.6 * port - camera.position.y) * k; camera.position.z += (fz + 9.2 * port - camera.position.z) * k;
        camera.lookAt(fx * 0.8, 1, fz - 1.4); renderer.render(I.scene, camera); return;
      }
    }
    // pets
    const list = [...pets.values()], followers = list.filter((P) => P.d.follow && !P.act && P !== sel);
    for (const P of list) {
      const toMe = Math.hypot(P.x - me.x, P.z - me.z), lv = P.d.lvl || 0; P.greetT = (P.greetT || 0) - dt;
      const lookAtMe = () => (P.yaw += wrapA(Math.atan2(me.x - P.x, me.z - P.z) - P.yaw) * Math.min(1, dt * 8));
      if (P.act) { P.act.t += dt; if (P.act.step(P.act, dt)) { const r = P.act.res; P.act = null; r && r(); } }
      else if (P === sel) { P.speed = 0; faceCam(P, dt); if (P.modeT > 0) { P.modeT -= dt; } else P.mode = "idle"; }
      else {
        if (P.callT > 0) { // you called! run over
          P.callT -= dt; P.mode = "walk";
          if (moveTo(P, P.callSpot.x, P.callSpot.z, 3.4, dt) || P.callT <= 0) { P.callT = 0; lookAtMe(); P.mode = "love"; P.modeT = 1.6; P.wait = rnd(2, 4); P.m.setMood("love"); const m = P.m; setTimeout(() => m.setMood("happy"), 1600); hearts(P.uid, 3); hooks.onVisit && hooks.onVisit(P.uid, true); }
        } else if (P.d.follow) { // trotting along behind you
          const i = followers.indexOf(P), bx = -Math.sin(me.yaw), bz = -Math.cos(me.yaw), side = (i % 2 ? 1 : -1) * (0.7 + Math.floor(i / 2) * 0.4), back = 1.3 + Math.floor(i / 2) * 0.7;
          const tx = me.x + bx * back + bz * side, tz = me.z + bz * back - bx * side, d = Math.hypot(tx - P.x, tz - P.z);
          if (d > 0.35) { P.mode = "walk"; moveTo(P, tx, tz, d > 3 ? 4 : 2.6, dt); } else { P.speed = 0; P.mode = P.modeT > 0 ? P.mode : "idle"; lookAtMe(); }
          if (P.modeT > 0) P.modeT -= dt;
        }
        else if (P.modeT > 0) { P.modeT -= dt; P.speed = 0; if (P.mode === "love") lookAtMe(); }
        else if (P.wait > 0) { P.wait -= dt; P.speed = 0; P.mode = "idle"; if (toMe < 3.5) lookAtMe(); }
        else {
          P.mode = "walk";
          if (P.visit) { P.tx = P.tx * 0.97 + me.x * 0.03; P.tz = P.tz * 0.97 + me.z * 0.03; }
          if (moveTo(P, P.tx, P.tz, P.visit ? 2.4 : P.d.baby ? 0.8 : 1.0, dt) || (P.visit && toMe < 1.6)) {
            if (P.visit) { P.visit = false; P.speed = 0; lookAtMe(); P.mode = "love"; P.modeT = 1.5; P.wait = rnd(1.5, 3); hearts(P.uid, 3); hooks.onVisit && hooks.onVisit(P.uid, false); }
            else { P.wait = rnd(1.5, 5); if (Math.random() < 0.25) { P.mode = "happy"; P.modeT = 0.8; } }
            // pets who love you come over to see you a lot (more hearts = more visits)
            if (Math.random() < Math.min(0.6, 0.15 + lv * 0.05) && P.wait > 0 && Math.hypot(me.x, me.z) < R_YARD) { const a = rnd(0, 6.28), r = rnd(1.2, 1.8); P.tx = me.x + Math.cos(a) * r; P.tz = me.z + Math.sin(a) * r; P.visit = true; }
            else { const a = rnd(0, 6.28), r = rnd(0.5, R_YARD - 1); P.tx = Math.cos(a) * r; P.tz = Math.sin(a) * r; }
          }
        }
        // walk past a pet and it says hi with hearts
        if (toMe < 1.7 && P.greetT <= 0 && !override) { P.greetT = 9; if (P.mode !== "walk") { lookAtMe(); P.mode = "happy"; P.modeT = 0.9; } hearts(P.uid, 2); if (Math.random() < 0.4) speak(P.m.sp.voice, P.d.baby); }
        // stay out of the way of the pet you're cuddling
        if (sel) { const dx = P.x - sel.x, dz = P.z - sel.z, d = Math.hypot(dx, dz); if (d < 2.6) { P.x += (dx / (d || 1)) * dt * 1.6; P.z += (dz / (d || 1)) * dt * 1.6; P.tx = P.x + (dx / (d || 1)) * 3; P.tz = P.z + (dz / (d || 1)) * 3; P.visit = false; P.callT = 0; } }
        // …and give the Love Nest couple some room (off the line between them and the camera)
        if (override === "breed") {
          const ax = NEST.x, az = NEST.z, bx = camera.position.x, bz = camera.position.z, L2 = (bx - ax) ** 2 + (bz - az) ** 2 || 1;
          const k = clamp(((P.x - ax) * (bx - ax) + (P.z - az) * (bz - az)) / L2, 0, 1), cx = ax + (bx - ax) * k, cz = az + (bz - az) * k, dx = P.x - cx, dz = P.z - cz, d = Math.hypot(dx, dz) || 0.01;
          if (d < 2.8) { P.x += (dx / d) * dt * 3; P.z += (dz / d) * dt * 3; P.tx = P.x + (dx / d) * 3; P.tz = P.z + (dz / d) * 3; P.wait = 0; P.visit = false; P.callT = 0; }
        }
      }
      // keep apart a little, don't walk through you, stay inside the fence
      for (const Q of list) if (Q !== P && !P.act && P !== sel) { const dx = P.x - Q.x, dz = P.z - Q.z, d = Math.hypot(dx, dz); if (d < 1 && d > 0.001) { P.x += (dx / d) * dt * 0.8; P.z += (dz / d) * dt * 0.8; } }
      if (!P.act && P !== sel && toMe < 0.75 && toMe > 0.001) { P.x += ((P.x - me.x) / toMe) * dt * 2; P.z += ((P.z - me.z) / toMe) * dt * 2; }
      clampWorld(P);
      P.m.root.position.x = P.x; P.m.root.position.z = P.z; P.m.root.rotation.y = P.yaw;
      P.m.update(dt, t, P.speed, P.mode);
      if (P.bubble) P.bubble.position.y = (P.m.height + 0.35 + Math.sin(t * 2 + P.x) * 0.05) / (P.d.baby ? 0.62 : 1);
    }
    if (sel && !sel.act && !override) focusOn(sel);
    else if (!sel && !override) { camT.fx = me.x; camT.fz = me.z; camT.fy = 0.9; camT.dist = 10.5; camT.pitch = 0.5; camT.yaw = userYaw; }
    // coins
    coinT -= dt; if (coinT < 0) { coinT = rnd(35, 60); if (coins.length < 2) spawnCoin(); }
    coins.forEach((g, i) => { g.rotation.y = t * 2 + i; g.position.y = 0.5 + Math.sin(t * 3 + i) * 0.1; });
    ambient(dt, t); town.update(dt, t);
    updateFx(dt);
    // camera
    const L = Math.min(1, dt * 3.2); for (const k of ["pitch", "dist", "fx", "fy", "fz"]) cam[k] += (camT[k] - cam[k]) * L; cam.yaw += wrapA(camT.yaw - cam.yaw) * L;
    const port = camera.aspect < 0.9 ? 1 + (0.9 - camera.aspect) * 1.1 : 1, dd = cam.dist * port;
    camera.position.set(cam.fx + Math.sin(cam.yaw) * Math.cos(cam.pitch) * dd, cam.fy + Math.sin(cam.pitch) * dd, cam.fz + Math.cos(cam.yaw) * Math.cos(cam.pitch) * dd);
    camera.lookAt(cam.fx, cam.fy, cam.fz);
    renderer.render(scene, camera);
  }
  function start() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
  return {
    start, add, remove, rebuild, select, deselect, travel, enterShop, exitShop, setAdopt, showStart, showEnd, showTrick, showCheer, get inside() { return inside ? inside.def.id : null; }, shops: town.shops, setLook, gesture, callPets, me, feed, play, nap, trick, bath, rinse, breed, walk, hearts, sparkle, say, thought,
    get selected() { return sel ? sel.uid : null; }, get walking() { return !!walkState; }, pets, scene, camera,
    busy: (uid) => !!(pets.get(uid) && pets.get(uid).act),
  };
}

// --------------------------------------------------------------------------
//  The yard itself: grass, a picket fence, a cottage, the Love Nest, a pond
// --------------------------------------------------------------------------
function skyTex() { return canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9ad8ff"); gr.addColorStop(0.55, "#d4f0ff"); gr.addColorStop(1, "#ffe6f2"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }
function buildYard(scene) {
  const S = new THREE.Group(); scene.add(S);
  const grassT = canvasTex(256, 256, (g, w) => { g.fillStyle = "#9be07a"; g.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { g.fillStyle = Math.random() < 0.5 ? "#8fd66e" : "#a9e889"; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * w, rnd(3, 9), rnd(2, 5), rnd(0, 3), 0, 7); g.fill(); } }, 6);
  const lawn = new THREE.Mesh(new THREE.CircleGeometry(R_YARD + 1.4, 64), toon(0xffffff, { map: grassT })); lawn.rotation.x = -Math.PI / 2; lawn.position.y = 0.01; S.add(lawn);
  const far = new THREE.Mesh(new THREE.CircleGeometry(95, 40), toon(0x86d66a)); far.rotation.x = -Math.PI / 2; far.position.y = -0.01; S.add(far);
  // white picket fence (with a gap at the front so it doesn't block the view)
  const RF = R_YARD + 1.1;
  for (let i = 0; i < 84; i++) { const a = (i / 84) * Math.PI * 2; if (Math.abs(wrapA(a - Math.PI / 2)) < 0.55) continue; const x = Math.cos(a) * RF, z = Math.sin(a) * RF;
    S.add(part(rbox(0.22, 0.9, 0.1, 0.04), 0xffffff, { x, y: 0.45, z, ry: -a + Math.PI / 2 })); S.add(part(new THREE.ConeGeometry(0.13, 0.18, 4), 0xffffff, { x, y: 0.98, z, ry: -a + Math.PI / 4 + Math.PI / 2 })); }
  for (const y of [0.32, 0.68]) for (let i = 0; i < 24; i++) { const a0 = (i / 24) * Math.PI * 2, a1 = ((i + 1) / 24) * Math.PI * 2, am = (a0 + a1) / 2; if (Math.abs(wrapA(am - Math.PI / 2)) < 0.62) continue; const len = 2 * RF * Math.sin((a1 - a0) / 2); S.add(part(rbox(len, 0.1, 0.06, 0.02), 0xfff6ea, { x: Math.cos(am) * (RF - 0.08), y, z: Math.sin(am) * (RF - 0.08), ry: -am + Math.PI / 2, ol: 0.6 })); }
  // a little cottage at the back
  const H = new THREE.Group(); H.position.set(1.5, 0, -RF - 3.6);
  H.add(part(rbox(5.2, 3, 3.6, 0.2), 0xffe2ec, { y: 1.5 }));
  const roof = part(new THREE.ConeGeometry(4.0, 2.2, 4), 0xff7a8a, { y: 4.1, ry: Math.PI / 4, sx: 1.02, sz: 0.72 }); H.add(roof);
  H.add(part(rbox(1.1, 1.8, 0.2, 0.15), 0xb5764a, { y: 0.9, z: 1.82 })); H.add(part(ball(0.07, 8, 6), 0xffd23f, { x: 0.35, y: 0.9, z: 1.95, ol: 0.5 }));
  for (const s of [-1, 1]) { H.add(part(rbox(0.95, 0.85, 0.16, 0.08), 0xbfe8ff, { x: s * 1.75, y: 1.8, z: 1.82 })); H.add(part(rbox(1.15, 0.14, 0.3, 0.05), 0xffffff, { x: s * 1.75, y: 1.32, z: 1.88 })); for (let i = 0; i < 3; i++) H.add(part(ball(0.12, 8, 6), [0xff86b3, 0xffe066, 0xc99cff][i], { x: s * 1.75 + (i - 1) * 0.32, y: 1.45, z: 1.95, ol: 0.5 })); }
  H.add(part(rbox(0.5, 1.2, 0.5, 0.08), 0xd8a0a8, { x: 1.4, y: 4.6, z: -0.3 }));
  H.add(part(new THREE.SphereGeometry(0.42, 16, 10), 0xff6f8f, { y: 3.25, z: 1.84, sz: 0.25 }));
  S.add(H);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.66), new THREE.MeshBasicMaterial({ map: signTexture("🐾 Pet Pals 🐾"), transparent: true })); sign.position.set(1.5, 2.55, -RF - 3.6 + 1.84); S.add(sign);
  // 💞 the Love Nest: a flowery heart arch and a round rug
  const N = new THREE.Group(); N.position.copy(NEST);
  N.add(part(pill(1.9, 1.9, 0.08, 0.03), 0xffc1dc, { y: 0.04, ol: 0.6 }));
  N.add(part(pill(1.55, 1.55, 0.09, 0.03), 0xffe3ef, { y: 0.06, ol: 0 }));
  N.add(part(torus(1.7, 0.12, Math.PI), 0xffffff, { y: 0, z: -1.1 }));
  for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; N.add(part(ball(0.17, 10, 8), [0xff86b3, 0xffffff, 0xffb3d1, 0xff6fae][i % 4], { x: Math.cos(a) * 1.7, y: Math.sin(a) * 1.7, z: -1.1, ol: 0.6 })); }
  const hs = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex("💞"), transparent: true })); hs.position.set(0, 2.2, -1.1); hs.scale.setScalar(1); hs.raycast = () => {}; N.add(hs);
  S.add(N);
  // a little pond with a duck float
  const pond = part(pill(1.7, 1.7, 0.08, 0.03), 0x8fd8ff, { x: 8, y: 0.04, z: -5.2, sz: 0.7, ol: 0.8 }); S.add(pond);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; S.add(part(ball(0.22, 8, 6), 0xd8d0c8, { x: 8 + Math.cos(a) * 1.75, y: 0.06, z: -5.2 + Math.sin(a) * 1.25, sy: 0.5, ol: 0.6 })); }
  S.add(part(new THREE.SphereGeometry(0.4, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x5fbf5a, { x: 7.4, y: 0.06, z: -5.4, sy: 0.15, ol: 0.5 }));
  // trees + flower beds outside the fence
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2 + 0.2; if (Math.abs(wrapA(a - Math.PI / 2)) < 0.8 || Math.abs(wrapA(a + Math.PI / 2 - 0.1)) < 0.4) continue; const r = RF + rnd(2.5, 5); const x = Math.cos(a) * r, z = Math.sin(a) * r; S.add(part(capsule(0.22, 1.2), 0xb07a4a, { x, y: 0.8, z })); S.add(part(ball(1.2, 14, 10), pick([0x7fd36a, 0x8fe07a, 0xffb3d1, 0x6cc85a]), { x, y: 2.5, z })); S.add(part(ball(0.8, 12, 8), pick([0x8fe07a, 0xa0e88a, 0xffc8de]), { x: x + 0.6, y: 2.0, z: z + 0.3 })); }
  for (let i = 0; i < 60; i++) { const a = rnd(0, 6.28); if (Math.abs(wrapA(a - Math.PI / 2)) < 0.6) continue; const r = RF - rnd(0.35, 0.7); S.add(part(ball(0.12, 8, 6), pick([0xff86b3, 0xffe066, 0xffffff, 0xc99cff, 0xff9a3c]), { x: Math.cos(a) * r, y: 0.14, z: Math.sin(a) * r, ol: 0.5 })); }
  // pet beds and a food station by the cottage
  for (const [x, c] of [[-2.6, 0x9ad8ff], [-1.2, 0xffb3d1]]) S.add(part(pill(0.6, 0.55, 0.18, 0.08), c, { x, y: 0.09, z: -RF + 1.5 }));
  S.add(part(rbox(0.9, 0.5, 0.5, 0.1), 0xffd23f, { x: 3.4, y: 0.25, z: -RF + 1.4 }));
  // stepping stones to the front
  for (let i = 0; i < 4; i++) S.add(part(pill(0.4, 0.4, 0.05, 0.02), 0xe8dcd0, { x: Math.sin(i) * 0.4, y: 0.03, z: RF + 0.5 + i * 1.1, ol: 0.5 }));
  mergeStatic(S);
}
function signTexture(text) { return canvasTex(512, 148, (g, w, h) => { g.fillStyle = "#4a2a1a"; rrect(g, 0, 0, w, h, 44); g.fill(); g.fillStyle = "#fff6ea"; rrect(g, 10, 10, w - 20, h - 20, 36); g.fill(); g.fillStyle = "#ff5a8a"; g.font = `800 64px "Fredoka", system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 4); }, 1); }
function buildAmbient(scene) {
  // puffy clouds + butterflies
  const clouds = []; for (let i = 0; i < 7; i++) { const g = new THREE.Group(); for (let k = 0; k < 4; k++) g.add(part(ball(rnd(1.2, 2), 12, 8), 0xffffff, { x: k * 1.5 - 2.2, y: Math.sin(k) * 0.5, ol: 0 })); g.position.set(rnd(-40, 40), rnd(14, 22), rnd(-55, -25)); scene.add(g); clouds.push(g); }
  const flies = []; for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiTex(i % 2 ? "🦋" : "🐝"), transparent: true, depthWrite: false })); s.scale.setScalar(0.45); s.raycast = () => {}; scene.add(s); flies.push({ s, a: rnd(0, 6), r: rnd(3, 7), sp: rnd(0.2, 0.4) }); }
  return (dt, t) => { clouds.forEach((c, i) => { c.position.x += dt * (0.4 + i * 0.05); if (c.position.x > 50) c.position.x = -50; }); flies.forEach((f) => { f.a += dt * f.sp; f.s.position.set(Math.cos(f.a) * f.r, 1.6 + Math.sin(t * 2 + f.r) * 0.5, Math.sin(f.a * 1.3) * f.r * 0.8); }); };
}
// the light from heaven: a soft golden column + a glowing circle on the ground
function buildBeam() {
  const g = new THREE.Group(); g.position.set(NEST.x, 0, NEST.z + 0.3);
  const tex = canvasTex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,250,220,0)"); gr.addColorStop(0.5, "rgba(255,246,200,.45)"); gr.addColorStop(1, "rgba(255,255,240,.95)"); c.fillStyle = gr; c.fillRect(0, 0, w, h); const g2 = c.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, "rgba(255,255,255,0)"); g2.addColorStop(0.5, "rgba(255,255,255,.6)"); g2.addColorStop(1, "rgba(255,255,255,0)"); c.globalCompositeOperation = "destination-in"; c.fillStyle = g2; c.fillRect(0, 0, w, h); }, 1);
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  const mats = [], cols = [];
  for (const [r, op] of [[1.25, 0.6], [0.75, 0.75]]) { const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, color: 0xfff2c0 }); mats.push([m, op]); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, 26, 32, 1, true), m); c.position.y = 13; c.raycast = () => {}; g.add(c); cols.push(c); }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.8, 40), new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xfff0b0 })); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.12; disc.raycast = () => {}; g.add(disc); mats.push([disc.material, 1]);
  const halo = glowSprite(0xfff4c8, 4.5, 0.6); halo.position.y = 1.2; g.add(halo); mats.push([halo.material, 0.6]);
  return { g, set(k, t) { mats.forEach(([m, op]) => (m.opacity = op * k * (0.85 + Math.sin(t * 5) * 0.15))); cols.forEach((c, i) => { c.scale.x = c.scale.z = 0.3 + k * 0.7; c.rotation.y = t * (i ? -0.6 : 0.4); }); } };
}
// a separate little world for walkies: a winding path through a meadow
function buildWalk() {
  const scene = new THREE.Scene(); scene.background = skyTex(); scene.fog = new THREE.Fog(0xffeaf4, 18, 60);
  addLights(scene, { key: 2.1, fill: 1.35 });
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 120);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 140), toon(0x9be07a)); ground.rotation.x = -Math.PI / 2; ground.position.z = 55; scene.add(ground);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 140), toon(0xf2dcb4)); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, 55); scene.add(path);
  const D = new THREE.Group(); scene.add(D);
  for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1, x = s * rnd(2.2, 9), z = rnd(-5, 120); D.add(part(ball(0.13, 8, 6), pick([0xff86b3, 0xffe066, 0xffffff, 0xc99cff, 0xff9a3c]), { x, y: 0.12, z, ol: 0.5 })); }
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = s * rnd(5, 12), z = i * 5 - 4; D.add(part(capsule(0.22, 1.1), 0xb07a4a, { x, y: 0.75, z })); D.add(part(ball(1.1, 12, 8), pick([0x7fd36a, 0x8fe07a, 0xffb3d1, 0x6cc85a]), { x, y: 2.3, z })); }
  for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1; D.add(part(rbox(0.16, 0.6, 0.08, 0.03), 0xffffff, { x: s * 1.6, y: 0.3, z: i * 4, ol: 0.6 })); }
  mergeStatic(D);
  const friends = [], fx = [];
  return { scene, camera, friends, fx, dispose() { scene.traverse((o) => { if (o.material && o.material.isSpriteMaterial) o.material.dispose(); }); } };
}
