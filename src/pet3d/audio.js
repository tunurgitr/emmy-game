// ==========================================================================
//  Emmy's Pet Pals — pet voices, happy sounds and a cozy lullaby loop.
//  Built on the Pizza Plus Web Audio kit (no sound files) and shares the
//  "emmy.muted" flag with every other game.
// ==========================================================================
import { tone, noise, SFX as BASE, ac, audio, setMuted } from "../pizza3d/audio.js";
export { audio, setMuted, ac };
const r = (a, b) => a + Math.random() * (b - a);

export const VOICE = {
  woof: (p = 1) => { tone(420 * p, 0.09, { type: "triangle", vol: 0.16, slideTo: 300 * p }); tone(520 * p, 0.12, { type: "triangle", vol: 0.14, when: 0.13, slideTo: 340 * p }); },
  meow: (p = 1) => { tone(700 * p, 0.35, { type: "triangle", vol: 0.12, slideTo: 460 * p }); tone(1400 * p, 0.3, { type: "sine", vol: 0.04, slideTo: 900 * p }); },
  squeak: (p = 1) => { tone(r(1300, 1600) * p, 0.08, { type: "sine", vol: 0.1, slideTo: 2000 * p }); tone(r(1500, 1800) * p, 0.08, { type: "sine", vol: 0.08, when: 0.1, slideTo: 2200 * p }); },
  bawk: (p = 1) => BASE.bawk(p),
  peep: (p = 1) => { tone(r(2200, 2600) * p, 0.06, { type: "sine", vol: 0.08, slideTo: 3000 * p }); tone(r(2300, 2700) * p, 0.06, { type: "sine", vol: 0.07, when: 0.1, slideTo: 3100 * p }); },
  oink: (p = 1) => { tone(260 * p, 0.14, { type: "sawtooth", vol: 0.07, slideTo: 200 * p }); tone(240 * p, 0.14, { type: "sawtooth", vol: 0.06, when: 0.16, slideTo: 190 * p }); },
  ribbit: (p = 1) => { for (let i = 0; i < 3; i++) tone(300 * p, 0.04, { type: "square", vol: 0.05, when: i * 0.05 }); tone(420 * p, 0.14, { type: "triangle", vol: 0.1, when: 0.18, slideTo: 260 * p }); },
  yip: (p = 1) => tone(900 * p, 0.1, { type: "triangle", vol: 0.13, slideTo: 1300 * p }),
  hum: (p = 1) => { tone(330 * p, 0.45, { type: "sine", vol: 0.14, slideTo: 392 * p }); tone(660 * p, 0.4, { type: "sine", vol: 0.04 }); },
  bubble: (p = 1) => { for (let i = 0; i < 4; i++) tone(r(500, 900) * p, 0.07, { type: "sine", vol: 0.09, when: i * 0.08, slideTo: r(1200, 1600) * p }); },
  roar: (p = 1) => { tone(500 * p, 0.25, { type: "triangle", vol: 0.12, slideTo: 300 * p }); tone(1000 * p, 0.12, { type: "sine", vol: 0.05, when: 0.2, slideTo: 1400 * p }); },
  boom: (p = 1) => { tone(110 * p, 0.45, { type: "sine", vol: 0.2, slideTo: 80 * p }); tone(220 * p, 0.3, { type: "triangle", vol: 0.05, when: 0.05 }); },
  baa: (p = 1) => { for (let i = 0; i < 5; i++) tone(420 * p + (i % 2) * 30, 0.07, { type: "sawtooth", vol: 0.05, when: i * 0.06 }); },
  moo: (p = 1) => tone(200 * p, 0.6, { type: "sawtooth", vol: 0.06, slideTo: 150 * p }),
  wheek: (p = 1) => { tone(1200 * p, 0.12, { type: "sine", vol: 0.1, slideTo: 2000 * p }); tone(1300 * p, 0.14, { type: "sine", vol: 0.09, when: 0.15, slideTo: 2200 * p }); },
  buzz: (p = 1) => tone(220 * p, 0.35, { type: "sawtooth", vol: 0.04, slideTo: 260 * p }),
  hoot: (p = 1) => { tone(420 * p, 0.22, { type: "sine", vol: 0.14, slideTo: 380 * p }); tone(400 * p, 0.3, { type: "sine", vol: 0.12, when: 0.28, slideTo: 340 * p }); },
  squawk: (p = 1) => { tone(900 * p, 0.12, { type: "sawtooth", vol: 0.06, slideTo: 1300 * p }); tone(1100 * p, 0.14, { type: "square", vol: 0.04, when: 0.12, slideTo: 800 * p }); },
  arf: (p = 1) => { tone(600 * p, 0.08, { type: "triangle", vol: 0.14, slideTo: 450 * p }); tone(640 * p, 0.08, { type: "triangle", vol: 0.12, when: 0.12, slideTo: 470 * p }); },
  neigh: (p = 1) => { for (let i = 0; i < 6; i++) tone(700 * p - i * 40, 0.06, { type: "triangle", vol: 0.08, when: i * 0.05 }); },
  toot: (p = 1) => { tone(330 * p, 0.12, { type: "square", vol: 0.06, slideTo: 520 * p }); tone(520 * p, 0.35, { type: "sawtooth", vol: 0.06, when: 0.1, slideTo: 600 * p }); },
  chime: (p = 1) => [1047, 1319, 1568].forEach((f, i) => tone(f * p, 0.3, { type: "triangle", vol: 0.1, when: i * 0.07 })),
  beep: (p = 1) => { tone(880 * p, 0.07, { type: "square", vol: 0.06 }); tone(1320 * p, 0.09, { type: "square", vol: 0.06, when: 0.09 }); },
};
export function speak(voice, baby = false) { (VOICE[voice] || VOICE.squeak)(baby ? 1.35 : r(0.95, 1.05)); }

