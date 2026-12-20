// ==========================================================================
//  Emmy's Arcade 3D — first-person games, part 5 (the NEW row by the entrance)
//  (Stacker Tower, Peg Drop, Mini Golf, Star Catcher, Rocket Pump, Chicken Feed Frenzy)
// ==========================================================================
import { THREE, rnd, ri, clamp, pick, lerp, fmtT, mat, box, cyl, sphere, torus, emojiSprite, textPlane, blobShadow, makeParticles, disposeScene, lightScene, fpCamera, hitTest, hitPlane, approach, makeHen } from "./lib.js";

const baseScene = (bg = 0x0b0620) => { const s = new THREE.Scene(); s.background = new THREE.Color(bg); return s; };
const std = (ctrl, scene) => ({ ...ctrl, dispose() { ctrl.dispose && ctrl.dispose(); disposeScene(scene); } });
const isGo = (k) => k === " " || k === "Enter";
const held = (api, ...ks) => ks.some((k) => api.keys.has(k));
const starGeo = (() => { let g = null; return () => { if (g) return g; const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.42 : 1, a = (i / 10) * Math.PI * 2 + Math.PI / 2; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 2 }); g.center(); return g; }; })();

// ==========================================================================
//  🧱 STACKER TOWER — stop the sliding row right on top of the stack. Overhang
//  slides off; reach the MINOR line for a bonus and the very top for the MAJOR.
// ==========================================================================
export const stacker = {
  id: "stacker", name: "Stacker Tower", emoji: "🧱", cost: 2, color: 0x00e5ff, cabinet: "stacker", payout: "up to 80 🎟️", fresh: true,
  tip: "🧱 Tap (or press Space) to stop the sliding blocks right on top of your tower! Reach the ⭐ MINOR line for a bonus and the 🏆 very top for the MAJOR PRIZE. You get 3 tries.",
  create(api) {
    const scene = baseScene(0x07051a); lightScene(scene, { ambient: 0.55, sun: 0.9, pos: [2, 6, 6] });
    const camera = fpCamera(api.W, api.H, [0, 2.15, 5.9], [0, 2.1, 0], 55);
    const parts = makeParticles(scene);
    const COLS = 7, ROWS = 12, S = 0.3, MINOR = 7, x0 = -((COLS - 1) / 2) * S, y0 = 0.45;
    const cx = (c) => x0 + c * S, cy = (r) => y0 + r * S, hue = (r) => new THREE.Color().setHSL(0.55 - (r / ROWS) * 0.6, 0.85, 0.55).getHex();
    // the cabinet: dark frame, a grid of unlit cells, glowing prize bands
    scene.add(box(COLS * S + 0.6, ROWS * S + 1.2, 0.5, mat.gloss(0x14102a), 0, y0 + (ROWS * S) / 2 - 0.1, -0.42));
    const cellM = mat.std(0x1b2440, { roughness: 0.45 }); for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) scene.add(box(S * 0.88, S * 0.88, 0.04, cellM, cx(c), cy(r), -0.15));
    for (const s of [-1, 1]) scene.add(box(0.06, ROWS * S + 0.4, 0.06, mat.neon(0x00e5ff, 1.2), s * ((COLS * S) / 2 + 0.12), y0 + (ROWS * S) / 2 - 0.15, -0.1));
    const band = (r, col, label) => { scene.add(box(COLS * S + 0.1, S * 0.96, 0.02, mat.basic(col, { transparent: true, opacity: 0.16, toneMapped: false }), 0, cy(r), -0.12)); const hex = `#${new THREE.Color(col).getHexString()}`; const t = textPlane([label], 1.0, 0.3, { bg: null, color: hex, size: 80, glow: hex }); t.position.set(x0 - 0.8, cy(r), -0.1); scene.add(t); };
    band(MINOR, 0xffd54a, "⭐ MINOR"); band(ROWS - 1, 0xff3dd6, "🏆 MAJOR");
    const top = textPlane(["🧱 STACKER TOWER"], 2.4, 0.42, { bg: "#00e5ff", color: "#07051a", size: 84 }); top.position.set(0, y0 + ROWS * S + 0.25, -0.15); scene.add(top);
    scene.add(box(2.6, 0.5, 0.9, mat.gloss(0x2a1a5e), 0, 0.0, 0.9)); const btn = cyl(0.16, 0.16, 0.08, mat.neon(0xf4433f, 1.0), 20, 0, 0.29, 0.9); scene.add(btn);
    const placed = [], falling = []; let moving = [], row = 0, width = 3, pos = ri(0, COLS - 3), dir = 1, stepT = 0, lives = 3, score = 0, over = false, prev = null, lockT = 0.5, endT = 0, press = 0;
    const hud = () => api.setScore(`🧱 row ${Math.min(row + 1, ROWS)}/${ROWS}   ${"💛".repeat(Math.max(0, lives))}   ⭐ ${score}`); hud();
    const speed = () => Math.max(0.07, 0.25 - row * 0.015);
    const layout = () => moving.forEach((b, i) => (b.position.x = cx(pos + i)));
    const spawn = () => { const m = mat.neon(hue(row), 1.3); moving = Array.from({ length: width }, () => { const b = box(S * 0.9, S * 0.9, 0.18, m, 0, cy(row), 0); scene.add(b); return b; }); layout(); };
    function stop() {
      if (over || lockT > 0 || !moving.length) return; press = 1;
      const cols = moving.map((_, i) => pos + i), keep = prev ? cols.filter((c) => prev.has(c)) : cols;
      if (!keep.length) { lives--; moving.forEach((b) => falling.push({ m: b, vx: rnd(-0.5, 0.5), vy: 0, vr: rnd(-4, 4) })); moving = []; api.sfx.miss(); hud();
        if (lives <= 0) { api.setTip("So close! What a great tower! 🧱"); over = true; endT = 1.2; } else { api.setTip(`So close! Try again! (${lives} ${lives === 1 ? "try" : "tries"} left)`); lockT = 0.7; } return; }
      moving.forEach((b, i) => { if (keep.includes(pos + i)) placed.push(b); else falling.push({ m: b, vx: (pos + i < keep[0] ? -1 : 1) * rnd(0.4, 0.9), vy: 0.6, vr: rnd(-5, 5) }); });
      const perfect = !!prev && keep.length === width; moving = []; score += 4 + (perfect ? 2 : 0);
      const f = 330 * Math.pow(2, (row / ROWS) * 1.5); api.tone(f, 0.12, { type: "triangle", vol: 0.16 }); if (perfect) api.tone(f * 1.5, 0.14, { type: "triangle", vol: 0.14, when: 0.08 });
      const mid = new THREE.Vector3(cx(keep[0] + (keep.length - 1) / 2), cy(row), 0.2); parts.burst(mid, hue(row), 18, 2);
      api.setTip(perfect ? "✨ PERFECT stack! +6" : keep.length < width ? `Trimmed to ${keep.length} — keep going!` : "Nice! Keep stacking!");
      prev = new Set(keep); width = keep.length; row++;
      if (row - 1 === MINOR) { score += 15; api.sfx.win(); parts.burst(mid, 0xffd54a, 60, 4, 1.2); api.setTip("⭐ MINOR PRIZE! +15 — now go for the MAJOR at the top!"); }
      if (row >= ROWS) { score += 30; api.sfx.win(); parts.burst(mid, 0xff3dd6, 120, 5, 1.6); api.setTip("🏆 MAJOR PRIZE! You stacked all the way to the top!"); hud(); over = true; endT = 1.6; return; }
      hud(); lockT = 0.22; dir = Math.random() < 0.5 ? 1 : -1; pos = dir > 0 ? 0 : COLS - width;
    }
    return std({
      scene, camera,
      onDown() { stop(); }, onKey(k) { if (isGo(k)) stop(); },
      update(dt) {
        parts.update(dt); press = Math.max(0, press - dt * 5); btn.position.y = 0.29 - press * 0.04;
        for (let i = falling.length - 1; i >= 0; i--) { const q = falling[i]; q.vy -= 9.8 * dt; q.m.position.x += q.vx * dt; q.m.position.y += q.vy * dt; q.m.position.z += dt * 0.8; q.m.rotation.z += q.vr * dt; if (q.m.position.y < -1.5) { scene.remove(q.m); falling.splice(i, 1); } }
        const tt = performance.now() / 1000; placed.forEach((b, i) => (b.scale.z = 1 + Math.sin(tt * 4 - i * 0.3) * 0.08));
        if (over) { if (endT > 0) { endT -= dt; if (endT <= 0) { const tix = clamp(score, 0, 80); api.finish(tix, row >= ROWS ? "🏆 MAJOR PRIZE!" : row > MINOR ? "⭐ Minor prize tower!" : "Nice stacking!", `${row} rows stacked → ${tix} tickets`); } } return; }
        if (lockT > 0) { lockT -= dt; if (lockT <= 0 && !moving.length) spawn(); return; }
        stepT += dt; const sp = speed(); while (stepT >= sp) { stepT -= sp; let n = pos + dir; if (n < 0 || n + width > COLS) { dir = -dir; n = pos + dir; } pos = n; layout(); api.tone(220 + row * 30, 0.025, { type: "square", vol: 0.022 }); }
      },
    }, scene);
  },
};

