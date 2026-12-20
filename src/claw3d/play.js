// ==========================================================================
//  Clawmania — the Play Room: every prize you own is a real toy here.
//  Eight ways to play, picked by the prize's `play` type:
//   pet (rub → hearts, happy squinty eyes) · spin (swipe, momentum) ·
//   bounce (tap) · glow (tap → colours) · music (tap → a song, note by note) ·
//   shake (drag → snow/glitter/bubbles swirl) · hop (wind up → happy hops) ·
//   squish (press & hold, springs back — faceless squishies only)
// ==========================================================================
import { THREE, MAT, canvasTex, clamp, damp } from "./stage.js";
import { buildPrize } from "./models.js";
import { SFX } from "./audio.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// --------------------------------------------------------------------------
//  Studio: a soft backdrop, a velvet pedestal and gallery lighting
// --------------------------------------------------------------------------
export function buildStudio(scene, stage, tint = "#5a3a9a") {
  scene.environment = stage.envTex; scene.environmentIntensity = 0.75;
  const bgTex = canvasTex(512, 512, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h * 0.42, 20, w / 2, h / 2, w * 0.7); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.5, "#9a9a9a"); gr.addColorStop(1, "#202020"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const bgMat = new THREE.MeshBasicMaterial({ map: bgTex, color: tint, side: THREE.BackSide, fog: false }); const bg = new THREE.Mesh(new THREE.SphereGeometry(12, 32, 16), bgMat); bg.rotation.y = Math.PI; scene.add(bg);
  const ped = new THREE.Group(); scene.add(ped);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.95, 0.12, 64), new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.85, sheen: 1, sheenColor: new THREE.Color("#ffd6f0") })); top.position.y = 0.04; top.receiveShadow = true; ped.add(top);
  const rimMat = MAT.glow("#ff9ad5", 1.4); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.018, 8, 96), rimMat); ring.rotation.x = Math.PI / 2; ring.position.y = 0.1; ped.add(ring);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.05, 0.5, 64), MAT.metal("#c9b07a", 0.3)); base.position.y = -0.28; ped.add(base);
  const key = new THREE.DirectionalLight("#fff4ea", 2.4); key.position.set(1.5, 3.5, 2.2); key.castShadow = true; Object.assign(key.shadow.camera, { left: -1.2, right: 1.2, top: 1.6, bottom: -0.4, near: 1, far: 8 }); key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; key.shadow.radius = 4; scene.add(key);
  const fill = new THREE.DirectionalLight("#cfe0ff", 0.8); fill.position.set(-2.5, 1.5, 1.5); scene.add(fill);
  const back = new THREE.SpotLight("#ffd6f0", 18, 8, 0.6, 0.7); back.position.set(0, 3, -2.5); back.target.position.set(0, 0.5, 0); scene.add(back, back.target);
  return { bgMat, rimMat, ped };
}

// --------------------------------------------------------------------------
//  Little sprite particles: hearts, notes, sparkles, bubbles
// --------------------------------------------------------------------------
const emojiTex = new Map();
function etex(e) { if (!emojiTex.has(e)) emojiTex.set(e, canvasTex(128, 128, (g) => { g.font = "100px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(e, 64, 72); })); return emojiTex.get(e); }
export function particles(scene) {
  const list = [];
  return {
    spawn(e, pos, vel = V(0, 0.6, 0), { life = 1.2, size = 0.14, grav = -0.2, spin = 0 } = {}) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: etex(e), transparent: true, depthWrite: false })); s.position.copy(pos); s.scale.setScalar(size); scene.add(s); list.push({ s, vel: vel.clone(), life, t: 0, size, grav, spin }); },
    update(dt) { for (let i = list.length - 1; i >= 0; i--) { const p = list[i]; p.t += dt; p.vel.y += p.grav * dt; p.s.position.addScaledVector(p.vel, dt); p.s.material.rotation += p.spin * dt; const k = p.t / p.life; p.s.material.opacity = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3; p.s.scale.setScalar(p.size * (k < 0.15 ? k / 0.15 : 1)); if (p.t >= p.life) { scene.remove(p.s); p.s.material.dispose(); list.splice(i, 1); } } },
    clear() { for (const p of list) scene.remove(p.s); list.length = 0; },
  };
}

