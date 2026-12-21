// ==========================================================================
//  Card Catastrophe — 3D cards and 3D packs.
//
//  A card is a thin rounded slab: a glossy printed front, the shop-brand back
//  and (for Holo Rare and up) a HOLO LAYER on top — an additive foil shader
//  whose rainbow bands, glare stripe and glitter all move with the angle you
//  look at the card from, masked so only the shiny parts shimmer. Golden
//  Secrets shimmer gold instead of rainbow.
//
//  A pack is a pillowy foil wrapper (it bulges in the middle like a real one)
//  with crimped ends; the top strip is a separate piece so it can tear off.
// ==========================================================================
import { THREE, canvasTex } from "./stage.js";
import { RARITIES, HOLO_FROM, cardById, packById } from "./data.js";
import { drawFace, drawBack, drawPack, drawMask, CW, CH, PW, PH } from "./art.js";

export const CARD_W = 0.63, CARD_H = 0.88;

// rounded-rectangle geometry with 0..1 UVs (ShapeGeometry's own UVs are in shape units)
function roundedCard(w, h, r, seg = 6) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ShapeGeometry(s, seg), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x) / w, (p.getY(i) - y) / h);
  return g;
}
const GEO = { face: roundedCard(CARD_W, CARD_H, 0.035), edge: null };
GEO.edge = (() => { const sh = new THREE.Shape(); const w = CARD_W, h = CARD_H, r = 0.035, x = -w / 2, y = -h / 2; sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r); sh.lineTo(x + w, y + h - r); sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h); sh.lineTo(x + r, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - r); sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: false, curveSegments: 6 }); g.translate(0, 0, -0.003); return g; })();

// --------------------------------------------------------------------------
//  Texture caches (faces are big, so only the cards on screen keep one)
// --------------------------------------------------------------------------
const faceCache = new Map(); let backTex = null; const maskCache = new Map(), packCache = new Map();
export function faceTex(id) {
  if (faceCache.has(id)) { const t = faceCache.get(id); faceCache.delete(id); faceCache.set(id, t); return t; }
  const t = canvasTex(CW, CH, (g) => drawFace(g, cardById[id])); faceCache.set(id, t);
  while (faceCache.size > 18) { const [k, old] = faceCache.entries().next().value; faceCache.delete(k); old.dispose(); }
  return t;
}
export const backTexture = () => backTex || (backTex = canvasTex(CW, CH, (g) => drawBack(g)));
const maskTex = (r) => { if (!maskCache.has(r)) maskCache.set(r, canvasTex(256, 358, (g) => drawMask(g, r), { srgb: false })); return maskCache.get(r); };
export const packTex = (id) => { if (!packCache.has(id)) packCache.set(id, canvasTex(PW, PH, (g) => drawPack(g, packById[id]))); return packCache.get(id); };