// ==========================================================================
//  🔴 PEG DROP — slide the chip along the top, let go, and watch it plink down
//  the pegs into a scoring slot. The middle slot is the jackpot.
// ==========================================================================
export const pegdrop = {
  id: "pegdrop", name: "Peg Drop", emoji: "🔴", cost: 2, color: 0xff7043, cabinet: "plinko", payout: "up to 80 🎟️", fresh: true,
  tip: "🔴 Drag the chip along the top, then let go to drop it (or ←/→ and Space). It bounces down the pegs into a slot — the middle slot is worth 20! 5 chips.",
  create(api) {
    const scene = baseScene(0x120a24); lightScene(scene, { ambient: 0.6, sun: 1.0, pos: [1, 5, 7] });
    const camera = fpCamera(api.W, api.H, [0, 2.45, 6.3], [0, 2.4, 0], 55);
    const parts = makeParticles(scene);
    const L = -1.6, R = 1.6, FLOOR = 0.3, CR = 0.11, PR = 0.045, NS = 9, SW = (R - L) / NS, VALS = [8, 4, 6, 2, 20, 2, 6, 4, 8], TOP = 4.05, DIV = 0.85;
    const VCOL = { 20: 0xff3dd6, 8: 0xffd54a, 6: 0x00e5ff, 4: 0x00c853, 2: 0x7a3cff };
    scene.add(box(3.6, 4.7, 0.12, mat.gloss(0x2a1a5e), 0, 2.3, -0.14)); for (const s of [-1, 1]) scene.add(box(0.12, 4.7, 0.34, mat.wood(0x8d5a2b), s * 1.72, 2.3, 0));
    scene.add(box(3.44, 0.04, 0.06, mat.metal(), 0, TOP + 0.16, 0.06)); scene.add(box(3.44, 0.08, 0.34, mat.wood(0x8d5a2b), 0, FLOOR - 0.04, 0));
    const sign = textPlane(["🔴 PEG DROP"], 2.6, 0.5, { bg: "#ff7043", color: "#fff", size: 90 }); sign.position.set(0, 4.85, -0.05); scene.add(sign);
    const pegM = mat.metal(0xdfe6ee), litM = mat.neon(0xffd54a, 1.8), pegGeo = new THREE.CylinderGeometry(PR, PR, 0.16, 10); const pegs = [];
    for (let r = 0; r < 9; r++) { const odd = r % 2 === 1, y = 3.7 - r * 0.3; const xs = odd ? Array.from({ length: 9 }, (_, k) => L + SW / 2 + k * SW) : Array.from({ length: 8 }, (_, k) => L + (k + 1) * SW);
      for (const x of xs) { const m = new THREE.Mesh(pegGeo, pegM); m.rotation.x = Math.PI / 2; m.position.set(x, y, 0); scene.add(m); pegs.push({ m, x, y, r, lit: 0, cd: 0 }); } }
    const slotM = [];
    for (let i = 0; i < NS; i++) { const x = L + SW / 2 + i * SW, v = VALS[i], col = VCOL[v]; const sm = mat.neon(col, 0.35); slotM.push(sm); scene.add(box(SW - 0.03, DIV - FLOOR, 0.04, sm, x, (DIV + FLOOR) / 2, -0.07));
      const t = textPlane([`${v}`], SW, 0.26, { bg: null, color: "#fff", size: 110 }); t.position.set(x, DIV - 0.12, -0.04); scene.add(t); }
    for (let i = 1; i < NS; i++) scene.add(box(0.04, DIV - FLOOR, 0.18, mat.metal(0xb0bec5), L + i * SW, (DIV + FLOOR) / 2, 0));
    const chipGeo = new THREE.CylinderGeometry(CR, CR, 0.07, 24), chipM = mat.gloss(0xef5350), rimM = mat.gloss(0xffd54a, { metalness: 0.4 });
    const makeChip = () => { const g = new THREE.Group(); const c = new THREE.Mesh(chipGeo, chipM); c.rotation.x = Math.PI / 2; g.add(c); g.add(torus(CR * 0.7, 0.012, rimM)); g.add(sphere(0.025, rimM, 0, 0, 0.04, 8)); scene.add(g); return g; };
    let chips = 5, score = 0, aim = 0, hand = makeChip(), ball = null, wait = 0, dragging = false, over = false, endT = 0, slotLit = [];
    const hud = () => api.setScore(`🔴 ${chips} chips   ⭐ ${score}`); hud();
    const aimTo = (p) => { const q = hitPlane(p.ray, [0, 0, 1], 0); if (q) aim = clamp(q.x, L + CR + 0.02, R - CR - 0.02); };
    const drop = () => { if (!hand || over) return; ball = { g: hand, x: aim, y: TOP, vx: rnd(-0.15, 0.15), vy: 0, t: 0 }; hand = null; chips--; hud(); api.tone(520, 0.12, { type: "triangle", vol: 0.12, slideTo: 300 }); };
    function land(b) {
      const i = clamp(Math.floor((b.x - L) / SW), 0, NS - 1), v = VALS[i]; score += v; hud(); slotLit.push({ m: slotM[i], t: 1.2 });
      const at = new THREE.Vector3(L + SW / 2 + i * SW, 0.6, 0.15);
      if (v >= 20) { api.sfx.win(); parts.burst(at, 0xff3dd6, 90, 4, 1.3); api.setTip("🎉 JACKPOT SLOT! +20"); } else { api.sfx.ding(); parts.burst(at, VCOL[v], 26, 2.5); api.setTip(v >= 6 ? `Great drop! +${v}` : `Plink! +${v}`); }
      ball = null; wait = 0.7;
    }
    function step(h) {
      const b = ball; b.t += h; b.vy -= 7 * h; b.x += b.vx * h; b.y += b.vy * h; b.g.rotation.z -= b.vx * h * 9;
      for (const pg of pegs) { const dx = b.x - pg.x, dy = b.y - pg.y, d = Math.hypot(dx, dy), m = CR + PR; if (d < m && d > 1e-5) { const nx = dx / d, ny = dy / d; b.x = pg.x + nx * m; b.y = pg.y + ny * m; const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) { b.vx -= 1.5 * vn * nx; b.vy -= 1.5 * vn * ny; b.vx += rnd(-0.35, 0.35); if (pg.cd <= 0) { pg.cd = 0.12; pg.lit = 0.2; pg.m.material = litM; api.tone(880 + pg.r * 70 + rnd(-30, 30), 0.05, { type: "triangle", vol: 0.07 }); } } } }
      if (b.x < L + CR) { b.x = L + CR; b.vx = Math.abs(b.vx) * 0.5; } if (b.x > R - CR) { b.x = R - CR; b.vx = -Math.abs(b.vx) * 0.5; }
      if (b.y < DIV + CR * 0.5) for (let i = 1; i < NS; i++) { const dx = b.x - (L + i * SW); if (Math.abs(dx) < CR + 0.02) { const s = Math.sign(dx) || (Math.random() < 0.5 ? -1 : 1); b.x = L + i * SW + s * (CR + 0.02); b.vx = s * Math.abs(b.vx) * 0.4; } }
      const sp = Math.hypot(b.vx, b.vy); if (sp > 4.5) { b.vx *= 4.5 / sp; b.vy *= 4.5 / sp; }
      if (b.t > 9) { b.vx += rnd(-1, 1); b.t = 7; }
      if (b.y <= FLOOR + CR) { b.y = FLOOR + CR; b.g.position.set(b.x, b.y, 0.02); land(b); }
    }
    return std({
      scene, camera,
      onDown(p) { if (!hand || over) return; dragging = true; aimTo(p); }, onMove(p) { if (dragging) aimTo(p); }, onUp(p) { if (!dragging) return; dragging = false; aimTo(p); drop(); },
      onKey(k) { if (isGo(k) || k === "ArrowDown") drop(); },
      update(dt) {
        parts.update(dt);
        for (const pg of pegs) { pg.cd -= dt; if (pg.lit > 0) { pg.lit -= dt; if (pg.lit <= 0) pg.m.material = pegM; } }
        for (let i = slotLit.length - 1; i >= 0; i--) { const s = slotLit[i]; s.t -= dt; s.m.emissiveIntensity = 0.35 + Math.max(0, s.t) * 1.5 * (0.6 + 0.4 * Math.sin(s.t * 20)); if (s.t <= 0) { s.m.emissiveIntensity = 0.35; slotLit.splice(i, 1); } }
        if (over) { endT -= dt; if (endT <= 0 && endT > -1) { endT = -2; const tix = clamp(score, 0, 80); api.finish(tix, score >= 50 ? "🔴 Peg Drop pro!" : "Plink, plink, plonk!", `${score} points → ${tix} tickets`); } return; }
        if (hand) { if (held(api, "ArrowLeft", "a")) aim -= 2.2 * dt; if (held(api, "ArrowRight", "d")) aim += 2.2 * dt; aim = clamp(aim, L + CR + 0.02, R - CR - 0.02); hand.position.set(aim, TOP + Math.sin(performance.now() / 200) * 0.02, 0.02); }
        if (ball) { const N = 6, h = dt / N; for (let s = 0; s < N && ball; s++) step(h); if (ball) ball.g.position.set(ball.x, ball.y, 0.02); }
        if (!ball && !hand) { wait -= dt; if (wait <= 0) { if (chips > 0) { hand = makeChip(); api.setTip("Drag to aim, let go to drop!"); } else { over = true; endT = 1.0; } } }
      },
    }, scene);
  },
};

