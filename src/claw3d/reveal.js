// ==========================================================================
//  Clawmania — opening a capsule. It drops onto the pedestal, you tap it 3
//  times to twist it open (click… click… POP!), the halves fly apart, the
//  wrapping bursts into confetti and the prize rises in a beam of light the
//  colour of its rarity. Legendary and up get a ring burst + extra sparkle.
// ==========================================================================
import { THREE, MAT, clamp, damp } from "./stage.js";
import { buildPrize, makeCapsule } from "./models.js";
import { buildStudio, particles } from "./play.js";
import { RARITIES } from "./data.js";
import { SFX } from "./audio.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const BIG = 5.2, TOPY = 0.1;

export function createReveal(stage, ev = {}) {
  const scene = new THREE.Scene(), studio = buildStudio(scene, stage, "#3a2a6a"), fx = particles(scene);
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.05, 40);
  const beamMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.8, 5, 48, 1, true).translate(0, 2.5, 0), beamMat); beam.position.y = TOPY; scene.add(beam);
  const ringMat = MAT.glow("#ffffff", 3); ringMat.transparent = true; const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.03, 8, 80), ringMat); ring.rotation.x = Math.PI / 2; ring.visible = false; scene.add(ring);
  const light = new THREE.PointLight("#ffffff", 0, 5); light.position.set(0, 1.2, 0.6); scene.add(light);
  // confetti pieces (instanced) from the paper wrapping
  const CN = 90, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.035, 0.05), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 }), CN); conf.visible = false; scene.add(conf);
  const cp = Array.from({ length: CN }, () => ({ p: V(), v: V(), r: V(), w: V() })); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  let cap = null, model = null, P = null, R = null, phase = "idle", t = 0, y = 0, vy = 0, taps = 0, twist = 0, twistT = 0, wob = 0, top = null, bot = null, topV = V(), botV = V(), shown = 0, prize = null;

  function start(opts) {
    clear(); prize = opts.prize; R = RARITIES[prize.r];
    const col = new THREE.Color(R.color); studio.bgMat.color.copy(col).lerp(new THREE.Color("#3a2a6a"), 0.55); beamMat.color.copy(col); ringMat.emissive.copy(col); light.color.copy(col);
    const built = buildPrize(prize.m, prize.m.big ? 1.15 : 0.95); model = built.group; P = built.parts; model.scale.setScalar(0.001); model.position.y = TOPY; scene.add(model);
    if (opts.direct) { phase = "open"; t = 0; burst(); return; }
    cap = makeCapsule(opts.color, opts.golden); cap.scale.setScalar(BIG); scene.add(cap); y = 3.2; vy = 0; taps = 0; twist = 0; phase = "drop"; t = 0;
    top = cap.userData.halves.top; bot = cap.userData.halves.bot;
    ev.prompt && ev.prompt("");
  }
  function clear() { if (cap) scene.remove(cap); if (model) scene.remove(model); cap = model = null; fx.clear(); beamMat.opacity = 0; ring.visible = false; conf.visible = false; light.intensity = 0; phase = "idle"; }
  function burst() {
    phase = "open"; t = 0; SFX.pop(); setTimeout(() => SFX.reveal(R.rank), 250);
    conf.visible = true; const cols = ["#ff5d8f", "#ffe066", "#7cffb0", "#6ec6ff", "#b18cff", "#ffffff", R.color];
    cp.forEach((c, i) => { c.p.set((Math.random() - 0.5) * 0.3, TOPY + 0.4, (Math.random() - 0.5) * 0.3); c.v.set((Math.random() - 0.5) * 3, 2 + Math.random() * 2.5, (Math.random() - 0.5) * 3); c.r.set(Math.random() * 6, Math.random() * 6, 0); c.w.set((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, 0); conf.setColorAt(i, new THREE.Color(cols[i % cols.length])); });
    conf.instanceColor.needsUpdate = true;
    if (R.rank >= 4) { ring.visible = true; ring.scale.setScalar(0.2); ringMat.opacity = 1; }
    const sparkle = R.rank >= 5 ? ["🌟", "✨", "💖", "⭐"] : ["✨", "⭐"]; for (let i = 0; i < 10 + R.rank * 5; i++) fx.spawn(sparkle[i % sparkle.length], V(0, TOPY + 0.6, 0), V((Math.random() - 0.5) * 2.4, 1 + Math.random() * 1.6, (Math.random() - 0.2) * 1.2), { size: 0.12 + Math.random() * 0.08, life: 1.6, grav: -1.2 });
  }
  function tapCap() {
    if (phase !== "wait") return; taps++; twistT = taps * 1.1; wob = 1; SFX.twist(taps);
    for (let i = 0; i < 4; i++) fx.spawn("✨", V((Math.random() - 0.5) * 0.6, TOPY + 0.7, 0.4), V((Math.random() - 0.5) * 1, 0.6, 0.3), { size: 0.1, life: 0.7 });
    if (taps >= 3) { phase = "pop"; t = 0; ev.prompt && ev.prompt(""); }
    else ev.prompt && ev.prompt(taps === 1 ? "Click! Keep twisting… 🔄" : "Almost open! One more! 🤩");
  }
  function update(dt, time) {
    t += dt; fx.update(dt);
    const asp = camera.aspect, d = 3 / Math.min(1, asp / 0.9); camera.position.set(0, 1.25 + d * 0.12, d); camera.lookAt(0, 0.62, 0);
    studio.rimMat.emissive.setHSL((time * 0.08) % 1, 0.8, 0.6);
    if (phase === "drop" || phase === "wait" || phase === "pop") {
      const rest = TOPY + 0.072 * BIG; if (phase === "drop") { vy -= 9 * dt; y += vy * dt; if (y < rest) { y = rest; if (vy < -1.2) { vy = -vy * 0.38; SFX.plop(); } else { vy = 0; phase = "wait"; ev.prompt && ev.prompt("Tap the capsule to twist it open! 👆"); } } }
      twist = damp(twist, twistT, 10, dt); wob = Math.max(0, wob - dt * 2.5);
      cap.position.set(Math.sin(time * 40) * 0.015 * wob, y, 0); cap.rotation.set(0.25, -0.4 + Math.sin(time * 30) * 0.08 * wob, Math.sin(time * 25) * 0.06 * wob); top.rotation.y = twist;
      if (phase === "wait") cap.rotation.y += Math.sin(time * 2) * 0.05;
      if (cap.userData.sparkle) cap.userData.sparkle.rotation.y += dt * 3;
      if (phase === "pop" && t > 0.35) { topV.set(0.6, 3.2, 0.5); botV.set(-0.3, -0.2, 0.9); phase = "split"; t = 0; burst(); }
    }
    if (cap && (phase === "split" || phase === "open")) {
      topV.y -= 6 * dt; top.position.addScaledVector(topV, dt / BIG); top.rotation.x += dt * 5; botV.y -= 6 * dt; bot.position.addScaledVector(botV, dt / BIG); bot.rotation.z += dt * 2;
      cap.userData.halves.band.visible = cap.userData.halves.wrap.visible = false; if (t > 1.2) { scene.remove(cap); cap = null; }
    }
    if (phase === "split" || phase === "open") {
      // the prize pops up with a bouncy overshoot, then turns slowly in its beam of light
      const k = clamp(t / 0.9, 0, 1), el = k === 1 ? 1 : 1 - Math.pow(2, -9 * k) * Math.cos(k * 10.5); model.scale.setScalar(Math.max(0.001, el)); model.position.y = TOPY + Math.sin(Math.min(1, t) * Math.PI) * 0.25; model.rotation.y += dt * (0.6 + (1 - k) * 8);
      beamMat.opacity = damp(beamMat.opacity, 0.08 + R.rank * 0.022 + Math.sin(time * 3) * 0.02, 3, dt); light.intensity = damp(light.intensity, 1 + R.rank * 0.6, 3, dt);
      if (R.cls === "rainbow") { beamMat.color.setHSL((time * 0.3) % 1, 1, 0.6); light.color.copy(beamMat.color); }
      if (ring.visible) { ring.scale.multiplyScalar(1 + dt * 3); ringMat.opacity = Math.max(0, ringMat.opacity - dt * 0.8); if (ringMat.opacity <= 0) ring.visible = false; }
      if (conf.visible) { cp.forEach((c, i) => { c.v.y -= 4 * dt; c.v.multiplyScalar(1 - dt * 1.6); c.p.addScaledVector(c.v, dt); if (c.p.y < TOPY + 0.03) { c.p.y = TOPY + 0.03; c.v.set(0, 0, 0); c.w.multiplyScalar(0.8); } c.r.addScaledVector(c.w, dt); q.setFromEuler(e.set(c.r.x, c.r.y, 0)); m4.compose(c.p, q, V(1, 1, 1)); conf.setMatrixAt(i, m4); }); conf.instanceMatrix.needsUpdate = true; }
      if (R.rank >= 3 && Math.random() < dt * (2 + R.rank)) fx.spawn(R.rank >= 5 ? "🌟" : "✨", V((Math.random() - 0.5) * 1.4, TOPY + Math.random() * 1.4, 0.3), V(0, 0.3, 0), { size: 0.1, life: 1, grav: 0 });
      if (phase === "split" && t > 0.9) { phase = "open"; }
      if (phase === "open" && !shown && t > 0.7) { shown = 1; ev.revealed && ev.revealed(prize); }
    }
  }
  function pointer(type, e) {
    if (type !== "down") return;
    if (phase === "wait") { const hit = cap && stage.pick(e, [cap]); if (hit || true) tapCap(); }
    else if (phase === "open" && model) { SFX.sparkle(); model.position.y += 0.05; for (let i = 0; i < 3; i++) fx.spawn("✨", V((Math.random() - 0.5) * 0.8, TOPY + 0.8, 0.4), V((Math.random() - 0.5) * 0.6, 0.6, 0.2), { size: 0.1, life: 0.8 }); }
  }
  return { scene, camera, bloom: 0.5, bloomThreshold: 0.95, update, pointer, start: (o) => { shown = 0; start(o); }, clear, get phase() { return phase; }, tap: tapCap };
}
