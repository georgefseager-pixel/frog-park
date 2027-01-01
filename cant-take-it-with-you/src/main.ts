import { ACESFilmicToneMapping, Color, Fog, Group, PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { prepareReflections } from './art/build';
import { Game } from './game';
import { Journey } from './journey';
import { showNight } from './life/rundown';
import { forget, homeFromText, Keeper, readHome, type Home, type Shelf } from './save';
import { buildHouse } from './scene/house';
import { paintedLight } from './scene/yard';
import { fillScreen, screenTrouble } from './screen';
import { Sound } from './sound';
import { makeStats } from './stats';
import { CUT_SECONDS, HAZE, LAST, RENDER } from './tuning';
import testHome from './world/test-home.json?url';
import { watchForUpdates } from './update';

const canvas = document.querySelector<HTMLCanvasElement>('#view')!;
fillScreen();
const query = new URLSearchParams(location.search);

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

/** Finds the home to open. `?test=500`, `?seed=7` and `?street` are for trying things out, and never touch a saved home. */
async function findHome(): Promise<Start> {
  if (query.has('test')) {
    const home = homeFromText(await (await fetch(testHome)).text());
    return { home, shelf: null, note: 'Test home. Nothing here is saved.' };
  }
  if (query.has('seed') || query.has('street')) return { home: null, shelf: null, note: 'Test home. Nothing here is saved.' };
  const shelf = storage();
  if (!shelf) return { home: null, shelf, note: 'This browser won’t let the game save.' };
  if (query.has('new')) {
    history.replaceState(null, '', location.pathname);
    if (confirm('Throw away your home and start again? This can’t be undone.')) forget(shelf);
  }
  try {
    const home = readHome(shelf);
    // From before there was anywhere to go: a home that came with everything in it.
    if (home && !home.site && confirm('Homes now start empty, for you to fill. Throw this one away and start with an empty one? Cancel keeps it.')) {
      forget(shelf);
      return { home: null, shelf, note: null };
    }
    return { home, shelf, note: null };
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

  const scene = new Scene();
  const haze = new Color(HAZE.colour);
  const background = haze.clone();
  scene.background = background;
  const fog = (scene.fog = new Fog(HAZE.colour, HAZE.near, HAZE.far));
  /** What's past the walls, when you're looking down over the tops of them. */
  const dark = new Color('#14110e');
  const front = new Group();
  scene.add(front);
  const camera = new PerspectiveCamera(RENDER.fovLandscape, 1, 0.05, RENDER.sight);

  const seed = Number(query.get('seed')) || Math.floor(Math.random() * 1e9) + 1;
  const journey = home ? Journey.from(home) : Journey.begin(seed);
  if (query.has('street') && !home) journey.leave(journey.arrive(rapier));

  const sound = new Sound();
  let painted: (tint: Color) => void = () => {};

  /** Puts up the place you're in, with you in it. */
  const arrive = (): Game => {
    const world = journey.arrive(rapier);
    const house = buildHouse(world.plan);
    painted = paintedLight(house.root);
    const here = new Game(
      canvas,
      camera,
      scene,
      front,
      house,
      world,
      journey,
      {
        changed: () => keeper?.touch(),
        walked: () => keeper?.touchPerson(),
        saveNow: () => keeper?.now(),
        drive,
        park: () => cutTo(async () => {
          game.putVanAway();
          sound.engine(null, 0);
          keeper?.write();
          // Long enough to hear it stop.
          await wait(0.5);
        }),
        sleep: () =>
          cutTo(() => {
            const night = game.night();
            // Written down before it's read out, so closing the game now can't undo it.
            keeper?.write();
            return showNight(night);
          }),
        died: () => {
          // At once, so that closing the game now changes nothing.
          keeper?.stop();
          if (shelf) forget(shelf);
        },
        gone: () => void lastLook(),
        calm: query.has('calm'),
      },
      sound,
    );
    // Get every shader ready now, so opening the first drawer doesn't stutter.
    here.view.update(camera, canvas.clientHeight || 1, { seen: null, region: 0 });
    const drawings = here.rummage.drawings(journey.oneOfEach());
    scene.add(drawings);
    renderer.compile(scene, camera);
    scene.remove(drawings);
    return here;
  };

  const cut = document.querySelector<HTMLElement>('#cut')!;
  const wait = (seconds: number) => new Promise<void>((done) => setTimeout(done, seconds * 1000));
  /** Long enough for a picture to have been drawn. */
  const drawn = () => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
  let cutting = false;
  /** Nothing happens while it goes dark: you're in the van by then, or in bed. */
  let still = false;
  /** Goes dark, changes everything, and comes back, once anything there was to read has been read. */
  const cutTo = (change: () => Promise<void> | void) => {
    if (cutting) return;
    cutting = still = true;
    cut.classList.add('shut');
    void (async () => {
      await wait(CUT_SECONDS);
      try {
        await change();
      } finally {
        // Whatever happens, never left in the dark.
        still = false;
        await drawn();
        cut.classList.remove('shut');
        cutting = false;
      }
    })();
  };
  const drive = () => {
    cutTo(() => {
      // All in one go, so there's never a moment when half of it could be saved.
      game.interrupt();
      const { world } = game;
      journey.leave(world);
      game.free();
      game = arrive();
      resize();
      keeper?.write();
    });
  };

  /** One slow, silent look round, and then it's over. By now there's nothing left to save. */
  const lastLook = async () => {
    cutting = true;
    document.body.classList.add('over');
    cut.classList.add('shut');
    await wait(LAST.dark);
    sound.hush(true);
    if (journey.site === 'street') {
      game.interrupt();
      journey.leave(game.world);
      game.free();
      game = arrive();
      resize();
    }
    const views = game.lookBack();
    for (let i = 0; i < views; i++) {
      game.lookFrom(i);
      await drawn();
      await wait(0.5);
      cut.classList.remove('shut');
      await wait(LAST.look);
      cut.classList.add('shut');
      await wait(LAST.dark);
    }
    const title = document.querySelector<HTMLElement>('#title')!;
    title.hidden = false;
    renderer.setAnimationLoop(null);
    await wait(4);
    title.addEventListener('click', () => location.reload(), { once: true });
  };

  const keeper: Keeper | null =
    shelf && new Keeper(
      shelf,
      {
        main: () => journey.save(game.world, game.person, game.zombies),
        lately: () => journey.lately(game.person, game.zombies),
        shapes: journey.shapes,
        heaps: journey.heaps,
      },
      home,
    );
  let game = arrive();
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

  // A long press is never for picking out words.
  for (const grab of ['selectstart', 'dragstart'] as const) document.addEventListener(grab, (event) => event.preventDefault());

  // Nothing moves while you're away, and with anyone about you say when it starts again.
  const cover = document.querySelector<HTMLElement>('#pause')!;
  const [menu, sure] = [cover.querySelector<HTMLElement>('.menu')!, cover.querySelector<HTMLElement>('.sure')!];
  // With nothing being saved there's nothing to reset, and a saved home left alone stays that way.
  cover.querySelector<HTMLElement>('.reset')!.hidden = !shelf;
  let paused = false;
  const over = () => document.body.classList.contains('over');
  const alone = () => journey.site === 'home' && !game.zombies.length;
  /** When what's on the cover last changed. */
  let since = 0;
  /** Shows the way back into the game, or asks whether you're sure about never going back. */
  const ask = (asking: boolean) => {
    since = performance.now();
    menu.hidden = asking;
    sure.hidden = !asking;
  };
  /** `asked` is when the button was pressed. Otherwise you've only looked away, which at home is nothing to come back to. */
  const pause = (asked = false) => {
    if (paused || over()) return;
    if (asked && cutting) return;
    sound.hush(true);
    if (alone() && !asked) return;
    paused = true;
    ask(false);
    game.interrupt();
    keeper?.write();
    cover.hidden = false;
    cover.querySelector('.trouble')!.textContent = screenTrouble();
    document.body.classList.add('paused');
  };
  const carryOn = () => {
    paused = false;
    cover.hidden = true;
    document.body.classList.remove('paused');
    sound.hush(false);
  };
  const listen = () => {
    if (!paused && !over()) sound.hush(false);
  };
  const reset = () => {
    if (!shelf) return;
    // Nothing may be written on the way out, or it would all come back.
    keeper?.stop();
    forget(shelf);
    location.reload();
  };
  cover.addEventListener('click', ({ target }) => {
    // The same tap that stopped it mustn't start it again, and nobody throws a home away by tapping twice.
    if (performance.now() - since < 350) return;
    const button = (target as Element).closest('button')?.className;
    if (!sure.hidden) {
      if (button === 'keep') ask(false);
      else if (button === 'lose') reset();
    } else if (button === 'reset') ask(true);
    else carryOn();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else listen();
  });
  window.addEventListener('blur', () => pause());
  document.querySelector('#stop')!.addEventListener('pointerdown', () => pause(true));
  window.addEventListener('keydown', ({ key }) => key === 'Escape' && pause(true));
  for (const heard of ['focus', 'pointerdown', 'pointerup', 'click'] as const) window.addEventListener(heard, listen, { capture: true });
  if (home && !alone()) pause();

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

  canvas.addEventListener('webglcontextrestored', () => {
    scene.traverse((object) => {
      if ('shadow' in object) (object.shadow as { needsUpdate: boolean }).needsUpdate = true;
    });
  });

  const stats = makeStats(
    () =>
      `${canvas.width} x ${canvas.height}, ${renderer.info.render.calls} draws, ${renderer.info.render.triangles} triangles\n${game.view.count} things, seed ${journey.seed}, trips ${journey.trips}`,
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
    if (!paused && !still) {
      game.step(dt);
      keeper?.step(dt);
    }
    const { house, view } = game;
    const { sky, share } = game.light;
    house.update(now / 1000, sky.dust * share);
    painted(sky.tint);
    background.copy(haze).multiply(sky.tint);
    fog.color.copy(background);
    game.reflect((cab) => cab.reflect(renderer, scene));
    if (game.lookingDown) scene.background = dark;
    renderer.render(scene, camera);
    game.drawOnTop(() => {
      // The room again without the room: just the drawer and the backpack, over everything.
      scene.background = null;
      house.root.visible = view.root.visible = false;
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(scene, camera);
      renderer.autoClear = true;
      house.root.visible = view.root.visible = true;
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
  if (query.has('debug')) Object.defineProperties(window, { game: { get: () => game }, renderer: { value: renderer }, keeper: { value: keeper }, journey: { value: journey }, scene: { value: scene } });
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
