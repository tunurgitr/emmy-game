// ==========================================================================
//  Clawmania — the arcade hall. A round neon room with every claw machine in
//  an arc, the 🧽 Polish-the-Glass job on one end and the 🎟️ Prize Counter on
//  the other. YOU walk around in it (joystick on the left, arrows/WASD, or tap
//  the carpet): ↑ ↓ walk, ← → turn, and the camera always looks the way you
//  face. Walk up to a machine and its card pops up; tap it to play.
//  Chickens 🐔 wander the carpet — tap one and she lays an egg full of coins!
// ==========================================================================
import { THREE, MAT, canvasTex, signTex, blobShadow, clamp, damp } from "./stage.js";
import { buildMachine, buildRoom, settledPile, CLAW_TOP } from "./machine.js";
import { capsuleInstances, makeChicken, buildPrize, rbox, cyl, sphere } from "./models.js";
import { MACHINES, TICKET_PRIZES } from "./data.js";
import { SFX } from "./audio.js";
import { makeAvatar, DEFAULT_LOOK } from "../pet3d/avatar.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const RAD = 4.5, STEP = 0.28; // a big round hall with lots of carpet to walk around on
export const STATIONS = [{ kind: "polish" }, ...MACHINES.map((m) => ({ kind: "machine", m })), { kind: "counter" }];
const angleOf = (i) => (i - (STATIONS.length - 1) / 2) * STEP;
const WALK_R = 3.75, SPOT_R = 3.4, CAM_R = 7.0;
const spotOf = (i) => { const a = angleOf(i); return { x: Math.sin(a) * SPOT_R, z: -Math.cos(a) * SPOT_R }; };
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const myLook = () => { try { return { ...DEFAULT_LOOK, onesie: "chicken", ...JSON.parse(localStorage.getItem("emmy.pets.avatar") || "{}") }; } catch { return { ...DEFAULT_LOOK, onesie: "chicken" }; } };

