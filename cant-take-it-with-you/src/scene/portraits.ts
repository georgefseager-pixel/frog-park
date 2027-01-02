/** Pictures of things, one each, for anything that's printed with what there is to find. */
import { Color, DirectionalLight, Group, HemisphereLight, Mesh, OrthographicCamera, Quaternion, Euler, Scene, SRGBColorSpace, Vector3, type WebGLRenderer, WebGLRenderTarget } from 'three';
import { restingPose, solidOf } from '../art/shapes';
import { restsOf, type TypeKey } from '../items/catalogue';

const ACROSS = 4;

/** Each a square this many pixels across, with nothing behind it. `facing` is how far it's tipped towards you, and turned. */
export function portraits(renderer: WebGLRenderer, things: readonly { readonly type: TypeKey; readonly variation: number }[], size: number, facing: (type: TypeKey) => readonly [x: number, y: number] = () => [0.2, -0.42]): HTMLCanvasElement[] {
  const rows = Math.ceil(things.length / ACROSS);
  const scene = new Scene();
  const sun = new DirectionalLight('#fff2dc', 3.1);
  sun.position.set(-2, 3, 4);
  scene.add(new HemisphereLight('#f4f0e6', '#9a8c74', 2.1), sun);
  things.forEach(({ type, variation }, i) => {
    const { turn, offset, low, high } = restingPose(type, variation, 0);
    const model = new Group();
    for (const { geometry, material } of solidOf(type, variation, restsOf(type)[0]!.model).meshes) {
      const mesh = new Mesh(geometry, material);
      mesh.quaternion.copy(turn);
      mesh.position.copy(offset);
      model.add(mesh);
    }
    const middle = low.clone().add(high).multiplyScalar(0.5);
    const turned = new Quaternion().setFromEuler(new Euler(...facing(type), 0));
    // However it's turned, all of it has to fit in its square, or its corners turn up in the one above.
    const half = high.clone().sub(low).multiplyScalar(0.5);
    const reach = new Vector3();
    for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) reach.max(new Vector3(half.x * x, half.y * y, half.z).applyQuaternion(turned)).max(new Vector3(half.x * x, half.y * y, half.z).applyQuaternion(turned).negate());
    const big = Math.max(high.x - low.x, high.y - low.y, (high.z - low.z) * 0.8, Math.max(reach.x, reach.y) * 2 * 0.83);
    const stood = new Group();
    model.position.copy(middle).negate();
    stood.add(model);
    stood.quaternion.copy(turned);
    stood.scale.setScalar(0.8 / big);
    stood.position.set((i % ACROSS) + 0.5, rows - Math.floor(i / ACROSS) - 0.5, 0);
    scene.add(stood);
  });
  const camera = new OrthographicCamera(0, ACROSS, rows, 0, -2, 2);
  const [wide, tall] = [ACROSS * size, rows * size];
  const target = new WebGLRenderTarget(wide, tall, { colorSpace: SRGBColorSpace, internalFormat: 'RGBA8', samples: 4 });
  // The colours the screen has. See the van's mirror.
  Object.assign(target, { isXRRenderTarget: true });
  const was = { colour: renderer.getClearColor(new Color()), alpha: renderer.getClearAlpha(), target: renderer.getRenderTarget() };
  renderer.setClearColor('#8a8069', 0);
  renderer.setRenderTarget(target);
  renderer.clear();
  renderer.render(scene, camera);
  const pixels = new Uint8Array(wide * tall * 4);
  renderer.readRenderTargetPixels(target, 0, 0, wide, tall, pixels);
  renderer.setRenderTarget(was.target);
  renderer.setClearColor(was.colour, was.alpha);
  target.dispose();
  sun.dispose();
  return things.map((_, i) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    const picture = ctx.createImageData(size, size);
    const [left, top] = [(i % ACROSS) * size, Math.floor(i / ACROSS) * size];
    for (let y = 0; y < size; y++) {
      // It comes back bottom row first.
      const from = ((tall - 1 - top - y) * wide + left) * 4;
      picture.data.set(pixels.subarray(from, from + size * 4), y * size * 4);
    }
    ctx.putImageData(picture, 0, 0);
    return canvas;
  });
}
