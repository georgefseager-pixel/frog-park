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
// The chapter 2 bosses (Moss, Snow, Mucky and Crusty), the jungle's (the monkey, Cornelius, Rosita) and the
// graveyard's (Skelefrog, Love Ghost, Gengar)
// load in the background once the game is up.
let extras = null;
export const loadExtras = () => extras || (extras = Promise.all(['moss', 'snow', 'mucky', 'crusty', 'monkey', 'cornelius', 'rosita', 'skelefrog', 'loveghost', 'gengar'].map(k => loadModel(new GLTFLoader(), k).catch(err => console.warn('model', k, err)))));

// The jungle's monkeys (models/monkey.glb, made mid-green like the frogs): their colours, by name.
export const APE = {
  chimp: { hue: 27, sat: 0.62, val: 0.66 }, golden: { hue: 43, sat: 0.95, val: 1.12 }, grey: { hue: 30, sat: 0.1, val: 0.82 },
  orange: { hue: 24, sat: 1.05, val: 1.1 }, pinky: { hue: 340, sat: 0.55, val: 1.15 }, red: { hue: 2, sat: 1, val: 0.95 },
  purple: { hue: 275, sat: 0.8, val: 0.95 }, slate: { hue: 220, sat: 0.25, val: 0.55 },
  aurora: { hue: 24, sat: 0.72, val: 0.42 }, speshul: { hue: 100, sat: 1.35, val: 1.25 },
};
// The graveyard's ghosts (models/gengar.glb, made mid-green too): Gengar himself, and the little ghosts.
export const GHOST = {
  gengar: { hue: 272, sat: 0.7, val: 1.02 }, white: { hue: 220, sat: 0.06, val: 1.4 }, blue: { hue: 196, sat: 0.38, val: 1.3 },
  grey: { hue: 230, sat: 0.12, val: 0.92 }, pink: { hue: 330, sat: 0.45, val: 1.3 },
};
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---- painting by place: for each texel of a model's texture, the point on the model it covers
const places = {};
export function texelPlaces(kind) {
  if (places[kind]) return places[kind];
  const M = MODELS[kind];
  return places[kind] = placesFor(M.geo, M.pixels.width, M.pixels.height);
}
// the same for any textured model: its geometry and its texture's size
export function placesFor(geo, W, H) {
  const pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv;
  const P = new Float32Array(W * H * 3), N = new Float32Array(W * H * 3), hit = new Uint8Array(W * H);
  const n = geo.index ? geo.index.count : pos.count, at = t => geo.index ? geo.index.getX(t) : t, U = [0, 0, 0], V = [0, 0, 0];
  for (let t = 0; t < n; t += 3) {
    const vi = [at(t), at(t + 1), at(t + 2)];
    for (let k = 0; k < 3; k++) { U[k] = uv.getX(vi[k]) * W - 0.5; V[k] = uv.getY(vi[k]) * H - 0.5; }
    const den = (V[1] - V[2]) * (U[0] - U[2]) + (U[2] - U[1]) * (V[0] - V[2]);
    if (Math.abs(den) < 1e-9) continue;
    const x0 = Math.max(0, Math.floor(Math.min(...U))), x1 = Math.min(W - 1, Math.ceil(Math.max(...U)));
    const y0 = Math.max(0, Math.floor(Math.min(...V))), y1 = Math.min(H - 1, Math.ceil(Math.max(...V)));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const a = ((V[1] - V[2]) * (x - U[2]) + (U[2] - U[1]) * (y - V[2])) / den;
      const b = ((V[2] - V[0]) * (x - U[2]) + (U[0] - U[2]) * (y - V[2])) / den, c = 1 - a - b;
      if (a < -0.02 || b < -0.02 || c < -0.02) continue;
      const i = y * W + x; hit[i] = 1;
      for (let k = 0; k < 3; k++) {
        P[i * 3 + k] = a * pos.getComponent(vi[0], k) + b * pos.getComponent(vi[1], k) + c * pos.getComponent(vi[2], k);
        if (nor) N[i * 3 + k] = a * nor.getComponent(vi[0], k) + b * nor.getComponent(vi[1], k) + c * nor.getComponent(vi[2], k);
      }
    }
  }
  return { W, H, P, N, hit };
}
// where a frog's eye is (on its +x side): the middle of the dark texels high on the front of its face,
// and how big it is. P, N: places (as above); px: the texture's pixels; ok(i): which texels count
export function findEye(P, N, px, W, H, ok, top) {
  let sx = 0, sy = 0, sz = 0, n = 0;
  const dark = i => { const o = i * 4; return Math.max(px[o], px[o + 1], px[o + 2]) < 50; };
  const want = i => ok(i) && dark(i) && P[i * 3] > 0.02 && P[i * 3 + 1] > top && N[i * 3 + 2] > 0.2;
  for (let i = 0; i < W * H; i++) if (want(i)) { sx += P[i * 3]; sy += P[i * 3 + 1]; sz += P[i * 3 + 2]; n++; }
  if (!n) return null;
  const c = [sx / n, sy / n, sz / n];
  let d2 = 0, m = 0;
  for (let i = 0; i < W * H; i++) if (want(i)) { const d = Math.hypot(P[i * 3] - c[0], P[i * 3 + 1] - c[1], P[i * 3 + 2] - c[2]); if (d < 0.2) { d2 += d * d; m++; } }
  return { at: c, r: Math.sqrt(2 * d2 / (m || 1)) };   // (a disc's radius, from how spread its texels are)
}
// A grubby bandage wrapped round a frog's head and over one eye, with a short strip crossed over it:
// returns paint(x, y, z) giving its colour there, or null off the bandage.
const vnoise = (x, y, z) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = x - X, v = y - Y, w = z - Z;
  const h = (a, b, c) => { let q = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1440662683); q = Math.imul(q ^ q >>> 13, 1274126177); return ((q ^ q >>> 16) >>> 0) / 4294967296; };
  const s = t => t * t * (3 - 2 * t), U = s(u), V = s(v), Wt = s(w), l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h(X, Y, Z), h(X + 1, Y, Z), U), l(h(X, Y + 1, Z), h(X + 1, Y + 1, Z), U), V),
           l(l(h(X, Y, Z + 1), h(X + 1, Y, Z + 1), U), l(h(X, Y + 1, Z + 1), h(X + 1, Y + 1, Z + 1), U), V), Wt);
};
export function bandagePaint(eye, o = {}) {
  const [ex, ey, ez] = eye.at, r = eye.r * (o.size || 1);
  const strip = (dx, dy) => {   // a slab through the eye, front to back, running (dx, dy) across the face
    const l = Math.hypot(dx, dy); dx /= l; dy /= l;
    return { d: [dx, dy, 0], n: [dy, -dx, 0] };
  };
  const main = strip(1, -(o.slope ?? 0.75)), cross = strip(1, 1);
  const cloth = [0.94, 0.91, 0.83], grime = [0.8, 0.74, 0.58];
  const band = (s, x, y, z, half) => {
    const qx = x - ex, qy = y - ey, qz = z - ez;
    const u = qx * s.d[0] + qy * s.d[1] + qz * s.d[2], v = qx * s.n[0] + qy * s.n[1] + qz * s.n[2];
    const ragged = half * (1 + 0.14 * (vnoise(u / r * 6, z / r * 3, 1) - 0.5));
    return Math.abs(v) < ragged ? { u: u / r, v: v / ragged } : null;
  };
  return (x, y, z) => {
    if (y < ey - 3.2 * r) return null;
    let b = band(cross, x, y, z, 0.62 * r), top = true;
    if (b && Math.abs(b.u) > 1.7) b = null;                          // the crossed strip is short, just over the eye
    if (!b) { b = band(main, x, y, z, 1.25 * r); top = false; }
    if (!b) return null;
    const g = vnoise(x / r * 1.3 + 7, y / r * 1.3, z / r * 1.3), fine = vnoise(x / r * 11, y / r * 11, z / r * 11);
    let c = cloth.map((a, k) => a + (grime[k] - a) * Math.max(0, Math.min(1, (g - 0.5) * 2)) * 0.45);
    // each turn of the wrap lies over the last: a soft shadow just under each turn's edge
    const lap = top ? 1 : (((b.u * 0.5 + b.v * 0.3) % 1.6 + 1.6) % 1.6) / 1.6;
    let k = top ? 1 : 0.86 + 0.14 * Math.min(1, lap * 4);
    if (Math.abs(b.v) > 0.87) k *= 0.82;                                   // the hems
    if ((((b.u - b.v * 0.5) * 5) % 1 + 1) % 1 < 0.1) k *= 0.96;            // a faint gauzy weave
    k *= 0.95 + fine * 0.07;
    return [c[0] * k, c[1] * k, c[2] * k];
  };
}

// colour: { hue (degrees), sat (multiplier), val (multiplier), bandage (true: wrap one eye) }, or null to keep the green.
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
  if (colour && colour.bandage) {   // painted by where each texel is on the frog, over the eye too
    const { P, N, hit } = texelPlaces(kind), W = src.width, H = src.height;
    const eye = findEye(P, N, a, W, H, i => hit[i], MODELS[kind].height * 0.5);
    const paint = eye && bandagePaint(eye, { size: colour.bandage });
    if (paint) for (let i = 0; i < W * H; i++) {
      if (!hit[i]) continue;
      const c = paint(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); if (!c) continue;
      b[i * 4] = c[0] * 255; b[i * 4 + 1] = c[1] * 255; b[i * 4 + 2] = c[2] * 255;
    }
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