// ==========================================================================
//  ⛳ MINI GOLF — pull back from the ball like a slingshot and let go to putt.
//  Three holes: a straight shot, a dog-leg, and a spinning windmill.
// ==========================================================================
export const golf = {
  id: "golf", name: "Mini Golf", emoji: "⛳", cost: 2, color: 0x66bb6a, cabinet: "golf", payout: "up to 80 🎟️", fresh: true,
  tip: "⛳ Drag BACK from where you want the ball to go (like a slingshot) and let go to putt! Fewer putts = more tickets. 3 holes. (Keys: ←/→ aim, ↑/↓ power, Space putt)",
  create(api) {
    const scene = baseScene(0x1c2a22); lightScene(scene, { ambient: 0.7, sun: 1.0, pos: [3, 8, 5] });
    const camera = fpCamera(api.W, api.H, [0, 4.1, 4.7], [0, 0, -0.55], 55);
    const parts = makeParticles(scene);
    scene.add(box(14, 0.1, 14, mat.std(0x3b2c22, { roughness: 1 }), 0, -0.6, -1)); for (const s of [-1, 1]) scene.add(box(0.2, 1.2, 9, mat.wood(0x5a3a22), s * 3.6, 0, -0.5));
    const HOLES = [
      { name: "Hole 1 — Straight Shot", hw: 1.0, tee: [0, 2.1], cup: [0, -2.7], blocks: [[0, -0.3, 0.7, 0.24]] },
      { name: "Hole 2 — Round the Bend", hw: 1.5, tee: [-0.9, 2.1], cup: [-0.9, -2.7], blocks: [[-0.45, -0.3, 2.1, 0.24]] },
      { name: "Hole 3 — The Windmill", hw: 1.0, tee: [0, 2.1], cup: [0, -2.7], blocks: [[-0.66, -0.6, 0.68, 0.36], [0.66, -0.6, 0.68, 0.36]], mill: true },
    ];
    const Z0 = 2.6, Z1 = -3.2, BR = 0.07, CUP = 0.12, PTS = [0, 30, 18, 12, 8, 5];
    const ball = sphere(BR, mat.gloss(0xffffff), 0, BR, 0, 20); scene.add(ball); const shadow = blobShadow(0.11, 0.4); scene.add(shadow);
    const arrow = new THREE.Group(); const arM = mat.neon(0x00e676, 1.2); const shaft = cyl(0.025, 0.025, 1, arM, 8, 0, 0.05, 0.5); shaft.rotation.x = Math.PI / 2; arrow.add(shaft); const head = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 12), arM); head.rotation.x = Math.PI / 2; head.position.set(0, 0.05, 1.05); arrow.add(head); arrow.visible = false; scene.add(arrow);
    let hg = null, H = null, mill = null, hi = 0, bx = 0, bz = 0, vx = 0, vz = 0, moving = false, sunk = 0, strokes = 0, score = 0, drag = null, kb = null, over = false, endT = 0, nextT = 0;
    const hud = () => api.setScore(`⛳ hole ${hi + 1}/3   🏌️ putts ${strokes}   ⭐ ${score}`);
    function build(i) {
      if (hg) { scene.remove(hg); disposeScene(hg); } H = HOLES[i]; hg = new THREE.Group(); scene.add(hg); mill = null;
      const len = Z0 - Z1, zc = (Z0 + Z1) / 2, railM = mat.wood(0xa0703c), bump = mat.gloss(0x3d8bfd);
      hg.add(box(H.hw * 2 + 0.3, 0.4, len + 0.3, mat.wood(0x6d4c41), 0, -0.21, zc)); hg.add(box(H.hw * 2, 0.02, len, mat.std(0x2e8b3a, { roughness: 1 }), 0, 0, zc));
      for (const s of [-1, 1]) hg.add(box(0.1, 0.14, len + 0.2, railM, s * (H.hw + 0.05), 0.07, zc)); for (const z of [Z0 + 0.05, Z1 - 0.05]) hg.add(box(H.hw * 2 + 0.2, 0.14, 0.1, railM, 0, 0.07, z));
      for (const [x, z, w, d] of H.blocks) hg.add(box(w, H.mill ? 0.55 : 0.18, d, H.mill ? mat.std(0xf5e6c8) : bump, x, H.mill ? 0.275 : 0.09, z));
      const cup = new THREE.Mesh(new THREE.CircleGeometry(CUP, 24), mat.std(0x070707)); cup.rotation.x = -Math.PI / 2; cup.position.set(H.cup[0], 0.013, H.cup[1]); hg.add(cup);
      const rim = torus(CUP, 0.008, mat.gloss(0xffffff), H.cup[0], 0.014, H.cup[1]); rim.rotation.x = Math.PI / 2; hg.add(rim);
      hg.add(cyl(0.012, 0.012, 0.95, mat.gloss(0xffffff), 6, H.cup[0], 0.47, H.cup[1])); hg.add(box(0.3, 0.18, 0.01, mat.std(0xf4433f), H.cup[0] + 0.15, 0.85, H.cup[1]));
      hg.add(box(0.5, 0.005, 0.4, mat.std(0x1f6b2a), H.tee[0], 0.012, H.tee[1]));
      if (H.mill) { // a little windmill house over the gap; the blades sweep across it
        const roofM = mat.std(0xb5452f); for (const sd of [-1, 1]) { const r = box(2.1, 0.04, 0.3, roofM, 0, 0.66, -0.6 + sd * 0.11); r.rotation.x = sd * 0.55; hg.add(r); }
        hg.add(box(0.66, 0.3, 0.36, mat.std(0xf5e6c8), 0, 0.42, -0.6));
        mill = new THREE.Group(); mill.position.set(0, 0.6, -0.3); for (let k = 0; k < 4; k++) { const arm = new THREE.Group(); arm.rotation.z = (k * Math.PI) / 2; arm.add(box(0.13, 0.55, 0.02, mat.std(0xfff8e1), 0, 0.33, 0)); arm.add(box(0.02, 0.55, 0.03, mat.wood(0x6d4c41), 0, 0.33, 0.01)); mill.add(arm); } mill.add(sphere(0.05, mat.std(0x6d4c41), 0, 0, 0.02, 10)); hg.add(mill);
      }
      bx = H.tee[0]; bz = H.tee[1]; vx = vz = 0; moving = false; sunk = 0; strokes = 0; ball.scale.setScalar(1); kb = null; hud(); api.setTip(`${H.name} — drag back and let go to putt!`);
    }
    const bladeDown = () => { if (!mill) return false; const q = Math.PI / 2, m = (((mill.rotation.z + Math.PI) % q) + q) % q; return m < 0.32 || m > q - 0.32; };
    const thunk = (sp) => { if (sp > 0.4) api.tone(260 + rnd(-20, 20), 0.05, { type: "square", vol: Math.min(0.12, sp * 0.04) }); };
    function phys(h) {
      let sp = Math.hypot(vx, vz); if (sp < 0.04) { vx = vz = 0; moving = false; return; }
      const dec = Math.max(0, sp - 1.1 * h) / sp; vx *= dec; vz *= dec; bx += vx * h; bz += vz * h; sp = Math.hypot(vx, vz);
      if (bx < -H.hw + BR) { bx = -H.hw + BR; vx = Math.abs(vx) * 0.75; thunk(sp); } if (bx > H.hw - BR) { bx = H.hw - BR; vx = -Math.abs(vx) * 0.75; thunk(sp); }
      if (bz > Z0 - BR) { bz = Z0 - BR; vz = -Math.abs(vz) * 0.75; thunk(sp); } if (bz < Z1 + BR) { bz = Z1 + BR; vz = Math.abs(vz) * 0.75; thunk(sp); }
      for (const [x, z, w, d] of H.blocks) { const nx = clamp(bx, x - w / 2, x + w / 2), nz = clamp(bz, z - d / 2, z + d / 2); let dx = bx - nx, dz = bz - nz, dd = Math.hypot(dx, dz);
        if (dd < BR) { if (dd < 1e-5) { dx = 0; dz = bz > z ? 1 : -1; dd = 1; } const ux = dx / dd, uz = dz / dd; bx = nx + ux * BR; bz = nz + uz * BR; const vn = vx * ux + vz * uz; if (vn < 0) { vx -= 1.75 * vn * ux; vz -= 1.75 * vn * uz; thunk(sp); } } }
      if (mill && Math.abs(bx) < 0.33 && bz < -0.4 && bz > -0.8 && bladeDown()) { if (vz < 0 && bz > -0.6) { bz = -0.4; vz = Math.abs(vz) * 0.6; thunk(sp); api.setTip("The windmill blade bounced it back — wait for the gap!"); } else if (vz > 0 && bz <= -0.6) { bz = -0.8; vz = -Math.abs(vz) * 0.6; thunk(sp); } }
      const cd = Math.hypot(bx - H.cup[0], bz - H.cup[1]);
      if (cd < CUP) { if (sp < 2.4) { sink(); } else { vx += (H.cup[0] - bx) * 4; vz += (H.cup[1] - bz) * 4; } }
    }
    function sink() {
      moving = false; vx = vz = 0; sunk = 0.001; bx = H.cup[0]; bz = H.cup[1]; const pts = PTS[Math.min(strokes, 5)]; score += pts; hud();
      api.tone(420, 0.08, { type: "sine", vol: 0.16, slideTo: 180 }); api.tone(200, 0.12, { type: "sine", vol: 0.14, when: 0.08, slideTo: 120 });
      const at = new THREE.Vector3(bx, 0.3, bz); if (strokes === 1) { api.sfx.win(); parts.burst(at, 0xffd54a, 100, 4, 1.4); api.setTip(`⛳ HOLE IN ONE!!! +${pts}`); } else { api.sfx.ding(); parts.burst(at, 0x00e676, 40, 3); api.setTip(`In the cup in ${strokes} putts! +${pts}`); }
      nextT = 1.6;
    }
    function putt(dx, dz, pow) { if (moving || sunk || over) return; vx = dx * pow; vz = dz * pow; strokes++; moving = true; arrow.visible = false; kb = null; hud(); api.tone(1100, 0.04, { type: "square", vol: 0.1 }); api.tone(600, 0.06, { type: "triangle", vol: 0.12, when: 0.02 }); }
    const aimFromDrag = () => { const dx = drag.a.x - drag.b.x, dz = drag.a.z - drag.b.z, l = Math.hypot(dx, dz); return l < 1e-4 ? null : { dx: dx / l, dz: dz / l, pow: clamp(l * 2.6, 0, 4.4) }; };
    const showArrow = (a) => { if (!a || a.pow < 0.15) { arrow.visible = false; return; } arrow.visible = true; arrow.position.set(bx, 0.02, bz); arrow.rotation.y = Math.atan2(a.dx, a.dz); arrow.scale.set(1, 1, 0.15 + a.pow * 0.32); const k = a.pow / 4.4; arM.color.setHSL(0.33 - k * 0.33, 0.9, 0.5); arM.emissive.copy(arM.color); };
    build(0);
    return std({
      scene, camera,
      onDown(p) { if (moving || sunk || over) return; const g = hitPlane(p.ray, [0, 1, 0], 0); if (g) drag = { a: g, b: g.clone() }; },
      onMove(p) { if (!drag) return; const g = hitPlane(p.ray, [0, 1, 0], 0); if (g) { drag.b = g; showArrow(aimFromDrag()); } },
      onUp(p) { if (!drag) return; const g = hitPlane(p.ray, [0, 1, 0], 0); if (g) drag.b = g; const a = aimFromDrag(); drag = null; arrow.visible = false; if (a && a.pow >= 0.15) putt(a.dx, a.dz, a.pow); },
      onKey(k) { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(k) && !kb) kb = { ang: Math.atan2(H.cup[0] - bx, H.cup[1] - bz), pow: 2.2 }; if (isGo(k) && kb) putt(Math.sin(kb.ang), Math.cos(kb.ang), kb.pow); },
      update(dt) {
        parts.update(dt); if (mill) mill.rotation.z -= dt * 1.25;
        if (over) { endT -= dt; if (endT <= 0 && endT > -1) { endT = -2; const tix = clamp(score, 0, 80); api.finish(tix, score >= 60 ? "⛳ Mini golf champ!" : "What a round!", `${score} points over 3 holes → ${tix} tickets`); } return; }
        if (kb && !moving && !sunk) { if (held(api, "ArrowLeft", "a")) kb.ang += 1.6 * dt; if (held(api, "ArrowRight", "d")) kb.ang -= 1.6 * dt; if (held(api, "ArrowUp", "w")) kb.pow = Math.min(4.4, kb.pow + 2 * dt); if (held(api, "ArrowDown", "s")) kb.pow = Math.max(0.3, kb.pow - 2 * dt); showArrow({ dx: Math.sin(kb.ang), dz: Math.cos(kb.ang), pow: kb.pow }); }
        if (moving) { const N = 5; for (let i = 0; i < N && moving; i++) phys(dt / N); ball.rotation.x += vz * dt * 12; ball.rotation.z -= vx * dt * 12;
          if (!moving && !sunk) { if (strokes >= 5) { score += 3; hud(); api.sfx.ding(); api.setTip("So close! On to the next hole — here's +3 for trying!"); sunk = 0.001; nextT = 1.4; } else api.setTip(strokes === 1 ? "Nice putt! Line up the next one." : "Keep going — you've got this!"); } }
        if (sunk) { sunk += dt; ball.scale.setScalar(Math.max(0.01, 1 - sunk * 2)); nextT -= dt; if (nextT <= 0) { hi++; if (hi >= HOLES.length) { over = true; endT = 0.4; } else build(hi); } }
        ball.position.set(bx, BR - (sunk ? Math.min(0.12, sunk * 0.3) : 0), bz); shadow.position.set(bx, 0.015, bz);
      },
    }, scene);
  },
};

