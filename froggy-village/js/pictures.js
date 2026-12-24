// Little pictures of the buildings for the menus, taken of the very same models that stand in
// the town. Each is drawn once, the first time a menu asks for it, by a small renderer of its
// own that is thrown away again when it has been idle for a while.
import * as THREE from '../lib/three.module.min.js';
import { portraitOf } from './buildings.js';

const SIZE = 168;
const done = new Map();
let studio = null, tidy = 0;

function open() {
  const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  gl.setSize(SIZE, SIZE, false);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xa9cf98, 1.9));
  const sun = new THREE.DirectionalLight(0xfff3d8, 2.3);
  sun.position.set(-0.6, 1, 0.75);
  scene.add(sun);
  // A soft round shadow, so that nothing floats.
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'), fade = g.createRadialGradient(32, 32, 4, 32, 32, 32);
  fade.addColorStop(0, 'rgba(50, 80, 50, 0.42)');
  fade.addColorStop(0.6, 'rgba(50, 80, 50, 0.26)');
  fade.addColorStop(1, 'rgba(50, 80, 50, 0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 64, 64);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  shade.position.y = 0.3;
  scene.add(shade);
  const mats = [new THREE.MeshLambertMaterial({ vertexColors: true }), new THREE.MeshLambertMaterial({ color: 0xbfe6f2, emissive: 0x39606c })];
  return { gl, scene, shade, mats, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, -2000, 2000) };
}
function close() {
  if (!studio) return;
  studio.gl.dispose();
  studio.gl.forceContextLoss();
  studio = null;
}

// The picture of a kind of building, as something an <img> can show. '' if none can be drawn.
export function picture(kind) {
  if (done.has(kind)) return done.get(kind);
  let url = '';
  try {
    studio ||= open();
    const { gl, scene, shade, mats, cam } = studio;
    const model = new THREE.Group();
    for (const { geo, at } of portraitOf(kind)) {
      const m = new THREE.Mesh(geo, mats);
      if (at) m.position.set(...at);
      model.add(m);
    }
    scene.add(model);
    const size = new THREE.Box3().setFromObject(model);
    shade.scale.set((size.max.x - size.min.x) * 1.16, 1, (size.max.z - size.min.z) * 1.2);
    // Looking down from the front and a little to the side: just far enough off to fit it all in.
    cam.position.set(0, 0, 0);
    cam.rotation.set(0, 0, 0);
    cam.lookAt(-0.42, -0.62, -1);
    cam.updateMatrixWorld();
    const eye = cam.matrixWorld.clone().invert(), v = new THREE.Vector3();
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const mesh of model.children) {
      const p = mesh.geometry.attributes.position;
      for (let i = 0; i < p.count; i += 2) {
        v.fromBufferAttribute(p, i).add(mesh.position).applyMatrix4(eye);
        x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
      }
    }
    const r = Math.max(x1 - x0, y1 - y0) * 0.54, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    Object.assign(cam, { left: cx - r, right: cx + r, top: cy + r, bottom: cy - r });
    cam.updateProjectionMatrix();
    gl.render(scene, cam);
    url = gl.domElement.toDataURL('image/png');
    scene.remove(model);
  } catch { /* the menus do without */ }
  done.set(kind, url);
  clearTimeout(tidy);
  tidy = setTimeout(close, 12000);
  return url;
}

// Draws one picture that is still missing, out of these kinds, in a quiet moment. False when there are none.
export function pictureAhead(kinds) {
  const kind = kinds.find((k) => !done.has(k));
  if (kind) picture(kind);
  return !!kind;
}
