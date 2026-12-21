// ==========================================================================
//  Card Catastrophe — THE PACK OPENING. A shiny foil pack floats in; swipe
//  across the top (or tap it 3 times) to rip it open; the cards slide out
//  face-down and you flip them ONE AT A TIME — best card always last. Holo
//  Rare and up glow through the back before you flip them, and the big ones
//  wobble and charge up first. Afterwards your whole pull fans out.
//
//  ctrl: tear() · tap() · skip() · phase · i · ids
// ==========================================================================
import { THREE, clamp, damp, lerp } from "./stage.js";
import { makeCard, makePack, tickHolo, CARD_W, CARD_H, PACK_W, TEAR_Y } from "./meshes.js";
import { makeSparks, makeRays, backdrop } from "./fx.js";
import { RARITIES, cardById } from "./data.js";
import { SFX } from "./audio.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const back = (t) => { const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

export function createOpener(stage, ev = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#0d0718"); scene.environment = stage.envTex; scene.environmentIntensity = 0.3;
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.05, 50); camera.position.set(0, 0, 3.4);
  const bd = backdrop(); bd.position.z = -4; scene.add(bd);
  scene.add(new THREE.HemisphereLight("#fff1e0", "#2a1840", 0.55));
  const key = new THREE.DirectionalLight("#fff3e0", 1.25); key.position.set(-1.5, 2, 3); scene.add(key);
  const fill = new THREE.DirectionalLight("#b9c8ff", 0.5); fill.position.set(2, -1, 2); scene.add(fill);
  const rim = new THREE.PointLight("#ffffff", 0, 6, 2); rim.position.set(0, 0.5, 1.1); scene.add(rim);
  const rays = makeRays(); rays.position.z = -0.9; scene.add(rays);
  const sparks = makeSparks(scene);
  const tearMat = new THREE.MeshBasicMaterial({ color: "#fff6c8", transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });

  let S = null, shake = 0, rayTarget = 0, rimTarget = 0, rimColor = new THREE.Color("#ffffff"), down = null, tiltX = 0, tiltY = 0, tiltTX = 0, tiltTY = 0;
  // layout from the screen shape: how big a card can be, where the pile and fan go
  function L() {
    const vh = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), vw = vh * camera.aspect;
    const sc = Math.min(1.6, (vw * 0.78) / CARD_W, (vh * 0.58) / CARD_H), fanK = Math.min(1.05, (vw * 0.94) / (CARD_W * (1 + 4 * 0.72)), (vh * 0.42) / CARD_H);
    return { vw, vh, sc, cy: vh * 0.08, fanK, pile: V(-vw / 2 + CARD_W * 0.3 + 0.06, vh / 2 - CARD_H * 0.3 - 0.32, -0.3) };
  }
  function cleanup() { if (!S) return; scene.remove(S.pack.group); S.pack.dispose(); for (const c of S.cards) { scene.remove(c.group); c.dispose(); } S = null; sparks.clear(); }

  function start(packId, ids, isNew = []) {
    cleanup(); const pack = makePack(packId); pack.group.position.set(0, -3, 0); pack.group.scale.setScalar(1.2); scene.add(pack.group);
    const line = new THREE.Mesh(new THREE.PlaneGeometry(PACK_W, 0.014), tearMat); line.position.set(0, TEAR_Y, 0.04); line.scale.x = 0.001; pack.group.add(line);
    const cards = ids.map((id, k) => { const c = makeCard(id); c.group.visible = false; c.group.rotation.y = Math.PI; scene.add(c.group); c.k = k; c.pos = V(); c.rz = (Math.random() - 0.5) * 0.3; return c; });
    S = { packId, ids, isNew, pack, line, cards, phase: "in", t: 0, i: 0, tearP: 0, best: Math.max(...ids.map((id) => cardById[id].r)) };
    rayTarget = 0; rimTarget = 0; shake = 0; SFX.whoosh(); ev.prompt && ev.prompt("");
  }

  // ---- actions ------------------------------------------------------------------------------------
  function tear() { if (!S || S.phase !== "ready") return; S.phase = "tear"; S.t = 0; SFX.rip(); const at = V(0, S.pack.group.position.y + TEAR_Y * 1.2, 0.1);
    sparks.burst(at, "#ffffff", 26, { speed: 1.2, up: 0.6, life: 0.9 }); if (S.best >= 4) { const col = RARITIES[S.best].color; sparks.burst(at, col, 40, { speed: 1.6, up: 1.4 }); rimColor.set(col); rimTarget = 4; }
    ev.prompt && ev.prompt(S.best >= 4 ? "Whoa… something is GLOWING in there! ✨" : ""); }
  function flip() {
    const c = S.cards[S.i], r = c.card.r; S.t = 0;
    if (r >= 5) { S.phase = "charge"; SFX.drum(); ev.prompt && ev.prompt("It's shaking… ✨✨✨"); } else { S.phase = "flip"; SFX.flip(); ev.prompt && ev.prompt(""); }
  }
  function stash() {
    const c = S.cards[S.i]; c.stashed = true; SFX.whoosh(); ev.hideCard && ev.hideCard(); rayTarget = 0; rimTarget = 0;
    S.i++; if (S.i >= S.cards.length) { S.phase = "done"; S.t = 0; ev.done && ev.done(S.ids, S.isNew); SFX.sparkle(); } else { S.phase = "stack"; S.t = 0; stackPrompt(); }
  }
  function stackPrompt() {
    const left = S.cards.length - S.i, r = S.cards[S.i].card.r;
    ev.prompt && ev.prompt(r >= 3 ? (r >= 5 ? "This one feels VERY special… tap to flip! 🌟" : "Ooh, this one is sparkly… tap to flip! ✨") : left === 1 ? "Last card! Tap to flip! 👆" : `Tap to flip! (${S.i + 1}/${S.cards.length})`);
  }
  function tap() {
    if (!S) return;
    if (S.phase === "ready") { S.tearP = Math.min(1, S.tearP + 0.34); SFX.ripBit(); if (S.tearP >= 1) tear(); }
    else if (S.phase === "stack") flip();
    else if (S.phase === "show" && S.t > 0.35) stash();
  }
  function skip() { if (!S) return; if (S.phase === "ready" || S.phase === "in") { S.phase = "ready"; S.tearP = 1; tear(); } S.cards.forEach((c, k) => { c.group.visible = true; c.group.rotation.y = 0; if (k >= S.i) c.stashed = true; }); S.i = S.cards.length; S.pack.group.visible = false; S.phase = "done"; S.t = 0; rayTarget = 0; rimTarget = 0; ev.hideCard && ev.hideCard(); ev.done && ev.done(S.ids, S.isNew); }

  // ---- the frame loop ------------------------------------------------------------------------------
  function update(dt, t) {
    tickHolo(t); sparks.update(dt); const lay = L();
    rays.material.opacity = damp(rays.material.opacity, rayTarget, 4, dt); rays.rotation.z += dt * 0.25; rim.intensity = damp(rim.intensity, rimTarget, 5, dt); rim.color.lerp(rimColor, Math.min(1, dt * 5));
    tiltX = damp(tiltX, tiltTX, 6, dt); tiltY = damp(tiltY, tiltTY, 6, dt);
    shake = Math.max(0, shake - dt * 1.5); camera.position.set((Math.random() - 0.5) * shake * 0.04, (Math.random() - 0.5) * shake * 0.04, 3.4); camera.lookAt(0, 0, 0);
    if (!S) return; S.t += dt; const P = S.pack.group, ph = S.phase;
    if (ph === "in") { const k = Math.min(1, S.t / 0.9); P.position.set(0, lerp(-3, lay.cy, back(k)), 0); P.rotation.y = (1 - k) * Math.PI * 2; if (k >= 1) { S.phase = "ready"; S.t = 0; ev.prompt && ev.prompt("Swipe across the top to rip it open! ✂️ (or tap it 3 times)"); } }
    if (ph === "ready") { P.rotation.y = Math.sin(t * 1.3) * 0.25 + tiltX * 0.3; P.rotation.x = tiltY * 0.2; P.position.y = lay.cy + Math.sin(t * 2) * 0.02; S.line.scale.x = Math.max(0.001, S.tearP); S.line.position.x = -PACK_W / 2 * (1 - S.tearP); S.line.material.opacity = 0.6 + Math.sin(t * 10) * 0.3; }
    if (ph === "tear") {
      const k = Math.min(1, S.t / 0.7); S.line.visible = false; P.rotation.y = damp(P.rotation.y, 0, 8, dt); P.rotation.x = damp(P.rotation.x, 0, 8, dt);
      S.pack.cap.position.set(k * 0.9, TEAR_Y * 0 + k * 0.7 - k * k * 0.4, k * 0.3); S.pack.cap.rotation.z = -k * 1.6; S.pack.cap.rotation.x = k * 0.8; S.pack.cap.visible = k < 0.98;
      if (k >= 1) { S.phase = "rise"; S.t = 0; S.cards.forEach((c) => { c.group.visible = true; c.group.scale.setScalar(1.2); }); SFX.slide(); }
    }
    if (ph === "rise") {
      const k = Math.min(1, S.t / 1.1), up = ease(Math.min(1, k * 1.3));
      S.cards.forEach((c) => { const j = S.cards.length - 1 - c.k; c.group.position.set(0, P.position.y + up * 0.95 * 1.2 - 0.08, -0.02 + j * 0.006); c.group.rotation.set(0, Math.PI, 0); });
      if (k > 0.55) { const d = (k - 0.55) / 0.45; P.position.y = lay.cy - ease(d) * 3.4; P.rotation.z = d * 0.4; }
      if (k >= 1) { S.phase = "gather"; S.t = 0; P.visible = false; }
    }
    if (ph === "gather") {
      const k = ease(Math.min(1, S.t / 0.5));
      S.cards.forEach((c) => { if (c.stashed) return; const j = c.k - S.i; c.group.position.lerp(V(j * 0.012, lay.cy, -j * 0.012), k); c.group.scale.setScalar(lerp(1.2, lay.sc, k)); c.group.rotation.z = j * 0.025; });
      if (S.t >= 0.5) { S.phase = "stack"; S.t = 0; stackPrompt(); }
    }
    // the face-down stack: the next card hints how special it is
    if (ph === "stack" || ph === "charge" || ph === "flip" || ph === "show") {
      const back = ph === "stack" ? 0.03 : 0.45; S.cards.forEach((c) => { if (c.stashed || c.k <= S.i) return; const j = c.k - S.i; c.group.position.lerp(V(j * 0.012, lay.cy, -j * 0.012 - back), Math.min(1, dt * 8)); c.group.scale.setScalar(damp(c.group.scale.x, lay.sc, 8, dt)); c.group.rotation.z = j * 0.025; });
      const c = S.cards[S.i], r = c.card.r, R = RARITIES[r];
      if (ph === "stack") {
        c.group.position.lerp(V(0, lay.cy, 0), Math.min(1, dt * 8)); c.group.scale.setScalar(damp(c.group.scale.x, lay.sc, 8, dt)); c.group.rotation.set(tiltY * 0.15, Math.PI + tiltX * 0.2, 0);
        if (r >= 3) { rimColor.set(R.color); rimTarget = 0.8 + Math.sin(t * 5) * 0.5 + (r - 3) * 0.25; if (Math.random() < dt * (r - 1)) sparks.burst(V((Math.random() - 0.5) * CARD_W * lay.sc, lay.cy + (Math.random() - 0.5) * CARD_H * lay.sc, 0.15), R.color, 2, { speed: 0.3, up: 0.3, life: 0.8, g: 0 }); if (r >= 5) c.group.rotation.z = Math.sin(t * 30) * 0.012 * (r - 4); }
      }
      if (ph === "charge") {
        const k = Math.min(1, S.t / 1.2); c.group.rotation.z = Math.sin(t * 45) * 0.04 * k; c.group.position.z = k * 0.15; rimColor.set(R.color); rimTarget = 1 + k * 1.5; rayTarget = k * 0.35; shake = Math.max(shake, k * 0.6);
        if (Math.random() < dt * 30) sparks.burst(V((Math.random() - 0.5) * CARD_W * lay.sc * 1.3, lay.cy + (Math.random() - 0.5) * CARD_H * lay.sc * 1.2, 0.2), R.color, 2, { speed: 0.6, up: 0.5, life: 0.7, g: 0 });
        if (k >= 1) { S.phase = "flip"; S.t = 0; SFX.flip(); }
      }
      if (ph === "flip") {
        const k = Math.min(1, S.t / 0.55), e = ease(k); c.group.rotation.set(0, Math.PI * (1 - e), Math.sin(k * Math.PI) * -0.12); c.group.position.set(0, lay.cy + Math.sin(k * Math.PI) * 0.12, Math.sin(k * Math.PI) * 0.5);
        if (k >= 1) { S.phase = "show"; S.t = 0; celebrate(c); }
      }
      if (ph === "show") {
        const breathe = 1 + Math.sin(S.t * 2.2) * 0.012; c.group.scale.setScalar(damp(c.group.scale.x, lay.sc * (r >= 5 ? 1.06 : 1) * breathe, 6, dt));
        c.group.position.lerp(V(0, lay.cy, 0.1), Math.min(1, dt * 6)); c.group.rotation.set(-tiltY * 0.35 + Math.sin(t * 0.9) * 0.05, tiltX * 0.5 + Math.sin(t * 0.7) * 0.12, 0);
        if (r >= 5 && Math.random() < dt * 6) sparks.burst(V((Math.random() - 0.5) * 2, lay.cy + 1.2, 0.3), r === 7 ? "#ffd23f" : R.color, 2, { speed: 0.2, up: -0.3, life: 2, g: -0.2 });
      }
    }
    // revealed cards wait in a little pile in the corner
    S.cards.forEach((c) => { if (!c.stashed || S.phase === "done") return; c.group.position.lerp(V(lay.pile.x + c.k * 0.02, lay.pile.y, lay.pile.z + c.k * 0.01), Math.min(1, dt * 7)); c.group.scale.setScalar(damp(c.group.scale.x, 0.42, 7, dt)); c.group.rotation.set(0, 0, damp(c.group.rotation.z, c.rz, 7, dt)); });
    if (S.phase === "done") {
      const n = S.cards.length, step = CARD_W * lay.fanK * 0.72;
      S.cards.forEach((c, k) => { const o = k - (n - 1) / 2; c.group.position.lerp(V(o * step, lay.cy + 0.05 - Math.abs(o) * 0.04 + (S.hover === k ? 0.08 : 0), k * 0.02), Math.min(1, dt * 6)); c.group.scale.setScalar(damp(c.group.scale.x, lay.fanK, 6, dt)); c.group.rotation.set(-tiltY * 0.2, tiltX * 0.3 + o * -0.06, damp(c.group.rotation.z, -o * 0.07, 6, dt)); });
    }
  }
  function celebrate(c) {
    const r = c.card.r, R = RARITIES[r], lay = L(), at = V(0, lay.cy, 0.3);
    sparks.burst(at, R.color, [10, 18, 30, 50, 70, 100, 140, 160][r], { speed: 1 + r * 0.25, up: 0.4 });
    if (r >= 7) sparks.burst(at, r === 7 ? "#fff2a0" : R.color, 80 + (r - 7) * 30, { speed: 2.4, up: 0.8, life: 1.6 }); if (r >= 8) sparks.burst(at, "#ffffff", 60, { speed: 3, up: 1.2, life: 2 });
    rayTarget = [0, 0, 0.14, 0.24, 0.32, 0.4, 0.45, 0.45, 0.5, 0.55, 0.6, 0.65][r] ?? 0.6; rays.material.color.set(r === 7 ? "#ffd23f" : R.color); rimColor.set(R.color); rimTarget = r >= 3 ? 0.6 + (r - 3) * 0.2 : 0;
    if (r >= 5) shake = 1;
    ev.reveal && ev.reveal(S.i, c.card.id, S.isNew[S.i], r);
  }
  // pointer: swipe to tear, drag to tilt, tap to flip / next
  function pointer(type, e) {
    if (type === "down") { down = { x: e.clientX, y: e.clientY, moved: 0, lx: e.clientX }; }
    else if (type === "move") {
      tiltTX = clamp((e.clientX / innerWidth - 0.5) * 2, -1, 1); tiltTY = clamp((e.clientY / innerHeight - 0.5) * 2, -1, 1);
      if (down) { const dx = e.clientX - down.lx; down.lx = e.clientX; down.moved = Math.max(down.moved, Math.hypot(e.clientX - down.x, e.clientY - down.y));
        if (S && S.phase === "ready" && down.moved > 10) { S.tearP = Math.min(1, S.tearP + Math.abs(dx) / (innerWidth * 0.45)); if (Math.random() < 0.3) SFX.ripBit(); if (S.tearP >= 1) tear(); } }
    } else if (type === "up") {
      const tapped = down && down.moved < 10; down = null;
      if (e.pointerType !== "mouse") { tiltTX = 0; tiltTY = 0; }
      if (tapped) { if (S && S.phase === "done") { const hit = stage.pick(e, S.cards.map((c) => c.group)); if (hit) { let o = hit.object; while (o && !o.userData.cardId) o = o.parent; if (o) ev.inspect && ev.inspect(o.userData.cardId); } } else tap(); }
    } else if (type === "cancel") down = null;
  }
  return {
    scene, camera, bloom: 0.3, bloomThreshold: 1.0, update, pointer, start, cleanup, leave() {},
    ctrl: { tear() { if (S && S.phase === "in") { S.phase = "ready"; } tear(); }, tap, skip, get phase() { return S ? S.phase : "none"; }, get i() { return S ? S.i : 0; }, get ids() { return S ? S.ids : []; } },
  };
}
