// ==========================================================================
//  Card Catastrophe — look at one card up close. Drag (or just move the
//  mouse) to tilt it and watch the holo foil slide around; let go and it
//  gently sways by itself. Swipe hard to spin it and see the back.
// ==========================================================================
import { THREE, clamp, damp } from "./stage.js";
import { makeCard, tickHolo, CARD_W, CARD_H } from "./meshes.js";
import { makeSparks, makeRays, backdrop } from "./fx.js";
import { RARITIES } from "./data.js";

export function createInspect(stage) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#0d0718"); scene.environment = stage.envTex; scene.environmentIntensity = 0.3;
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.05, 50); camera.position.set(0, 0, 3.4);
  const bd = backdrop("#2b1a4f", "#0a0614"); bd.position.z = -4; scene.add(bd);
  scene.add(new THREE.HemisphereLight("#fff1e0", "#2a1840", 0.55));
  const key = new THREE.DirectionalLight("#fff3e0", 1.25); key.position.set(-1.5, 2, 3); scene.add(key);
  const rim = new THREE.PointLight("#ffffff", 0, 6, 2); rim.position.set(0, 0.6, 1.1); scene.add(rim);
  const rays = makeRays(); rays.position.z = -0.9; scene.add(rays);
  const sparks = makeSparks(scene, 120);
  let C = null, yaw = 0, pitch = 0, yawT = 0, pitchT = 0, spin = 0, drag = null, idle = 0;
  function show(id) {
    if (C) { scene.remove(C.group); C.dispose(); }
    C = makeCard(id); scene.add(C.group); const r = C.card.r, R = RARITIES[r];
    rim.color.set(R.color); rim.intensity = r >= 3 ? 0.8 : 0; rays.material.color.set(r === 7 ? "#ffd23f" : R.color); rays.material.opacity = r >= 4 ? 0.28 : r >= 2 ? 0.12 : 0;
    yaw = -0.6; yawT = 0; spin = 0; C.group.position.set(0, 0, 0);
  }
  const fit = () => { const vh = 2 * 3.4 * Math.tan(THREE.MathUtils.degToRad(20)), vw = vh * camera.aspect; return Math.min(1.9, (vw * 0.8) / CARD_W, (vh * 0.62) / CARD_H); };
  function update(dt, t) {
    tickHolo(t); sparks.update(dt); rays.rotation.z += dt * 0.2; if (!C) return;
    idle += dt; if (!drag && idle > 1.2) { yawT = Math.sin(t * 0.8) * 0.35; pitchT = Math.sin(t * 0.6) * 0.12; }
    yaw = damp(yaw, yawT + spin, 6, dt); pitch = damp(pitch, pitchT, 6, dt);
    const k = fit(); C.group.scale.setScalar(k); C.group.position.y = 0.12 + Math.sin(t * 1.4) * 0.015; C.group.rotation.set(pitch, yaw, 0);
    if (C.card.r >= 5 && Math.random() < dt * 4) sparks.burst(new THREE.Vector3((Math.random() - 0.5) * 2, 1.3, 0.2), RARITIES[C.card.r].color, 1, { speed: 0.15, up: -0.3, life: 2.4, g: -0.15 });
  }
  function pointer(type, e) {
    if (type === "down") { drag = { x: e.clientX, y: e.clientY, yaw: yawT, pitch: pitchT }; idle = 0; }
    else if (type === "move") {
      if (drag) { yawT = drag.yaw + (e.clientX - drag.x) * 0.005; pitchT = clamp(drag.pitch + (e.clientY - drag.y) * 0.005, -0.6, 0.6); idle = 0; }
      else if (e.pointerType === "mouse") { yawT = (e.clientX / innerWidth - 0.5) * 1.1; pitchT = (e.clientY / innerHeight - 0.5) * 0.6; idle = 0; }
    } else if (type === "up" || type === "cancel") { if (drag) { const turns = Math.round(yawT / Math.PI); spin += 0; yawT = turns % 2 ? Math.PI * turns : clamp(yawT - Math.PI * turns, -0.7, 0.7) + Math.PI * turns; } drag = null; idle = 0; }
  }
  return { scene, camera, bloom: 0.3, bloomThreshold: 1.0, update, pointer, show, get card() { return C && C.card; } };
}