// --------------------------------------------------------------------------
//  The holo foil shader (additive, view-angle driven)
// --------------------------------------------------------------------------
const HOLO_VS = `
varying vec2 vUv; varying vec3 vView;
void main() {
  vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0);
  vec3 v = normalize(cameraPosition - wp.xyz);
  vView = normalize(transpose(mat3(modelMatrix)) * v); // the view direction in the card's own space
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const HOLO_FS = `
uniform sampler2D mask; uniform float strength, time, gold, extra;
varying vec2 vUv; varying vec3 vView;
vec3 hue(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  float m = texture2D(mask, vUv).r; if (m < 0.01) discard;
  vec2 tilt = vView.xy;
  float h = vUv.x * 0.8 + vUv.y * 0.55 + tilt.x * 1.8 + tilt.y * 1.3 + time * 0.03;
  float bands = 0.5 + 0.5 * sin((vUv.x * 0.7 + vUv.y) * 46.0 + tilt.x * 24.0 - tilt.y * 12.0);
  float glare = exp(-pow((vUv.x - vUv.y * 0.55 - 0.78 + tilt.x * 2.6 + tilt.y * 0.9) * 3.6, 2.0)); // rests in the corner, sweeps across as you tilt
  vec2 cell = floor(vUv * vec2(90.0, 126.0)); float sp = hash(cell);
  float glitter = step(0.988 - extra * 0.006, sp) * pow(0.5 + 0.5 * sin(time * 2.0 + sp * 40.0 + tilt.x * 30.0), 8.0);
  vec3 rainbow = hue(h) * (0.55 + 0.45 * bands);
  vec3 goldc = vec3(1.0, 0.78, 0.32) * (0.45 + 0.55 * bands) + vec3(0.25, 0.12, 0.0) * hue(h);
  vec3 c = mix(rainbow, goldc, gold);
  vec3 col = c * m * strength * (0.14 + 0.8 * glare * (0.55 + 0.45 * bands)) + vec3(1.0, 0.97, 0.9) * glitter * m * (0.7 + extra * 0.5);
  gl_FragColor = vec4(col, 1.0);
}`;
const holoMats = [];
function holoMat(r) {
  const R = RARITIES[r];
  const m = new THREE.ShaderMaterial({ uniforms: { mask: { value: maskTex(r) }, strength: { value: R.holo }, time: { value: 0 }, gold: { value: R.gold || 0 }, extra: { value: r >= 6 ? 1 : 0 } }, vertexShader: HOLO_VS, fragmentShader: HOLO_FS, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false });
  holoMats.push(m); return m;
}
export function tickHolo(t) { for (let i = holoMats.length - 1; i >= 0; i--) { const m = holoMats[i]; if (m.userData.dead) { holoMats.splice(i, 1); continue; } m.uniforms.time.value = t; } }

// --------------------------------------------------------------------------
//  makeCard(id) → { group, card, holo, setFace(visible), dispose }
// --------------------------------------------------------------------------
const edgeMat = new THREE.MeshStandardMaterial({ color: "#f4f0e8", roughness: 0.6 });
export function makeCard(id) {
  const c = cardById[id], group = new THREE.Group(), R = RARITIES[c.r];
  const edge = new THREE.Mesh(GEO.edge, c.r === 7 ? new THREE.MeshStandardMaterial({ color: "#e0b030", metalness: 1, roughness: 0.25 }) : c.r >= 8 ? new THREE.MeshStandardMaterial({ color: R.color, metalness: 0.8, roughness: 0.2 }) : edgeMat); group.add(edge);
  const front = new THREE.Mesh(GEO.face, new THREE.MeshPhysicalMaterial({ map: faceTex(id), roughness: 0.55, metalness: c.r === 7 ? 0.25 : c.r >= 8 ? 0.12 : 0, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 0.3 }));
  front.position.z = 0.0035; group.add(front);
  const back = new THREE.Mesh(GEO.face, new THREE.MeshPhysicalMaterial({ map: backTexture(), roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 0.3 }));
  back.rotation.y = Math.PI; back.position.z = -0.0035; group.add(back);
  let holo = null;
  if (c.r >= HOLO_FROM) { holo = new THREE.Mesh(GEO.face, holoMat(c.r)); holo.position.z = 0.0045; holo.renderOrder = 2; group.add(holo); }
  group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  group.userData.cardId = id;
  return { group, card: c, R, front, back, holo, dispose() { front.material.dispose(); back.material.dispose(); if (holo) { holo.material.userData.dead = true; holo.material.dispose(); } if (edge.material !== edgeMat) edge.material.dispose(); } };
}

// --------------------------------------------------------------------------
//  makePack(id) → { group, body, cap, dispose }  (a foil pillow pack)
// --------------------------------------------------------------------------
export const PACK_W = 0.74, PACK_H = 1.16, TEAR_Y = PACK_H / 2 - 0.12;
function pillow(y0, y1, side, bulge) {
  const w = PACK_W, H = PACK_H, segY = Math.max(2, Math.round(((y1 - y0) / H) * 24)), g = new THREE.PlaneGeometry(w, y1 - y0, 14, segY);
  g.translate(0, (y0 + y1) / 2, 0); const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), nx = x / (w / 2), ny = y / (H / 2);
    const crimp = Math.abs(ny) > 0.9 ? 0 : Math.pow(Math.max(0, 1 - nx * nx), 0.5) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(ny) / 0.9, 6)), 0.6);
    p.setZ(i, crimp * bulge + Math.sin(ny * 9 + nx * 4) * 0.002);
    uv.setXY(i, side > 0 ? x / w + 0.5 : 0.5 - x / w, y / H + 0.5);
  }
  g.computeVertexNormals(); if (side < 0) { g.rotateY(Math.PI); } return g;
}
export function makePack(id, { lite = false } = {}) {
  const group = new THREE.Group(), body = new THREE.Group(), cap = new THREE.Group(); group.add(body, cap);
  const foil = new THREE.MeshPhysicalMaterial({ map: packTex(id), metalness: 0.55, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, iridescence: lite ? 0 : 0.35, iridescenceIOR: 1.4, envMapIntensity: 0.8, side: THREE.DoubleSide });
  const back = new THREE.MeshPhysicalMaterial({ color: packById[id].colors[0], metalness: 0.6, roughness: 0.35, clearcoat: 0.8, envMapIntensity: 0.7, side: THREE.DoubleSide });
  const b = 0.045;
  body.add(new THREE.Mesh(pillow(-PACK_H / 2, TEAR_Y, 1, b), foil), new THREE.Mesh(pillow(-PACK_H / 2, TEAR_Y, -1, b), back));
  cap.add(new THREE.Mesh(pillow(TEAR_Y, PACK_H / 2, 1, b), foil), new THREE.Mesh(pillow(TEAR_Y, PACK_H / 2, -1, b), back));
  group.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { group, body, cap, foil, dispose() { foil.dispose(); back.dispose(); group.traverse((o) => o.geometry && o.geometry.dispose()); } };
}
