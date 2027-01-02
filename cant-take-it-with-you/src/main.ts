import { ACESFilmicToneMapping, BackSide, Color, Fog, Group, type Light, type LightShadow, Mesh, MeshBasicMaterial, type Object3D, PCFShadowMap, PerspectiveCamera, Scene, SphereGeometry, Vector4, WebGLRenderer } from 'three';
import { prepareReflections } from './art/build';
import { preparePictures } from './art/paint';
import { forgetAjar, forgetLooks } from './art/shapes';
import { sendOff } from './art/slim';
import { Game } from './game';
import type { Region } from './house/plan';
import { typeOf } from './items/catalogue';
import { Journey } from './journey';
import { Strain } from './lean';
import { choose } from './life/chooser';
import { wants } from './life/evening';
import { clockWords } from './life/gauges';
import { Household } from './life/comfort';
import { showAtlas } from './life/atlas';
import { playCards } from './life/cards';
import { showGuide } from './life/guide';
import { facingOf } from './life/self';
import { showNight } from './life/rundown';
import { gathered, setOf } from './life/sets';
import { forget, homeFromText, Keeper, readHome, type Home, type Shelf } from './save';
import { Backdrop } from './scene/backdrop';
import type { Cab } from './scene/cab';
import { buildHouse, forgetHome, forgetStreet } from './scene/house';
import { portraits } from './scene/portraits';
import { paintedLight } from './scene/yard';
import { fillScreen, screenTrouble } from './screen';
import { Sound } from './sound';
import { makeStats } from './stats';
import { claimTouches } from './touch';
import { Travel } from './scene/travel';
import { CUT_SECONDS, HAZE, LAST, RENDER, TRAVEL } from './tuning';
import testHome from './world/test-home.json?url';
import { watchForUpdates } from './update';

const canvas = document.querySelector<HTMLCanvasElement>('#view')!;
fillScreen();
claimTouches(document);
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

