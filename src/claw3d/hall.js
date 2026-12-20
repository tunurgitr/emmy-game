// ==========================================================================
//  Clawmania — the arcade hall. A round neon room with every claw machine in
//  an arc, the 🧽 Polish-the-Glass job on one end and the 🎟️ Prize Counter on
//  the other. Swipe (or use the arrows) to look around; tap a machine to play.
//  Chickens 🐔 wander the carpet — tap one and she lays an egg full of coins!
// ==========================================================================
import { THREE, MAT, canvasTex, signTex, blobShadow, clamp, damp } from "./stage.js";
import { buildMachine, buildRoom, settledPile, CLAW_TOP } from "./machine.js";
import { capsuleInstances, makeChicken, buildPrize, rbox, cyl, sphere } from "./models.js";
import { MACHINES, TICKET_PRIZES } from "./data.js";
import { SFX } from "./audio.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const RAD = 3.4, STEP = 0.34;
export const STATIONS = [{ kind: "polish" }, ...MACHINES.map((m) => ({ kind: "machine", m })), { kind: "counter" }];
const angleOf = (i) => (i - (STATIONS.length - 1) / 2) * STEP;

export function createHall(stage, ev = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#100820"); scene.environment = stage.envTex; scene.environmentIntensity = 0.5; scene.fog = new THREE.Fog("#100820", 8, 18);
  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.05, 50);
  buildRoom(scene);
  const key = new THREE.DirectionalLight("#fff0f8", 1.4); key.position.set(0, 6, 2); scene.add(key);
  [["#ff3fa4", -3, 1], ["#3ef0ff", 3, 1], ["#ffe14a", 0, -2.5]].forEach(([c, x, z]) => { const p = new THREE.PointLight(c, 6, 7); p.position.set(x, 3, z); scene.add(p); });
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
  const chickens = CHICKS.map((c, i) => { const ch = makeChicken(c); ch.group.scale.setScalar(1.1); ch.group.add(blobShadow(0.22, 0.45)); scene.add(ch.group); ch.golden = c === "#ffcf4a"; ch.pos = V(Math.sin(angleOf(1) + (i - 2) * 0.3) * 2.3, 0, -Math.cos(angleOf(1) + (i - 2) * 0.3) * 2.3); ch.tgt = ch.pos.clone(); ch.wait = Math.random() * 2; ch.walk = 0; ch.peck = 0; ch.cool = 0; ch.yaw = 0; ch.hop = 0; ch.group.userData.chicken = ch; return ch; });
  const eggs = [];
  function layEgg(ch) {
    const golden = ch.golden || Math.random() < 0.12, egg = new THREE.Mesh(new THREE.SphereGeometry(0.05, 24, 16), (golden ? MAT.metal("#ffcf4a", 0.15) : MAT.gloss("#fff8ee")).clone()); egg.material.transparent = true; egg.scale.set(1, 1.3, 1);
    egg.position.copy(ch.pos).add(V(Math.sin(ch.yaw + Math.PI) * 0.18, 0.06, Math.cos(ch.yaw + Math.PI) * 0.18)); egg.castShadow = true; scene.add(egg); eggs.push({ m: egg, t: 0, golden });
  }

  // camera + selection
  let sel = 1, yaw = angleOf(1), yawT = yaw, drag = null;
  const select = (i, quiet) => { sel = clamp(i, 0, STATIONS.length - 1); yawT = angleOf(sel); if (!quiet) SFX.tap(); ev.select && ev.select(sel, STATIONS[sel]); };

  function update(dt, t) {
    yaw = damp(yaw, yawT, 6, dt);
    const back = 1.35, asp = camera.aspect, extra = asp < 0.8 ? (0.8 - asp) * 3.2 : 0;
    camera.position.set(-Math.sin(yaw) * (back + extra), 1.5 + extra * 0.15, Math.cos(yaw) * (back + extra)); camera.lookAt(Math.sin(yaw) * RAD, 1.12, -Math.cos(yaw) * RAD);
    cabs.forEach((c, i) => c.tick(dt, i + 1 === sel ? 0 : 0));
    for (const ch of chickens) {
      const d = ch.tgt.clone().sub(ch.pos); d.y = 0; const dist = d.length();
      if (ch.peck > 0) { ch.peck -= dt; ch.head.rotation.x = Math.max(0, Math.sin(ch.peck * 14)) * 0.9; ch.body.rotation.x = Math.max(0, Math.sin(ch.peck * 14)) * 0.25; }
      else if (dist > 0.05 && ch.wait <= 0) { const sp = 0.42; ch.pos.addScaledVector(d.normalize(), Math.min(dist, sp * dt)); ch.yaw = Math.atan2(d.x, d.z); ch.walk += dt * 12; ch.head.rotation.x = 0; ch.body.rotation.x = 0; }
      else { ch.wait -= dt; if (ch.wait <= 0 && dist <= 0.05) { const a = yawT + (Math.random() - 0.5) * 0.9, r = 2.0 + Math.random() * 0.75; ch.tgt.set(Math.sin(a) * r, 0, -Math.cos(a) * r); ch.wait = 0.6 + Math.random() * 3; if (Math.random() < 0.25) ch.peck = 0.9; } ch.head.rotation.x = damp(ch.head.rotation.x, 0, 6, dt); }
      ch.hop = Math.max(0, ch.hop - dt * 2.5);
      ch.group.position.set(ch.pos.x, Math.abs(Math.sin(ch.walk)) * 0.025 + Math.sin(ch.hop * Math.PI) * 0.18, ch.pos.z); ch.group.rotation.y = damp(ch.group.rotation.y, ch.yaw, 8, dt);
      ch.legs[0].rotation.x = Math.sin(ch.walk) * 0.5; ch.legs[1].rotation.x = -Math.sin(ch.walk) * 0.5; ch.cool = Math.max(0, ch.cool - dt);
      if (Math.random() < dt * 0.04) SFX.cluck();
    }
    for (let i = eggs.length - 1; i >= 0; i--) { const e = eggs[i]; e.t += dt; e.m.rotation.z = Math.sin(e.t * 25) * 0.25 * Math.min(1, e.t * 2); if (e.t > 0.9) { const s = 1 + (e.t - 0.9) * 6; e.m.scale.set(s, s * 1.3, s); e.m.material.opacity = Math.max(0, 1 - (e.t - 0.9) * 5); } if (e.t > 1.15) { scene.remove(e.m); eggs.splice(i, 1); } }
  }
  function screenOf(v) { const p = v.clone().project(camera); return { x: ((p.x + 1) / 2) * innerWidth, y: ((1 - p.y) / 2) * innerHeight }; }
  function pointer(type, e) {
    if (type === "down") drag = { x: e.clientX, yaw: yawT, moved: 0 };
    else if (type === "move" && drag) { const dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.abs(dx)); if (drag.moved > 8) yawT = clamp(drag.yaw - dx * 0.004, angleOf(0) - 0.2, angleOf(STATIONS.length - 1) + 0.2); }
    else if (type === "up" && drag) {
      const tapped = drag.moved <= 8; drag = null;
      if (!tapped) { select(Math.round(yawT / STEP + (STATIONS.length - 1) / 2), true); return; }
      const hit = stage.pick(e, [...chickens.map((c) => c.group), ...tapTargets]); if (!hit) return;
      let o = hit.object; while (o && !o.userData.chicken && o.userData.station === undefined) o = o.parent; if (!o) return;
      if (o.userData.chicken) { const ch = o.userData.chicken; ch.tgt.copy(ch.pos); ch.wait = 1.2; ch.hop = 1; SFX.bawk(); if (ch.cool > 0) { ev.chickenBusy && ev.chickenBusy(ch); return; } ch.cool = 14; ch.peck = 0.8; setTimeout(() => { layEgg(ch); SFX.eggPop(); ev.egg && ev.egg(ch.golden ? 5 : 1 + Math.floor(Math.random() * 3), screenOf(ch.pos.clone().add(V(0, 0.2, 0))), ch); }, 700); return; }
      const i = o.userData.station; if (i === sel) ev.open && ev.open(sel, STATIONS[sel]); else select(i);
    } else if (type === "cancel") drag = null;
  }
  return { scene, camera, bloom: 0.45, update, pointer, select, get sel() { return sel; }, chickens, STATIONS, enter() { ev.select && ev.select(sel, STATIONS[sel]); } };
}
