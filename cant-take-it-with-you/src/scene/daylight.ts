/**
 * All the light there is. The sun and the sky's general glow are always on. Daylight through
 * the windows comes from a few lights that move from room to room as you do.
 */
import { Color, DepthFormat, DepthTexture, DirectionalLight, Group, HemisphereLight, LessEqualCompare, LinearFilter, MathUtils, PointLight, RedFormat, SpotLight, UnsignedShortType, Vector3, WebGLRenderTarget } from 'three';
import { HEIGHT, highOf, houseOf, linesOf, onVan, outhouseAt, parkedAt, plotAt, topOf, upright, VAN, vanBlock, waysOf, windowsOf, YARD, type Plan, type RoomPlan, type VanPose, type Way } from '../house/plan';
import { setShine } from '../art/build';
import { LIGHT, RENDER, WINDOWS } from '../tuning';
import { Sky } from './sky';

export const SUN = new Vector3(0.24, -0.56, 1).normalize();

/** Somewhere a sky light can be: a room's window, over the van, or over a back garden. */
type Place = { readonly from: Vector3; readonly to: Vector3; readonly strength: number; readonly spread: number; readonly near: number; readonly reach: number; /** Of its own, if it isn't the sky's. */ readonly colour?: Color };
/** A lamp or a screen that's on. Without a `to` you're carrying it, and it lights whatever's round you. */
export type Glow = { readonly id: string; readonly room: number; readonly from: Vector3; readonly to: Vector3 | null; readonly strength: number; readonly spread: number; readonly near: number; readonly reach: number; readonly colour: Color };
/** A light brought in close, to see into a drawer or the van. */
export type Lamp = { readonly from: Vector3; readonly to: Vector3; readonly strength: number; readonly spread: number; readonly near: number };

type Window = { readonly light: SpotLight; place: number; level: number };
const SUN_STRENGTH = 6.5;
/** What a drawer or the van is lit by, whatever the time. */
const CLOSE = new Color('#d6d2c6');
/** What floorboards and carpet send back of the light that falls on them. */
const FLOOR = new Color().setRGB(0.807, 0.557, 0.369);
/** Out of doors, counting down: at the front, and then each back garden. */
const FRONT = -1;
const behind = (house: number) => -2 - house;
/** Lamps are numbered from here up. */
const LAMPS = 1000;

/**
 * Somewhere to draw a light's shadows. Left to itself three.js makes one with a picture in full colour that nothing ever looks
 * at, and twice the depth it needs, which came to more memory than every wall, floor and garden in a street.
 */
function shadowsFor(light: DirectionalLight | SpotLight): void {
  const { width, height } = light.shadow.mapSize;
  const map = new WebGLRenderTarget(width, height, { format: RedFormat, generateMipmaps: false });
  const depth = new DepthTexture(width, height, UnsignedShortType);
  depth.format = DepthFormat;
  depth.compareFunction = LessEqualCompare;
  depth.minFilter = depth.magFilter = LinearFilter;
  map.depthTexture = depth;
  light.shadow.map = map;
}

/** A point out from the inside face of the wall the light comes through. */
function inFrom({ light: { side, at }, x0, x1, z0, z1, y: floor = 0 }: RoomPlan, out: number, high: number): Vector3 {
  const y = floor + high;
  const line = { front: z0 + out, back: z1 - out, left: x0 + out, right: x1 - out }[side];
  return upright(side) ? new Vector3(line, y, at) : new Vector3(at, y, line);
}