export const HINTS = { pet: "Rub it with your finger to give it pets! 💕", spin: "Swipe sideways to spin it! 🌀", bounce: "Tap it to make it bounce! ⚡", glow: "Tap it to make it glow! ✨", music: "Tap it to play a song! 🎵", shake: "Drag it around to shake it! ❄️", hop: "Tap it to wind it up! 🔑", squish: "Press and hold to squish it! 🤲" };
const SONGS = { box: [7, 12, 11, 12, 14, 12, 11, 9, 7, 9, 11, 12, 7, 4, 5, 7], bell: [4, 4, 4, 4, 4, 4, 4, 7, 0, 2, 4, 5, 5, 5, 5, 4, 4, 4, 2, 2, 4, 2, 7], kazoo: [0, 0, 7, 7, 9, 9, 7, 5, 5, 4, 4, 2, 2, 0], ocean: [0, 4, 7, 11, 12, 7, 4, 2], chick: [12, 14, 16, 12, 16, 19, 16, 12], piano: [0, 4, 7, 12, 11, 7, 4, 7, 9, 12, 16, 14, 12, 7] };

export function createPlay(stage, ev = {}) {
  const scene = new THREE.Scene(); const studio = buildStudio(scene, stage, "#6a4aa8");
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.05, 40);
  const fx = particles(scene), disco = [];
  for (const c of ["#ff3fa4", "#3ef0ff", "#ffe14a"]) { const l = new THREE.PointLight(c, 0, 4); scene.add(l); disco.push(l); }
  let prize = null, model = null, P = null, mode = null, holder = new THREE.Group(); scene.add(holder);
  const s = {}; // per-mode state
  function load(p) {
    if (model) holder.remove(model); fx.clear(); prize = p; mode = p.play;
    const built = buildPrize(p.m, p.m.big ? 1.25 : 1); model = built.group; P = built.parts; holder.add(model); holder.position.set(0, 0.1, 0); holder.rotation.set(0, 0, 0); model.position.set(0, 0, 0);
    Object.assign(s, { rub: 0, rubT: 0, love: 0, w: 0, ang: 0, y: 0, vy: 0, squash: 0, sv: 0, press: false, hue: Math.random(), pulse: 0, note: 0, dance: 0, shake: V(), shakeV: V(), hops: 0, hopT: 0, winding: 0, idle: 0 });
    if (P.flakes) P.flakes.vel.fill(0);
    if (P.glow) for (const m of P.glow) m.emissiveIntensity = m.userData.base ?? 0.3;
    disco.forEach((l) => (l.intensity = 0));
  }
  const glowHue = (h, k) => { if (P.glow) for (const m of P.glow) { if (m.userData.color && prize.m.k !== "egg" && prize.m.k !== "trophy" && prize.m.k !== "pearl") m.emissive.setHSL(h % 1, 0.9, 0.55); m.emissiveIntensity = k; } };
  const top = () => V(0, 0.1 + (P ? P.height : 1) * 0.9, 0);

  // ---- actions -------------------------------------------------------------
  function tapAction(hit) {
    s.idle = 0;
    if (mode === "bounce") { if (s.y < 0.05) { s.vy = 3.3; SFX.boing(); } else s.vy += 1.2; if (P.glow) { s.hue += 0.17; s.pulse = 1; } }
    else if (mode === "glow") { s.hue += 0.13; s.pulse = 1; SFX.chime(s.note++); for (let i = 0; i < 5; i++) fx.spawn("✨", top().add(V((Math.random() - 0.5) * 0.8, (Math.random() - 0.3) * 0.5, 0.3)), V((Math.random() - 0.5) * 0.6, 0.5, 0.2), { size: 0.12, life: 1 }); }
    else if (mode === "music") {
      const id = prize.id, kind = id === "rubberchk" ? "squawk" : id === "t_chickwhistle" ? "chick" : prize.m.k === "bell" ? "bell" : prize.m.k === "kazoo" ? "kazoo" : prize.m.k === "shell" ? "ocean" : prize.m.k === "piano" ? "piano" : prize.id === "discochk" ? "piano" : "box";
      const song = SONGS[kind === "squawk" ? "kazoo" : kind], n = song[s.note++ % song.length];
      if (kind === "squawk") { SFX.squawk(); } else SFX.note(n, kind === "piano" ? "piano" : kind);
      s.dance = 1; fx.spawn(Math.random() < 0.5 ? "🎵" : "🎶", top().add(V((Math.random() - 0.5) * 0.6, 0, 0.3)), V((Math.random() - 0.5) * 0.4, 0.7, 0.1), { size: 0.16, life: 1.4, grav: 0 });
      if (P.keys) { const k = P.keys[n % P.keys.length]; k.position.y -= 0.012; k.material.emissiveIntensity = 2; setTimeout(() => { k.position.y += 0.012; }, 150); }
      if (prize.id === "discochk") { s.hue += 0.2; disco.forEach((l, i) => (l.intensity = 6)); }
    }
    else if (mode === "hop") { if (s.hops > 0 || s.winding > 0) return; s.winding = 0.9; let i = 0; const t = setInterval(() => { SFX.wind(i++); if (i > 6) clearInterval(t); }, 110); }
  }
  // ---- pointer --------------------------------------------------------------
  let down = null;
  function pointer(type, e) {
    if (!model) return;
    if (type === "down") {
      const hit = stage.pick(e, [model]); down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), hit: !!hit };
      if (mode === "squish" && hit) { s.press = true; SFX.squish(); }
      if (!["pet", "spin", "shake", "squish"].includes(mode) && hit) tapAction(hit);
      if (mode === "spin") s.dragW = 0;
    } else if (type === "move" && down) {
      const dx = e.clientX - down.lx, dy = e.clientY - down.ly; down.lx = e.clientX; down.ly = e.clientY; s.idle = 0;
      if (mode === "pet") { const hit = stage.pick(e, [model]); if (hit && Math.hypot(dx, dy) > 0.5) { s.rub += Math.hypot(dx, dy); s.rubT = 0.25; if (s.rub > 40) { s.rub = 0; s.love++; SFX.heart(); fx.spawn(Math.random() < 0.8 ? "💖" : "💕", hit.point.clone().add(V(0, 0.05, 0.1)), V((Math.random() - 0.5) * 0.4, 0.8, 0.2), { size: 0.15, life: 1.3, grav: 0 }); if (prize.m.kind === "hen" || prize.m.kind === "rooster" || prize.m.kind === "chick") { if (s.love % 6 === 0) (prize.m.kind === "chick" ? SFX.peep : SFX.cluck)(); } if (s.love % 25 === 0) { SFX.reveal(2); for (let i = 0; i < 10; i++) fx.spawn("💖", top(), V((Math.random() - 0.5) * 1.5, 0.6 + Math.random(), 0.3), { size: 0.18, life: 1.6, grav: -0.4 }); ev.loved && ev.loved(prize); } } } }
      if (mode === "spin") { s.w += dx * 0.012; s.w = clamp(s.w, -40, 40); }
      if (mode === "shake") { s.shakeV.x += dx * 0.004; s.shakeV.y -= dy * 0.004; }
    } else if (type === "up" || type === "cancel") {
      if (mode === "squish" && s.press) { s.press = false; SFX.unsquish(); }
      if (mode === "pet" && down && !down.hit && performance.now() - down.t < 250) {} // tap outside: nothing
      down = null;
    }
  }

  // ---- update ---------------------------------------------------------------
  function update(dt, t) {
    fx.update(dt); if (!model) return;
    s.idle += dt; const piv = P.pivot;
    // camera framing
    const asp = camera.aspect, d = 2.4 / Math.min(1, asp / 0.9); camera.position.set(0, 0.95 + d * 0.18, d); camera.lookAt(0, 0.55, 0);
    studio.rimMat.emissive.setHSL((t * 0.05) % 1, 0.8, 0.6);
    if (s.idle > 2 && !(down)) holder.rotation.y += dt * 0.25; // a slow turntable when you're not touching it
    switch (mode) {
      case "pet": { s.rubT -= dt; const rubbing = s.rubT > 0; if (P.eyes) for (const e of P.eyes) e.scale.y = damp(e.scale.y, rubbing ? 0.25 : 1.18, 12, dt); piv.rotation.z = rubbing ? Math.sin(t * 9) * 0.06 : damp(piv.rotation.z, 0, 6, dt); piv.position.y = rubbing ? Math.abs(Math.sin(t * 9)) * 0.02 : 0; if (P.head && P.head !== model) P.head.rotation.z = rubbing ? Math.sin(t * 5) * 0.15 : damp(P.head.rotation.z, 0, 5, dt); if (P.glow) glowHue(t * 0.2, 0.8 + Math.sin(t * 3) * 0.3); break; }
      case "spin": {
        s.w *= Math.pow(0.55, dt); s.ang += s.w * dt; const sp = P.spin || piv; if (P.spinAxis === "z") sp.rotation.z = -s.ang; else sp.rotation.y = s.ang;
        if (Math.abs(s.w) > 3) { s.whirT = (s.whirT || 0) - dt; if (s.whirT <= 0) { SFX.wind(Math.min(12, Math.abs(s.w) / 3)); s.whirT = Math.max(0.05, 0.6 / Math.abs(s.w) * 3); } if (Math.random() < Math.abs(s.w) * dt * 0.5) fx.spawn("✨", top().add(V((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 0.6, 0.2)), V((Math.random() - 0.5) * 0.8, 0.3, 0.3), { size: 0.1, life: 0.8 }); }
        if (P.glow) glowHue(s.ang * 0.05, 0.3 + Math.min(2.5, Math.abs(s.w) * 0.12));
        if (P.disco) disco.forEach((l, i) => { const a = s.ang * 0.7 + (i * Math.PI * 2) / 3; l.position.set(Math.sin(a) * 1.4, 0.9 + Math.sin(a * 2) * 0.3, Math.cos(a) * 1.4); l.intensity = Math.min(8, Math.abs(s.w) * 0.6); });
        break;
      }
      case "bounce": {
        s.vy -= 9 * dt; s.y += s.vy * dt; if (s.y < 0) { s.y = 0; if (s.vy < -1) { s.squash = Math.min(0.35, -s.vy * 0.07); s.vy = -s.vy * 0.62; SFX.boing(); if (P.glow) { s.hue += 0.13; s.pulse = 1; } } else s.vy = 0; }
        s.squash = damp(s.squash, 0, 10, dt); piv.position.y = s.y; piv.scale.set(1 + s.squash * 0.6, 1 - s.squash, 1 + s.squash * 0.6); piv.rotation.x += s.vy * dt * 0.6;
        if (P.glow) { s.pulse = Math.max(0, s.pulse - dt); glowHue(s.hue, 0.3 + s.pulse * 3); } break;
      }
      case "glow": {
        s.pulse = Math.max(0, s.pulse - dt * 0.8); glowHue(s.hue + t * 0.03, 0.9 + s.pulse * 3 + Math.sin(t * 2) * 0.15);
        piv.scale.setScalar(1 + s.pulse * 0.06); if (P.beam) P.beam.material.opacity = 0.12 + s.pulse * 0.35; if (P.spin && P.beam) P.spin.rotation.y += dt * (0.6 + s.pulse * 4);
        if (P.blobs) P.blobs.forEach((b) => { b.userData.ph += dt * 0.5; b.position.y = 0.4 + Math.sin(b.userData.ph) * 0.22; b.scale.setScalar(1 + Math.sin(b.userData.ph * 1.7) * 0.25); });
        if (P.lights) P.lights.forEach((m, i) => (m.emissiveIntensity = 0.4 + (Math.sin(t * 4 + i * 1.7) * 0.5 + 0.5) * (1.2 + s.pulse * 3)));
        break;
      }
      case "music": {
        s.dance = Math.max(0, s.dance - dt * 2.5); piv.rotation.z = Math.sin(t * 14) * 0.08 * s.dance; piv.position.y = Math.abs(Math.sin(t * 14)) * 0.04 * s.dance;
        if (P.spin) P.spin.rotation.y += dt * (0.4 + s.dance * 4); if (P.key) P.key.rotation.x += dt * s.dance * 8; if (P.eyes) for (const e of P.eyes) e.scale.y = damp(e.scale.y, s.dance > 0.3 ? 0.35 : 1.18, 10, dt);
        if (P.keys) P.keys.forEach((k) => (k.material.emissiveIntensity = damp(k.material.emissiveIntensity, 0, 5, dt)));
        if (P.glow) glowHue(s.hue + t * 0.1, 0.4 + s.dance * 2);
        disco.forEach((l, i) => { const a = t * 2 + (i * Math.PI * 2) / 3; l.position.set(Math.sin(a) * 1.3, 1.1, Math.cos(a) * 1.3); l.intensity = damp(l.intensity, 0, 1.5, dt); });
        break;
      }
      case "shake": {
        s.shakeV.addScaledVector(s.shake, -60 * dt); s.shakeV.multiplyScalar(Math.pow(0.02, dt)); s.shake.addScaledVector(s.shakeV, dt * 8); s.shake.clampLength(0, 0.25);
        piv.position.set(s.shake.x, Math.max(0, s.shake.y), 0); piv.rotation.z = -s.shake.x * 0.8; const energy = s.shakeV.length();
        if (energy > 0.05 && Math.random() < dt * 8) SFX.shake();
        if (P.flakes) { const f = P.flakes, n = f.pos.length / 3; for (let i = 0; i < n; i++) { const ix = i * 3; f.vel[ix] += (Math.random() - 0.5) * energy * 3 * dt * 60 * 0.02; f.vel[ix + 1] += (Math.random() - 0.3) * energy * 3 * dt * 60 * 0.02 - (f.floor !== null ? 0.12 : 0) * dt; f.vel[ix + 2] += (Math.random() - 0.5) * energy * 3 * dt * 60 * 0.02;
            for (let k = 0; k < 3; k++) { f.vel[ix + k] *= Math.pow(0.35, dt); f.pos[ix + k] += f.vel[ix + k] * dt; }
            if (f.floor !== null && f.pos[ix + 1] < f.floor) { f.pos[ix + 1] = f.floor; f.vel[ix + 1] = 0; }
            const r = Math.hypot(f.pos[ix], f.pos[ix + 1], f.pos[ix + 2]); if (r > f.R) for (let k = 0; k < 3; k++) { f.pos[ix + k] *= f.R / r; f.vel[ix + k] *= -0.3; }
            if (f.floor === null) { const a = dt * 0.4; const x = f.pos[ix], z = f.pos[ix + 2]; f.pos[ix] = x * Math.cos(a) - z * Math.sin(a); f.pos[ix + 2] = x * Math.sin(a) + z * Math.cos(a); } }
          f.pts.geometry.attributes.position.needsUpdate = true; }
        if (P.glow) glowHue(t * 0.1, 0.8 + energy * 4);
        if (P.bubbleAt && energy > 0.04 && Math.random() < energy * dt * 30) fx.spawn("🫧", P.bubbleAt.clone().multiplyScalar(P.scale).add(piv.position).add(V(0, 0.1, 0)), V((Math.random() - 0.5) * 0.8, 0.4 + Math.random() * 0.5, 0.3), { size: 0.08 + Math.random() * 0.1, life: 2, grav: 0.05 });
        break;
      }
      case "hop": {
        if (s.winding > 0) { s.winding -= dt; if (P.key) P.key.rotation.z += dt * 10; if (s.winding <= 0) { s.hops = 8; s.hopT = 0; } }
        if (s.hops > 0) { s.hopT += dt * 2.6; const ph = s.hopT % 1; piv.position.y = Math.sin(ph * Math.PI) * 0.2; piv.scale.set(1 + (ph < 0.08 ? 0.1 : 0), 1 - (ph < 0.08 ? 0.1 : 0), 1); holder.rotation.y += dt * 1.6; piv.rotation.z = Math.sin(s.hopT * Math.PI) * 0.12;
          if (P.key) P.key.rotation.z -= dt * 8; if (P.flame) P.flame.scale.setScalar(0.8 + Math.random() * 0.6);
          if (Math.floor(s.hopT) !== s.lastHop) { s.lastHop = Math.floor(s.hopT); s.hops--; SFX.hop(); if (prize.m.kind === "hen") SFX.cluck(); if (s.hops <= 0) { piv.position.y = 0; piv.rotation.z = 0; SFX.sparkle(); } fx.spawn("✨", V(Math.sin(holder.rotation.y) * 0.1, 0.15, 0.4), V((Math.random() - 0.5) * 0.5, 0.4, 0.2), { size: 0.1, life: 0.7 }); } }
        if (P.glow) glowHue(t * 0.1, s.hops > 0 ? 1.8 : 0.6);
        break;
      }
      case "squish": {
        const target = s.press ? 1 : 0; s.sv += ((target - s.squash) * 160 - s.sv * 9) * dt; s.squash += s.sv * dt;
        const k = clamp(s.squash, -0.4, 1.2), sq = P.squish || piv; sq.scale.set(1 + k * 0.28, 1 - k * 0.42, 1 + k * 0.28);
        if (s.press && k > 0.85 && Math.random() < dt * 6) fx.spawn("✨", top().add(V((Math.random() - 0.5) * 0.8, -0.3, 0.3)), V((Math.random() - 0.5) * 0.5, 0.4, 0.2), { size: 0.1, life: 0.8 });
        break;
      }
    }
  }
  return { scene, camera, bloom: 0.5, bloomThreshold: 0.9, update, pointer, load, get prize() { return prize; }, tap: () => tapAction(true), state: s };
}
