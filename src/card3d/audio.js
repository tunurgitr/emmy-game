// ==========================================================================
//  Card Catastrophe — sounds. Borrows Clawmania's Web Audio kit (shared
//  "emmy.muted" flag) and adds card sounds: foil rips, flips, swooshes and a
//  cozy shop tune (🎵 toggle, emmy.cards.music).
// ==========================================================================
import { tone, noise, audio, setMuted, SFX as CLAW } from "../claw3d/audio.js";
export { audio, setMuted };
const r = (a, b) => a + Math.random() * (b - a);
const NOTE = (i) => 523.25 * Math.pow(2, i / 12);

export const SFX = {
  ...CLAW,
  whoosh: () => noise(0.35, { vol: 0.12, f0: 600, f1: 2600, type: "bandpass", q: 1.2, attack: 0.08 }),
  slide: () => noise(0.6, { vol: 0.08, f0: 2200, f1: 900, type: "bandpass", q: 2, attack: 0.1 }),
  ripBit: () => noise(0.07, { vol: 0.14, f0: r(3000, 5000), f1: 1500, type: "bandpass", q: 1.5 }),
  rip: () => { for (let i = 0; i < 7; i++) noise(0.06, { vol: 0.2 - i * 0.02, f0: r(2500, 6000), f1: 1200, type: "bandpass", q: 1.2, when: i * 0.035 }); tone(520, 0.2, { type: "triangle", vol: 0.08, slideTo: 980, when: 0.2 }); },
  flip: () => { noise(0.09, { vol: 0.16, f0: 3200, f1: 1200, type: "bandpass", q: 2 }); tone(r(700, 800), 0.08, { type: "sine", vol: 0.08, when: 0.04, slideTo: 1100 }); },
  step: () => noise(0.05, { vol: 0.04, f0: 500, f1: 200 }),
  sort: (ok) => ok ? [0, 7].forEach((s, i) => tone(NOTE(s + 7), 0.12, { type: "triangle", vol: 0.1, when: i * 0.06 })) : tone(330, 0.15, { type: "sine", vol: 0.08, slideTo: 300 }),
  cash: () => { tone(1568, 0.08, { type: "square", vol: 0.06 }); tone(2093, 0.25, { type: "square", vol: 0.06, when: 0.08 }); noise(0.15, { vol: 0.08, f0: 6000, f1: 3000, type: "highpass", when: 0.05 }); },
  bell: () => { [0, 4, 7].forEach((s, i) => tone(NOTE(s + 19), 0.5, { type: "sine", vol: 0.08, when: i * 0.08 })); },
};

// --------------------------------------------------------------------------
//  Cozy shop music: a slow, warm loop with a soft bass
// --------------------------------------------------------------------------
export const music = { on: localStorage.getItem("emmy.cards.music") !== "0", timer: 0, step: 0 };
const MEL = [7, null, 12, null, 11, 9, 7, null, 4, null, 7, null, 9, null, null, null, 5, null, 9, null, 12, 11, 9, null, 7, null, 4, 5, 7, null, null, null];
const BASS = [0, 0, -3, -3, -7, -7, -5, -5];
export function startMusic() {
  if (music.timer || !music.on) return;
  music.timer = setInterval(() => {
    if (audio.muted || !music.on) return; const s = music.step++ % MEL.length;
    if (MEL[s] !== null) { tone(NOTE(MEL[s] - 12), 0.4, { type: "triangle", vol: 0.03 }); tone(NOTE(MEL[s]), 0.25, { type: "sine", vol: 0.008 }); }
    if (s % 4 === 0) { const b = BASS[(s / 4) % 8]; tone(NOTE(b - 24), 0.7, { type: "sine", vol: 0.05 }); tone(NOTE(b - 12 + 7), 0.5, { type: "sine", vol: 0.015, when: 0.2 }); }
  }, 230);
}
export function setMusic(v) { music.on = v; localStorage.setItem("emmy.cards.music", v ? "1" : "0"); if (!v) { clearInterval(music.timer); music.timer = 0; } else startMusic(); }
