/**
 * Whatever goes on moving once it's switched on: pictures on screens, the hands of clocks, and the cables
 * that run to it all. Each is laid exactly on the thing itself.
 */
import { CanvasTexture, Curve, Group, LinearFilter, Matrix4, Mesh, MeshBasicMaterial, NearestFilter, type Object3D, PlaneGeometry, Quaternion, SRGBColorSpace, TubeGeometry, Vector3 } from 'three';
import { BoxGeometry } from 'three';
import { dull } from '../art/build';
import { bulge } from '../art/furniture';
import { DIALS, SCREENS } from '../art/machines';
import { solidOf } from '../art/shapes';
import { FILM_SIZE, showFilm } from '../games/films';
import { GAMES, Machine, makePen } from '../games/machine';
import type { Bleeps, Pen } from '../games/kit';
import type { Handling } from '../handling';
import { typeOf } from '../items/catalogue';
import type { Workings } from '../items/workings';
import { SCREENS_ON } from '../tuning';
import { Cables, type Run } from '../world/cables';
import { modelAt } from '../world/view';
import type { World } from '../world/world';

const LIE = new Matrix4().makeRotationX(-Math.PI / 2);

/** Just snow. */
function snow(pen: Pen): void {
  const { ctx, wide, tall } = pen;
  const picture = ctx.createImageData(wide, tall);
  for (let i = 0; i < picture.data.length; i += 4) {
    const v = Math.random() ** 2 * 205 + 12;
    picture.data.set([v, v, v * 1.06, 255], i);
  }
  ctx.putImageData(picture, 0, 0);
}

/** A picture that's always changing. */
class Screen {
  readonly mesh: Mesh<PlaneGeometry, MeshBasicMaterial>;
  #texture: CanvasTexture | null = null;
  #pen: Pen | null = null;

  constructor(model: string) {
    const { size } = SCREENS[model]!;
    const shape = new PlaneGeometry(...size, model === 'television' ? 14 : 1, model === 'television' ? 10 : 1);
    if (model === 'television') {
      // Laid on the glass, which isn't flat.
      const at = shape.getAttribute('position');
      for (let i = 0; i < at.count; i++) at.setZ(i, bulge(at.getX(i), at.getY(i)));
    }
    this.mesh = new Mesh(shape, new MeshBasicMaterial({ color: '#ffffff', toneMapped: false, fog: false }));
    this.mesh.matrixAutoUpdate = false;
  }

  /** Shows whatever's drawn on this from now on. */
  show(pen: Pen): void {
    if (pen !== this.#pen) {
      this.#texture?.dispose();
      const texture = (this.#texture = new CanvasTexture(pen.ctx.canvas));
      texture.colorSpace = SRGBColorSpace;
      texture.magFilter = NearestFilter;
      texture.minFilter = LinearFilter;
      texture.generateMipmaps = false;
      this.#pen = pen;
      const { material } = this.mesh;
      if (!material.map) material.needsUpdate = true;
      material.map = texture;
    }
    this.#texture!.needsUpdate = true;
  }

  free(): void {
    this.#texture?.dispose();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.removeFromParent();
  }
}

/** A game that's being played, and where: what it's in, and what it's seen on. */
export type Session = { readonly id: string; readonly on: string; readonly machine: Machine; /** The one thing that's remembered how you did. */ readonly keeps: string };

export class Live {
  readonly root = new Group();
  /** A handheld, as you hold it to play. */
  readonly held = new Group();
  /** The middle of its screen, in that. */
  readonly heldAt = new Vector3();
  readonly #screens = new Map<string, Screen>();
  readonly #machines = new Map<string, Machine>();
  readonly #hands = new Map<string, { readonly hour: Object3D; readonly minute: Object3D }>();
  readonly #cables = new Map<string, { readonly run: Run; readonly mesh: Mesh }>();
  readonly #snow = makePen({ wide: 64, tall: 48 });
  /** What's on in the film player, and how far through it is. */
  readonly #films = new Map<string, { readonly pen: Pen; readonly look: string; time: number }>();
  readonly #steel = dull('#1f1a15', 0.5);
  readonly #rubber = dull('#232221', 0.65);
  readonly #hand = new BoxGeometry(1, 1, 1).translate(0, 0.38, 0);
  #screenHeld: Screen | null = null;
  #wait = 0;
  session: Session | null = null;