// ==========================================================================
//  🌟 STAR CATCHER — slide a basket to catch falling stars. Combos add up!
// ==========================================================================
export const stars = {
  id: "stars", name: "Star Catcher", emoji: "🌟", cost: 2, color: 0xffd54a, cabinet: "stars", payout: "up to 80 🎟️", fresh: true,
  tip: "🧺 Drag (or use ←/→) to slide your basket and catch the falling stars! Big gold stars = 5, rainbow stars = 3, zippy blue comets = 2. Catch lots in a row for a COMBO! 35 seconds.",
  create(api) {
    const scene = baseScene(0x0a0e2a); lightScene(scene, { ambient: 0.6, sun: 0.8, color: 0xc8d4ff, pos: [2, 6, 6] });
    const camera = fpCamera(api.W, api.H, [0, 2.6, 6.4], [0, 2.4, 0], 55);
    const parts = makeParticles(scene, 400);
    { const n = 260, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = rnd(-14, 14); pos[i * 3 + 1] = rnd(-1, 10); pos[i * 3 + 2] = rnd(-9, -5); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfd8ff, size: 0.05, transparent: true, opacity: 0.75 }))); }
    const hill1 = sphere(7, mat.std(0x1d3a2a, { roughness: 1 }), -3, -6.4, -3, 32), hill2 = sphere(6, mat.std(0x173024, { roughness: 1 }), 4, -5.3, -4, 32); scene.add(hill1, hill2);
    const moon = sphere(0.55, mat.std(0xe8e6d8, { emissive: 0x4a4838, emissiveIntensity: 0.6 }), 3.2, 4.9, -4.5, 24); scene.add(moon);
    const basket = new THREE.Group(); const wick = mat.std(0xb07a3a, { roughness: 1, side: THREE.DoubleSide });
    basket.add(new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.38, 0.42, 22, 1, true), wick)); for (let i = 0; i < 3; i++) { const r = torus(0.4 + i * 0.05, 0.018, mat.std(0x8d5a2b), 0, -0.14 + i * 0.13, 0); r.rotation.x = Math.PI / 2; basket.add(r); }
    const rim = torus(0.52, 0.04, mat.std(0xc68642), 0, 0.21, 0); rim.rotation.x = Math.PI / 2; basket.add(rim); const bot = new THREE.Mesh(new THREE.CircleGeometry(0.38, 20), wick); bot.rotation.x = -Math.PI / 2; bot.position.y = -0.2; basket.add(bot);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.025, 8, 24, Math.PI), mat.std(0x8d5a2b)); handle.position.y = 0.21; basket.add(handle); const glow = sphere(0.3, mat.basic(0xffe680, { transparent: true, opacity: 0, toneMapped: false }), 0, 0.1, 0, 16); basket.add(glow);
    basket.position.set(0, 0.45, 0); basket.rotation.x = 0.25; scene.add(basket);
    const KINDS = [{ w: 62, v: 1, col: 0xffe066, s: 0.2, sp: [1.5, 2.2] }, { w: 16, v: 3, col: "rainbow", s: 0.24, sp: [1.9, 2.5] }, { w: 10, v: 5, col: 0xffc107, s: 0.36, sp: [1.2, 1.6] }, { w: 12, v: 2, col: 0x80d8ff, s: 0.18, sp: [3.0, 3.6], comet: true }];
    const kindMat = new Map(); const pickKind = () => { let r = rnd(0, 100); for (const k of KINDS) { r -= k.w; if (r <= 0) return k; } return KINDS[0]; };
    const falling = []; let bx = 0, tx = 0, time = 35, spawnT = 0.3, points = 0, combo = 0, caught = 0, over = false, endT = 0, glowT = 0;
    const hud = () => api.setScore(`🌟 ${points}   ${combo >= 3 ? `🔥 combo ×${combo}   ` : ""}${fmtT(time)}`); hud();
    const spawn = () => { const k = pickKind(); let m = kindMat.get(k); if (k.col === "rainbow") m = mat.gloss(0xff3dd6, { emissive: 0xff3dd6, emissiveIntensity: 0.6 }); else if (!m) { m = mat.gloss(k.col, { emissive: k.col, emissiveIntensity: 0.55, metalness: 0.2 }); kindMat.set(k, m); }
      const s = new THREE.Mesh(starGeo(), m); s.scale.setScalar(k.s); s.position.set(rnd(-2.2, 2.2), 5.6, 0); scene.add(s); falling.push({ m: s, k, vy: rnd(...k.sp) * (1 + (35 - time) / 70), ph: rnd(0, 6), spin: rnd(-3, 3), trail: 0 }); };
    const aimTo = (p) => { const q = hitPlane(p.ray, [0, 0, 1], 0); if (q) tx = clamp(q.x, -2.3, 2.3); };
    return std({
      scene, camera,
      onDown(p) { aimTo(p); }, onMove(p) { aimTo(p); },
      update(dt) {
        parts.update(dt); const now = performance.now() / 1000;
        if (over) { endT -= dt; if (endT <= 0 && endT > -1) { endT = -2; const tix = clamp(Math.round(points * 0.6), 0, 80); api.finish(tix, points >= 100 ? "🌟 Superstar catcher!" : "Starry night!", `${caught} stars caught, ${points} points → ${tix} tickets`); } return; }
        time -= dt; if (held(api, "ArrowLeft", "a")) tx -= 6 * dt; if (held(api, "ArrowRight", "d")) tx += 6 * dt; tx = clamp(tx, -2.3, 2.3);
        const prevX = bx; bx = approach(bx, tx, 14, dt); basket.position.x = bx; basket.rotation.z = clamp((prevX - bx) / Math.max(dt, 1e-3) * 0.05, -0.3, 0.3);
        glowT = Math.max(0, glowT - dt * 3); glow.material.opacity = glowT * 0.5; basket.scale.setScalar(1 + glowT * 0.12);
        spawnT -= dt; if (spawnT <= 0 && time > 0.6) { spawnT = rnd(0.35, 0.7) * (1 - (35 - time) / 90); spawn(); }
        for (let i = falling.length - 1; i >= 0; i--) { const f = falling[i]; f.m.position.y -= f.vy * dt; f.m.position.x = clamp(f.m.position.x + Math.sin(now * 2 + f.ph) * 0.3 * dt, -2.4, 2.4); f.m.rotation.z += f.spin * dt; f.m.rotation.y = Math.sin(now * 2 + f.ph) * 0.4;
          if (f.k.col === "rainbow") { f.m.material.color.setHSL((now * 0.5 + f.ph) % 1, 0.9, 0.6); f.m.material.emissive.copy(f.m.material.color); }
          if (f.k.comet) { f.trail -= dt; if (f.trail <= 0) { f.trail = 0.05; parts.burst(f.m.position, 0x80d8ff, 2, 0.3, 0.5, 0); } }
          const y = f.m.position.y;
          if (y <= 0.75 && y > 0.25 && Math.abs(f.m.position.x - bx) < 0.58) { combo++; caught++; const bonus = Math.floor(combo / 5); points += f.k.v + bonus; glowT = 1; scene.remove(f.m); if (f.k.col === "rainbow") f.m.material.dispose(); falling.splice(i, 1);
            parts.burst(new THREE.Vector3(bx, 0.8, 0.1), f.k.col === "rainbow" ? 0xff3dd6 : f.k.col, 14 + f.k.v * 4, 2.2);
            const fr = 600 * Math.pow(2, Math.min(combo, 14) / 12); api.tone(fr, 0.08, { type: "triangle", vol: 0.13 }); api.tone(fr * 1.5, 0.08, { type: "sine", vol: 0.08, when: 0.05 }); if (f.k.v >= 5) api.sfx.win();
            api.setTip(combo > 0 && combo % 5 === 0 ? `🔥 COMBO ×${combo}! Bonus +${bonus} on every star!` : f.k.v >= 5 ? "⭐ BIG GOLD STAR! +5" : f.k.v === 3 ? "🌈 Rainbow star! +3" : f.k.v === 2 ? "☄️ Zippy comet! +2" : `+${f.k.v + bonus}`); hud(); continue; }
          if (y < -0.4) { scene.remove(f.m); if (f.k.col === "rainbow") f.m.material.dispose(); falling.splice(i, 1); parts.burst(new THREE.Vector3(f.m.position.x, -0.2, 0), 0xffffff, 6, 1); if (combo >= 3) api.setTip("So close! Start a new combo!"); combo = 0; }
        }
        hud(); if (time <= 0) { over = true; endT = 0.9; api.setTip("⏱ Time's up — counting your stars!"); }
      },
    }, scene);
  },
};

