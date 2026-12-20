// The frog army: Meshy models (models/grunt.glb, brute.glb, boss.glb, merm.glb; see art/STYLE.md), recoloured
// in code. The models are made mid-green; a recolour swaps that green for another colour and leaves
// the cream belly, eyes and cheeks alone.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/GLTFLoader.js';

const MODELS = {};
const textures = new Map();
let flesh = null;

async function loadModel(loader, kind) {
  const gltf = await loader.loadAsync(`models/${kind}.glb?v=${window.GAME_VERSION}`);
  let src = null; gltf.scene.traverse(o => { if (o.isMesh && !src) src = o; });
  const geo = src.geometry.clone();
  geo.computeBoundingBox();
  const bb = geo.boundingBox, k = 1 / (bb.max.x - bb.min.x);   // 1 wide, feet on y = 0, centred
  geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
  geo.scale(k, k, k);
  geo.computeBoundingBox();
  geo.userData.shared = true;   // every frog uses it: never dispose
  const img = src.material.map.image;
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  MODELS[kind] = { geo, height: geo.boundingBox.max.y, pixels: g.getImageData(0, 0, c.width, c.height), normalMap: src.material.normalMap, map: src.material.map };
}

// Load the frogs and the flesh texture, and make every colour the game uses up front.
export async function loadFrogs(colours) {
  const loader = new GLTFLoader();
  await Promise.all(['grunt', 'brute', 'boss', 'merm'].map(k => loadModel(loader, k)));
  flesh = await new THREE.TextureLoader().loadAsync(`textures/flesh.jpg?v=${window.GAME_VERSION}`);
  flesh.colorSpace = THREE.SRGBColorSpace; flesh.wrapS = flesh.wrapT = THREE.RepeatWrapping;
  for (const kind of ['grunt', 'brute']) for (const c of colours) texture(kind, c);   // the boss frog is painted instead (js/skins.js)
}

export const frogModel = kind => MODELS[kind];
// The chapter 2 bosses (Moss, Snow, Mucky and Crusty) and the jungle's (the monkey, Cornelius, Rosita)
// load in the background once the game is up.
let extras = null;
export const loadExtras = () => extras || (extras = Promise.all(['moss', 'snow', 'mucky', 'crusty', 'monkey', 'cornelius', 'rosita'].map(k => loadModel(new GLTFLoader(), k).catch(err => console.warn('model', k, err)))));

// The jungle's monkeys (models/monkey.glb, made mid-green like the frogs): their colours, by name.
export const APE = {
  chimp: { hue: 27, sat: 0.62, val: 0.66 }, golden: { hue: 43, sat: 0.95, val: 1.12 }, grey: { hue: 30, sat: 0.1, val: 0.82 },
  orange: { hue: 24, sat: 1.05, val: 1.1 }, pinky: { hue: 340, sat: 0.55, val: 1.15 }, red: { hue: 2, sat: 1, val: 0.95 },
  purple: { hue: 275, sat: 0.8, val: 0.95 }, slate: { hue: 220, sat: 0.25, val: 0.55 },
  aurora: { hue: 24, sat: 0.72, val: 0.42 }, speshul: { hue: 100, sat: 1.35, val: 1.25 },
};
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// colour: { hue (degrees), sat (multiplier), val (multiplier) }, or null to keep the green.
export function texture(kind, colour) {
  const key = kind + JSON.stringify(colour);
  if (textures.has(key)) return textures.get(key);
  const src = MODELS[kind].pixels, out = new ImageData(src.width, src.height), a = src.data, b = out.data;
  const hue = colour ? colour.hue / 360 : 0, sm = colour ? colour.sat ?? 1 : 1, vm = colour ? colour.val ?? 1 : 1;
  for (let i = 0; i < a.length; i += 4) {
    const r = a[i] / 255, g = a[i + 1] / 255, bl = a[i + 2] / 255;
    const max = Math.max(r, g, bl), min = Math.min(r, g, bl), d = max - min, s = max ? d / max : 0;
    let h = 0;
    if (d) h = max === r ? ((g - bl) / d + 6) % 6 : max === g ? (bl - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
    // how much this pixel is frog-skin green (not the cream belly at ~45, not the pink cheeks)
    const w = colour ? smooth(60, 72, h) * (1 - smooth(130, 150, h)) * smooth(0.18, 0.3, s) : 0;
    if (w <= 0) { b[i] = a[i]; b[i + 1] = a[i + 1]; b[i + 2] = a[i + 2]; b[i + 3] = 255; continue; }
    const S = Math.min(1, s * sm), V = Math.min(1, max * vm), f = hue * 6, k = Math.floor(f), t = f - k;
    const p = V * (1 - S), q = V * (1 - S * t), u = V * (1 - S * (1 - t));
    const [R, G, B] = [[V, u, p], [q, V, p], [p, V, u], [p, q, V], [u, p, V], [V, p, q]][k % 6];
    b[i] = (r + (R - r) * w) * 255; b[i + 1] = (g + (G - g) * w) * 255; b[i + 2] = (bl + (B - bl) * w) * 255; b[i + 3] = 255;
  }
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  c.getContext('2d').putImageData(out, 0, 0);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 4;
  textures.set(key, tex);
  return tex;
}

// A frog `width` across, standing on y = 0, facing +Z. Returns the mesh; mesh.userData.height is its height.
export function makeFrog(kind, width, colour) {
  const M = MODELS[kind];
  const mat = new THREE.MeshStandardMaterial({ map: texture(kind, colour), normalMap: M.normalMap, roughness: 0.65, metalness: 0 });
  const mesh = new THREE.Mesh(M.geo, mat);
  mesh.scale.setScalar(width); mesh.castShadow = true;
  mesh.userData.height = M.height * width;
  return mesh;
}

// What you see looking into a frog that has been cut open: its inside faces, painted with flesh.
export function fleshInside(mesh, plane) {
  const m = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial({ map: flesh, side: THREE.BackSide, clippingPlanes: [plane], color: 0xf0d4da }));
  m.position.copy(mesh.position); m.quaternion.copy(mesh.quaternion); m.scale.copy(mesh.scale);
  return m;
}
