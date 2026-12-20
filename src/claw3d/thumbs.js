// ==========================================================================
//  Clawmania — 3D thumbnails for the Prize Counter and the Prize Book. A tiny
//  offscreen renderer draws each prize model once, then it's cached as an
//  image (dataURL). Renders a few per frame so the menus never freeze.
// ==========================================================================
import { THREE } from "./stage.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildPrize } from "./models.js";
const SIZE = 192, cache = new Map(), queue = [];
let r = null, scene = null, cam = null, busy = false;
function init() {
  r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(SIZE, SIZE, false); r.setPixelRatio(1);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.8;
  const k = new THREE.DirectionalLight("#fff4ea", 2.2); k.position.set(1.5, 3, 2.5); scene.add(k); const f = new THREE.DirectionalLight("#d0e0ff", 0.7); f.position.set(-2, 1, 1); scene.add(f);
  cam = new THREE.PerspectiveCamera(30, 1, 0.05, 20);
}
function render(p) {
  if (!r) init();
  const { group } = buildPrize(p.m, 1); group.rotation.y = -0.35; scene.add(group);
  const bb = new THREE.Box3().setFromObject(group), sph = bb.getBoundingSphere(new THREE.Sphere()), d = sph.radius / Math.sin((30 * Math.PI) / 360) * 1.02;
  cam.position.set(sph.center.x, sph.center.y + d * 0.25, sph.center.z + d * 0.97); cam.lookAt(sph.center);
  r.render(scene, cam); const url = r.domElement.toDataURL("image/png"); scene.remove(group); return url;
}
function pump() {
  if (busy) return; busy = true;
  const step = () => { const t0 = performance.now(); while (queue.length && performance.now() - t0 < 24) { const { p, cb } = queue.shift(); if (!cache.has(p.id)) { try { cache.set(p.id, render(p)); } catch { cache.set(p.id, null); } } cb(cache.get(p.id)); } if (queue.length) requestAnimationFrame(step); else busy = false; };
  requestAnimationFrame(step);
}
export function thumb(p, cb) { if (cache.has(p.id)) return cb(cache.get(p.id)); queue.push({ p, cb }); pump(); }
// fill every <img data-thumb="id"> inside an element
export function hydrate(root, byId) { root.querySelectorAll("img[data-thumb]").forEach((img) => { const p = byId(img.dataset.thumb); if (p) thumb(p, (url) => { if (url) { img.src = url; img.classList.add("ok"); } }); }); }