export const SFX = {
  ...BASE,
  nom: () => { noise(0.08, { vol: 0.12, f0: 1800, f1: 600, type: "bandpass", q: 2 }); tone(r(260, 320), 0.07, { type: "triangle", vol: 0.08 }); },
  heart: () => tone(r(880, 1100), 0.16, { type: "sine", vol: 0.09, slideTo: r(1300, 1600) }),
  purr: () => { for (let i = 0; i < 5; i++) tone(58, 0.07, { type: "sawtooth", vol: 0.045, when: i * 0.08 }); },
  splash: () => { noise(0.35, { vol: 0.14, f0: 2500, f1: 600, type: "bandpass", q: 0.8 }); },
  bubble: () => tone(r(500, 1100), 0.08, { type: "sine", vol: 0.08, slideTo: r(1200, 1800) }),
  throw: () => noise(0.3, { vol: 0.12, f0: 2500, f1: 600, type: "bandpass", q: 0.8 }),
  bounce: () => tone(220, 0.14, { type: "sine", vol: 0.14, slideTo: 420 }),
  snore: () => { noise(0.8, { vol: 0.05, f0: 400, f1: 200, q: 3, attack: 0.4 }); },
  level: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, { type: "triangle", vol: 0.15, when: i * 0.09 })),
  // the light from the sky — a soft choir chord that swells
  heaven: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, 2.6, { type: "sine", vol: 0.06, when: i * 0.12, attack: 0.9 }); tone(f * 1.003, 2.6, { type: "triangle", vol: 0.03, when: i * 0.12, attack: 0.9 }); }); noise(2.4, { vol: 0.05, f0: 7000, f1: 3000, type: "highpass", attack: 1 }); },
  born: () => { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone(f, 0.35, { type: "triangle", vol: 0.12, when: i * 0.08 })); },
  step: () => tone(r(160, 200), 0.04, { type: "sine", vol: 0.04 }),
};

// --------------------------------------------------------------------------
//  🎵 Music — a slow, sleepy, cozy waltz (3/4)
// --------------------------------------------------------------------------
const MEL = [4, -1, 7, 9, -1, 7, 4, -1, 2, 0, -1, -1, 2, -1, 4, 5, -1, 4, 2, -1, -1, -1, -1, -1, 4, -1, 7, 12, -1, 11, 9, -1, 7, 5, -1, 4, 2, -1, 4, 0, -1, -1, -1, -1, -1, -1, -1, -1];
const BASS = [0, 0, 5, 7, 0, 0, 5, 7];
let musicTimer = 0, musicStep = 0, musicNext = 0;
export const music = { on: localStorage.getItem("emmy.pets.music") !== "0", quiet: false };
function musicTick() {
  if (!music.on || audio.muted) return; const ctx = ac(), beat = 60 / 112 / 2;
  if (musicNext < ctx.currentTime) musicNext = ctx.currentTime + 0.05;
  while (musicNext < ctx.currentTime + 0.3) {
    const when = musicNext - ctx.currentTime, n = MEL[musicStep % MEL.length], v = music.quiet ? 0.35 : 1;
    if (n >= 0) { tone(523 * Math.pow(2, n / 12), beat * 2.2, { type: "sine", vol: 0.04 * v, when, attack: 0.03 }); tone(1046 * Math.pow(2, n / 12), beat * 1.2, { type: "triangle", vol: 0.008 * v, when }); }
    if (musicStep % 6 === 0) tone(131 * Math.pow(2, BASS[Math.floor(musicStep / 6) % BASS.length] / 12), beat * 5, { type: "sine", vol: 0.05 * v, when, attack: 0.05 });
    if (musicStep % 6 === 2 || musicStep % 6 === 4) { const b = BASS[Math.floor(musicStep / 6) % BASS.length]; tone(262 * Math.pow(2, (b + 4) / 12), beat * 1.4, { type: "triangle", vol: 0.012 * v, when }); tone(262 * Math.pow(2, (b + 7) / 12), beat * 1.4, { type: "triangle", vol: 0.012 * v, when }); }
    musicStep++; musicNext += beat;
  }
}
export function startMusic() { if (!musicTimer) musicTimer = setInterval(musicTick, 120); }
export function setMusic(on) { music.on = on; localStorage.setItem("emmy.pets.music", on ? "1" : "0"); }
