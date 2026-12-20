// ==========================================================================
//  Card Catastrophe — the stage (borrowed from Clawmania's, with its own
//  copy so the two games can be tuned separately): ONE WebGL renderer, a
//  studio environment map for real reflections, soft shadows, filmic tone
//  mapping (kept moderate — never washed out) and a gentle bloom. Each
//  screen (shop, pack opening, close-up) is a "view" {scene, camera,
//  update, pointer} that the stage renders while it's active.
// ==========================================================================
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
export { THREE };

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  // quality: 2 = full (bloom + crisp), 1 = softer pixels, 0 = no bloom + low res. Slow devices step down automatically.
  const gl = renderer.getContext(), dbg = gl.getExtension("WEBGL_debug_renderer_info"), gpu = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
  let quality = /swiftshader|llvmpipe|software/i.test(gpu) ? 0 : 2;
  const dpr = () => Math.min(window.devicePixelRatio || 1, [0.6, 1, 1.75][quality]);
  renderer.setPixelRatio(dpr());
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
  const rt = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: 2 });
  const composer = new EffectComposer(renderer, rt);
  const renderPass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.4, 0.3, 1.0);
  composer.addPass(renderPass); composer.addPass(bloom); composer.addPass(new OutputPass());
  let view = null, last = performance.now(), paused = false;
  const st = {
    renderer, envTex, bloom, get view() { return view; }, get quality() { return quality; }, setQuality(q) { quality = q; resize(); },
    show(v) { if (view && view !== v) view.leave && view.leave(); view = v; renderPass.scene = v.scene; renderPass.camera = v.camera; bloom.strength = Math.min(0.35, v.bloom ?? 0.3); bloom.threshold = Math.max(1.0, v.bloomThreshold ?? 1.0); resize(); v.enter && v.enter(); },
    pause(p) { paused = p; },
    // pointer → normalized device coords for raycasting
    ndc(e) { const b = canvas.getBoundingClientRect(); return new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); },
    pick(e, objects, cam = view.camera) { const rc = new THREE.Raycaster(); rc.setFromCamera(st.ndc(e), cam); return rc.intersectObjects(objects, true)[0] || null; },
    ray(e, cam = view.camera) { const rc = new THREE.Raycaster(); rc.setFromCamera(st.ndc(e), cam); return rc.ray; },
  };
  function resize() {
    const w = innerWidth, h = innerHeight; renderer.setPixelRatio(dpr()); renderer.setSize(w, h, false); composer.setPixelRatio(dpr()); composer.setSize(w, h);
    if (view) { view.camera.aspect = w / h; view.camera.updateProjectionMatrix(); view.resize && view.resize(w, h); }
  }
  addEventListener("resize", resize);
  for (const t of ["pointerdown", "pointermove", "pointerup", "pointercancel"]) canvas.addEventListener(t, (e) => { if (view && view.pointer && !paused) view.pointer(t.slice(7), e); });
  let slowT = 0, sampleT = 0, frames = 0;
  function frame(now) {
    const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now;
    if (view && !paused) { view.update && view.update(dt, now / 1000); if (quality > 0) composer.render(dt); else renderer.render(view.scene, view.camera); }
    // adaptive quality: if frames stay slow for a few seconds, step down (never back up mid-session)
    sampleT += raw; frames++; if (sampleT > 2) { const avg = sampleT / frames; slowT = avg > 1 / 26 ? slowT + sampleT : 0; sampleT = 0; frames = 0; if (slowT > 3 && quality > 0) { quality--; slowT = 0; resize(); } }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return st;
}

// --------------------------------------------------------------------------
//  Materials — physically based so things look like what they're made of
// --------------------------------------------------------------------------
const mcache = new Map();
const cached = (key, make) => { if (!mcache.has(key)) mcache.set(key, make()); return mcache.get(key); };
const col = (c) => new THREE.Color(c);
export const MAT = {
  plush: (c) => cached("plush" + c, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.92, sheen: 1, sheenRoughness: 0.45, sheenColor: col(c).lerp(col("#ffffff"), 0.55) })),
  plastic: (c) => cached("plastic" + c, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.2 })),
  gloss: (c) => cached("gloss" + c, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 })),
  rubber: (c) => cached("rubber" + c, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4 })),
  matte: (c) => cached("matte" + c, () => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })),
  metal: (c, rough = 0.22) => cached("metal" + c + rough, () => new THREE.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: rough, clearcoat: 0.3 })),
  chrome: () => cached("chrome", () => new THREE.MeshStandardMaterial({ color: "#f2f4f8", metalness: 1, roughness: 0.08 })),
  glass: (c = "#ffffff", op = 0.22) => cached("glass" + c + op, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.03, metalness: 0, transparent: true, opacity: op, clearcoat: 0.6, specularIntensity: 0.7, envMapIntensity: 0.7, depthWrite: false, side: THREE.DoubleSide })),
  jelly: (c) => cached("jelly" + c, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.1, transparent: true, opacity: 0.78, clearcoat: 1, clearcoatRoughness: 0.05, emissive: col(c).multiplyScalar(0.18), attenuationColor: c })),
  pearl: (c) => cached("pearl" + c, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.18, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.35, iridescenceThicknessRange: [200, 900], sheen: 0.4, sheenColor: col("#ffd6f0") })),
  holo: (c) => cached("holo" + c, () => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.3, metalness: 0.4, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [100, 1000], sheen: 1, sheenColor: col("#b18cff") })),
  glow: (c, i = 1.6) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.4 }), // never cached: glow toys animate it
  ink: () => cached("ink", () => new THREE.MeshPhysicalMaterial({ color: "#151018", roughness: 0.15, clearcoat: 1 })),
  white: () => cached("white", () => new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#ffffff", emissiveIntensity: 0.6 })),
};

// --------------------------------------------------------------------------
//  Canvas textures (signs, carpet, patterns) — made at runtime, no image files
// --------------------------------------------------------------------------
export function canvasTex(w, h, draw, { repeat = null, srgb = true } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
export function signTex(text, { w = 1024, h = 256, color = "#ffffff", glow = "#ff5d8f", bg = null, font = 150, emoji = "" } = {}) {
  return canvasTex(w, h, (g) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${font}px Fredoka, "Segoe UI", system-ui, sans-serif`;
    const label = emoji ? `${emoji} ${text} ${emoji}` : text;
    let size = font; while (g.measureText(label).width > w * 0.92 && size > 30) { size -= 6; g.font = `700 ${size}px Fredoka, "Segoe UI", system-ui, sans-serif`; }
    g.shadowColor = glow; g.shadowBlur = 28; g.fillStyle = color; g.fillText(label, w / 2, h / 2 + 6); g.shadowBlur = 10; g.fillText(label, w / 2, h / 2 + 6);
  });
}
// cheap blob contact shadow for things sitting on the floor
let blobTex = null;
export function blobShadow(radius = 0.5, opacity = 0.45) {
  if (!blobTex) blobTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }, { srgb: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.002; m.renderOrder = 1; return m;
}
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
