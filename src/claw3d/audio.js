// ==========================================================================
//  Clawmania — every sound is generated with Web Audio (no files).
//  Shares the "emmy.muted" flag with the other games.
// ==========================================================================
let actx = null, noiseBuf = null;
export const audio = { muted: localStorage.getItem("emmy.muted") === "1" };
export function ac() { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume(); return actx; }
export function setMuted(v) { audio.muted = v; localStorage.setItem("emmy.muted", v ? "1" : "0"); if (v) hum.set(0); }
export function tone(freq, dur = 0.12, { type = "sine", vol = 0.18, when = 0, slideTo = null, attack = 0.01 } = {}) {
  if (audio.muted) return;
  try { const ctx = ac(), t0 = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(Math.max(20, freq), t0); if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + dur + 0.02); } catch {}
}
export function noise(dur, { vol = 0.2, f0 = 800, f1 = 300, q = 1, type = "lowpass", when = 0, attack = 0.02 } = {}) {
  if (audio.muted) return;
  try { const ctx = ac(); if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t0 = ctx.currentTime + when, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = noiseBuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); src.connect(f).connect(g).connect(ctx.destination); src.start(t0, Math.random()); src.stop(t0 + dur + 0.05); } catch {}
}
const r = (a, b) => a + Math.random() * (b - a);
const NOTE = (i) => 523.25 * Math.pow(2, i / 12);
export const SFX = {
  tap: () => tone(620, 0.06, { type: "triangle", vol: 0.13 }),
  coin: () => { tone(988, 0.06, { type: "square", vol: 0.07 }); tone(1319, 0.14, { type: "square", vol: 0.07, when: 0.06 }); },
  coinIn: () => { tone(1500, 0.05, { type: "square", vol: 0.06 }); noise(0.12, { vol: 0.12, f0: 5000, f1: 2500, type: "bandpass", q: 4, when: 0.04 }); tone(220, 0.15, { type: "triangle", vol: 0.1, when: 0.12 }); },
  ticket: (i = 0) => tone(1200 + (i % 6) * 90, 0.035, { type: "square", vol: 0.035 }),
  clunk: () => { noise(0.12, { vol: 0.25, f0: 1400, f1: 200 }); tone(140, 0.12, { type: "triangle", vol: 0.15, slideTo: 80 }); },
  clack: () => noise(0.05, { vol: 0.16, f0: 3500, f1: 1500, type: "bandpass", q: 3 }),
  grab: () => { noise(0.18, { vol: 0.18, f0: 2400, f1: 600, type: "bandpass", q: 2 }); tone(300, 0.16, { type: "sawtooth", vol: 0.05, slideTo: 180 }); },
  plop: () => { tone(r(220, 300), 0.12, { type: "sine", vol: 0.16, slideTo: 120 }); noise(0.06, { vol: 0.08, f0: 1500, f1: 400 }); },
  thud: (v = 1) => noise(0.08, { vol: 0.12 * v, f0: 900, f1: 200 }),
  slip: () => { tone(900, 0.25, { type: "sine", vol: 0.1, slideTo: 400 }); },
  soClose: () => { tone(660, 0.12, { type: "triangle", vol: 0.13 }); tone(880, 0.2, { type: "triangle", vol: 0.13, when: 0.12 }); },
  gotIt: () => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.22, { type: "square", vol: 0.07, when: i * 0.06 })); noise(0.6, { vol: 0.05, f0: 7000, f1: 3000, type: "highpass", when: 0.3 }); },
  drum: () => { for (let i = 0; i < 14; i++) noise(0.05, { vol: 0.06 + i * 0.008, f0: 600, f1: 200, when: i * 0.06 }); },
  twist: (n) => { tone(400 + n * 150, 0.08, { type: "square", vol: 0.08 }); noise(0.1, { vol: 0.12, f0: 3000, f1: 1200, type: "bandpass", q: 2 }); },
  pop: () => { tone(380, 0.1, { vol: 0.22, slideTo: 1100 }); noise(0.1, { vol: 0.14, f0: 3500, f1: 900, type: "bandpass" }); },
  reveal: (rank) => { const n = 5 + rank; for (let i = 0; i < n; i++) tone(NOTE([0, 4, 7, 12, 16, 19, 24, 28, 31, 36, 40][i]), 0.28, { type: "triangle", vol: 0.15, when: i * 0.07 }); if (rank >= 4) noise(1.4, { vol: 0.07, f0: 8000, f1: 3000, type: "highpass", when: 0.3 }); if (rank >= 5) [0, 4, 7, 12].forEach((s, i) => tone(NOTE(s + 12), 0.6, { type: "sine", vol: 0.08, when: 0.8 + i * 0.03 })); },
  luckUp: () => [0, 4, 7].forEach((s, i) => tone(NOTE(s + 7), 0.12, { type: "triangle", vol: 0.1, when: i * 0.05 })),
  superGrip: () => { [0, 4, 7, 12, 7, 12, 16, 19].forEach((s, i) => tone(NOTE(s), 0.14, { type: "square", vol: 0.07, when: i * 0.06 })); },
  sparkle: () => [1568, 2093, 2637].forEach((f, i) => tone(f, 0.12, { type: "triangle", vol: 0.07, when: i * 0.05 })),
  buy: () => { tone(880, 0.08, { type: "square", vol: 0.1 }); tone(1320, 0.1, { type: "square", vol: 0.1, when: 0.07 }); },
  nope: () => tone(260, 0.14, { type: "triangle", vol: 0.1, slideTo: 220 }),
  bawk: () => { tone(r(520, 620), 0.09, { type: "sawtooth", vol: 0.08, slideTo: 760 }); tone(r(700, 820), 0.22, { type: "square", vol: 0.06, when: 0.11, slideTo: 420 }); noise(0.15, { vol: 0.05, f0: 2200, f1: 1200, type: "bandpass", q: 3, when: 0.1 }); },
  cluck: () => { for (let i = 0; i < 3; i++) tone(r(380, 460), 0.06, { type: "sawtooth", vol: 0.06, when: i * 0.11, slideTo: 300 }); },
  peep: () => { tone(r(2200, 2600), 0.06, { type: "sine", vol: 0.08, slideTo: 3000 }); tone(r(2300, 2700), 0.06, { type: "sine", vol: 0.07, when: 0.1, slideTo: 3100 }); },
  squawk: () => { tone(r(600, 800), 0.18, { type: "sawtooth", vol: 0.09, slideTo: 1100 }); tone(r(900, 1100), 0.2, { type: "square", vol: 0.05, when: 0.15, slideTo: 500 }); },
  eggPop: () => { tone(700, 0.08, { vol: 0.15, slideTo: 1400 }); [1047, 1319, 1568].forEach((f, i) => tone(f, 0.1, { type: "triangle", vol: 0.08, when: 0.08 + i * 0.05 })); },
  boing: () => tone(190, 0.3, { type: "sine", vol: 0.2, slideTo: 620 }),
  squish: () => { tone(r(300, 360), 0.2, { type: "sine", vol: 0.12, slideTo: 180 }); noise(0.15, { vol: 0.06, f0: 900, f1: 300, q: 2 }); },
  unsquish: () => tone(r(240, 300), 0.18, { type: "sine", vol: 0.1, slideTo: 520 }),
  chime: (i = 0) => { const f = NOTE([0, 4, 7, 11, 12, 16, 19][i % 7]); tone(f, 0.5, { type: "sine", vol: 0.12 }); tone(f * 2, 0.35, { type: "triangle", vol: 0.04 }); },
  note: (i, kind = "box") => { const f = NOTE(i); if (kind === "box") { tone(f * 2, 0.6, { type: "sine", vol: 0.12 }); tone(f * 4, 0.3, { type: "sine", vol: 0.03 }); } else if (kind === "kazoo") { tone(f, 0.25, { type: "sawtooth", vol: 0.08 }); tone(f * 1.01, 0.25, { type: "square", vol: 0.04 }); } else if (kind === "bell") { tone(f * 2, 0.7, { type: "triangle", vol: 0.1 }); tone(f * 3, 0.4, { type: "sine", vol: 0.05 }); noise(0.08, { vol: 0.04, f0: 9000, f1: 6000, type: "highpass" }); } else if (kind === "ocean") { tone(f, 0.8, { type: "sine", vol: 0.12 }); noise(0.8, { vol: 0.05, f0: 900, f1: 400 }); } else if (kind === "chick") { tone(f * 2, 0.12, { type: "sine", vol: 0.1, slideTo: f * 2.4 }); } else { tone(f, 0.45, { type: "triangle", vol: 0.14 }); tone(f * 2, 0.25, { type: "sine", vol: 0.04 }); } },
  whir: () => tone(200, 0.4, { type: "sawtooth", vol: 0.04, slideTo: 600 }),
  wind: (i) => tone(900 + i * 60, 0.03, { type: "square", vol: 0.05 }),
  hop: () => tone(r(300, 360), 0.14, { type: "sine", vol: 0.12, slideTo: 700 }),
  heart: () => tone(r(1000, 1400), 0.12, { type: "sine", vol: 0.06, slideTo: r(1500, 1900) }),
  shake: () => noise(0.12, { vol: 0.07, f0: 6000, f1: 3000, type: "highpass" }),
  jingle: () => [0, 7, 12].forEach((s, i) => tone(NOTE(s + 12), 0.3, { type: "triangle", vol: 0.07, when: i * 0.04 })),
  squeegee: () => tone(r(1300, 1700), 0.08, { type: "sine", vol: 0.04, slideTo: r(1800, 2200) }),
};