// ==========================================================================
//  🚀 ROCKET PUMP — tap fast to pump air into a bottle rocket, then WHOOSH!
//  Height in metres becomes tickets. Three rockets.
// ==========================================================================
export const rocket = {
  id: "rocket", name: "Rocket Pump", emoji: "🚀", cost: 2, color: 0x42a5f5, cabinet: "rocket", payout: "up to 80 🎟️", fresh: true,
  tip: "🚀 Tap FAST (or mash Space) to pump air into the rocket — fill the gauge to the top and keep it there! When the timer runs out it blasts off. Higher = more tickets. 3 rockets!",
  create(api) {
    const LOW = new THREE.Color(0x4a74a0), HIGH = new THREE.Color(0x0a0f2c);
    const scene = baseScene(0x4a74a0); lightScene(scene, { ambient: 0.75, sun: 1.0, pos: [4, 10, 6] });
    const camera = fpCamera(api.W, api.H, [0, 1.7, 6.2], [0, 1.6, 0], 55);
    const parts = makeParticles(scene, 500);
    const K = 0.18; // world units per metre
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mat.std(0x4d7339, { roughness: 1 })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    for (let i = 0; i < 14; i++) { const x = rnd(-16, 16), z = rnd(-22, -8); scene.add(cyl(0.12, 0.15, 0.8, mat.std(0x5a3a22), 6, x, 0.4, z)); scene.add(new THREE.Mesh(new THREE.ConeGeometry(rnd(0.7, 1.1), rnd(1.8, 2.6), 8), mat.std(0x2f5a33, { roughness: 1 })).translateX(x).translateY(1.9).translateZ(z)); }
    for (let i = 0; i < 9; i++) { const c = new THREE.Group(); const cm = mat.std(0xe6ecf2, { roughness: 1 }); for (let k = 0; k < 4; k++) c.add(sphere(rnd(0.5, 0.8), cm, k * 0.6 - 0.9, rnd(-0.1, 0.15), rnd(-0.2, 0.2), 14)); c.position.set(rnd(-5, 5), 3 + i * 2.2, rnd(-6, -3)); scene.add(c); }
    { const n = 220, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = rnd(-12, 12); pos[i * 3 + 1] = rnd(16, 30); pos[i * 3 + 2] = rnd(-10, -4); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.08 }))); }
    for (const m of [25, 50, 75, 100, 120]) { const t = textPlane([`${m} m`], 0.9, 0.32, { bg: "#1a1040", color: m >= 100 ? "#ffd54a" : "#fff", size: 90 }); t.position.set(-2.1, m * K, -0.6); scene.add(t); scene.add(box(1.4, 0.02, 0.02, mat.neon(m >= 100 ? 0xffd54a : 0x9fdfff, 0.8), -1.2, m * K, -0.6)); }
    const pad = cyl(0.8, 0.9, 0.2, mat.metal(0x8a9099), 24, 0, 0.1, 0); scene.add(pad); scene.add(cyl(0.02, 0.02, 1.4, mat.metal(), 6, 0, 0.9, -0.3));
    const rk = new THREE.Group(); const white = mat.gloss(0xf2f2f2), redM = mat.gloss(0xef5350);
    rk.add(cyl(0.18, 0.18, 1.0, white, 20, 0, 0.6, 0)); const nose = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 20), redM); nose.position.y = 1.31; rk.add(nose);
    rk.add(torus(0.18, 0.02, redM, 0, 0.4, 0).rotateX(Math.PI / 2)); const port = cyl(0.08, 0.08, 0.02, mat.gloss(0x4fc3f7, { emissive: 0x0b4f6c, emissiveIntensity: 0.4 }), 16, 0, 0.88, 0.18); port.rotation.x = Math.PI / 2; rk.add(port); const pr = torus(0.085, 0.015, mat.metal(), 0, 0.88, 0.185); rk.add(pr);
    for (let i = 0; i < 3; i++) { const fin = box(0.02, 0.32, 0.24, redM, 0, 0.22, 0); const a = (i / 3) * Math.PI * 2; fin.position.set(Math.sin(a) * 0.22, 0.22, Math.cos(a) * 0.22); fin.rotation.y = a; rk.add(fin); }
    const chute = new THREE.Group(); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat.std(0xffd54a, { side: THREE.DoubleSide })); dome.position.y = 1.0; chute.add(dome);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; const s = cyl(0.005, 0.005, 0.75, mat.std(0xeeeeee), 4, Math.cos(a) * 0.27, 0.68, Math.sin(a) * 0.27); s.rotation.z = -Math.cos(a) * 0.6; s.rotation.x = Math.sin(a) * 0.6; chute.add(s); } chute.position.y = 1.4; chute.visible = false; rk.add(chute);
    rk.position.y = 0.2; scene.add(rk);
    const pump = new THREE.Group(); pump.position.set(-1.3, 0, 1.0); scene.add(pump); pump.add(box(0.6, 0.06, 0.3, mat.std(0x333344), 0, 0.03, 0)); pump.add(cyl(0.1, 0.1, 0.9, mat.gloss(0x42a5f5), 16, 0, 0.5, 0));
    const handleG = new THREE.Group(); pump.add(handleG); handleG.add(cyl(0.02, 0.02, 0.6, mat.metal(), 6, 0, 0.95, 0)); const tbar = cyl(0.035, 0.035, 0.6, mat.gloss(0x222222), 8, 0, 1.25, 0); tbar.rotation.z = Math.PI / 2; handleG.add(tbar);
    const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-1.2, 0.08, 1.0), new THREE.Vector3(-0.8, 0.03, 0.9), new THREE.Vector3(-0.3, 0.05, 0.5), new THREE.Vector3(0, 0.22, 0.12)]), 24, 0.025, 8), mat.std(0x222222)); scene.add(hose);
    const gauge = new THREE.Group(); gauge.position.set(1.55, 1.55, 0.8); scene.add(gauge); gauge.add(cyl(0.5, 0.5, 0.06, mat.metal(0x8a9099), 28, 0, 0, -0.04).rotateX(Math.PI / 2)); gauge.add(new THREE.Mesh(new THREE.CircleGeometry(0.44, 32), mat.std(0xf6f6f0)));
    [[0x00c853, 0, 0.55], [0xffd54a, 0.55, 0.8], [0xf4433f, 0.8, 1]].forEach(([c, a, b]) => { const ring = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.42, 24, 1, 2.2 - b * 4.4 + Math.PI / 2, (b - a) * 4.4), mat.basic(c)); ring.position.z = 0.005; gauge.add(ring); });
    const needle = new THREE.Group(); needle.position.z = 0.012; gauge.add(needle); needle.add(box(0.03, 0.38, 0.01, mat.std(0x222222), 0, 0.17, 0)); gauge.add(sphere(0.04, mat.std(0x222222), 0, 0, 0.02, 10));
    const glbl = textPlane(["AIR"], 0.4, 0.14, { bg: null, color: "#333", size: 90 }); glbl.position.set(0, -0.2, 0.01); gauge.add(glbl);
    let n = 0, phase = "ready", t = 0, press = 0, apex = 0, flyT = 0, total = 0, over = false, endT = 0, pumpA = 0, hissT = 0, lookY = 1.6;
    const N = 3; const hud = () => api.setScore(`🚀 ${Math.min(n + 1, N)}/${N}   💨 ${Math.round(press)}%   ⭐ ${total}${phase === "pump" ? `   ${fmtT(t)}` : ""}`); hud();
    api.setTip("Rocket 1! Tap to start pumping!");
    function doPump() {
      if (over) return; if (phase === "ready") { phase = "pump"; t = 4.5; api.setTip("Pump pump pump! Keep the needle in the RED!"); } if (phase !== "pump") return;
      press = Math.min(100, press + 4.2); pumpA = 1; api.tone(150 + press * 4, 0.09, { type: "sawtooth", vol: 0.05, slideTo: 90 + press * 3 });
      if (press >= 100 && hissT <= 0) { hissT = 0.5; for (let i = 0; i < 4; i++) api.tone(3000 + rnd(0, 2000), 0.03, { type: "square", vol: 0.025, when: i * 0.03 }); api.setTip("FULL! Psssst — keep it topped up!"); }
    }
    function launch() { phase = "fly"; flyT = 0; apex = press * 1.2; api.sfx.whoosh(); api.tone(90, 1.3, { type: "sawtooth", vol: 0.09, slideTo: 40 }); api.setTip("3… 2… 1… BLAST OFF! 🚀"); }
    return std({
      scene, camera,
      onDown() { doPump(); }, onKey(k) { if (isGo(k) || k === "ArrowUp") doPump(); },
      update(dt) {
        parts.update(dt); hissT -= dt; pumpA = Math.max(0, pumpA - dt * 6); handleG.position.y = -pumpA * 0.35;
        needle.rotation.z = approach(needle.rotation.z, 2.2 - (press / 100) * 4.4, 12, dt);
        const y = rk.position.y; camera.position.y = approach(camera.position.y, Math.max(1.7, y - 0.4), 6, dt); lookY = approach(lookY, Math.max(1.6, y + 0.7), 6, dt); camera.lookAt(0, lookY, 0);
        scene.background.copy(LOW).lerp(HIGH, clamp((camera.position.y - 2) / 18, 0, 1));
        if (over) { endT -= dt; if (endT <= 0 && endT > -1) { endT = -2; const tix = clamp(Math.round(total / 5), 0, 80); api.finish(tix, total >= 330 ? "🚀 To the stars!" : "What a launch!", `${total} metres of rocket fun → ${tix} tickets`); } return; }
        if (phase === "pump") { t -= dt; press = Math.max(0, press - 10 * dt); hud(); if (t <= 0) launch(); }
        else if (phase === "fly") { flyT += dt; const dur = 1.1 + apex / 70, k = Math.min(1, flyT / dur), e = 1 - Math.pow(1 - k, 3); rk.position.y = 0.2 + apex * K * e; rk.rotation.y += dt * 3;
          if (k < 0.95) parts.burst(new THREE.Vector3(rnd(-0.05, 0.05), rk.position.y, 0), pick([0xffb74d, 0xeeeeee, 0xbdbdbd]), 3, 0.6, 0.7, -1);
          if (k >= 1) { phase = "down"; flyT = 0; const perfect = press >= 95, pts = Math.round(apex) + (perfect ? 20 : 0); total += pts; chute.visible = true; parts.burst(rk.position.clone().setY(rk.position.y + 1.4), 0xffd54a, 60, 3, 1.2); (apex >= 100 ? api.sfx.win : api.sfx.ding)(); api.setTip(`🚀 ${Math.round(apex)} metres!${perfect ? " ✨ PERFECT PUMP +20!" : apex < 40 ? " Pump faster next time!" : ""}`); press = 0; hud(); } }
        else if (phase === "down") { flyT += dt; rk.rotation.y += dt * 0.8; rk.position.y = Math.max(0.2, rk.position.y - dt * Math.max(2.5, rk.position.y * 0.9)); dome.rotation.y += dt;
          if (rk.position.y <= 0.2 && flyT > 0.6) { chute.visible = false; rk.rotation.y = 0; n++; if (n >= N) { over = true; endT = 0.8; } else { phase = "ready"; hud(); api.setTip(`Rocket ${n + 1}! Tap to start pumping!`); } } }
      },
    }, scene);
  },
};

