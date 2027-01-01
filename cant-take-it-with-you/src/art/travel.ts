/**
 * Takes the pictures for the drive between places, from the game's own van and hedges: art.html?travel=right, and the
 * others in `PICTURES`. `npm run travel-pictures` saves them all. Everything's seen from the side and a little above.
 */
import { ACESFilmicToneMapping, DirectionalLight, Group, HemisphereLight, type Object3D, OrthographicCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { makeRng } from '../rng';
import { WHEEL } from '../scene/bodywork';
import { box, matt, panel } from '../scene/kit';
import { hedge, tree, tufts } from '../scene/plants';
import { stuffs } from '../scene/stuffs';
import { SIDE_ON } from '../scene/travel';
import { buildVan } from '../scene/van';
import { HAZE } from '../tuning';
import { YARD } from '../house/plan';
import { prepareReflections } from './build';

type Picture = {
  /** Metres across, metres up, and how far below the ground the bottom of it is. */
  readonly size: readonly [wide: number, tall: number];
  readonly below: number;
  /** Pixels to a metre. */
  readonly fine: number;
  /** It goes round and round, so everything in it has to start again exactly that many metres along. */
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
  root.position.x = -way * SIDE_ON.back;
  group.add(root);
  return group;
};
/** How much more there is past each end, in metres, so that shadows and branches from there come into it. */
const more = 8;
/** The same things again, before and after. */
function round(wide: number, ...things: readonly Object3D[]): Group {
  const group = new Group();
  for (const off of [-wide, 0, wide]) {
    for (const thing of things) {
      const copy = thing.clone();
      copy.position.x += off;
      group.add(copy);
    }
  }
  return group;
}
/** Trees along a line, as far apart as `gap` says, none of them too near where it starts again. */
function row(wide: number, gap: () => number, make: (x: number, i: number) => Object3D): Object3D[] {
  const out: Object3D[] = [];
  for (let x = gap() / 2, i = 0; x < wide - 0.9; x += gap(), i++) out.push(make(x, i));
  return out;
}

const PICTURES: Readonly<Record<string, Picture>> = {
  right: { size: [SIDE_ON.wide, SIDE_ON.tall], below: SIDE_ON.below, fine: 176, make: van(1) },
  left: { size: [SIDE_ON.wide, SIDE_ON.tall], below: SIDE_ON.below, fine: 176, make: van(-1) },
  wheel: { size: [WHEEL.radius * 2, WHEEL.radius * 2], below: 0, fine: 176, cut: 'wheel', make: van(1) },
  road: {
    size: [24, 1.9], below: 0.55, fine: 72, loops: true,
    make: () => {
      const use = stuffs();
      const [wide, long] = [24, 24 + more * 2];
      const group = round(wide, tufts(rng, [[0, wide, -2.4, -2.02, 3200], [0, wide, 2.72, 3.3, 3000], [0, wide, -6, -2.4, 3000]]), ...[2, 6, 10, 14, 18, 22].map((x) => panel(1.9, 0.14, [x, 0.02 - ground, -0.05], 'up', matt('#aca692'))));
      group.position.y = -ground;
      group.add(panel(long, 9, [wide / 2, ground, -1.7], 'up', use.lawn), panel(long, 4.9, [wide / 2, ground + 0.01, 0.35], 'up', use.tarmac));
      return group;
    },
  },
  hedge: {
    size: [24.3, 7.4], below: 0.1, fine: 54, loops: true,
    make: () => {
      const wide = 24.3;
      const pole = matt('#6b5a48');
      const group = round(
        wide,
        ...([[6.2, 5.2], [14.5, 6.4], [17.6, 4.6]] as const).map(([x, tall]) => tree(x, -0.8, tall, Math.round(x * 100), false)),
        box([0.2, 7, 0.2], [10.4, 3.4, 0.7], pole),
        box([1.3, 0.1, 0.1], [10.4, 6.5, 0.7], pole),
      );
      group.add(hedge(-more, wide + more, -0.5, 0.5, 1.75, stuffs().green, { step: 0.16, loop: wide }));
      group.position.y = -ground;
      return group;
    },
  },
  trees: {
    size: [30.6, 8.4], below: 0.1, fine: 38, loops: true, haze: 0.42,
    make: () => {
      const wide = 30.6;
      const group = round(wide, ...row(wide, () => 1.5 + rng() * 1.9, (x, i) => tree(x, -rng() * 3, 4.6 + rng() * 3.6, 300 + i * 7, false)));
      group.add(hedge(-more, wide + more, -0.6, 0.4, 1.6, stuffs().green, { step: 0.3, loop: wide }));
      group.position.y = -ground;
      return group;
    },
  },
  far: {
    size: [60.3, 9], below: 0.1, fine: 15, loops: true, haze: 0.76,
    make: () => {
      const wide = 60.3;
      const group = round(wide, ...row(wide, () => 1.1 + rng() * 2.6, (x, i) => tree(x, -rng() * 8, 3.6 + rng() * 2.6 + Math.sin(((x * 2) / wide) * Math.PI * 2) * 1.9, 700 + i * 3, false)));
      group.add(hedge(-more, wide + more, -1, 1, 2.6, stuffs().green, { step: 0.6, loop: wide }));
      group.position.y = -ground;
      return group;
    },
  },
  near: {
    size: [19.8, 2.3], below: -0.2, fine: 46, loops: true, dark: 0.8,
    make: () => {
      const wide = 19.8;
      // Nobody has cut it for a while.
      const tops = ([[1.8, 1.5], [3, 1.1], [7.7, 1.7], [11.4, 1.2], [12.3, 1.6], [16.8, 1.3], [18.1, 1.1]] as const).map(([x, tall]) => {
        const top = tree(x, 0, tall, Math.round(x * 31), false);
        top.position.y += 1.5 - 0.64 * tall;
        return top;
      });
      const stalks = tufts(rng, [[0, wide, -0.3, 0.3, 420]]);
      stalks.scale.y = 3;
      stalks.position.y = 1.7;
      const group = round(wide, ...tops, stalks);
      group.add(hedge(-more, wide + more, -0.6, 0.6, 1.5, stuffs().green, { step: 0.12, loop: wide }));
      group.position.y = -ground;
      return group;
    },
  },
};

export function showTravel(name: string): void {
  const picture = PICTURES[name]!;
  const { size: [wide, tall], below, fine, loops, haze = 0, dark = 0, cut, make } = picture;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  // Twice the size, and then down, for smoother edges.
  const finer = 2;
  renderer.setSize(Math.round(wide * fine) * finer, Math.round(tall * fine) * finer, false);
  prepareReflections(renderer);
  const scene = new Scene();
  const sun = new DirectionalLight('#ffe0b0', 3.4);
  const middle = loops ? wide / 2 : 0;
  sun.position.set(middle - 6, 9, 8);
  sun.target.position.set(middle, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(4096);
  Object.assign(sun.shadow.camera, { left: -wide / 2 - 9, right: wide / 2 + 9, top: 16, bottom: -16, near: 0.1, far: 60 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(new HemisphereLight('#c9ced0', '#978774', 1.9), sun, sun.target);
  scene.add(make());
  const camera = new OrthographicCamera(-wide / 2, wide / 2, tall - below, -below, 0.1, 120);
  camera.position.set(middle, 0, 0).add(new Vector3(0, Math.sin(SIDE_ON.tilt), Math.cos(SIDE_ON.tilt)).multiplyScalar(40));
  camera.lookAt(middle, 0, 0);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  if (cut) {
    // Just the back wheel, which looks much like the front one, straight on and lit from in front, since it's going to be turning.
    const x = -SIDE_ON.back + WHEEL.at[0];
    camera.position.set(x, WHEEL.up, 40);
    camera.lookAt(x, WHEEL.up, 0);
    sun.position.set(x - 0.5, WHEEL.up + 1, 9);
    sun.target.position.set(x, WHEEL.up, 0);
    sun.intensity = 2;
    Object.assign(camera, { top: tall / 2, bottom: -tall / 2 });
    camera.updateMatrixWorld();
  }
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);

  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [Math.round(wide * fine), Math.round(tall * fine)];
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  if (cut) {
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, canvas.width / 2 - 1, 0, Math.PI * 2);
    ctx.clip();
  }
  ctx.drawImage(renderer.domElement, 0, 0, canvas.width * finer, canvas.height * finer, 0, 0, canvas.width, canvas.height);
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
