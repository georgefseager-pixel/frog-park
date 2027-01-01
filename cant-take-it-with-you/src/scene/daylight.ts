/**
 * All the light there is. The sun and the sky's general glow are always on. Daylight through
 * the windows comes from a few lights that move from room to room as you do.
 */
import { Color, DirectionalLight, Group, HemisphereLight, MathUtils, PointLight, SpotLight, Vector3 } from 'three';
import { gardenOf, HEIGHT, linesOf, upright, VAN, waysOf, type Plan, type RoomPlan, type Way } from '../house/plan';
import { setShine } from '../art/build';
import { LIGHT, RENDER } from '../tuning';
import { Sky } from './sky';

export const SUN = new Vector3(0.24, -0.56, 1).normalize();

/** Somewhere a sky light can be: a room's window, or over the front garden. */
type Place = { readonly from: Vector3; readonly to: Vector3; readonly strength: number; readonly spread: number; readonly near: number; readonly reach: number };
/** A light brought in close, to see into a drawer or the van. */
export type Lamp = { readonly from: Vector3; readonly to: Vector3; readonly strength: number; readonly spread: number; readonly near: number };

type Window = { readonly light: SpotLight; place: number; level: number };
const SUN_STRENGTH = 6.5;
/** What a drawer or the van is lit by, whatever the time. */
const CLOSE = new Color('#d6d2c6');
/** What floorboards and carpet send back of the light that falls on them. */
const FLOOR = new Color().setRGB(0.807, 0.557, 0.369);
export const STREET_ZONE = -1;

/** A point out from the inside face of the wall the light comes through. */
function inFrom({ light: { side, at }, x0, x1, z0, z1 }: RoomPlan, out: number, y: number): Vector3 {
  const line = { front: z0 + out, back: z1 - out, left: x0 + out, right: x1 - out }[side];
  return upright(side) ? new Vector3(line, y, at) : new Vector3(at, y, line);
}

export class Daylight {
  readonly group = new Group();
  readonly beam: DirectionalLight;
  readonly skies: readonly Window[];
  /** What the light's like now. */
  readonly sky: Sky;
  #hour: number;
  readonly #bounce: PointLight;
  readonly #ambient: HemisphereLight;
  readonly #places = new Map<number, Place>();
  /** The one that's been borrowed to light a drawer. */
  #borrowed: Window | null = null;
  #close = 0;
  #room: number;
  readonly #ways: readonly Way[];