  constructor(
    readonly world: World,
    readonly works: Workings,
    readonly handling: Handling,
    readonly bleep: (on: string) => Bleeps,
  ) {
    // One of each, never seen, so that the first real one doesn't hold everything up.
    const one = new Screen('television');
    one.show(this.#snow);
    const samples = [one.mesh, new Mesh(this.#hand, this.#steel), new Mesh(this.#hand, this.#rubber)];
    for (const mesh of samples) mesh.visible = false;
    this.root.add(...samples, this.held);
  }

  // Games -------------------------------------------------------------------------------

  /** The machine a game's played on, as it was left. */
  #machineFor(id: string): { machine: Machine; keeps: string } | null {
    const { store } = this.works;
    const item = store.get(id);
    const { works, slots = [] } = typeOf(item.type);
    const from = works?.games ? item : store.partsOf(id)[slots.findIndex(({ takes }) => takes === 'cartridge')];
    const name = from && typeOf(from.type).works?.games?.[from.variation];
    if (!from || !name) return null;
    const key = `${id}/${from.id}`;
    let machine = this.#machines.get(key);
    if (!machine) this.#machines.set(key, (machine = new Machine(GAMES[name]!, makePen(GAMES[name]!), (bleep, pitch) => {
      const { session } = this;
      if (session && session.machine === machine) this.bleep(session.on)(bleep, pitch);
    }, from.best ?? 0, Math.floor(Math.random() * 1e6))));
    return { machine, keeps: from.id };
  }

  #filmIn(id: string): { readonly pen: Pen; readonly look: string; time: number } | null {
    const { store } = this.works;
    const film = store.partsOf(id).find((part) => part?.type === 'film' || part?.type === 'boxSet');
    if (!film) return null;
    const { look } = typeOf(film.type).variations[film.variation]!;
    let showing = this.#films.get(id);
    // A different one starts from the beginning.
    if (showing?.look !== look) this.#films.set(id, (showing = { pen: showing?.pen ?? makePen(FILM_SIZE), look, time: 0 }));
    return showing;
  }

  /** Starts watching one. Null if there's nothing to play it on. */
  sit(id: string): Session | null {
    const found = this.#machineFor(id);
    const on = typeOf(this.works.store.get(id).type).works?.beside ? this.handling.screenFor(id) : id;
    return (this.session = found && on ? { id, on, ...found } : null);
  }

  // Every frame -------------------------------------------------------------------------

  /** `eye` is where you are, and `pads` is what you're pressing. Returns whether you've just done better than ever. */
  step(dt: number, hour: number, eye: Vector3, pads: { readonly left: boolean; readonly right: boolean; readonly fire: boolean }): boolean {
    const beaten = this.session?.machine.step(dt, pads) ?? false;
    this.#wait -= dt;
    const due = this.#wait <= 0;
    if (due) this.#wait = 1 / SCREENS_ON.rate;
    this.#drawScreens(due, eye);
    this.#turnHands(hour);
    if (due) this.#layCables();
    return beaten;
  }

  /** Everything with a picture on it, nearest first. */
  #showing(eye: Vector3): string[] {
    const { store } = this.works;
    return [...store.going]
      .filter((id) => SCREENS[typeOf(store.get(id).type).model] && store.get(id).location.place === 'world' && this.works.working(id) && !this.world.isMoving(id))
      .map((id) => ({ id, away: this.world.boxOf(id).low.distanceTo(eye) }))
      .sort((a, b) => a.away - b.away)
      .filter(({ away }, i) => away < SCREENS_ON.near && i < SCREENS_ON.most)
      .map(({ id }) => id);
  }

  #drawScreens(due: boolean, eye: Vector3): void {
    const { session, works } = this;
    if (session && session.on === session.id && this.#screenHeld) {
      session.machine.draw(true);
      this.#screenHeld.show(session.machine.pen);
    }
    if (!due && !session) return;
    const showing = this.#showing(eye);
    for (const [id, screen] of this.#screens) {
      if (showing.includes(id)) continue;
      screen.free();
      this.#screens.delete(id);
    }
    for (const id of showing) {
      const watched = session?.on === id;
      if (!due && !watched && this.#screens.has(id)) continue;
      const { model } = typeOf(works.store.get(id).type);
      let screen = this.#screens.get(id);
      if (!screen) {
        this.#screens.set(id, (screen = new Screen(model)));
        this.root.add(screen.mesh);
      }
      this.#place(screen.mesh, id, model);
      const from = typeOf(works.store.get(id).type).works!.does === 'screen' ? this.handling.playedOn(id) : id;
      const film = from ? this.#filmIn(from) : null;
      if (film) {
        if (due) film.time += 1 / SCREENS_ON.rate;
        showFilm(film.look, film.pen, film.time);
        screen.show(film.pen);
        continue;
      }
      const machine = from ? this.#machineFor(from)?.machine : null;
      if (machine) {
        if (!watched) machine.step(1 / SCREENS_ON.rate);
        machine.draw(watched);
        screen.show(machine.pen);
      } else {
        snow(this.#snow);
        screen.show(this.#snow);
      }
    }
  }

  #place(mesh: Object3D, id: string, model: string): void {
    mesh.matrix.copy(modelAt(this.world, id)).multiply(spotOn(model));
    mesh.matrixWorldNeedsUpdate = true;
  }

  /** The middle of a screen, and which way it faces. */
  faceOf(id: string): { readonly at: Vector3; readonly out: Vector3; readonly up: Vector3; readonly wide: number; readonly tall: number } {
    const { model } = typeOf(this.works.store.get(id).type);
    const matrix = modelAt(this.world, id).multiply(spotOn(model));
    const [out, up] = [new Vector3(), new Vector3()];
    matrix.extractBasis(new Vector3(), up, out);
    const scale = up.length();
    const [wide, tall] = SCREENS[model]!.size;
    return { at: new Vector3().setFromMatrixPosition(matrix), out: out.normalize(), up: up.normalize(), wide: wide * scale, tall: tall * scale };
  }

  /** Brings a handheld up to where you can see it, or puts it down again. */
  hold(id: string | null): void {
    this.held.clear();
    this.#screenHeld?.free();
    this.#screenHeld = null;
    if (!id) return;
    const { type, variation } = this.works.store.get(id);
    const { model } = typeOf(type);
    const solid = solidOf(type, variation, model, this.works.state(id));
    for (const { geometry, material } of solid.meshes) {
      const mesh = new Mesh(geometry, material);
      mesh.matrixAutoUpdate = false;
      // As it was made, standing up and facing you.
      mesh.matrix.copy(LIE).invert();
      this.held.add(mesh);
    }
    const screen = (this.#screenHeld = new Screen(model));
    screen.mesh.matrix.copy(LIE).invert().multiply(solid.fit).multiply(spotOn(model));
    this.held.add(screen.mesh);
    this.heldAt.setFromMatrixPosition(screen.mesh.matrix);
  }

  /** The hands of every clock that's going, at the right time. */
  #turnHands(hour: number): void {
    const { works, world } = this;
    for (const [id, { hour: short, minute: long }] of this.#hands) {
      if (works.store.has(id) && works.working(id) && works.store.get(id).location.place === 'world' && !world.isMoving(id)) continue;
      short.removeFromParent();
      long.removeFromParent();
      this.#hands.delete(id);
    }
    for (const id of works.store.going) {
      const { type, variation, location } = works.store.get(id);
      const { model, variations } = typeOf(type);
      const dial = DIALS[model];
      if (!dial || location.place !== 'world' || world.isMoving(id) || !works.working(id)) continue;
      let hands = this.#hands.get(id);
      if (!hands) {
        const [short, long] = [new Mesh(this.#hand, this.#steel), new Mesh(this.#hand, this.#steel)];
        for (const mesh of [short, long]) mesh.matrixAutoUpdate = false;
        this.root.add(short, long);
        this.#hands.set(id, (hands = { hour: short, minute: long }));
      }
      const { at, r, lying } = dial(variations[variation]!.look);
      const base = modelAt(world, id);
      if (lying) base.multiply(LIE);
      for (const [mesh, turns, long, wide, out] of [[hands.hour, hour / 12, 0.56, 0.075, 0], [hands.minute, hour % 1, 0.84, 0.05, 1]] as const) {
        mesh.matrix.copy(base).multiply(new Matrix4().compose(new Vector3(at[0], at[1], at[2] + (0.015 + out * 0.022) * r), new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -turns * Math.PI * 2), new Vector3(wide * r, long * r, 0.012 * r)));
        mesh.matrixWorldNeedsUpdate = true;
      }
    }
  }

  #layCables(): void {
    const { works, world } = this;
    const { where, store } = works;
    if (!(where instanceof Cables)) return;
    for (const [id, { run, mesh }] of this.#cables) {
      const plug = store.has(id) ? store.get(id).plug : undefined;
      if (plug && store.has(plug) && where.run(plug, id) === run) continue;
      mesh.geometry.dispose();
      mesh.removeFromParent();
      this.#cables.delete(id);
    }
    for (const id of store.going) {
      const { plug } = store.get(id);
      if (!plug || this.#cables.has(id) || !store.has(plug) || world.isMoving(id) || world.isMoving(plug)) continue;
      const run = where.run(plug, id);
      if (!run) continue;
      const mesh = new Mesh(cableAlong(run.points), this.#rubber);
      mesh.receiveShadow = true;
      this.#cables.set(id, { run, mesh });
      this.root.add(mesh);
    }
  }

  free(): void {
    for (const screen of this.#screens.values()) screen.free();
    for (const { mesh } of this.#cables.values()) mesh.geometry.dispose();
    this.hold(null);
    this.root.clear();
  }
}

/** Through each of these in turn, however far apart they are. */
class Through extends Curve<Vector3> {
  constructor(readonly points: readonly Vector3[]) {
    super();
  }
  #near(u: number): number {
    return Math.min(Math.round(u * (this.points.length - 1)), this.points.length - 1);
  }
  override getPointAt(u: number, to = new Vector3()): Vector3 {
    return to.copy(this.points[this.#near(u)]!);
  }
  override getTangentAt(u: number, to = new Vector3()): Vector3 {
    const i = this.#near(u);
    return to.copy(this.points[Math.min(i + 1, this.points.length - 1)]!).sub(this.points[Math.max(i - 1, 0)]!).normalize();
  }
}

/** The thing itself, going round its corners the way rubber does: tightly over an edge, and lazily on the floor. */
function cableAlong(run: readonly Vector3[]): TubeGeometry {
  const points = slack(run);
  const path: Vector3[] = [points[0]!];
  for (let i = 1; i < points.length - 1; i++) {
    const [a, b, c] = [points[i - 1]!, points[i]!, points[i + 1]!];
    const flat = Math.abs(a.y - b.y) + Math.abs(c.y - b.y) < 0.02;
    const [into, on] = [a.distanceTo(b), b.distanceTo(c)];
    const round = Math.min(flat ? 0.3 : 0.045, into * 0.48, on * 0.48);
    if (round < 1e-4) continue;
    const [from, to] = [b.clone().lerp(a, round / into), b.clone().lerp(c, round / on)];
    for (const t of [0, 0.25, 0.5, 0.75, 1]) path.push(from.clone().lerp(b, t).lerp(b.clone().lerp(to, t), t));
  }
  path.push(points.at(-1)!);
  const kept = path.filter((p, i) => !i || p.distanceTo(path[i - 1]!) > 1e-3);
  return new TubeGeometry(new Through(kept), kept.length - 1, 0.0042, 5);
}

/** Nobody lays a cable dead straight. */
function slack(points: readonly Vector3[]): Vector3[] {
  return points.flatMap((p, i) => {
    const next = points[i + 1];
    if (!next) return [p];
    const long = p.distanceTo(next);
    if (long < 0.9 || Math.abs(p.y - next.y) > 0.02) return [p];
    const side = new Vector3(next.z - p.z, 0, p.x - next.x).divideScalar(long);
    const n = Math.min(Math.round(long / 0.8), 6);
    return [p, ...Array.from({ length: n }, (_, j) => p.clone().lerp(next, (j + 1) / (n + 1)).addScaledVector(side, Math.sin((j + 1) * 2.1 + i) * 0.045))];
  });
}

/** Where a screen goes on its model. */
function spotOn(model: string): Matrix4 {
  const { at, lean, lying } = SCREENS[model]!;
  const spot = new Matrix4().makeTranslation(at[0], at[1], at[2] + 0.0006).multiply(new Matrix4().makeRotationX(-lean));
  return lying ? LIE.clone().multiply(spot) : spot;
}