// ==========================================================================
//  🐔 CHICKEN FEED FRENZY — toss corn on the ground and the hens come running
//  for a snack. Feed a hen three times and she lays an egg — tap to collect!
// ==========================================================================
export const chickens = {
  id: "chickens", name: "Chicken Feed Frenzy", emoji: "🐔", cost: 2, color: 0xffb74d, cabinet: "coop", payout: "up to 80 🎟️", fresh: true,
  tip: "🌽 Tap the ground to toss corn — the hens come running for a snack! Feed a hen 3 times and she lays an egg: tap the 🥚 to collect it (golden eggs are worth extra!). 40 seconds.",
  create(api) {
    const scene = baseScene(0x34465a); lightScene(scene, { ambient: 0.75, sun: 1.0, color: 0xfff1d6, pos: [3, 8, 5] });
    const camera = fpCamera(api.W, api.H, [0, 3.7, 4.9], [0, 0, -0.75], 55); scene.add(camera);
    const parts = makeParticles(scene);
    const PX = 2.9, PZ0 = -2.9, PZ1 = 1.4;
    scene.add(box(16, 0.1, 14, mat.std(0x5f7f3a, { roughness: 1 }), 0, -0.05, -1)); scene.add(box(PX * 2, 0.02, PZ1 - PZ0, mat.std(0x8a6a44, { roughness: 1 }), 0, 0.005, (PZ0 + PZ1) / 2));
    const postM = mat.wood(0xc8a165);
    const fence = (x0, z0, x1, z1) => { const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 0.7)); for (let i = 0; i <= n; i++) scene.add(box(0.08, 0.6, 0.08, postM, lerp(x0, x1, i / n), 0.3, lerp(z0, z1, i / n))); for (const y of [0.22, 0.48]) { const r = box(len, 0.05, 0.04, postM, (x0 + x1) / 2, y, (z0 + z1) / 2); r.rotation.y = -Math.atan2(z1 - z0, x1 - x0); scene.add(r); } };
    fence(-PX - 0.1, PZ0 - 0.1, PX + 0.1, PZ0 - 0.1); fence(-PX - 0.1, PZ0 - 0.1, -PX - 0.1, PZ1 + 0.1); fence(PX + 0.1, PZ0 - 0.1, PX + 0.1, PZ1 + 0.1); fence(-PX - 0.1, PZ1 + 0.1, PX + 0.1, PZ1 + 0.1);
    scene.add(box(2.6, 1.6, 1.4, mat.wood(0xb5452f), 0, 0.8, -3.9)); const roof = new THREE.Mesh(new THREE.ConeGeometry(2.0, 0.9, 4), mat.std(0x5a3a22)); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.62); roof.position.set(0, 2.05, -3.9); scene.add(roof);
    scene.add(box(0.6, 0.75, 0.04, mat.std(0x2a1a12), 0, 0.42, -3.18)); for (const s of [-1, 1]) scene.add(box(0.06, 1.62, 0.06, mat.std(0xffffff), s * 1.3, 0.8, -3.19));
    const sign = textPlane(["🐔 HEN HOUSE"], 1.5, 0.36, { bg: "#fff8e1", color: "#7a2e1d", size: 80 }); sign.position.set(0, 1.25, -3.17); scene.add(sign);
    for (const [x, z] of [[-3.8, -2.4], [3.8, -2.0], [-3.7, 0.6]]) { scene.add(box(1.0, 0.5, 0.6, mat.std(0xd9b44a, { roughness: 1 }), x, 0.25, z)); scene.add(box(1.02, 0.04, 0.62, mat.std(0xa8842a), x, 0.3, z)); }
    const bowl = new THREE.Group(); bowl.position.set(0.62, -0.5, -1.4); bowl.scale.setScalar(0.65); camera.add(bowl); bowl.add(cyl(0.22, 0.14, 0.12, mat.std(0x8d5a2b), 16)); const cornM = mat.gloss(0xffd23f); for (let i = 0; i < 10; i++) bowl.add(sphere(0.03, cornM, rnd(-0.14, 0.14), 0.07, rnd(-0.14, 0.14), 6));
    const COLS = [0xfaf3e6, 0xc98a4b, null, 0x8b5a2b, 0xf2d7a6];
    const hens = COLS.map((c, i) => { const gold = c === null; const h = makeHen({ color: c ?? 0xffcf40, gold, s: 0.95 }); const x = -2 + i, z = rnd(-1.8, 0.4); h.group.position.set(x, 0, z); scene.add(h.group); const sh = blobShadow(0.32, 0.3); scene.add(sh); return { h, sh, gold, x, z, tx: x, tz: z, mode: "idle", t: rnd(0.5, 2), fed: 0, pile: null, face: rnd(-1, 1), step: 0, bob: 0 }; });
    const piles = [], tosses = [], eggs = [], hearts = []; let time = 40, score = 0, fedN = 0, eggN = 0, over = false, endT = 0, cool = 0;
    const hud = () => api.setScore(`🐔 ${score}   🥚 ${eggN}   ${fmtT(time)}`); hud();
    const cluck = () => { const f = rnd(560, 700); api.tone(f, 0.06, { type: "square", vol: 0.05, slideTo: f * 0.7 }); api.tone(f * 0.92, 0.08, { type: "square", vol: 0.05, when: 0.09, slideTo: f * 0.62 }); };
    const bawk = () => { [0, 0.11, 0.22].forEach((w, i) => api.tone(i === 2 ? 820 : 600, i === 2 ? 0.24 : 0.07, { type: "square", vol: 0.06, when: w, slideTo: i === 2 ? 520 : 430 })); };
    const heart = (x, z, e = "💛") => { const sp = emojiSprite(e, 0.3); sp.position.set(x, 0.95, z); scene.add(sp); hearts.push({ sp, t: 1 }); };
    function toss(p) {
      const g = hitPlane(p.ray, [0, 1, 0], 0); if (!g) return; const x = clamp(g.x, -PX + 0.25, PX - 0.25), z = clamp(g.z, PZ0 + 0.25, PZ1 - 0.25);
      if (cool > 0) return; cool = 0.28; const hand = new THREE.Group(); for (let i = 0; i < 7; i++) hand.add(sphere(0.03, cornM, rnd(-0.06, 0.06), rnd(-0.04, 0.04), rnd(-0.06, 0.06), 6)); scene.add(hand);
      tosses.push({ m: hand, from: bowl.getWorldPosition(new THREE.Vector3()), to: new THREE.Vector3(x, 0.03, z), k: 0 }); api.tone(700, 0.12, { type: "sine", vol: 0.06, slideTo: 300 }); bowl.position.y = -0.58;
    }
    function land(q) {
      scene.remove(q.m); const kern = []; for (let i = 0; i < 9; i++) { const k = sphere(0.028, cornM, q.to.x + rnd(-0.22, 0.22), 0.03, q.to.z + rnd(-0.22, 0.22), 6); scene.add(k); kern.push(k); }
      piles.push({ x: q.to.x, z: q.to.z, kern, bites: 4, age: 0 }); for (let i = 0; i < 5; i++) api.tone(1800 + rnd(0, 1500), 0.02, { type: "triangle", vol: 0.035, when: i * 0.03 });
    }
    function layEgg(hn) {
      const golden = hn.gold || Math.random() < 0.15; const g = new THREE.Group(); const e = sphere(0.075, golden ? mat.gloss(0xffcf40, { metalness: 0.5, emissive: 0x7a5200, emissiveIntensity: 0.35 }) : mat.gloss(0xfff3e0), 0, 0.1, 0, 16); e.scale.set(1, 1.3, 1); g.add(e);
      const hit = sphere(0.28, mat.basic(0xffffff, { transparent: true, opacity: 0, depthWrite: false }), 0, 0.15, 0, 8); g.add(hit);
      const bx = clamp(hn.x - Math.sin(hn.face) * 0.38, -PX + 0.2, PX - 0.2), bz = clamp(hn.z - Math.cos(hn.face) * 0.38, PZ0 + 0.2, PZ1 - 0.2); g.position.set(bx, 0, bz); scene.add(g);
      eggs.push({ g, golden, t: 0, got: false }); bawk(); parts.burst(new THREE.Vector3(bx, 0.3, bz), golden ? 0xffd54a : 0xffffff, 18, 1.6); api.setTip(golden ? "✨ A GOLDEN EGG! Tap it quick!" : "🥚 An egg! Tap it to collect!");
    }
    function collect(e) { e.got = true; e.t = 0; const v = e.golden ? 15 : 5; score += v; eggN++; hud(); (e.golden ? api.sfx.win : api.sfx.ding)(); parts.burst(e.g.position.clone().setY(0.2), e.golden ? 0xffd54a : 0xfff3e0, 26, 2.2); api.setTip(e.golden ? `🌟 Golden egg! +${v}` : `🥚 Egg collected! +${v}`); }
    return std({
      scene, camera,
      onDown(p) { if (over) return; const live = eggs.filter((e) => !e.got); const h = live.length ? hitTest(p.ray, live.map((e) => e.g)) : null;
        if (h) { const e = live.find((q) => { let o = h.object; while (o) { if (o === q.g) return true; o = o.parent; } return false; }); if (e) { collect(e); return; } }
        toss(p); },
      onKey(k) { if (isGo(k)) { const e = eggs.find((q) => !q.got); if (e) collect(e); else toss({ ray: new THREE.Raycaster(camera.position, new THREE.Vector3(rnd(-0.3, 0.3), -0.62, -0.75).normalize()) }); } },
      update(dt) {
        parts.update(dt); cool -= dt; bowl.position.y = approach(bowl.position.y, -0.5, 10, dt); const now = performance.now() / 1000;
        for (let i = tosses.length - 1; i >= 0; i--) { const q = tosses[i]; q.k = Math.min(1, q.k + dt * 2.4); q.m.position.lerpVectors(q.from, q.to, q.k); q.m.position.y += Math.sin(q.k * Math.PI) * 0.8; if (q.k >= 1) { tosses.splice(i, 1); land(q); } }
        for (let i = piles.length - 1; i >= 0; i--) { const p = piles[i]; p.age += dt; if (p.bites <= 0 && !hens.some((h) => h.pile === p && h.mode === "peck")) { p.kern.forEach((k) => scene.remove(k)); piles.splice(i, 1); } }
        for (const hn of hens) {
          hn.t -= dt;
          if (hn.mode === "wander" || hn.mode === "idle") {
            let best = null, bd = 1e9; for (const p of piles) { if (p.bites <= 0) continue; const d = Math.hypot(p.x - hn.x, p.z - hn.z); if (d < 2.0 + p.age * 1.2 && d < bd) { bd = d; best = p; } }
            if (best) { hn.mode = "run"; hn.pile = best; const a = rnd(0, Math.PI * 2); hn.tx = best.x + Math.cos(a) * 0.3; hn.tz = best.z + Math.sin(a) * 0.3; if (Math.random() < 0.6) cluck(); }
            else if (hn.t <= 0) { hn.t = rnd(1.5, 3.5); if (Math.random() < 0.35) hn.mode = "idle"; else { hn.mode = "wander"; hn.tx = rnd(-PX + 0.4, PX - 0.4); hn.tz = rnd(PZ0 + 0.4, PZ1 - 0.4); } }
          }
          if (hn.mode === "run" && hn.pile.bites <= 0) { hn.mode = "wander"; hn.t = 0; hn.pile = null; }
          const spd = hn.mode === "run" ? 2.3 : hn.mode === "wander" ? 0.6 : 0;
          if (spd) { const dx = hn.tx - hn.x, dz = hn.tz - hn.z, d = Math.hypot(dx, dz);
            if (d > 0.05) { const s = Math.min(d, spd * dt); hn.x += (dx / d) * s; hn.z += (dz / d) * s; hn.face = Math.atan2(dx, dz); hn.step += dt * (spd > 1 ? 18 : 9); }
            else if (hn.mode === "run") { hn.mode = "peck"; hn.t = 0.9; hn.face = Math.atan2(hn.pile.x - hn.x, hn.pile.z - hn.z); } else { hn.mode = "idle"; } }
          if (hn.mode === "peck") { hn.h.neck.rotation.x = 0.95 * Math.abs(Math.sin(hn.t * 14));
            if (hn.t <= 0) { const p = hn.pile; if (p && p.bites > 0) { p.bites--; for (let k = 0; k < 2 && p.kern.length; k++) scene.remove(p.kern.pop()); score += hn.gold ? 4 : 2; fedN++; hn.fed++; heart(hn.x, hn.z, hn.gold ? "💖" : "💛"); cluck(); api.tone(900, 0.05, { type: "triangle", vol: 0.06, when: 0.05 }); hud(); }
              if (hn.fed >= 3) { hn.mode = "sit"; hn.t = 1.1; hn.pile = null; } else if (p && p.bites > 0) hn.t = 0.9; else { hn.mode = "wander"; hn.t = 0; hn.pile = null; hn.tx = hn.x + rnd(-1, 1); hn.tz = hn.z + rnd(-1, 1); } } }
          else hn.h.neck.rotation.x = approach(hn.h.neck.rotation.x, hn.mode === "idle" ? 0.25 + Math.sin(now * 3 + hn.face) * 0.2 : 0, 8, dt);
          if (hn.mode === "sit") { hn.h.body.scale.y = 0.82 * (1 - Math.sin(Math.min(1, 1 - hn.t / 1.1) * Math.PI) * 0.12); hn.h.wings.forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * Math.abs(Math.sin(now * 16)) * 0.5)); if (hn.t <= 0) { layEgg(hn); hn.fed = 0; hn.mode = "wander"; hn.t = 0; hn.h.body.scale.y = 0.82; hn.h.wings.forEach((w) => (w.rotation.z = 0)); hn.tx = clamp(hn.x + rnd(-1.2, 1.2), -PX + 0.4, PX - 0.4); hn.tz = clamp(hn.z + rnd(0.3, 1.2), PZ0 + 0.4, PZ1 - 0.4); } }
          else if (hn.mode === "run") hn.h.wings.forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * (0.2 + Math.abs(Math.sin(now * 20)) * 0.4)));
          else hn.h.wings.forEach((w) => (w.rotation.z = approach(w.rotation.z, 0, 8, dt)));
        }
        for (let i = 0; i < hens.length; i++) for (let j = i + 1; j < hens.length; j++) { const a = hens[i], b = hens[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d < 0.5 && d > 1e-4) { const push = (0.5 - d) / 2; a.x -= (dx / d) * push; a.z -= (dz / d) * push; b.x += (dx / d) * push; b.z += (dz / d) * push; } }
        for (const hn of hens) { hn.x = clamp(hn.x, -PX + 0.25, PX - 0.25); hn.z = clamp(hn.z, PZ0 + 0.25, PZ1 - 0.25); const g = hn.h.group; g.position.set(hn.x, hn.mode === "run" ? Math.abs(Math.sin(hn.step)) * 0.05 : 0, hn.z); let dy = hn.face - g.rotation.y; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2; g.rotation.y += dy * Math.min(1, dt * 10); hn.h.legs[0].rotation.x = Math.sin(hn.step) * 0.6; hn.h.legs[1].rotation.x = -Math.sin(hn.step) * 0.6; hn.sh.position.set(hn.x, 0.012, hn.z); }
        for (let i = eggs.length - 1; i >= 0; i--) { const e = eggs[i]; e.t += dt; if (e.got) { e.g.position.y += dt * 3; e.g.scale.setScalar(Math.max(0.01, 1 - e.t * 2)); if (e.t > 0.5) { scene.remove(e.g); eggs.splice(i, 1); } } else e.g.children[0].rotation.z = Math.sin(e.t * 6) * 0.15 * Math.max(0, 1 - e.t); }
        for (let i = hearts.length - 1; i >= 0; i--) { const h = hearts[i]; h.t -= dt; h.sp.position.y += dt * 0.7; h.sp.material.opacity = Math.max(0, h.t); if (h.t <= 0) { scene.remove(h.sp); h.sp.material.dispose(); hearts.splice(i, 1); } }
        if (over) { endT -= dt; if (endT <= 0 && endT > -1) { endT = -2; const tix = clamp(Math.round(score / 3), 0, 80); api.finish(tix, score >= 180 ? "🐔 Best chicken friend ever!" : "Happy hens!", `${fedN} snacks for the hens, ${eggN} eggs → ${tix} tickets`); } return; }
        time -= dt; hud();
        if (time <= 0) { over = true; endT = 1.2; const left = eggs.filter((e) => !e.got); left.forEach(collect); api.setTip(left.length ? "⏱ Time's up — we gathered your leftover eggs too! 🥚" : "⏱ Time's up — the hens say thank you! Cluck cluck!"); cluck(); }
      },
    }, scene);
  },
};