// --------------------------------------------------------------------------
//  The claw motor hum (a soft buzz while the gantry moves)
// --------------------------------------------------------------------------
export const hum = (() => {
  let o = null, g = null, f = null;
  return { set(level, pitch = 1) {
    if (audio.muted) level = 0;
    try { if (!o) { if (!level) return; const ctx = ac(); o = ctx.createOscillator(); f = ctx.createBiquadFilter(); g = ctx.createGain(); o.type = "sawtooth"; o.frequency.value = 70; f.type = "lowpass"; f.frequency.value = 500; g.gain.value = 0; o.connect(f).connect(g).connect(ctx.destination); o.start(); }
      const t = actx.currentTime; g.gain.setTargetAtTime(level * 0.05, t, 0.04); o.frequency.setTargetAtTime(70 * pitch, t, 0.05); } catch {}
  } };
})();

// --------------------------------------------------------------------------
//  Background music: a bouncy arcade loop (🎵 toggle, emmy.claw.music)
// --------------------------------------------------------------------------
export const music = { on: localStorage.getItem("emmy.claw.music") !== "0", timer: 0, step: 0 };
const MEL = [12, null, 16, 19, 16, null, 12, 14, 16, null, 14, 12, 9, null, 7, null, 9, null, 12, 14, 16, null, 19, 21, 19, null, 16, 14, 12, null, null, null];
const BASS = [0, 0, 7, 7, 5, 5, 7, 7];
export function startMusic() {
  if (music.timer || !music.on) return;
  music.timer = setInterval(() => {
    if (audio.muted || !music.on) return; const s = music.step++ % MEL.length;
    if (MEL[s] !== null) tone(NOTE(MEL[s] - 12), 0.16, { type: "triangle", vol: 0.035 });
    if (s % 4 === 0) tone(NOTE(BASS[(s / 4) % 8] - 24), 0.3, { type: "sine", vol: 0.06 });
    if (s % 2 === 1) noise(0.03, { vol: 0.015, f0: 8000, f1: 6000, type: "highpass" });
  }, 150);
}
export function setMusic(v) { music.on = v; localStorage.setItem("emmy.claw.music", v ? "1" : "0"); if (!v) { clearInterval(music.timer); music.timer = 0; } else startMusic(); }
