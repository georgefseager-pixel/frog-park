/** You, a dartboard on a wall, and two darts. Flick one up at it. The board and the darts are stood in for while you play. */
import { Euler, Group, type Matrix4, MathUtils, Matrix4 as Matrix, type PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { dart, dartboard } from '../art/curios';
import { type Flick, landing, Leg, scoreAt, settled, WIRES, type Hit, type Sighted } from '../games/darts';
import { DARTS } from '../tuning';

/** How thick the board is, and how far into it a point goes. */
const FACE = 0.0335;
const POINT = 0.008;
/** How far off a dart's held. */
const HELD = 0.62;

type Thrown = {
  readonly root: Group;
  state: 'held' | 'waiting' | 'flying' | 'stuck';
  from: Vector3;
  to: Vector3;
  /** Where it's going, across and up the board. */
  on: { readonly x: number; readonly y: number };
  time: number;
  lean: Quaternion;
};
export type Heard = (what: 'throw' | 'board' | 'wall', at: Vector3) => void;

export class Darts {
  readonly root = new Group();
  leg = new Leg();
  /** What's just happened, for the slate. */
  #changed = true;
  #darts: Thrown[];
  #pointer: number | null = null;
  #trail: { x: number; y: number; at: number }[] = [];
  #drag = { x: 0, y: 0 };
  #wait = 0;
  #usual: number = DARTS.usual;
  readonly #middle: Vector3;
  readonly #out = new Vector3();
  readonly #up = new Vector3();
  readonly #across = new Vector3();
  readonly #slate = document.querySelector<HTMLElement>('#slate')!;

  /** `at` is where the board is, `room` is how far back there is to stand, and `best` the fewest anyone's done it in. */
  constructor(
    at: Matrix4,
    readonly room: number,
    public best: number,
    readonly heard: Heard,
    /** Something's landed, or been pulled out. */
    readonly stir: () => void,
  ) {
    const board = dartboard(false);
    board.applyMatrix4(at);
    this.root.add(board);
    const [x, y, z] = [new Vector3(), new Vector3(), new Vector3()];
    at.extractBasis(x, y, z);
    this.#across.copy(x).normalize();
    this.#out.copy(y).normalize();
    this.#up.copy(z).normalize().negate();
    this.#middle = new Vector3().setFromMatrixPosition(at).addScaledVector(this.#out, FACE);
    this.#darts = Array.from({ length: DARTS.darts }, (_, i) => {
      const root = dart();
      root.traverse((each) => (each.castShadow = true));
      this.root.add(root);
      return { root, state: i ? 'waiting' : 'held', from: new Vector3(), to: new Vector3(), on: { x: 0, y: 0 }, time: 0, lean: new Quaternion() };
    });
  }

  /** Straight in front of it, as far back as there's room for, with the board a bit above the middle. */
  pose(aspect: number): { at: Vector3; turn: Quaternion; fov: number } {
    const wide = aspect > 1;
    const away = MathUtils.clamp(this.room, DARTS.nearest, DARTS.stands);
    const board = WIRES.edge * 2;
    const tall = wide ? board / DARTS.fills[1] : board / DARTS.fills[0] / aspect;
    const at = this.#middle.clone().addScaledVector(this.#out, away).addScaledVector(this.#up, -tall * DARTS.lifts[wide ? 1 : 0]);
    const turn = new Quaternion().setFromRotationMatrix(new Matrix().makeBasis(this.#across, this.#up, this.#out));
    return { at, turn, fov: MathUtils.radToDeg(2 * Math.atan(tall / 2 / away)) };
  }

  // Throwing ------------------------------------------------------------------------------

  down(id: number, x: number, y: number, time: number): void {
    if (this.#pointer !== null || !this.#held) return;
    this.#pointer = id;
    this.#trail = [{ x, y, at: time }];
    this.#drag = { x: 0, y: 0 };
  }

  move(id: number, x: number, y: number, time: number): void {
    if (id !== this.#pointer) return;
    this.#trail.push({ x, y, at: time });
    const [first] = this.#trail;
    this.#drag = { x: x - first!.x, y: y - first!.y };
  }

  /** Lets go of it. Too gently and it stays in your hand. */
  up(id: number, width: number, height: number, camera: PerspectiveCamera, time: number): void {
    if (id !== this.#pointer) return;
    const held = this.#held;
    const flick = this.#flick(time);
    this.letGo();
    if (!held || !flick) return;
    const sight = this.#sighted(width, height, camera);
    // It goes from where the dart is, wherever on the screen your thumb happens to be.
    const { x, y } = held.root.position.clone().project(camera);
    const on = landing({ ...flick, x: ((x + 1) / 2) * width, y: ((1 - y) / 2) * height }, sight, this.#usual);
    if (!on) return;
    this.#usual = settled(this.#usual, -flick.vy, on.y);
    held.state = 'flying';
    held.time = 0;
    held.from.copy(held.root.position);
    held.on = on;
    const off = Math.hypot(on.x, on.y) > WIRES.edge;
    held.to.copy(this.#middle).addScaledVector(this.#across, on.x).addScaledVector(this.#up, on.y).addScaledVector(this.#out, (off ? -FACE : 0) - POINT);
    this.heard('throw', held.from);
  }

  letGo(): void {
    this.#pointer = null;
    this.#trail = [];
    this.#drag = { x: 0, y: 0 };
  }

  /** How fast it was going as it left, over the end of the flick and nothing before. */
  #flick(time: number): Flick | null {
    const recent = this.#trail.filter(({ at }) => time - at < DARTS.counts * 1000);
    const [first, last] = [recent[0], recent.at(-1)];
    if (!first || !last || last.at - first.at < 8) return null;
    const seconds = (last.at - first.at) / 1000;
    return { x: last.x, y: last.y, vx: (last.x - first.x) / seconds, vy: (last.y - first.y) / seconds };
  }

  #sighted(width: number, height: number, camera: PerspectiveCamera): Sighted {
    const seen = (at: Vector3) => {
      const { x, y } = at.clone().project(camera);
      return { x: ((x + 1) / 2) * width, y: ((1 - y) / 2) * height };
    };
    const middle = seen(this.#middle);
    const over = seen(this.#middle.clone().addScaledVector(this.#across, 0.1));
    return { ...middle, scale: (over.x - middle.x) / 0.1 };
  }

  get #held(): Thrown | undefined {
    return this.#darts.find(({ state }) => state === 'held');
  }

  // A frame at a time -----------------------------------------------------------------------

  /** Returns how many it took, when it's just been done in that many. */
  step(dt: number, camera: PerspectiveCamera): number | null {
    let done: number | null = null;
    const wide = camera.aspect > 1;
    const half = Math.tan(MathUtils.degToRad(camera.fov / 2)) * HELD;
    const across = new Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    const up = new Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    const ahead = new Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const pixels = (half * 2) / Math.max(innerHeight, 1);
    for (const one of this.#darts) {
      const { root, state } = one;
      if (state === 'held' || state === 'waiting') {
        const held = state === 'held';
        const aside = held ? 0 : half * (wide ? -0.34 : -0.3);
        const [x, y] = held && this.#pointer !== null ? [this.#drag.x * pixels, -this.#drag.y * pixels] : [0, 0];
        const to = camera.position.clone().addScaledVector(ahead, HELD).addScaledVector(across, aside + x).addScaledVector(up, -half * (held ? (wide ? 0.62 : 0.56) : wide ? 0.8 : 0.66) + y);
        // It's nearly end on: point first, and tipped up enough to see what it is.
        const turn = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), ahead.clone().negate().addScaledVector(up, -0.62).addScaledVector(across, held ? 0 : -0.16).normalize());
        const quick = 1 - Math.exp(-dt * (this.#pointer !== null && held ? 60 : 14));
        root.position.lerp(to, one.time ? quick : 1);
        root.quaternion.slerp(turn, one.time ? quick : 1);
        one.time = 1;
      } else if (state === 'flying') {
        one.time = Math.min(one.time + dt / DARTS.seconds, 1);
        const t = one.time;
        const arc = 0.09;
        const was = root.position.clone();
        root.position.lerpVectors(one.from, one.to, t).addScaledVector(this.#up, arc * 4 * t * (1 - t));
        const way = t < 1 ? root.position.clone().sub(was) : this.#out.clone().negate();
        if (way.lengthSq() > 1e-9) {
          const turn = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), way.normalize().negate());
          root.quaternion.slerp(turn, t < 1 ? 1 - Math.exp(-dt * 24) : 1);
        }
        if (t === 1) done = this.#lands(one) ?? done;
      } else {
        // It shivers where it's gone in.
        one.time += dt;
        const shake = Math.exp(-one.time * 11) * Math.sin(one.time * 74) * 0.13;
        root.quaternion.copy(one.lean).multiply(new Quaternion().setFromEuler(new Euler(shake, 0, shake * 0.4)));
      }
    }
    if (this.#wait > 0 && (this.#wait -= dt) <= 0) this.#fetch();
    if (this.#changed) this.#chalk();
    return done;
  }

  #lands(one: Thrown): number | null {
    const { x, y } = one.on;
    const r = Math.hypot(x, y);
    one.state = 'stuck';
    one.time = 0;
    // Never dead straight, and the back of it always drops a bit.
    const lean = new Vector3().copy(this.#out).addScaledVector(this.#across, (Math.random() - 0.5) * 0.22 + x * 0.3).addScaledVector(this.#up, 0.16 + Math.random() * 0.16);
    one.lean.setFromUnitVectors(new Vector3(0, 1, 0), lean.normalize());
    one.root.position.copy(one.to);
    this.heard(r > WIRES.edge ? 'wall' : 'board', one.to);
    const hit: Hit = scoreAt(x, y);
    this.leg.throw(hit);
    this.#changed = true;
    this.stir();
    const next = this.#darts.find(({ state }) => state === 'waiting');
    if (!this.leg.spent && next) next.state = 'held';
    else if (!this.leg.out) this.#wait = DARTS.looks;
    if (!this.leg.out) return null;
    const { thrown } = this.leg;
    if (!this.best || thrown < this.best) this.best = thrown;
    return thrown;
  }

  /** Goes and gets them. */
  #fetch(): void {
    this.leg.next();
    this.#changed = true;
    this.#darts.forEach((one, i) => {
      one.state = i ? 'waiting' : 'held';
      one.time = 1;
    });
    this.stir();
  }

  get out(): boolean {
    return this.leg.out;
  }

  again(): void {
    this.leg = new Leg();
    this.#fetch();
  }

  /** What's chalked up. */
  #chalk(): void {
    this.#changed = false;
    const { leg } = this;
    const find = (part: string) => this.#slate.querySelector<HTMLElement>(part)!;
    find('b').textContent = leg.out ? 'Out!' : String(leg.left);
    find('ul').replaceChildren(...Array.from({ length: DARTS.darts }, (_, i) => Object.assign(document.createElement('li'), { textContent: leg.turn[i]?.says ?? '–' })));
    find('p').textContent = leg.bust ? 'Too many!' : leg.out ? `In ${leg.thrown} darts` : this.best ? `Best ${this.best}` : '';
    this.#slate.classList.toggle('bust', leg.bust);
  }

  show(shown: boolean): void {
    this.#slate.hidden = !shown;
  }

  free(): void {
    this.show(false);
    this.root.removeFromParent();
  }
}
