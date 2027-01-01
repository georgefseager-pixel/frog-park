/**
 * Takes the pictures for the drive between places, from the game's own van and hedges: art.html?travel=right, and the
 * others in `PICTURES`. `npm run travel-pictures` saves them all. Everything's seen from the side and a little above.
 */
import { ACESFilmicToneMapping, DirectionalLight, Group, HemisphereLight, MathUtils, OrthographicCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { makeRng } from '../rng';
import { WHEEL } from '../scene/bodywork';
import { box, matt, panel } from '../scene/kit';
import { hedge, tree, tufts } from '../scene/plants';
import { stuffs } from '../scene/stuffs';
import { buildVan } from '../scene/van';
import { HAZE } from '../tuning';
import { YARD } from '../house/plan';
import { prepareReflections } from './build';

const TILT = 10 * MathUtils.DEG2RAD;
type Picture = {
  /** Metres across, metres up, and how far below the ground the bottom of it is. */
  readonly size: readonly [wide: number, tall: number];
  readonly below: number;
  /** Pixels to a metre. */
  readonly fine: number;
  /** It goes round and round, so the ends have to match. */
  readonly loops?: boolean;
  /** Further off, more of the haze gets in. */
  readonly haze?: number;
  /** Close to, and dark against everything else. */
  readonly dark?: number;
  readonly cut?: 'wheel';
  readonly make: () => Group;
};

const rng = makeRng(77);
const ground = YARD.ground;
/** One that's driving off to the left or the right. */
const van = (way: 1 | -1) => () => {
  const group = new Group();
  const { root } = buildVan();
  root.rotation.y = -way * (Math.PI / 2);
  root.position.x = -way * 2.45;
  group.add(root);
  return group;
};
const overlap = 2.5;

const PICTURES: Readonly<Record<string, Picture>> = {
  right: { size: [5.7, 3.1], below: 0.5, fine: 176, make: van(1) },
  left: { size: [5.7, 3.1], below: 0.5, fine: 176, make: van(-1) },
  wheel: { size: [WHEEL.radius * 2, WHEEL.radius * 2], below: 0, fine: 176, cut: 'wheel', make: van(1) },
  road: {
    size: [16, 1.9], below: 0.55, fine: 72, loops: true,
    make: () => {
      const [group, use] = [new Group(), stuffs()];
      const wide = 16 + overlap + 4;
      group.add(panel(wide, 9, [wide / 2 - 2, 0, -1.7], 'up', use.lawn), panel(wide, 4.9, [wide / 2 - 2, 0.01, 0.35], 'up', use.tarmac));
      for (const x of [2, 6, 10, 14, 18]) group.add(panel(1.9, 0.14, [x, 0.02, -0.05], 'up', matt('#aca692')));
      const grass = tufts(rng, [[-2, wide, -2.4, -2.02, 2600], [-2, wide, 2.72, 3.3, 2400], [-2, wide, -6, -2.4, 2400]]);
      grass.position.y = -ground;
      group.add(grass);
      return group;
    },
  },
  hedge: {
    size: [24, 7.4], below: 0.1, fine: 54, loops: true,
    make: () => {
      const [group, use] = [new Group(), stuffs()];
      group.add(hedge(-3, 24 + overlap + 3, -0.5, 0.5, 1.75, 4, use.green, 0.16));
      for (const [x, tall] of [[6.2, 5.2], [14.5, 6.4], [17.6, 4.6]] as const) group.add(tree(x, -0.8, tall, Math.round(x * 100), false));
      const pole = matt('#6b5a48');
      group.add(box([0.2, 7, 0.2], [10.4, 3.4, 0.7], pole), box([1.3, 0.1, 0.1], [10.4, 6.5, 0.7], pole));
      group.position.y = -ground;
      return group;
    },
  },
  trees: {
    size: [30, 8.4], below: 0.1, fine: 38, loops: true, haze: 0.42,
    make: () => {
      const group = new Group();
      for (let x = -3, i = 0; x < 30 + overlap + 3; x += 1.5 + rng() * 1.9, i++) group.add(tree(x, -rng() * 3, 4.6 + rng() * 3.6, 300 + i * 7, false));
      group.add(hedge(-4, 30 + overlap + 4, -0.6, 0.4, 1.6, 5, stuffs().green, 0.3));
      group.position.y = -ground;
      return group;
    },
  },
  far: {
    size: [60, 9], below: 0.1, fine: 15, loops: true, haze: 0.76,
    make: () => {
      const group = new Group();
      for (let x = -4, i = 0; x < 60 + overlap + 4; x += 1.1 + rng() * 2.6, i++) group.add(tree(x, -rng() * 8, 3.6 + rng() * 2.6 + Math.sin(x * 0.21) * 1.9, 700 + i * 3, false));
      group.add(hedge(-4, 60 + overlap + 4, -1, 1, 2.6, 2, stuffs().green, 0.6));
      group.position.y = -ground;
      return group;
    },
  },
  near: {
    size: [20, 2.3], below: -0.2, fine: 46, loops: true, dark: 0.8,
    make: () => {
      const [group, use] = [new Group(), stuffs()];
      group.add(hedge(-3, 20 + overlap + 3, -0.6, 0.6, 1.5, 2, use.green, 0.12));
      // Nobody has cut it for a while.
      for (const [x, tall] of [[1.8, 1.5], [3, 1.1], [7.7, 1.7], [11.4, 1.2], [12.3, 1.6], [16.8, 1.3], [18.1, 1.1]] as const) {
        const top = tree(x, 0, tall, Math.round(x * 31), false);
        top.position.y += 1.5 - 0.64 * tall;
        group.add(top);
      }
      const stalks = tufts(rng, [[-2, 24, -0.3, 0.3, 500]]);
      stalks.scale.y = 3;
      stalks.position.y = 1.7;
      group.add(stalks);
      group.position.y = -ground;
      return group;
    },
  },
};

export function showTravel(name: string): void {
  const picture = PICTURES[name]!;
  const { size: [wide, tall], below, fine, loops, haze = 0, dark = 0, cut, make } = picture;
  const across = wide + (loops ? overlap : 0);
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  // Twice the size, and then down, for smoother edges.
  const more = 2;
  renderer.setSize(Math.round(across * fine * more), Math.round(tall * fine * more), false);
  prepareReflections(renderer);
  const scene = new Scene();
  const sun = new DirectionalLight('#ffe0b0', 3.4);
  sun.position.set(-6, 9, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(4096);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 0.1, far: 60 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(new HemisphereLight('#c9ced0', '#978774', 1.9), sun);
  scene.add(make());
  const camera = new OrthographicCamera(-across / 2, across / 2, tall - below, -below, 0.1, 120);
  const middle = loops ? across / 2 : 0;
  camera.position.set(middle, 0, 0).add(new Vector3(0, Math.sin(TILT), Math.cos(TILT)).multiplyScalar(40));
  camera.lookAt(middle, 0, 0);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  if (cut) {
    // Just the back wheel, which looks much like the front one.
    const at = new Vector3(-2.45 + WHEEL.at[0], WHEEL.up, 1.05).project(camera);
    const [x, y] = [(at.x * across) / 2, ((at.y + 1) / 2) * tall - below];
    Object.assign(camera, { left: x - wide / 2, right: x + wide / 2, top: y + tall / 2, bottom: y - tall / 2 });
  }
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);

  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [Math.round(wide * fine), Math.round(tall * fine)];
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  const drawn = renderer.domElement;
  if (cut) {
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, canvas.width / 2 - 1, 0, Math.PI * 2);
    ctx.clip();
  }
  const lap = loops ? Math.round(overlap * fine) : 0;
  ctx.drawImage(drawn, 0, 0, canvas.width * more, canvas.height * more, 0, 0, canvas.width, canvas.height);
  if (lap) {
    // The bit past the end fades into the beginning, so that going round again can't be seen.
    const end = document.createElement('canvas');
    [end.width, end.height] = [lap, canvas.height];
    const soft = end.getContext('2d')!;
    const fade = (from: number, to: number) => {
      const ramp = soft.createLinearGradient(0, 0, lap, 0);
      ramp.addColorStop(0, `rgba(0,0,0,${from})`);
      ramp.addColorStop(1, `rgba(0,0,0,${to})`);
      soft.globalCompositeOperation = 'destination-in';
      soft.fillStyle = ramp;
      soft.fillRect(0, 0, lap, canvas.height);
      soft.globalCompositeOperation = 'source-over';
    };
    soft.drawImage(canvas, 0, 0, lap, canvas.height, 0, 0, lap, canvas.height);
    fade(0, 1);
    ctx.clearRect(0, 0, lap, canvas.height);
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(end, 0, 0);
    soft.clearRect(0, 0, lap, canvas.height);
    soft.drawImage(drawn, canvas.width * more, 0, lap * more, canvas.height * more, 0, 0, lap, canvas.height);
    fade(1, 0);
    ctx.drawImage(end, 0, 0);
  }
  ctx.globalCompositeOperation = 'source-atop';
  for (const [colour, share] of [[HAZE.colour, haze], ['#14160e', dark]] as const) {
    ctx.globalAlpha = share;
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  canvas.id = 'picture';
  document.body.replaceChildren(canvas);
  document.body.style.background = '#c9b';
  document.title = 'ready';
}
