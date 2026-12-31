import { ACESFilmicToneMapping, Color, Group, PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { prepareReflections } from './art/build';
import { Game } from './game';
import { DRAWER_KEYS } from './items/catalogue';
import { ItemStore } from './items/store';
import { makeRng } from './rng';
import { forget, homeFromText, Keeper, readHome, type Heap, type Home, type Person, type Shelf } from './save';
import { buildHouse } from './scene/house';
import { makeStats } from './stats';
import { RENDER } from './tuning';
import testHome from './world/test-home.json?url';
import { watchForUpdates } from './update';
import { furnish } from './world/starter';
import { World } from './world/world';

const canvas = document.querySelector<HTMLCanvasElement>('#view')!;
const query = new URLSearchParams(location.search);
/** Just inside the bedroom, looking at the chest. */
const FIRST: Person = { x: 0.35, z: 1.75, yaw: 0.62, pitch: -0.2 };

function tell(message: string, seconds = 0) {
  const note = document.querySelector<HTMLElement>(seconds ? '#note' : '#problem')!;
  note.textContent = message;
  note.hidden = false;
  if (seconds) setTimeout(() => (note.hidden = true), seconds * 1000);
}

/** Some browsers refuse storage altogether, such as in private windows. */
function storage(): Shelf | null {
  try {
    localStorage.getItem('cant-take-it-with-you/save');
    return localStorage;
  } catch {
    return null;
  }
}

type Start = { readonly home: Home | null; readonly shelf: Shelf | null; readonly note: string | null };

/** Finds the home to open. `?test=500` and `?seed=7` are for trying things out, and never touch a saved home. */
async function findHome(): Promise<Start> {
  if (query.has('test')) {
    const home = homeFromText(await (await fetch(testHome)).text());
    return { home, shelf: null, note: 'Test home. Nothing here is saved.' };
  }
  if (query.has('seed')) return { home: null, shelf: null, note: 'Test home. Nothing here is saved.' };
  const shelf = storage();
  if (!shelf) return { home: null, shelf, note: 'This browser won’t let the game save.' };
  if (query.has('new')) {
    history.replaceState(null, '', location.pathname);
    if (confirm('Throw away your home and start again? This can’t be undone.')) forget(shelf);
  }
  try {
    return { home: readHome(shelf), shelf, note: null };
  } catch (error) {
    console.error(error);
    if (confirm('Your saved home can’t be opened by this version. Throw it away and start again?')) {
      forget(shelf);
      return { home: null, shelf, note: null };
    }
    return { home: null, shelf: null, note: 'Your old home has been kept. This one isn’t being saved.' };
  }
}

async function start() {
  const [{ default: rapier }, { home, shelf, note }] = await Promise.all([import('@dimforge/rapier3d-compat'), findHome()]);
  await rapier.init();

  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = RENDER.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.info.autoReset = false;
  prepareReflections(renderer);

  const seed = home?.seed ?? (Number(query.get('seed')) || Math.floor(Math.random() * 1e9) + 1);
  const world = new World(rapier, home ? ItemStore.load(home.store) : new ItemStore(), home?.shapes);
  if (home) world.letFall(home.falling);
  else furnish(world, makeRng(seed));

  const scene = new Scene();
  const background = new Color('#d9cfb6');
  scene.background = background;
  /** What's past the walls, when you're looking down over the tops of them. */
  const dark = new Color('#14110e');
  const house = buildHouse();
  const front = new Group();
  scene.add(house.root, house.lights, front);
  const camera = new PerspectiveCamera(RENDER.fovLandscape, 1, 0.05, 60);

  const heaps: ReadonlyMap<string, Heap> = home?.heaps ?? new Map();
  const keeper: Keeper | null =
    shelf &&
    new Keeper(
      shelf,
      {
        main: () => ({ seed, person: game.person, store: world.store.save(), falling: world.falling() }),
        shapes: world.shapes,
        heap: (container) => game.rummage.heapOf(container),
      },
      home?.shapes,
    );
  const game: Game = new Game(canvas, camera, scene, front, house, world, seed, heaps, home?.person ?? FIRST, {
    heapChanged: (container) => keeper?.touchHeap(container),
    changed: () => keeper?.touch(),
  });
  if (keeper) {
    keeper.onTrouble = (trouble) => {
      if (trouble) tell('This phone has no room left to save your home.', 6);
    };
    keeper.touch();
    // Leaving is when it matters most, and there's no telling whether there'll be another chance.
    const leaving = () => {
      game.interrupt();
      keeper.write();
    };
    document.addEventListener('visibilitychange', () => document.hidden && leaving());
    window.addEventListener('pagehide', leaving);
  }

  let scale = 1;
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, RENDER.maxPixelRatio) * scale);
    renderer.setSize(width, height, false);
    game.resize();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  // Get every shader ready now, so opening the first drawer doesn't stutter.
  game.view.update(camera, canvas.clientHeight);
  const drawings = game.rummage.drawings(
    world.store.all().filter(({ type, location }, i, all) => location.place === 'container' && DRAWER_KEYS.includes(type as never) && all.findIndex((other) => other.type === type) === i).map(({ id }) => id),
  );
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
      `${canvas.width} x ${canvas.height}, ${renderer.info.render.calls} draws, ${renderer.info.render.triangles} triangles\n${game.view.count} things, seed ${seed}`,
  );

  const pace = makePace((next) => {
    scale = next;
    resize();
  });

  let last = 0;
  renderer.setAnimationLoop((now: number) => {
    // Coming back from another app must not feel like time passed.
    const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05);
    pace(now - last);
    last = now;
    renderer.info.reset();
    game.step(dt);
    keeper?.step(dt);
    house.update(now / 1000);
    if (game.lookingDown) scene.background = dark;
    renderer.render(scene, camera);
    game.drawOnTop(() => {
      // The room again without the room: just the drawer and the backpack, over everything.
      scene.background = null;
      house.root.visible = game.view.root.visible = false;
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(scene, camera);
      renderer.autoClear = true;
      house.root.visible = game.view.root.visible = true;
      scene.background = background;
    });
    canvas.classList.add('ready');
    stats(now);
  });

  if (note) tell(note, 5);
  if (import.meta.env.PROD) {
    watchForUpdates(() => {
      game.interrupt();
      keeper?.write();
    });
  }
  if (query.has('debug')) Object.assign(window, { game, renderer, keeper });
}

/** Watches the frame rate, and asks for a coarser picture if the phone can't keep up. */
function makePace(change: (scale: number) => void): (milliseconds: number) => void {
  let scale = 1;
  let frames = 0;
  let time = 0;
  let settling = 3;
  return (milliseconds) => {
    // Long gaps are other apps or a tab in the background, not slow drawing.
    if (milliseconds > 250) return;
    frames++;
    time += milliseconds;
    if (time < 1000) return;
    const fps = (frames * 1000) / time;
    frames = time = 0;
    if (settling-- > 0) return;
    if (fps >= RENDER.steadyFps || scale <= RENDER.lowestScale) return;
    scale = Math.max(RENDER.lowestScale, scale * 0.86);
    settling = 1;
    change(scale);
  };
}

start().catch((error: unknown) => {
  console.error(error);
  tell('This phone or browser couldn’t start the 3D view.');
});