export function createHall(stage, ev = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#100820"); scene.environment = stage.envTex; scene.environmentIntensity = 0.38; scene.fog = new THREE.Fog("#100820", 8, 18);
  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.05, 50);
  buildRoom(scene);
  const key = new THREE.DirectionalLight("#fff0f8", 1.0); key.position.set(0, 6, 2); scene.add(key);
  [["#ff3fa4", -4, 0.5], ["#3ef0ff", 4, 0.5], ["#ffe14a", 0, -3.4]].forEach(([c, x, z]) => { const p = new THREE.PointLight(c, 4.5, 9.5); p.position.set(x, 3, z); scene.add(p); });
  const tapTargets = [], cabs = [];
  const placeAt = (obj, i, r = RAD) => { const a = angleOf(i); obj.position.set(Math.sin(a) * r, 0, -Math.cos(a) * r); obj.rotation.y = -a; scene.add(obj); };
  // the machines
  MACHINES.forEach((M, k) => {
    const cab = buildMachine(M, { lite: true }); cab.field.add(capsuleInstances(settledPile(M))); cab.setClaw(-0.33, 0.24, CLAW_TOP); cab.claw.setAngles();
    cab.group.add(blobShadow(0.9, 0.5)); placeAt(cab.group, k + 1); cab.group.userData.station = k + 1; tapTargets.push(cab.group); cabs.push(cab);
  });
  // 🧽 the polishing job booth
  {
    const g = new THREE.Group(); placeAt(g, 0, RAD - 0.3); g.userData.station = 0; tapTargets.push(g);
    const post = (x) => cyl(0.03, 0.03, 1.6, MAT.chrome(), x, 0.8, 0, g); post(-0.55); post(0.55);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.75), new THREE.MeshStandardMaterial({ map: canvasTex(512, 320, (c, w, h) => { c.fillStyle = "#fff7ea"; c.fillRect(0, 0, w, h); c.strokeStyle = "#ff3fa4"; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = "#4a2a6a"; c.textAlign = "center"; c.font = "700 60px Fredoka, sans-serif"; c.fillText("HELP WANTED!", w / 2, 92); c.font = "600 40px Fredoka, sans-serif"; c.fillText("Polish the glass", w / 2, 160); c.fillText("🧽 earn coins 🪙", w / 2, 222); c.font = "600 30px Fredoka, sans-serif"; c.fillText("Tap here to start", w / 2, 280); }), roughness: 0.6, emissive: "#ffffff", emissiveIntensity: 0.15 }));
    board.material.emissiveMap = board.material.map; board.position.set(0, 1.35, 0.03); g.add(board);
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.3, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: "#3d8bff", roughness: 0.3, clearcoat: 0.6, side: THREE.DoubleSide })); bucket.position.set(-0.25, 0.15, 0.25); g.add(bucket);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.18, 32), new THREE.MeshPhysicalMaterial({ color: "#bfe8ff", roughness: 0.05, transmission: 0, transparent: true, opacity: 0.8 })); water.rotation.x = -Math.PI / 2; water.position.set(-0.25, 0.25, 0.25); g.add(water);
    for (let i = 0; i < 6; i++) sphere(0.03 + Math.random() * 0.03, MAT.glass("#ffffff", 0.5), -0.25 + (Math.random() - 0.5) * 0.2, 0.28, 0.25 + (Math.random() - 0.5) * 0.2, g, 16);
    rbox(0.22, 0.09, 0.13, MAT.plush("#ffe066"), 0.25, 0.05, 0.3, g, 0.03); rbox(0.22, 0.025, 0.13, MAT.plush("#3fbf62"), 0.25, 0.1, 0.3, g, 0.01);
    g.add(blobShadow(0.7, 0.4));
  }
  // 🎟️ the prize counter (with real prizes on the shelves)
  {
    const g = new THREE.Group(); placeAt(g, STATIONS.length - 1, RAD); g.userData.station = STATIONS.length - 1; tapTargets.push(g);
    rbox(1.6, 0.95, 0.6, new THREE.MeshPhysicalMaterial({ color: "#ff3fa4", metalness: 0.4, roughness: 0.3, clearcoat: 1 }), 0, 0.475, 0.2, g, 0.04);
    rbox(1.66, 0.05, 0.66, MAT.gloss("#ffe14a"), 0, 0.97, 0.2, g, 0.02);
    const shelfMat = new THREE.MeshPhysicalMaterial({ color: "#2a1a50", roughness: 0.4, clearcoat: 0.6 }); rbox(1.8, 2.2, 0.08, shelfMat, 0, 1.1, -0.45, g, 0.03);
    for (const y of [1.25, 1.75]) rbox(1.7, 0.04, 0.3, MAT.gloss("#ffffff"), 0, y, -0.3, g, 0.01);
    const show = ["t_bigchicken", "t_hollyglobe", "t_teddy", "t_disco", "t_sleigh", "t_trophy", "t_dragon", "t_lava"];
    show.forEach((id, i) => { const p = TICKET_PRIZES.find((x) => x.id === id); const { group } = buildPrize(p.m, 0.34); group.position.set(-0.6 + (i % 4) * 0.4, (i < 4 ? 1.27 : 1.77), -0.3); group.rotation.y = (Math.random() - 0.5) * 0.4; g.add(group); });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.42), new THREE.MeshStandardMaterial({ map: signTex("PRIZE COUNTER", { emoji: "🎟️", glow: "#ffe14a", font: 120 }), emissive: "#ffffff", emissiveIntensity: 1.2, transparent: true }));
    sign.material.emissiveMap = sign.material.map; sign.position.set(0, 2.38, -0.38); g.add(sign);
    g.add(blobShadow(1.1, 0.4));
  }
  // 🐔 chickens
  const CHICKS = ["#ffffff", "#c8743a", "#2a2a33", "#ffcf4a", "#f1e4d0"];
  const chickens = CHICKS.map((c, i) => { const ch = makeChicken(c); ch.group.scale.setScalar(1.1); ch.group.add(blobShadow(0.22, 0.45)); scene.add(ch.group); ch.golden = c === "#ffcf4a"; ch.pos = V(Math.sin(angleOf(1) + (i - 2) * 0.3) * 2.9, 0, -Math.cos(angleOf(1) + (i - 2) * 0.3) * 2.9); ch.tgt = ch.pos.clone(); ch.wait = Math.random() * 2; ch.walk = 0; ch.peck = 0; ch.cool = 0; ch.yaw = 0; ch.hop = 0; ch.group.userData.chicken = ch; return ch; });
  const eggs = [];
  function layEgg(ch) {
    const golden = ch.golden || Math.random() < 0.12, egg = new THREE.Mesh(new THREE.SphereGeometry(0.05, 24, 16), (golden ? MAT.metal("#ffcf4a", 0.15) : MAT.gloss("#fff8ee")).clone()); egg.material.transparent = true; egg.scale.set(1, 1.3, 1);
    egg.position.copy(ch.pos).add(V(Math.sin(ch.yaw + Math.PI) * 0.18, 0.06, Math.cos(ch.yaw + Math.PI) * 0.18)); egg.castShadow = true; scene.add(egg); eggs.push({ m: egg, t: 0, golden });
  }

  // 🧒 YOU — the same walking buddy as in Pet Pals (in a chicken onesie if you haven't picked a look yet!)
  let you = null; const AV = 0.6;
  const dressUp = (look) => { if (you) { scene.remove(you.root); you.dispose(); } you = makeAvatar(look); you.root.scale.setScalar(AV); you.root.add(blobShadow(0.5, 0.45)); scene.add(you.root); };
  dressUp(myLook());
  const st0 = spotOf(1), me = { x: st0.x * 0.8, z: st0.z * 0.8, yaw: Math.PI, tx: null, tz: null, go: -1, speed: 0, wave: 0 };
  let sel = -1, camYaw = angleOf(1), drag = null;
  const select = (i, quiet) => { if (i === sel) return; sel = i; if (!quiet && i >= 0) SFX.tap(); ev.select && ev.select(sel, STATIONS[sel]); };
  const walkTo = (i) => { i = clamp(i, 0, STATIONS.length - 1); const p = spotOf(i); me.tx = p.x; me.tz = p.z; me.go = i; };
  // joystick (touch, left side) + keys
  const joyEl = document.createElement("div"), knob = document.createElement("div");
  joyEl.style.cssText = "position:fixed;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;background:rgba(255,255,255,.18);border:3px solid rgba(255,63,164,.6);display:none;pointer-events:none;z-index:6";
  knob.style.cssText = "position:absolute;left:32px;top:32px;width:50px;height:50px;border-radius:50%;background:#ff3fa4;border:3px solid #fff;box-shadow:0 0 14px #ff3fa4"; joyEl.appendChild(knob); document.body.appendChild(joyEl);
  const joy = { id: null, cx: 0, cy: 0, x: 0, y: 0 }, keys = new Set(), KEYS = ["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"];
  const active = () => stage.view === api && (!ev.canWalk || ev.canWalk());
  addEventListener("keydown", (e) => { if (!active() || (e.target.closest && e.target.closest("input,textarea"))) return; const k = e.key.toLowerCase(); if (KEYS.includes(k)) { keys.add(k); e.preventDefault(); } if ((k === " " || k === "enter") && sel >= 0) { e.preventDefault(); ev.open && ev.open(sel, STATIONS[sel]); } });
  addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase())); addEventListener("blur", () => keys.clear());
  const ground = new THREE.Plane(V(0, 1, 0), 0), gp = V();

  function moveMe(dt) {
    let ix = joy.x, iy = -joy.y; if (!active()) ix = iy = 0;
    if (keys.has("a") || keys.has("arrowleft")) ix -= 1; if (keys.has("d") || keys.has("arrowright")) ix += 1; if (keys.has("w") || keys.has("arrowup")) iy += 1; if (keys.has("s") || keys.has("arrowdown")) iy -= 1;
    // ↑ ↓ walk forward / back, ← → turn (the camera turns with you)
    let dx = 0, dz = 0, spd = 0;
    if (Math.abs(ix) > 0.15 || Math.abs(iy) > 0.15) {
      me.tx = null; me.go = -1; me.face = null; if (Math.abs(ix) > 0.15) me.yaw -= ix * 2.4 * dt;
      if (Math.abs(iy) > 0.15) { const back = iy < 0; dx = Math.sin(me.yaw) * (back ? -1 : 1); dz = Math.cos(me.yaw) * (back ? -1 : 1); spd = Math.abs(iy) * (back ? 0.9 : 1.9); }
    }
    else if (me.tx != null) { const ddx = me.tx - me.x, ddz = me.tz - me.z, d = Math.hypot(ddx, ddz); if (d < 0.06) { me.tx = null; if (me.go >= 0) { const a = angleOf(me.go); me.yaw = wrapA(me.yaw); me.face = Math.atan2(Math.sin(a), -Math.cos(a)); select(me.go, true); me.go = -1; } } else { dx = ddx / d; dz = ddz / d; spd = Math.min(1.7, d * 4 + 0.4); } }
    if (spd > 0) { me.x += dx * spd * dt; me.z += dz * spd * dt; if (me.tx != null) me.yaw += wrapA(Math.atan2(dx, dz) - me.yaw) * Math.min(1, dt * 10); me.face = null; }
    else if (me.face != null) me.yaw += wrapA(me.face - me.yaw) * Math.min(1, dt * 8);
    me.speed = damp(me.speed, spd, 10, dt);
    // stay on the carpet (the whole round hall is yours, the machines stand around the edge)
    const r = Math.hypot(me.x, me.z); if (r > WALK_R) { me.x *= WALK_R / r; me.z *= WALK_R / r; }
    // nearest station in front of you
    let best = -1, bd = 0.85; for (let i = 0; i < STATIONS.length; i++) { const p = spotOf(i), d = Math.hypot(p.x - me.x, p.z - me.z); if (d < bd) { bd = d; best = i; } }
    if (me.go < 0 || best === me.go) select(best);
    // the camera follows from behind and always looks the way you're facing
    camYaw += wrapA(Math.PI - me.yaw - camYaw) * Math.min(1, dt * 5);
    you.root.position.set(me.x, 0, me.z); you.root.rotation.y = me.yaw; me.wave = Math.max(0, me.wave - dt);
    you.update(dt, performance.now() / 1000, me.speed, me.speed > 0.2 ? "walk" : me.wave > 0 ? "cheer" : "idle");
  }

  function update(dt, t) {
    moveMe(dt);
    const asp = camera.aspect, back = 2.05 + (asp < 0.8 ? (0.8 - asp) * 2.6 : 0), fx = Math.sin(camYaw), fz = -Math.cos(camYaw);
    let cx = me.x - fx * back, cz = me.z - fz * back; const cr = Math.hypot(cx, cz); if (cr > CAM_R) { cx *= CAM_R / cr; cz *= CAM_R / cr; } // never behind the wall
    camera.position.set(cx, 2.05 + back * 0.1, cz); camera.lookAt(me.x + fx * 2.4, 0.85, me.z + fz * 2.4);
    cabs.forEach((c) => c.tick(dt, 0));
    for (const ch of chickens) {
      const d = ch.tgt.clone().sub(ch.pos); d.y = 0; const dist = d.length();
      if (ch.peck > 0) { ch.peck -= dt; ch.head.rotation.x = Math.max(0, Math.sin(ch.peck * 14)) * 0.9; ch.body.rotation.x = Math.max(0, Math.sin(ch.peck * 14)) * 0.25; }
      { const ax = ch.pos.x - me.x, az = ch.pos.z - me.z, ad = Math.hypot(ax, az); if (ad < 0.32 && ad > 0.001) { ch.pos.x = me.x + (ax / ad) * 0.32; ch.pos.z = me.z + (az / ad) * 0.32; } } // scoot out of your way
      if (ch.peck > 0) {} else if (dist > 0.05 && ch.wait <= 0) { const sp = 0.42; ch.pos.addScaledVector(d.normalize(), Math.min(dist, sp * dt)); ch.yaw = Math.atan2(d.x, d.z); ch.walk += dt * 12; ch.head.rotation.x = 0; ch.body.rotation.x = 0; }
      else { ch.wait -= dt; if (ch.wait <= 0 && dist <= 0.05) { const a = camYaw + (Math.random() - 0.5) * 1.4, r = 1.2 + Math.random() * 2.1; ch.tgt.set(Math.sin(a) * r, 0, -Math.cos(a) * r); ch.wait = 0.6 + Math.random() * 3; if (Math.random() < 0.25) ch.peck = 0.9; } ch.head.rotation.x = damp(ch.head.rotation.x, 0, 6, dt); }
      ch.hop = Math.max(0, ch.hop - dt * 2.5);
      ch.group.position.set(ch.pos.x, Math.abs(Math.sin(ch.walk)) * 0.025 + Math.sin(ch.hop * Math.PI) * 0.18, ch.pos.z); ch.group.rotation.y = damp(ch.group.rotation.y, ch.yaw, 8, dt);
      ch.legs[0].rotation.x = Math.sin(ch.walk) * 0.5; ch.legs[1].rotation.x = -Math.sin(ch.walk) * 0.5; ch.cool = Math.max(0, ch.cool - dt);
      if (Math.random() < dt * 0.04) SFX.cluck();
    }
    for (let i = eggs.length - 1; i >= 0; i--) { const e = eggs[i]; e.t += dt; e.m.rotation.z = Math.sin(e.t * 25) * 0.25 * Math.min(1, e.t * 2); if (e.t > 0.9) { const s = 1 + (e.t - 0.9) * 6; e.m.scale.set(s, s * 1.3, s); e.m.material.opacity = Math.max(0, 1 - (e.t - 0.9) * 5); } if (e.t > 1.15) { scene.remove(e.m); eggs.splice(i, 1); } }
  }
  function screenOf(v) { const p = v.clone().project(camera); return { x: ((p.x + 1) / 2) * innerWidth, y: ((1 - p.y) / 2) * innerHeight }; }
  function pointer(type, e) {
    if (type === "down") {
      if (e.pointerType !== "mouse" && joy.id == null && e.clientX < innerWidth * 0.4 && e.clientY > innerHeight * 0.35) { joy.id = e.pointerId; joy.cx = e.clientX; joy.cy = e.clientY; joy.x = joy.y = 0; joyEl.style.left = e.clientX + "px"; joyEl.style.top = e.clientY + "px"; joyEl.style.display = "block"; knob.style.transform = ""; return; }
      drag = { id: e.pointerId, x: e.clientX, moved: 0, yaw: me.yaw };
    } else if (type === "move") {
      if (e.pointerId === joy.id) { let dx = e.clientX - joy.cx, dy = e.clientY - joy.cy; const d = Math.hypot(dx, dy); if (d > 46) { dx *= 46 / d; dy *= 46 / d; } joy.x = dx / 46; joy.y = dy / 46; knob.style.transform = `translate(${dx}px,${dy}px)`; return; }
      if (drag && e.pointerId === drag.id) { const dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx)); if (drag.moved > 10) { drag.look = true; me.yaw = drag.yaw + dx * 0.005; me.face = null; } } // drag to turn around
    } else if (type === "up" || type === "cancel") {
      if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; joyEl.style.display = "none"; return; }
      if (!drag || e.pointerId !== drag.id) return; const tapped = drag.moved <= 10 && type === "up"; drag = null; if (!tapped) return;
      const hit = stage.pick(e, [...chickens.map((c) => c.group), ...tapTargets]);
      let o = hit && hit.object; while (o && !o.userData.chicken && o.userData.station === undefined) o = o.parent;
      if (o && o.userData.chicken) { const ch = o.userData.chicken; ch.tgt.copy(ch.pos); ch.wait = 1.2; ch.hop = 1; SFX.bawk(); me.wave = 1.2; me.face = Math.atan2(ch.pos.x - me.x, ch.pos.z - me.z); if (ch.cool > 0) { ev.chickenBusy && ev.chickenBusy(ch); return; } ch.cool = 14; ch.peck = 0.8; setTimeout(() => { layEgg(ch); SFX.eggPop(); ev.egg && ev.egg(ch.golden ? 5 : 1 + Math.floor(Math.random() * 3), screenOf(ch.pos.clone().add(V(0, 0.2, 0))), ch); }, 700); return; }
      if (o) { const i = o.userData.station; if (i === sel) ev.open && ev.open(sel, STATIONS[sel]); else { walkTo(i); SFX.tap(); } return; }
      // tap the carpet: walk there
      if (stage.ray(e, camera).intersectPlane(ground, gp)) { me.tx = gp.x; me.tz = gp.z; me.go = -1; }
    }
  }
  const api = { scene, camera, bloom: 0.32, update, pointer, chickens, STATIONS, me, get you() { return you; }, setLook: (l) => { dressUp(l); me.wave = 1.5; },
    select: (i) => walkTo(i), get sel() { return sel; }, walkTo,
    teleport(i) { const p = spotOf(clamp(i, 0, STATIONS.length - 1)); me.x = p.x; me.z = p.z; me.tx = null; me.go = -1; camYaw = angleOf(i); me.yaw = me.face = Math.atan2(Math.sin(angleOf(i)), -Math.cos(angleOf(i))); },
    enter() { joyEl.style.display = "none"; joy.id = null; ev.select && ev.select(sel, STATIONS[sel]); }, leave() { joyEl.style.display = "none"; joy.id = null; keys.clear(); } };
  return api;
}