/** Finds the home to open. `?test=500`, `?test=power`, `?seed=7` and `?street` are for trying things out, and never touch a saved home. */
async function findHome(): Promise<Start> {
  if (['power', 'rain', 'home'].includes(query.get('test') ?? '')) return { home: null, shelf: null, note: 'Test home. Nothing here is saved.' };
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
  const strain = new Strain(shelf, __BUILD_ID__);
  const onShow = () => strain.mark(document.hidden ? null : __BUILD_ID__);
  onShow();
  document.addEventListener('visibilitychange', onShow);
  window.addEventListener('pageshow', onShow);
  window.addEventListener('pagehide', () => strain.mark(null));

  const gl = renderer.getContext();
  preparePictures((texture) => {
    renderer.initTexture(texture);
    gl.flush();
  }, strain.lean);
  prepareReflections(renderer);

  const scene = new Scene();
  const haze = new Color(HAZE.colour);
  const background = haze.clone();
  scene.background = background;
  const fog = (scene.fog = new Fog(HAZE.colour, HAZE.near, HAZE.far));
  const murk = new Mesh(new SphereGeometry(56, 24, 12), new MeshBasicMaterial({ side: BackSide, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  murk.renderOrder = -1;
  scene.add(murk);
  /** What's past the walls, when you're looking down over the tops of them. */
  const dark = new Color('#14110e');
  const front = new Group();
  scene.add(front);
  const camera = new PerspectiveCamera(RENDER.fovLandscape, 1, 0.05, RENDER.sight);

  const seed = Number(query.get('seed')) || Math.floor(Math.random() * 1e9) + 1;
  const journey = home ? Journey.from(home) : Journey.begin(seed);
  // You're only ever asked who you are once. Anybody who started before there was anyone to ask gets asked now.
  if (!journey.self.tastes && (shelf || query.has('who'))) {
    const { tastes, smoker } = await choose((things, facing) => portraits(renderer, things, 260, facing));
    // All of that was only to look at.
    forgetLooks(journey.store.all());
    Object.assign(journey.self, { tastes, smoker });
  }
  if (query.get('region')) journey.bound = query.get('region') as Region;
  if (query.has('street') && !home) journey.leave(journey.arrive(rapier));
  const weather = query.get('weather');
  if (weather && !home) {
    const [from, to] = [journey.life.hours - 3, journey.life.hours + 30];
    journey.brings(weather === 'fog' ? { fog: { from, to, thick: 1 } } : { rain: { from, to, heavy: weather === 'storm' ? 1 : 0.75 } });
  }

  const sound = new Sound();
  let painted: (tint: Color) => void = () => {};
  const { classList: page } = document.body;
  const wait = (seconds: number) => new Promise<void>((done) => setTimeout(done, seconds * 1000));
  /** Long enough for a picture to have been drawn. */
  const drawn = () => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));

  let set = false;
  /** Puts up the place you're in, with you in it. It's a lot of work, so there's a breath taken between one part and the next. */
  const arrive = async (breathe: () => Promise<void> = () => wait(0)): Promise<Game> => {
    const world = journey.arrive(rapier);
    if (journey.trips === 0 && !set) {
      set = true;
      if (query.get('test') === 'power') (await import('./world/test-power')).setOutMachines(journey, world);
      if (query.get('test') === 'home') (await import('./world/test-life')).setOutHome(journey, world);
      if (query.get('test') === 'rain') (await import('./world/test-rain')).setOutVessels(journey, world);
    }
    await breathe();
    const house = buildHouse(world.plan);
    sendOff(house.root);
    await breathe();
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
        sleep: () =>
          cutTo(() => {
            const night = game.night();
            // Written down before it's read out, so closing the game now can't undo it.
            keeper?.write();
            return showNight(night, (things) => portraits(renderer, things, 170, facingOf), (words) => sound.scribble(words));
          }),
        read: (id) => {
          reading = true;
          game.interrupt();
          const set = setOf(journey.store.get(id).variation);
          void showGuide(set, gathered(journey.store, set), (things) => portraits(renderer, things, 192)).then(() => (reading = false));
        },
        cards: (id) => {
          reading = true;
          game.interrupt();
          const { variation } = journey.store.get(id);
          const began = () => void journey.self.today.add('cards');
          void playCards(id, typeOf('cards').variations[variation]!.look, (what) => sound.card(what), began).then(() => {
            reading = false;
            keeper?.touch();
          });
        },
        pictures: (things, facing) => portraits(renderer, things, 240, facing),
        choose: (then) => {
          reading = true;
          game.interrupt();
          void showAtlas(journey.fuel, journey.bound, journey.weather.ahead(journey.life.hours), journey.moods).then((where) => {
            reading = false;
            if (!where) return;
            journey.bound = where;
            then();
          });
        },
        died: () => {
          // At once, so that closing the game now changes nothing.
          keeper?.stop();
          if (shelf) forget(shelf);
        },
        gone: () => void lastLook(),
        calm: query.has('calm'),
        lean: strain.lean,
      },
      sound,
    );
    await breathe();
    // Get every shader ready now, so opening the first drawer doesn't stutter.
    here.view.update(camera, canvas.clientHeight || 1, { seen: null, region: 0 });
    const drawings = here.rummage.drawings(journey.oneOfEach());
    scene.add(drawings);
    renderer.compile(scene, camera);
    scene.remove(drawings);
    await breathe();
    warmUp([house.root, here.view.root, here.powered.live.root], house.van.cab);
    sound.prepare();
    return here;
  };

  const backdrop = new Backdrop();
  /** Draws everything there is, once, in a corner nobody can see, and in the van's mirror. Otherwise the first look into each house would be a jolt. */
  const warmUp = (roots: readonly Object3D[], cab: Cab) => {
    const hidden: Object3D[] = [];
    const culled: Object3D[] = [];
    for (const root of roots) {
      root.traverse((object) => {
        if (!object.visible && !(object as Light).isLight) hidden.push(object);
        if (object.frustumCulled) culled.push(object);
      });
    }
    for (const object of hidden) object.visible = true;
    for (const object of culled) object.frustumCulled = false;
    const size = renderer.getViewport(new Vector4());
    renderer.setViewport(0, 0, 4, 4);
    renderer.render(scene, camera);
    renderer.setViewport(size);
    cab.reflect(renderer, scene);
    backdrop.take(renderer);
    backdrop.show(renderer);
    backdrop.drop();
    for (const object of culled) object.frustumCulled = true;
    for (const object of hidden) object.visible = false;
    freshShadows();
  };
  const freshShadows = () =>
    scene.traverse((object) => {
      if ('shadow' in object) (object.shadow as { needsUpdate: boolean }).needsUpdate = true;
    });

  const cut = document.querySelector<HTMLElement>('#cut')!;
  let cutting = false;
  /** Nothing happens while it goes dark: you're in bed by then. */
  let still = false;
  /** Looking through something, with everything else stopped. */
  let reading = false;
  /** On the road, when there's nowhere to draw. */
  let between = false;
  /** From setting off until you're there. What's saved is where you set off from, so nothing's written. */
  let away = false;
  /** Whether you put the phone down on the way. */
  let lookedAway = false;
  const goDark = async () => {
    cut.classList.add('shut');
    await wait(CUT_SECONDS);
  };
  /** There's nothing to press until you can see where you are. */
  const comeBack = async () => {
    await drawn();
    cut.classList.remove('shut');
    page.remove('waiting');
    cutting = false;
  };
  /** Goes dark, changes everything, and comes back, once anything there was to read has been read. */
  const cutTo = (change: () => Promise<void> | void) => {
    if (cutting) return;
    cutting = still = true;
    page.add('waiting');
    void (async () => {
      await goDark();
      try {
        await change();
      } finally {
        // Whatever happens, never left in the dark.
        still = false;
        await comeBack();
      }
    })();
  };

  const travel = new Travel();
  /** There, or back. You see the van off, and then the road going by for as long as it takes. */
  const drive = () => {
    if (cutting) return;
    cutting = true;
    page.add('waiting');
    keeper?.write();
    away = true;
    lookedAway = false;
    void (async () => {
      const home = journey.site === 'street';
      // Coming out of the gate you're at the wheel. Leaving a street, you watch it go.
      if (home) await wait(TRAVEL.parting);
      await goDark();
      game.interrupt();
      between = true;
      const { day, hour, hours } = journey.life;
      const { weather } = journey;
      await travel.show(home, { day, hour }, { rain: weather.raining(hours), cloud: weather.cloud(hours), fog: weather.foggy(hours) });
      const since = performance.now();
      sound.engine({ speed: TRAVEL.speed, hard: 0.35, at: null }, 1);
      cut.classList.remove('shut');
      await wait(CUT_SECONDS);

      const { world } = game;
      journey.leave(world);
      const there = journey.life.hours;
      /** The clock goes round as you go. */
      const tick = () => {
        const gone = Math.min((performance.now() - since) / 1000 / TRAVEL.least, 1);
        const now = hours + (there - hours) * gone;
        travel.at({ day: Math.floor(now / 24) + 1, hour: now % 24 });
      };
      const breathe = async () => {
        tick();
        await drawn();
      };
      await breathe();
      game.free();
      if (home) {
        forgetStreet();
        forgetAjar();
        forgetLooks(journey.store.all());
      } else {
        // Nothing at home will be seen for a while, and there can be a lot of it.
        forgetHome();
        forgetLooks(journey.along());
      }
      await breathe();
      game = await arrive(breathe);
      while (performance.now() - since < TRAVEL.least * 1000) {
        await wait(0.08);
        tick();
      }
      await goDark();
      travel.hide();
      between = away = false;
      resize();
      keeper?.write();
      await comeBack();
      // Nobody gets hurt because they'd put the phone down on the way.
      if (lookedAway) pause();
    })().catch((error: unknown) => {
      // It's all still there, as it was before you set off.
      console.error(error);
      keeper?.stop();
      location.reload();
    });
  };

  /** One slow, silent look round, and then it's over. By now there's nothing left to save. */
  const lastLook = async () => {
    cutting = true;
    page.add('over', 'waiting');
    cut.classList.add('shut');
    await wait(LAST.dark);
    sound.hush(true);
    if (journey.site === 'street') {
      game.interrupt();
      journey.leave(game.world);
      between = true;
      game.free();
      game = await arrive();
      between = false;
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
  let game = await arrive();
  // By the time it does this it's been settled what's going to be drawn, so things can be there for their shadows and not be in the way.
  const { shadowMap } = renderer;
  const drawShadows = shadowMap.render;
  shadowMap.render = (...given) => {
    if ((given[0] as readonly (Light & { readonly shadow?: LightShadow })[]).some(({ shadow }) => shadow?.needsUpdate)) game.cast(() => drawShadows.apply(shadowMap, given));
  };
  if (keeper) {
    keeper.onTrouble = (trouble) => {
      if (trouble) tell('This phone has no room left to save your home.', 6);
    };
    keeper.touch();
    // Leaving is when it matters most, and there's no telling whether there'll be another chance.
    const leaving = () => {
      if (away) return;
      game.interrupt();
      keeper.write();
    };
    document.addEventListener('visibilitychange', () => document.hidden && leaving());
    window.addEventListener('pagehide', leaving);
  }

  // Nothing moves while you're away, and with anyone about you say when it starts again.
  const cover = document.querySelector<HTMLElement>('#pause')!;
  const [menu, sure] = [cover.querySelector<HTMLElement>('.menu')!, cover.querySelector<HTMLElement>('.sure')!];
  // With nothing being saved there's nothing to reset, and a saved home left alone stays that way.
  cover.querySelector<HTMLElement>('.reset')!.hidden = !shelf;
  let paused = false;
  const over = () => page.contains('over');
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
    lookedAway = true;
    if (away || (alone() && !asked)) return;
    paused = true;
    ask(false);
    game.interrupt();
    keeper?.write();
    cover.hidden = false;
    cover.querySelector('.trouble')!.textContent = screenTrouble();
    // A list, like anyone would make.
    const going = wants(new Household(journey.store), journey.self).slice(0, 4);
    cover.querySelector('.pad h2')!.textContent = clockWords(journey.life.day, journey.life.hour);
    cover.querySelector<HTMLElement>('.pad p')!.hidden = !going.length;
    cover.querySelector('.pad ul')!.replaceChildren(...going.map((textContent) => Object.assign(document.createElement('li'), { textContent })));
    page.add('paused');
  };
  const carryOn = () => {
    paused = false;
    cover.hidden = true;
    page.remove('paused');
    sound.hush(false);
  };
  const listen = () => {
    lookedAway = false;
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
    const pressed = (button: string) => !!(target as Element).closest(`button.${button}`);
    if (!sure.hidden) {
      if (pressed('keep')) ask(false);
      else if (pressed('lose')) reset();
    } else if (pressed('reset')) ask(true);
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
    if (!width || !height || between) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, RENDER.maxPixelRatio[strain.lean]!) * scale);
    renderer.setSize(width, height, false);
    game.resize();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  // Everything that was painted for it has been thrown away since, so it has to start again. It's all been written down.
  canvas.addEventListener('webglcontextrestored', () => location.reload());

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
    if (!cutting) pace(now - last);
    last = now;
    if (between) return;
    renderer.info.reset();
    if (!paused && !still && !reading) {
      game.step(dt);
      // Writing everything down can cost a frame, so it waits until you've let go.
      if (!away && !game.rummage.busy) keeper?.step(dt);
    }
    const { house } = game;
    const { sky, share } = game.light;
    house.update(now / 1000, sky.dust * share);
    painted(sky.tint);
    background.copy(haze).multiply(sky.tint);
    fog.color.copy(background);
    const { near, far, thick } = game.murk;
    Object.assign(fog, { near, far });
    // And there's no sky to be seen through it, past a paler patch where the sun is.
    murk.visible = thick > 0.02;
    murk.material.opacity = Math.min(thick * 1.25, 0.95);
    murk.material.color.copy(background);
    murk.position.copy(camera.position);
    game.reflect((cab) => cab.reflect(renderer, scene));
    const down = game.lookingDown;
    if (down) scene.background = dark;
    if (down && !game.roomChanged && backdrop.fits(renderer)) backdrop.show(renderer);
    else {
      if (down) {
        // What's in the drawer and the backpack goes on top, where it can move. If it were in the picture too, or its shadow, that would stay behind.
        game.light.stir();
        game.rummage.bare(() => renderer.render(scene, camera));
        backdrop.take(renderer);
        // The shadows next are only what's in the drawer, whether or not the room was drawn.
        game.light.stir();
      } else {
        renderer.render(scene, camera);
        backdrop.drop();
      }
    }
    game.drawOnTop(() => {
      // Just the drawer and the backpack, by the same light, over everything. Anything else would go over the room as well, fog in the sky included.
      scene.background = null;
      const rest = scene.children.filter((child) => child.visible && child !== front && child !== game.light.group);
      for (const each of rest) each.visible = false;
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(scene, camera);
      renderer.autoClear = true;
      for (const each of rest) each.visible = true;
      scene.background = background;
    });
    if (!canvas.classList.contains('ready')) {
      canvas.classList.add('ready');
      // The buttons come up with the picture, all together.
      page.remove('waiting');
    }
    stats(now);
  });

  if (note) tell(note, 5);
  else if (strain.fell) tell('The game ran out of room and was shut down. It’ll be drawn a little more plainly from now on.', 8);
  if (import.meta.env.PROD) {
    watchForUpdates(() => {
      if (away) return;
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
