import { ACESFilmicToneMapping, Color, PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { prepareReflections } from './art/build';
import { Game } from './game';
import { ItemStore } from './items/store';
import { makeRng } from './rng';
import { fillChest } from './rummage/fill';
import { drawerName } from './rummage/rummage';
import { buildRoom } from './scene/room';
import { makeStats } from './stats';
import { RENDER } from './tuning';

const canvas = document.querySelector<HTMLCanvasElement>('#view')!;
const query = new URLSearchParams(location.search);

function tell(message: string) {
  const box = document.querySelector<HTMLElement>('#problem')!;
  box.textContent = message;
  box.hidden = false;
}

function start() {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = RENDER.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  prepareReflections(renderer);

  // A new chest every visit. The same seed always gives the same one, for chasing bugs.
  const seed = Number(query.get('seed')) || Math.floor(Math.random() * 1e9) + 1;
  const store = new ItemStore();
  fillChest(makeRng(seed)).forEach((contents, drawer) => {
    for (const { type, variation } of contents) {
      store.add(type, variation, { place: 'container', container: drawerName(drawer) });
    }
  });

  const scene = new Scene();
  scene.background = new Color('#d9cfb6');
  const room = buildRoom();
  scene.add(room.root);
  const camera = new PerspectiveCamera(RENDER.fovLandscape, 1, 0.05, 60);
  const game = new Game(canvas, camera, scene, room, store, seed);

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, RENDER.maxPixelRatio));
    renderer.setSize(width, height, false);
    game.resize();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  // Get every shader ready now, so opening the first drawer doesn't stutter.
  const drawings = game.rummage.drawings();
  scene.add(drawings);
  renderer.compile(scene, camera);
  scene.remove(drawings);

  canvas.addEventListener('webglcontextrestored', () => {
    scene.traverse((object) => {
      if ('shadow' in object) (object.shadow as { needsUpdate: boolean }).needsUpdate = true;
    });
  });

  const stats = makeStats(
    () =>
      `${canvas.width} x ${canvas.height}, ${renderer.info.render.calls} draws, ${renderer.info.render.triangles} triangles\nseed ${seed}`,
  );

  let last = 0;
  renderer.setAnimationLoop((now: number) => {
    // Coming back from another app must not feel like time passed.
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    game.step(dt);
    room.update(now / 1000);
    renderer.render(scene, camera);
    canvas.classList.add('ready');
    stats(now);
  });

  if (query.has('debug')) Object.assign(window, { game });
}

try {
  start();
} catch (error) {
  console.error(error);
  tell('This phone or browser couldn’t start the 3D view.');
}