  constructor(readonly plan: Plan, here: number, hour = 12) {
    this.#hour = hour;
    this.sky = new Sky(hour);
    this.#ways = waysOf(plan);
    this.#room = here;
    this.#ambient = new HemisphereLight('#c9ced0', '#978774', (here < 0 ? LIGHT.ambientOutside : LIGHT.ambient) * this.sky.glow);
    this.group.add(this.#ambient);
    plan.rooms.forEach((room, i) => {
      const small = Math.min(room.x1 - room.x0, room.z1 - room.z0) < 2;
      const deep = upright(room.light.side) ? room.x1 - room.x0 : room.z1 - room.z0;
      // In a narrow room it hangs just inside, or it would shine round the ends of the walls.
      this.#places.set(
        i,
        small
          ? { from: inFrom(room, 0.25, HEIGHT - 0.12), to: inFrom(room, Math.min(deep * 0.8, 3.2), 0.4), strength: 7, spread: 1.15, near: 0.08, reach: 7 }
          : { from: inFrom(room, -0.7, 2), to: inFrom(room, Math.min(4, deep), 0.4), strength: 26, spread: 1.05, near: 1.35, reach: 9 },
      );
    });
    const { front, back } = linesOf(plan);
    // Open sky over the garden, for the back of the van and anything in the shade of it.
    this.#places.set(STREET_ZONE, {
      from: new Vector3(plan.gate - 1.6, 4.6, front - 0.7),
      to: new Vector3(plan.gate, 0, back - VAN.long * 0.35),
      strength: 95,
      spread: 0.8,
      near: 0.6,
      reach: 16,
    });

    this.beam = this.#sun();
    this.group.add(this.beam, this.beam.target);
    const first = this.#nearest(here, [], { x: 0, z: 0 });
    this.skies = Array.from({ length: LIGHT.skies }, (_, i) => {
      const light = new SpotLight('#cfd9de', 0, 9, 1, 1, 1.6);
      light.castShadow = true;
      light.shadow.mapSize.setScalar(1024);
      light.shadow.bias = -0.0006;
      light.shadow.normalBias = 0.008;
      light.shadow.radius = 4;
      const sky = { light, place: first[i] ?? STREET_ZONE, level: 1 };
      this.#set(sky);
      this.group.add(light, light.target);
      return sky;
    });
    this.#bounce = new PointLight('#ffffff', 0, 5, 1.7);
    this.group.add(this.#bounce);
    this.#bounce.position.copy(this.#bounceAt(here));
    this.#shine();
    // Shadows are only drawn again when something has moved.
    for (const light of this.lights) {
      light.shadow.autoUpdate = false;
      light.shadow.needsUpdate = true;
    }
  }

  get lights(): (DirectionalLight | SpotLight)[] {
    return [this.beam, ...this.skies.map(({ light }) => light)];
  }

  /** Low sun from over the road. Everything it could reach has to be in its shadow map, or it would be lit right through. */
  #sun(): DirectionalLight {
    const beam = new DirectionalLight('#ffd9a0', SUN_STRENGTH);
    const { outer } = this.plan;
    const { back, wall } = linesOf(this.plan);
    const { x0, x1 } = gardenOf(this.plan);
    const target = new Vector3((x0 + x1) / 2, 0, (back - VAN.long - VAN.cab + outer.z1) / 2);
    beam.target.position.copy(target);
    beam.position.copy(target).addScaledVector(SUN, -20);
    beam.updateMatrixWorld();
    beam.target.updateMatrixWorld();
    beam.castShadow = true;
    const camera = beam.shadow.camera;
    beam.shadow.updateMatrices(beam);
    camera.updateMatrixWorld();
    const box = { left: Infinity, right: -Infinity, bottom: Infinity, top: -Infinity, near: Infinity, far: -Infinity };
    for (const [a, b, y0, y1, c, d] of [
      [outer.x0 - 0.1, outer.x1 + 0.1, -0.2, HEIGHT + 0.2, outer.z0 - 0.5, outer.z1 + 0.1],
      [x0 - 0.8, x1 + 0.8, -0.25, 1.6, wall - 1.5, outer.z0],
      [this.plan.gate - 1.4, this.plan.gate + 1.4, -0.25, 2.3, back - VAN.long - VAN.cab - 0.2, wall],
    ] as const) {
      for (const x of [a, b]) for (const y of [y0, y1]) for (const z of [c, d]) {
        const p = new Vector3(x, y, z).applyMatrix4(camera.matrixWorldInverse);
        box.left = Math.min(box.left, p.x);
        box.right = Math.max(box.right, p.x);
        box.bottom = Math.min(box.bottom, p.y);
        box.top = Math.max(box.top, p.y);
        box.near = Math.min(box.near, -p.z);
        box.far = Math.max(box.far, -p.z);
      }
    }
    Object.assign(camera, box, { near: box.near - 1, far: box.far + 1 });
    camera.updateProjectionMatrix();
    const [wide, tall] = [box.right - box.left, box.top - box.bottom];
    const size = RENDER.shadowMapSize * 1.5;
    beam.shadow.mapSize.set(size, Math.round((size * tall) / wide / 64) * 64);
    beam.shadow.bias = -0.0004;
    beam.shadow.normalBias = 0.014;
    beam.shadow.radius = 2.4;
    return beam;
  }

  /** Moves the day along. */
  at(hour: number): void {
    if (Math.abs(hour - this.#hour) < 0.01) return;
    this.#hour = hour;
    this.sky.at(hour);
    this.#shine();
  }

  #shine(): void {
    const { sky, beam } = this;
    beam.color.copy(sky.sun);
    beam.intensity = SUN_STRENGTH * sky.sunShare;
    this.#bounce.color.copy(sky.sun).multiply(FLOOR);
    this.#ambient.color.copy(sky.above);
    this.#ambient.groundColor.copy(sky.below);
    setShine(0.16 + 0.84 * sky.skyShare);
    for (const window of this.skies) if (window !== this.#borrowed) this.#set(window);
  }

  #set(sky: Window): void {
    const { light, place, level } = sky;
    const { from, to, strength, spread, near, reach } = this.#places.get(place)!;
    if (!light.position.equals(from) || light.angle !== spread) {
      light.position.copy(from);
      light.target.position.copy(to);
      light.target.updateMatrixWorld();
      light.updateMatrixWorld();
      light.angle = spread;
      light.distance = reach;
      // Starts past the window wall, which would otherwise shade the whole room.
      light.shadow.camera.near = near;
      light.shadow.camera.updateProjectionMatrix();
      light.shadow.needsUpdate = true;
    }
    light.color.copy(this.sky.sky);
    light.intensity = strength * this.sky.skyShare * MathUtils.smoothstep(level, 0, 1);
  }

  /** Which places are worth lighting, best first: here, then through open doors, then behind the nearest shut ones. */
  #nearest(here: number, open: readonly boolean[], at: { x: number; z: number }): number[] {
    const score = new Map<number, number>([[here, -10]]);
    const spread = (from: number, so: number) => {
      for (const { a, b, x, z, door } of this.#ways) {
        if (a !== from && b !== from) continue;
        const through = door === null || !!open[door];
        const next = a === from ? b : a;
        const cost = so + Math.hypot(at.x - x, at.z - z) + (through ? 0 : 3);
        if (cost >= (score.get(next) ?? Infinity)) continue;
        score.set(next, cost);
        if (through) spread(next, cost);
      }
    };
    spread(here, 0);
    const best = [...score].sort((a, b) => a[1] - b[1]).map(([place]) => place);
    for (const place of this.#places.keys()) if (!best.includes(place)) best.push(place);
    return best.slice(0, LIGHT.skies);
  }

  /** Whether each door is open. */
  step(dt: number, here: number, open: readonly boolean[], at: { x: number; z: number }): void {
    if (!this.#borrowed) {
      const wanted = this.#nearest(here, open, at);
      for (const sky of this.skies) {
        const stays = wanted.includes(sky.place);
        const level = stays ? this.#levelFrom(here, sky.place) : 0;
        if (stays && sky.level === level) continue;
        const step = dt / LIGHT.fadeSeconds;
        sky.level += MathUtils.clamp(level - sky.level, -step, step);
        if (sky.level === 0 && !stays) sky.place = wanted.find((place) => !this.skies.some((other) => other.place === place))!;
        this.#set(sky);
      }
      this.#room = here;
    }
    // The eye gets used to being outside.
    this.#ambient.intensity = MathUtils.damp(this.#ambient.intensity, (this.#room < 0 ? LIGHT.ambientOutside : LIGHT.ambient) * MathUtils.lerp(this.sky.glow, Math.max(this.sky.glow, 0.72), this.#close), 3, dt);
    const home = this.#bounceAt(this.#room);
    const away = this.#bounce.position.distanceTo(home) > 0.01;
    // It fades out in one room and up in the next, rather than sliding through the wall.
    this.#bounce.intensity = MathUtils.damp(this.#bounce.intensity, away ? 0 : this.#bounceNow, 7, dt);
    if (away && this.#bounce.intensity < 0.04) this.#bounce.position.copy(home);
  }

  /** The lights for the front rooms hang just outside their windows, so from the garden they'd shine on the bricks. */
  #levelFrom(here: number, place: number): number {
    const room = this.plan.rooms[place];
    return here < 0 && room?.light.side === 'front' && this.#places.get(place)!.near > 1 ? 0.25 : 1;
  }

  /** Sunlight coming back up off the floor. Rooms at the back get what comes through the doors. */
  #bounceAt(room: number): Vector3 {
    if (room < 0) return new Vector3(this.plan.gate, 0.3, this.plan.outer.z0 - 1.5);
    const from = inFrom(this.plan.rooms[room]!, 0, 0.32);
    return from.addScaledVector(inFrom(this.plan.rooms[room]!, 1, 0.32).sub(from), Math.min(2.6, (this.plan.rooms[room]!.z1 - this.plan.rooms[room]!.z0) * 0.5)).add(new Vector3(0.4, 0, 0));
  }

  get #bounceNow(): number {
    if (this.#room < 0) return 0;
    return (this.plan.rooms[this.#room]!.light.side === 'front' ? 1.5 : 0.8) * this.sky.sunShare;
  }

  /** Brings the light from where you are in close: 0 leaves it where it was, 1 is all the way. */
  borrow(lamp: Lamp | null, t = 0): void {
    this.#close = lamp ? t : 0;
    if (!lamp || t === 0) {
      if (this.#borrowed) {
        this.#borrowed.light.angle = 0;
        this.#set(this.#borrowed);
      }
      this.#borrowed = null;
      return;
    }
    const sky: Window = (this.#borrowed ??= this.skies.find(({ place }) => place === this.#room) ?? this.skies[0]!);
    const { light } = sky;
    const home = this.#places.get(sky.place)!;
    sky.level = 1;
    light.position.lerpVectors(home.from, lamp.from, t);
    light.target.position.lerpVectors(home.to, lamp.to, t);
    light.target.updateMatrixWorld();
    // Your eyes get used to the dark, looking closely at something.
    light.color.copy(this.sky.sky).lerp(CLOSE, t * (1 - this.sky.skyShare) * 0.8);
    light.intensity = MathUtils.lerp(home.strength * this.sky.skyShare, lamp.strength * Math.max(this.sky.skyShare, LIGHT.closeInDark), t);
    light.angle = MathUtils.lerp(home.spread, lamp.spread, t);
    light.shadow.camera.near = MathUtils.lerp(home.near, lamp.near, t);
    light.shadow.camera.updateProjectionMatrix();
    light.shadow.needsUpdate = true;
  }

  /** The shadows cast by the light over a drawer are out of date. */
  stir(): void {
    if (this.#borrowed) this.#borrowed.light.shadow.needsUpdate = true;
  }

  free(): void {
    for (const light of this.lights) light.dispose();
  }
}
