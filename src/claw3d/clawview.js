// ==========================================================================
//  Clawmania — playing a claw machine. Move the claw (timer!), DROP, and the
//  claw opens, sinks until it touches something, closes, and lifts. How well
//  it holds depends on how centred you were and how deep the prongs got —
//  plus the machine's grip and your Lucky Meter. Weak grips can slip on the
//  way up or with the jolt at the top. It then carries the capsule to the
//  chute and lets go. Anything that falls through the chute is a WIN.
// ==========================================================================
import { THREE, clamp, damp } from "./stage.js";
import { buildMachine, buildRoom, settledPile, stepPhysics, spawnCapsule, PF, HOME, CLAW_TOP, OPEN, SHUT, TIP_R, PALM_R } from "./machine.js";
import { makeCapsule, capsuleInstances, CAP_R } from "./models.js";
import { SFX, hum } from "./audio.js";
import { MACHINES } from "./data.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const R = CAP_R, SPEED = 0.3, IDLE_ANG = 0.12;

export function createClawView(stage, ev = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#120a22"); scene.environment = stage.envTex; scene.environmentIntensity = 0.42; scene.fog = new THREE.Fog("#120a22", 7, 16);
  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.03, 40);
  buildRoom(scene);
  // a light straight down inside the machine: the claw's shadow shows where it will land (just like real life)
  const sun = new THREE.DirectionalLight("#fff4e6", 1.8); sun.position.set(0, PF + 2.6, 0); sun.target.position.set(0, PF, 0); scene.add(sun, sun.target);
  sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -0.56, right: 0.56, top: 0.46, bottom: -0.46, near: 1.2, far: 3.4 }); sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.012;
  const key = new THREE.DirectionalLight("#ffe9f5", 0.75); key.position.set(0.9, 2.9, 2.6); key.target.position.set(0, PF + 0.3, 0); scene.add(key, key.target);
  // neighbours, so it feels like a busy arcade
  [[MACHINES[3], -2.7, -0.9, 0.45], [MACHINES[5], 2.7, -0.9, -0.45]].forEach(([N, x, z, ry]) => { const b = buildMachine(N, { lite: true }); b.group.position.set(x, 0, z); b.group.rotation.y = ry; b.field.add(capsuleInstances(settledPile(N))); b.setClaw(-0.33, 0.24, CLAW_TOP); b.claw.setAngles(); scene.add(b.group); neighbours.push(b); });

  let M = null, cab = null, caps = [], party = 0, settleT = 0, wins = [], grabbed = false, slipped = false, held = null, holdS = 0, pause = 0, closeT = 0, cand = null, jolted = false;
  const st = { phase: "idle", x: HOME.x, z: HOME.z, y: CLAW_TOP, timer: 0, bonus: 0, super: false };
  const input = { x: 0, z: 0 }, sway = { x: 0, z: 0, vx: 0, vz: 0 }, vel = V(), lastPos = V(HOME.x, CLAW_TOP, HOME.z);
  const cols = [0, 1, 2].map(() => ({ p: V(), v: V(), r: TIP_R + 0.004, tip: true, contacts: [] })).concat([{ p: V(), v: V(), r: PALM_R, palm: true, contacts: [] }]);
  const cam = { yaw: 0.0, yawT: 0.0, pitch: 0.3, dist: 2.3 }, tgt = V(0, PF + 0.45, 0.05);
  let clackT = 0; const onHit = (s) => { if (clackT <= 0) { SFX.clack(); clackT = 0.07; } };

  function load(machine) {
    if (cab) { scene.remove(cab.group); }
    M = machine; cab = buildMachine(M); scene.add(cab.group);
    caps = settledPile(M).map((c) => ({ ...c, mesh: null, held: false, gone: false, counted: false }));
    for (const c of caps) addMesh(c);
    Object.assign(st, { phase: "idle", x: HOME.x, z: HOME.z, y: CLAW_TOP, timer: 0 }); cab.claw.angles.fill(IDLE_ANG); held = null; party = 0; sway.x = sway.z = sway.vx = sway.vz = 0;
    cam.yaw = cam.yawT = 0; syncClaw();
  }
  function addMesh(c) { c.mesh = makeCapsule(c.color, c.golden); c.mesh.position.copy(c.p); c.mesh.quaternion.copy(c.q); cab.field.add(c.mesh); }
  function syncClaw() { cab.setClaw(st.x, st.z, st.y, sway); cab.claw.setAngles(); cab.group.updateMatrixWorld(true); }
  const toLocal = (o, out) => o.getWorldPosition(out).sub(V(0, PF, 0));

  // ---- the game loop --------------------------------------------------------
  function start({ time = 20, bonus = 0, superGrip = false } = {}) {
    if (st.phase !== "idle") return false; Object.assign(st, { phase: "move", timer: time, bonus, super: superGrip }); wins = []; grabbed = slipped = false; jolted = false; held = null;
    SFX.coinIn(); cab.slot.material.emissiveIntensity = 4; ev.phase && ev.phase("move"); return true;
  }
  function drop() { if (st.phase !== "move") return; st.phase = "open"; input.x = input.z = 0; hum.set(0); SFX.tap(); cab.btn.position.y = 0.04; setTimeout(() => cab && (cab.btn.position.y = 0.055), 180); ev.phase && ev.phase("drop"); }
  function slip(why) {
    if (!held) return; held.held = false; held.ghost = 0.45; held.v.copy(vel).add(V((Math.random() - 0.5) * 0.12, 0.02, (Math.random() - 0.5) * 0.12)); held = null; slipped = true;
    cab.claw.angles.forEach((a, i) => (cab.claw.angles[i] = a + 0.18)); SFX.slip(); ev.slip && ev.slip(why);
  }
  function evaluateGrab() {
    const palm = toLocal(cab.claw.palm, V()), tipY = cab.claw.tips.reduce((s, t) => s + toLocal(t, V()).y, 0) / 3;
    cand = null; let best = 0;
    for (const c of caps) { if (c.gone) continue; const d = Math.hypot(c.p.x - palm.x, c.p.z - palm.z); if (d > 0.085 || c.p.y > palm.y + 0.03 || c.p.y < tipY - 0.05) continue;
      const centred = 1 - d / 0.085, depth = clamp((c.p.y - tipY) / (R * 1.1), 0, 1), q = (0.55 + 0.45 * centred) * (0.6 + 0.4 * depth); if (q > best) { best = q; cand = c; } }
    if (!cand) return;
    grabbed = true; holdS = st.super ? 1 : clamp(M.grip * best + st.bonus, 0, 1);
    if (holdS < 0.25) { cand.v.y += 0.25; ev.slip && ev.slip("slide"); slipped = true; SFX.slip(); return; }
    held = cand; held.held = true; held.off = held.p.clone().sub(palm); held.off.x *= 0.7; held.off.z *= 0.7; held.v.set(0, 0, 0); SFX.grab(); ev.grab && ev.grab(holdS, st.super);
  }

  function update(dt, t) {
    if (!cab) return; clackT -= dt;
    const C = cab.claw;
    switch (st.phase) {
      case "move": {
        st.timer -= dt; st.x = clamp(st.x + input.x * SPEED * dt, -0.4, 0.4); st.z = clamp(st.z + input.z * SPEED * dt, -0.3, 0.3);
        const mv = Math.hypot(input.x, input.z); hum.set(mv ? 1 : 0, 1 + mv * 0.2); ev.timer && ev.timer(st.timer);
        if (st.timer <= 0) drop(); break;
      }
      case "open": C.angles.forEach((a, i) => (C.angles[i] = Math.min(OPEN, a + 2.4 * dt))); hum.set(0.4, 0.8); if (C.angles[0] >= OPEN) st.phase = "down"; break;
      case "down": {
        st.y -= 0.34 * dt; hum.set(0.8, 0.7);
        const tips = C.tips.map((tp) => toLocal(tp, V())), palm = toLocal(C.palm, V());
        let stop = tips.some((tp) => tp.y <= TIP_R + 0.004) || st.y < 0.2;
        for (const col of cols) for (const ct of col.contacts) { if (col.palm || ct.ny < -0.93) stop = true; }
        for (const c of caps) if (!c.gone && Math.hypot(c.p.x - palm.x, c.p.z - palm.z) < 0.035 && c.p.y + R > palm.y - PALM_R * 0.6) stop = true;
        if (stop) { st.phase = "close"; closeT = 0; hum.set(0); SFX.thud(); }
        break;
      }
      case "close": {
        closeT += dt; let moving = false;
        C.angles.forEach((a, i) => { if (a <= SHUT) return; const tp = toLocal(C.tips[i], V()); const touching = caps.some((c) => !c.gone && c.p.distanceTo(tp) < R + TIP_R + 0.01 && c.p.y > tp.y - 0.01 && Math.hypot(c.p.x - st.x, c.p.z - st.z) < 0.07); if (touching && closeT > 0.05) return; C.angles[i] = Math.max(SHUT, a - 2.2 * dt); moving = true; });
        if (!moving || closeT > 0.6) { evaluateGrab(); st.phase = "up"; pause = 0.25; }
        break;
      }
      case "up": {
        if (pause > 0) { pause -= dt; break; }
        st.y = Math.min(CLAW_TOP, st.y + 0.26 * dt); hum.set(0.8, 1.1);
        if (held && Math.random() < Math.max(0, 0.6 - holdS) * 1.8 * dt) slip("lift");
        if (st.y >= CLAW_TOP) { if (held && !jolted) { jolted = true; if (Math.random() < Math.max(0, 0.68 - holdS) * 0.6) slip("jolt"); } if (held) C.angles.forEach((a, i) => (C.angles[i] = Math.min(a + (holdS < 0.9 ? 0.05 : 0), SHUT + 0.6))); st.phase = "carry"; }
        break;
      }
      case "carry": {
        const dx = HOME.x - st.x, dz = HOME.z - st.z, d = Math.hypot(dx, dz), stp = Math.min(d, SPEED * dt);
        if (d > 0.002) { st.x += (dx / d) * stp; st.z += (dz / d) * stp; hum.set(1, 1); if (held && Math.random() < Math.max(0, 0.55 - holdS) * 1.0 * dt) slip("carry"); }
        else { hum.set(0); st.phase = "release"; pause = 0.3; }
        break;
      }
      case "release": {
        if (pause > 0) { pause -= dt; break; }
        C.angles.forEach((a, i) => (C.angles[i] = Math.min(OPEN, a + 2.6 * dt)));
        if (held) { held.held = false; held.ghost = 0.6; held.v.set(0, -0.2, 0); held = null; }
        st.phase = "settle"; settleT = 1.6; break;
      }
      case "settle": {
        settleT -= dt; if (settleT < 0.9) C.angles.forEach((a, i) => (C.angles[i] = Math.max(IDLE_ANG, a - 1.5 * dt)));
        if (settleT <= 0) { st.phase = "idle"; ev.done && ev.done({ wins: wins.slice(), grabbed, slipped }); }
        break;
      }
    }
    // claw sway: the head lags a little on its cable when the gantry speeds up or stops
    const pos = V(st.x, st.y, st.z), v = pos.clone().sub(lastPos).multiplyScalar(1 / Math.max(dt, 1e-3)); const ax = (v.x - vel.x) / Math.max(dt, 1e-3), az = (v.z - vel.z) / Math.max(dt, 1e-3); vel.copy(v); lastPos.copy(pos);
    const len = 0.93 - st.y + 0.05, k = 9.8 / len;
    sway.vx += (-k * sway.x - 2.2 * sway.vx - clamp(ax, -3, 3) * 0.12) * dt; sway.vz += (-k * sway.z - 2.2 * sway.vz + clamp(az, -3, 3) * 0.12) * dt; sway.x += sway.vx * dt; sway.z += sway.vz * dt;
    sway.x = clamp(sway.x, -0.25, 0.25); sway.z = clamp(sway.z, -0.25, 0.25);
    syncClaw();
    // physics colliders follow the prong tips + palm
    cab.claw.tips.forEach((tp, i) => { const p = toLocal(tp, V()); cols[i].v.copy(p).sub(cols[i].p).multiplyScalar(1 / Math.max(dt, 1e-3)); cols[i].p.copy(p); });
    { const p = toLocal(cab.claw.palm, V()); cols[3].v.copy(p).sub(cols[3].p).multiplyScalar(1 / Math.max(dt, 1e-3)); cols[3].p.copy(p); }
    cols.forEach((c) => (c.contacts.length = 0));
    if (held) { const palm = cols[3].p; held.p.copy(palm).add(held.off); held.v.copy(vel); }
    const n = clamp(Math.ceil(dt / (1 / 240)), 1, 8); for (let i = 0; i < n; i++) stepPhysics(caps, dt / n, cols, onHit);
    // capsules: draw them, roll them, and catch any that dropped through the chute
    for (const c of caps) {
      if (c.gone) { if (!c.counted) { c.counted = true; if (c.mesh) cab.field.remove(c.mesh); wins.push(c); SFX.clunk(); cab.flap.rotation.x = -0.6; ev.capsuleIn && ev.capsuleIn(c); party = 3.2; } continue; }
      if (!c.held) { const hv = Math.hypot(c.v.x, c.v.z); if (hv > 0.01) { const ax2 = V(c.v.z, 0, -c.v.x).normalize(); c.q.premultiply(new THREE.Quaternion().setFromAxisAngle(ax2, (hv * dt) / R)); } }
      c.mesh.position.copy(c.p); c.mesh.quaternion.copy(c.q); if (c.mesh.userData.sparkle) { const s = c.mesh.userData.sparkle; s.rotation.y += dt * 3; s.scale.setScalar(0.7 + Math.sin(t * 6) * 0.5); }
    }
    cab.flap.rotation.x = damp(cab.flap.rotation.x, 0, 4, dt);
    cab.slot.material.emissiveIntensity = damp(cab.slot.material.emissiveIntensity, 2.2, 3, dt);
    cab.joy.rotation.x = damp(cab.joy.rotation.x, input.z * 0.35, 14, dt); cab.joy.rotation.z = damp(cab.joy.rotation.z, -input.x * 0.35, 14, dt);
    cab.btnMat.emissiveIntensity = st.phase === "move" ? 1.4 + Math.sin(t * 8) * 0.9 : 0.5;
    party = Math.max(0, party - dt); cab.tick(dt, party > 0 ? 1 : 0); for (const nb of neighbours) nb.tick(dt);
    // camera
    cam.yaw = damp(cam.yaw, cam.yawT, 5, dt); const asp = camera.aspect, d = cam.dist / Math.min(1, asp / 0.85);
    camera.position.set(tgt.x + Math.sin(cam.yaw) * Math.cos(cam.pitch) * d, tgt.y + Math.sin(cam.pitch) * d, tgt.z + Math.cos(cam.yaw) * Math.cos(cam.pitch) * d); camera.lookAt(tgt);
  }

  // drag to look around the machine (peek from the side to line up the claw!)
  let drag = null;
  function pointer(type, e) {
    if (type === "down") drag = { x: e.clientX, y: e.clientY, yaw: cam.yawT, pitch: cam.pitch };
    else if (type === "move" && drag) { cam.yawT = clamp(drag.yaw - (e.clientX - drag.x) * 0.006, -1.45, 1.45); cam.pitch = clamp(drag.pitch + (e.clientY - drag.y) * 0.003, 0.12, 0.85); }
    else if (type === "up" || type === "cancel") drag = null;
  }
  function refill() {
    const goldLeft = caps.some((c) => !c.gone && c.golden);
    for (const w of wins) { const c = { ...spawnCapsule(M, !goldLeft && Math.random() < 0.35), held: false, gone: false, counted: false }; caps.push(c); addMesh(c); }
    caps = caps.filter((c) => !c.gone); wins = [];
  }
  // where the front glass is on screen (for the polishing job)
  function glassRect() {
    const pts = [V(-0.5, PF + 0.02, 0.43), V(0.5, PF + 0.02, 0.43), V(-0.5, PF + 0.98, 0.43), V(0.5, PF + 0.98, 0.43)].map((p) => p.project(camera));
    const xs = pts.map((p) => ((p.x + 1) / 2) * innerWidth), ys = pts.map((p) => ((1 - p.y) / 2) * innerHeight);
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  }
  const view = {
    scene, camera, bloom: 0.38, update, pointer, load, start, drop, refill, input, st, glassRect,
    get machine() { return M; }, get caps() { return caps; }, get held() { return held; },
    look(which) { cam.yawT = which === "side" ? 1.35 : which === "left" ? -1.1 : 0; cam.pitch = which === "side" ? 0.26 : 0.3; },
    get yaw() { return cam.yawT; },
    leave() { hum.set(0); },
    // test hook: put the claw exactly over a capsule
    aimAt(c) { st.x = clamp(c.p.x, -0.4, 0.4); st.z = clamp(c.p.z, -0.3, 0.3); },
  };
  return view;
}
const neighbours = [];