/** From the middle of the roof straight down, for somewhere with daylight coming in at the top. */
function overhead(room: RoomPlan): Place {
  const { x0, x1, z0, z1, y = 0 } = room;
  const top = y + highOf(room) - 0.35;
  const [x, z] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const half = Math.max(x1 - x0, z1 - z0) / 2;
  return { from: new Vector3(x, top, z), to: new Vector3(x, y, z + 0.01), strength: 9 + half * half * 1.1, spread: Math.min(Math.atan2(half + 1.5, highOf(room) - 1), 1.25), near: 0.1, reach: 6 + half * 1.8 };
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
  /** The room or garden you're in, and the house whose shadows are being drawn. */
  #here: number;
  #region: number;
  /** What's lit, by its place. */
  readonly #glows = new Map<number, Glow>();
  #carried: Glow | null = null;
  #nextLamp = LAMPS;
  /** How much of its daylight each room is getting, with its curtains as they are. */
  #shares: readonly number[];
  readonly #ways: readonly (Way & { readonly out: number })[];
  #van: VanPose | null;
  /** Which window each room is lit by. */
  readonly #sources: readonly (number | null)[];

  constructor(readonly plan: Plan, room: number, at: { x: number; z: number }, hour = 12, readonly lean = 0) {
    this.#hour = hour;
    this.#van = parkedAt(plan);
    this.sky = new Sky(hour);
    const windows = windowsOf(plan);
    this.#sources = plan.rooms.map(({ light }, i) => {
      const found = windows.findIndex((window) => window.room === i && window.side === light.side && Math.abs(window.opening.at - light.at) < 0.1);
      return found < 0 ? null : found;
    });
    this.#shares = plan.rooms.map(() => 1);
    this.#ways = waysOf(plan).map((way) => ({ ...way, out: this.#outside({ x: way.x + (way.along === 'z' ? 0.01 : 0), z: way.z }) }));
    const here = (this.#here = room < 0 ? this.#outside(at) : room);
    this.#region = plotAt(plan, at.x);
    this.#ambient = new HemisphereLight('#c9ced0', '#978774', (here < 0 ? LIGHT.ambientOutside : LIGHT.ambient) * this.sky.glow);
    this.group.add(this.#ambient);
    plan.rooms.forEach((room, i) => {
      const small = Math.min(room.x1 - room.x0, room.z1 - room.z0) < 2;
      const deep = upright(room.light.side) ? room.x1 - room.x0 : room.z1 - room.z0;
      // In a narrow room it hangs just inside, or it would shine round the ends of the walls.
      this.#places.set(
        i,
        room.rooflights
          ? overhead(room)
          : deep > 8
          ? { from: inFrom(room, -0.7, 2.3), to: inFrom(room, 6, 0.4), strength: 62, spread: 1.15, near: 1.35, reach: 17 }
          : small
          ? { from: inFrom(room, 0.25, HEIGHT - 0.12), to: inFrom(room, Math.min(deep * 0.8, 3.2), 0.4), strength: 7, spread: 1.15, near: 0.08, reach: 7 }
          : { from: inFrom(room, -0.7, 2), to: inFrom(room, Math.min(4, deep), 0.4), strength: 26, spread: 1.05, near: 1.35, reach: 9 },
      );
    });
    this.#overVan(parkedAt(plan));
    // And over the gardens at the back, which the houses keep the sun off.
    plan.houses.forEach(({ outer, plot }, i) => {
      const x = (plot.x0 + plot.x1) / 2;
      const end = plan.fence ? plan.fence.z1 : plot.z1;
      this.#places.set(behind(i), { from: new Vector3(x + 1, 7, end + 1), to: new Vector3(x, 0, outer.z1 + 1.4), strength: 70, spread: 0.92, near: 0.6, reach: 18 });
    });

    this.beam = new DirectionalLight('#ffd9a0', SUN_STRENGTH);
    this.#sun();
    this.group.add(this.beam, this.beam.target);
    const first = this.#nearest(here, [], at);
    this.skies = Array.from({ length: LIGHT.skies }, (_, i) => {
      const light = new SpotLight('#cfd9de', 0, 9, 1, 1, 1.6);
      light.castShadow = true;
      light.shadow.mapSize.setScalar(lean ? 512 : 1024);
      light.shadow.bias = -0.0006;
      light.shadow.normalBias = 0.008;
      light.shadow.radius = 4;
      shadowsFor(light);
      const sky = { light, place: first[i] ?? FRONT, level: 1 };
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

  /** Which bit of the outdoors somewhere is. */
  #outside({ x, z }: { x: number; z: number }): number {
    const house = plotAt(this.plan, x);
    return z > this.plan.houses[house]!.outer.z1 - 1 ? behind(house) : FRONT;
  }

  /** Open sky over the back of the van, for what's in it and anything in the shade of it. */
  #overVan(van: VanPose): void {
    const [from, to] = [onVan(van, -1.6, 5.1), onVan(van, 0, -VAN.long * 0.35)];
    this.#places.set(FRONT, { from: new Vector3(from.x, 4.6, from.z), to: new Vector3(to.x, 0, to.z), strength: 95, spread: 0.8, near: 0.6, reach: 16 });
  }

  /** The van has been left somewhere else, or is on the move, when it casts no shadow. */
  vanAt(van: VanPose | null): void {
    this.#van = van;
    if (van) this.#overVan(van);
    for (const sky of this.skies) if (sky.place === FRONT && sky !== this.#borrowed) this.#set(sky);
    this.#sun();
  }

  /**
   * Low sun from over the road. Everything you could see that it could reach has to be in its
   * shadow map, or it would be lit right through, so the map covers one house and its garden
   * at a time, and moves along the street with you.
   */
  #sun(): void {
    const { beam, plan } = this;
    const house = plan.houses[this.#region]!;
    const { outer, plot } = house;
    const { back, wall } = linesOf(plan);
    const { x0, x1 } = plot;
    const behindIt = outer.z1 + 4.5;
    // The van too, if it's near enough not to spoil the rest.
    const ground = this.#van ? vanBlock(this.#van, 0.15) : [];
    const [vx0, vx1, vz0, vz1] = [Math.min(...ground.map(([x]) => x)), Math.max(...ground.map(([x]) => x)), Math.min(...ground.map(([, z]) => z)), Math.max(...ground.map(([, z]) => z))];
    const by = this.#van && vx1 > x0 - 3 && vx0 < x1 + 3;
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
      [outer.x0 - 0.1, outer.x1 + 0.1, -0.2, topOf(house) + 0.2, outer.z0 - 0.5, outer.z1 + 0.1],
      [x0 - 0.8, x1 + 0.8, -0.25, 1.6, wall - 1.5, behindIt],
      ...(by ? [[vx0, vx1, -0.25, 2.3, vz0, vz1] as const] : []),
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
    const size = RENDER.shadowMapSize[this.lean]!;
    // The same size wherever it is, or it would have to be made again every time it moved.
    if (!beam.shadow.map) {
      beam.shadow.mapSize.set(size, Math.min(Math.round((size * tall) / wide / 64) * 64, 4096));
      shadowsFor(beam);
    }
    beam.shadow.bias = -0.0004;
    beam.shadow.normalBias = 0.014;
    beam.shadow.radius = 1.6;
    beam.shadow.needsUpdate = true;
  }

  #under: readonly number[] = [0, 0, 0];
  /** Moves the day along, under so much cloud, fog and lightning. */
  at(hour: number, cloud = 0, fog = 0, flash = 0): void {
    const under = [cloud, fog, flash] as const;
    if (Math.abs(hour - this.#hour) < 0.01 && under.every((share, i) => Math.abs(share - this.#under[i]!) < 0.01)) return;
    this.#hour = hour;
    this.#under = under;
    this.sky.at(hour, ...under);
    this.#shine();
  }

  #shine(): void {
    const { sky, beam } = this;
    beam.color.copy(sky.sun);
    beam.intensity = SUN_STRENGTH * sky.sunShare;
    this.#tint(null);
    this.#ambient.color.copy(sky.above);
    this.#ambient.groundColor.copy(sky.below);
    setShine(0.16 + 0.84 * sky.skyShare);
    for (const window of this.skies) if (window !== this.#borrowed) this.#set(window);
  }

  /**
   * Everything that's lit. There are only so many lights, and making more would stop the game for a second,
   * so after dark the ones that were the windows' go to the lamps instead.
   */
  glow(glows: readonly Glow[]): void {
    this.#carried = glows.find(({ to }) => !to) ?? null;
    const still = glows.filter(({ to }) => to);
    for (const [place, old] of this.#glows) {
      if (still.includes(old)) continue;
      this.#glows.delete(place);
      this.#places.delete(place);
      for (const sky of this.skies) {
        if (sky.place !== place) continue;
        // Switched off, or moved, which is the same thing as far as the light it gave is concerned.
        const again = still.find(({ id }) => id === old.id);
        sky.place = FRONT;
        sky.level = 0;
        if (sky !== this.#borrowed) this.#set(sky);
        if (!again) continue;
        sky.place = this.#light(again);
        sky.level = 1;
        if (sky !== this.#borrowed) this.#set(sky);
      }
    }
    for (const each of still) this.#light(each);
  }

  /** The place for a lamp, which is made the first time. */
  #light(glow: Glow): number {
    for (const [place, each] of this.#glows) if (each === glow) return place;
    const { from, to, strength, spread, near, reach, colour } = glow;
    const place = this.#nextLamp++;
    this.#glows.set(place, glow);
    this.#places.set(place, { from, to: to!, strength, spread, near, reach, colour });
    return place;
  }

  /** How strong a light in a place is now. Lamps don't care what time it is. */
  #strength(place: number): number {
    const { strength, colour } = this.#places.get(place)!;
    return colour ? strength : strength * this.sky.skyShare * (this.#shares[place] ?? 1);
  }

  #set(sky: Window): void {
    const { light, place, level } = sky;
    const { from, to, spread, near, reach, colour } = this.#places.get(place)!;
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
    light.color.copy(colour ?? this.sky.sky);
    light.intensity = this.#strength(place) * MathUtils.smoothstep(level, 0, 1);
  }

  /** Which places are worth lighting, best first: here, then through open doors, then behind the nearest shut ones. */
  #nearest(here: number, open: readonly boolean[], at: { x: number; z: number }): number[] {
    const score = new Map<number, number>([[here, -10]]);
    const spread = (from: number, so: number) => {
      for (const way of this.#ways) {
        const { x, z, door } = way;
        const [a, b] = [way.a < 0 ? way.out : way.a, way.b < 0 ? way.out : way.b];
        if (a !== from && b !== from) continue;
        const through = door === null || !!open[door];
        const next = a === from ? b : a;
        const cost = so + Math.hypot(at.x - x, at.z - z) + (through ? 0 : 3);
        if (cost >= (score.get(next) ?? Infinity)) continue;
        score.set(next, cost);
        if (through) spread(next, cost);
      }
    };
    // From one garden you can see into the next.
    if (here < 0) {
      for (const [place, { to }] of this.#places) if ((place < 0 || place >= LAMPS) && place !== here) score.set(place, 4 + Math.hypot(at.x - to.x, at.z - to.z));
    }
    spread(here, 0);
    // By day nobody would notice a lamp. After dark, it's the windows nobody would notice.
    for (const [place, { room }] of this.#glows) {
      const so = room < 0 ? score.get(place) : score.get(room);
      if (so === undefined || this.sky.skyShare * (this.#shares[room] ?? 1) > LIGHT.lamplight) score.delete(place);
      else score.set(place, Math.min(so, score.get(place) ?? Infinity) - 8);
    }
    const best = [...score].sort((a, b) => a[1] - b[1]).map(([place]) => place);
    for (const place of this.#places.keys()) if (!best.includes(place) && place < LAMPS) best.push(place);
    return best.slice(0, LIGHT.skies);
  }

  /** `open` is whether each door is, and `drawn` is how far across the curtains are at each window. */
  step(dt: number, room: number, open: readonly boolean[], drawn: readonly number[], at: { x: number; z: number }): void {
    const here = room < 0 ? this.#outside(at) : room;
    const shares = this.#sources.map((window) => (window === null ? 1 : 1 - (1 - WINDOWS.seeps) * (drawn[window] ?? 0)));
    const redo = !this.#borrowed && shares.some((share, i) => share !== this.#shares[i]);
    this.#shares = shares;
    if (redo) for (const sky of this.skies) this.#set(sky);
    this.#follow(room, at);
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
      this.#here = here;
    }
    // The eye gets used to being outside.
    const share = this.#here < 0 ? (outhouseAt(this.plan, at.x, at.z, room < 0 ? 0 : 9) === 'shed' ? LIGHT.ambientShed : LIGHT.ambientOutside) : LIGHT.ambient * MathUtils.lerp(0.42, 1, this.#shares[this.#here]!);
    const lamp = this.#glowing(at);
    this.#ambient.intensity = MathUtils.damp(this.#ambient.intensity, share * MathUtils.lerp(this.sky.glow, Math.max(this.sky.glow, 0.72), this.#close) + (lamp ? lamp.strength * LIGHT.lampAmbient : 0), 3, dt);
    const home = lamp?.from ?? this.#bounceAt(this.#here);
    const carried = lamp && lamp === this.#carried;
    const away = !carried && this.#bounce.position.distanceTo(home) > 0.01;
    // It fades out in one room and up in the next, rather than sliding through the wall.
    this.#bounce.intensity = MathUtils.damp(this.#bounce.intensity, away ? 0 : lamp ? lamp.strength * (carried ? LIGHT.lampCarried : LIGHT.lampGlow) : this.#bounceNow, 7, dt);
    if (!carried && !(away && this.#bounce.intensity < 0.04)) return;
    this.#bounce.position.copy(home);
    this.#tint(lamp);
  }

  /** The lamp that's lighting the whole of where you are, if it's dark enough to matter. What you're carrying comes first. */
  #glowing(at: { x: number; z: number }): Glow | null {
    if (this.sky.skyShare * (this.#shares[this.#here] ?? 1) > LIGHT.lamplight) return null;
    if (this.#carried) return this.#carried;
    let best: Glow | null = null;
    const far = ({ from, strength }: Glow) => Math.hypot(from.x - at.x, from.z - at.z) - strength * 0.1;
    for (const each of this.#glows.values()) if (each.room === this.#here && (!best || far(each) < far(best))) best = each;
    return best;
  }

  #tint(lamp: Glow | null): void {
    if (lamp) this.#bounce.color.copy(lamp.colour);
    else this.#bounce.color.copy(this.sky.sun).multiply(FLOOR);
  }

  /** Moves the sun's shadows along to the next house, once you're well past the one before. */
  #follow(room: number, { x }: { x: number }): void {
    const { plot } = this.plan.houses[this.#region]!;
    const next = room >= 0 ? houseOf(this.plan, room) : x > plot.x0 - 1 && x < plot.x1 + 1 ? this.#region : plotAt(this.plan, x);
    if (next === this.#region) return;
    this.#region = next;
    this.#sun();
  }

  /** How much daylight gets in where you are, from 0 to 1. */
  get share(): number {
    return this.#shares[this.#here] ?? 1;
  }

  /** The house whose shadows are being drawn. */
  get region(): number {
    return this.#region;
  }

  /** The lights for most rooms hang just outside their windows, so from the garden they'd shine on the bricks. */
  #levelFrom(here: number, place: number): number {
    const room = this.plan.rooms[place];
    return here < 0 && room && this.#places.get(place)!.near > 1 && (room.light.side === 'front') === (here === FRONT) ? 0.25 : 1;
  }

  /** Sunlight coming back up off the floor. Rooms at the back get what comes through the doors. */
  #bounceAt(room: number): Vector3 {
    if (room < 0) return new Vector3(this.plan.houses[this.#region]!.gate, 0.3, linesOf(this.plan).wall + YARD.garden - 1.5);
    const from = inFrom(this.plan.rooms[room]!, 0, 0.32);
    return from.addScaledVector(inFrom(this.plan.rooms[room]!, 1, 0.32).sub(from), Math.min(2.6, (this.plan.rooms[room]!.z1 - this.plan.rooms[room]!.z0) * 0.5)).add(new Vector3(0.4, 0, 0));
  }

  get #bounceNow(): number {
    if (this.#here < 0) return 0;
    return (this.plan.rooms[this.#here]!.light.side === 'front' ? 1.5 : 0.8) * this.sky.sunShare * this.#shares[this.#here]!;
  }

  /** Brings the light from where you are in close: 0 leaves it where it was, 1 is all the way. */
  borrow(lamp: Lamp | null, t = 0): void {
    this.#close = lamp ? t : 0;
    const was = this.#lent;
    this.#lent = lamp ? [t, ...lamp.from.toArray(), ...lamp.to.toArray()].join() : '';
    if (!lamp || t === 0) {
      if (this.#borrowed) {
        this.#borrowed.light.angle = 0;
        this.#set(this.#borrowed);
      }
      this.#borrowed = null;
      return;
    }
    const sky: Window = (this.#borrowed ??= this.skies.find(({ place }) => place === this.#here) ?? this.skies[0]!);
    const { light } = sky;
    const home = this.#places.get(sky.place)!;
    sky.level = 1;
    light.position.lerpVectors(home.from, lamp.from, t);
    light.target.position.lerpVectors(home.to, lamp.to, t);
    light.target.updateMatrixWorld();
    // Your eyes get used to the dark, looking closely at something.
    light.color.copy(home.colour ?? this.sky.sky).lerp(CLOSE, t * (1 - this.sky.skyShare) * 0.8);
    light.intensity = MathUtils.lerp(this.#strength(sky.place), lamp.strength * Math.max(this.sky.skyShare, LIGHT.closeInDark), t);
    light.angle = MathUtils.lerp(home.spread, lamp.spread, t);
    light.shadow.camera.near = MathUtils.lerp(home.near, lamp.near, t);
    if (this.#lent === was) return;
    light.shadow.camera.updateProjectionMatrix();
    light.shadow.needsUpdate = true;
  }
  /** Where it was last time, and how far in. */
  #lent = '';

  /** Whether any shadows are due to be drawn again, other than what's in a drawer. */
  get due(): boolean {
    return this.lights.some((light) => light.shadow.needsUpdate && light !== this.#borrowed?.light);
  }

  /** The shadows cast by the light over a drawer are out of date. */
  stir(): void {
    if (this.#borrowed) this.#borrowed.light.shadow.needsUpdate = true;
  }

  free(): void {
    for (const light of this.lights) light.dispose();
  }
}
