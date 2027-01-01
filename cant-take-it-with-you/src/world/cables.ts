/** Where a cable would go from one thing to another: across the floor, and round by the doorways. */
import { Quaternion, Vector3 } from 'three';
import { roomAt, STOREY, storeyOf, waysOf, YARD, type Way } from '../house/plan';
import type { TypeKey } from '../items/catalogue';
import { siteOf } from '../items/store';
import type { Where } from '../items/workings';
import { POWER } from '../tuning';
import type { World } from './world';

/** The way it lies, from the generator to the thing. */
export type Run = { readonly points: readonly Vector3[]; readonly length: number };

const DOWN = new Vector3(0, -1, 0);
/** Clear of the floor, and how far it keeps from corners outside. */
const LIES = 0.006;
const CORNER = 0.3;

type Node = { readonly at: { readonly x: number; readonly z: number }; readonly rooms: readonly number[]; readonly way?: Way };

export class Cables implements Where {
  readonly #ways: readonly Way[];
  readonly #known = new Map<string, Run | null>();

  constructor(readonly world: World) {
    this.#ways = waysOf(world.plan).filter(({ well }) => !well);
  }

  readonly cable = (from: string, to: string): number | null => this.run(from, to)?.length ?? null;

  readonly near = (id: string, type: TypeKey, metres: number): string[] => {
    const { store, site } = this.world;
    const own = store.get(id).location;
    if (own.place !== 'world') return [];
    const [x, y, z] = own.at;
    const found = store.all().flatMap((item) => {
      const { location } = item;
      if (item.type !== type) return [];
      // With you is near enough, if it's something you could pick up.
      if (location.place === 'hands' || (location.place === 'grid' && location.space === 'backpack')) return [{ id: item.id, far: 0.5 }];
      if (location.place !== 'world' || siteOf(location) !== site || storeyOf(location.at[1]) !== storeyOf(y)) return [];
      if (roomAt(this.world.plan, location.at[0], location.at[2], location.at[1]) !== roomAt(this.world.plan, x, z, y)) return [];
      const far = Math.hypot(location.at[0] - x, location.at[2] - z);
      return far <= metres ? [{ id: item.id, far }] : [];
    });
    return found.sort((a, b) => a.far - b.far).map((each) => each.id);
  };

  /** Worked out once for as long as both of them stay put. */
  run(from: string, to: string): Run | null {
    const { store, site } = this.world;
    const [a, b] = [store.get(from).location, store.get(to).location];
    if (a.place !== 'world' || b.place !== 'world' || siteOf(a) !== site || siteOf(b) !== site || a.wall || b.wall) return null;
    const key = [from, ...a.at, ...a.turn, to, ...b.at, ...b.turn].join();
    let run = this.#known.get(key);
    if (run === undefined) {
      if (this.#known.size > 200) this.#known.clear();
      this.#known.set(key, (run = this.#find(from, to)));
    }
    return run;
  }

  #find(from: string, to: string): Run | null {
    const [start, end] = [this.#tail(from), this.#tail(to)];
    if (!start || !end || storeyOf(start.at(-1)!.y) !== storeyOf(end.at(-1)!.y)) return null;
    const middle = this.#between(start.at(-1)!, end.at(-1)!);
    if (!middle) return null;
    const points = [...start, ...middle, ...end.reverse()];
    const length = points.reduce((sum, p, i) => (i ? sum + p.distanceTo(points[i - 1]!) : 0), 0);
    return length > POWER.longest ? null : { points, length };
  }

  /** Out of the back of something, along whatever it's on, and down over the edge of that to the floor: behind it if there's a way, or else over whichever edge is nearest. */
  #tail(id: string): Vector3[] | null {
    const { world } = this;
    const { location } = world.store.get(id);
    if (location.place !== 'world') return null;
    const { low, high } = world.boxOf(id);
    const turn = new Quaternion(...location.turn);
    const middle = new Vector3((low.x + high.x) / 2, low.y + Math.min((high.y - low.y) * 0.25, 0.12), (low.z + high.z) / 2);
    const storey = storeyOf(low.y) * STOREY;
    let best: { points: Vector3[]; far: number } | null = null;
    for (const [dx, dz, cost] of [[0, -1, 0], [-1, 0, 0.35], [1, 0, 0.35], [0, 1, 0.7]] as const) {
      const way = new Vector3(dx, 0, dz).applyQuaternion(turn).setY(0);
      if (way.lengthSq() < 0.1) continue;
      way.normalize();
      const half = Math.abs(way.x) * (high.x - low.x) * 0.5 + Math.abs(way.z) * (high.z - low.z) * 0.5;
      // Where the thing itself is at that height, and not the shade on top of it.
      const beyond = middle.clone().addScaledVector(way, half + 0.05);
      const side = world.solids.ray(beyond, way.clone().negate(), half + 0.05, (tag) => tag.id !== id);
      const edge = side ? beyond.addScaledVector(way, -side.away) : middle.clone();
      const away = (out: number) => edge.clone().addScaledVector(way, out);
      const floor = this.#floor(edge.x, edge.z, storey);
      /** Whether there's anything to lie on at this distance, higher than the floor. */
      const held = (out: number) => {
        const over = away(out);
        const hit = world.solids.ray(over, DOWN, over.y - floor + 0.3, (tag) => tag.id === id);
        return !!hit && over.y - hit.away > floor + 0.1;
      };
      for (let out = 0.03; out < 1.3; out += 0.05) {
        const over = away(out);
        // It stops at a wall, and goes down between that and whatever it's on.
        if (roomAt(world.plan, over.x, over.z, over.y) !== roomAt(world.plan, middle.x, middle.z, middle.y)) break;
        if (held(out)) continue;
        const far = out + cost;
        if (best && far >= best.far) break;
        const points = [edge.clone()];
        let drop = out;
        if (low.y > floor + 0.1) {
          // Right up against the edge, where it goes over.
          for (let [on, off] = [Math.max(out - 0.05, 0), out]; off - on > 0.004; ) {
            const half = (on + off) / 2;
            if (held(half)) on = half;
            else drop = off = half;
          }
          const lies = low.y + LIES;
          if (drop > 0.08) points.push(away(0.04).setY(lies));
          points.push(away(Math.max(drop - 0.01, 0)).setY(lies + 0.003), away(drop + 0.012).setY(lies - 0.02));
          drop += 0.012;
        }
        points.push(away(drop + 0.03).setY(floor + LIES));
        best = { far, points };
        break;
      }
    }
    return best?.points ?? [middle, middle.clone().setY(this.#floor(middle.x, middle.z, storey) + LIES)];
  }

  #floor(x: number, z: number, storey: number): number {
    return storey || roomAt(this.world.plan, x, z, 0.1) >= 0 ? storey : YARD.ground;
  }

  /** The shortest way across the floor between two places, not counting the ends. */
  #between(a: Vector3, b: Vector3): Vector3[] | null {
    const { plan } = this.world;
    const storey = storeyOf(a.y);
    const roomOf = ({ x, y, z }: Vector3) => roomAt(plan, x, z, y + 0.1);
    const nodes: Node[] = [
      { at: a, rooms: [roomOf(a)] },
      { at: b, rooms: [roomOf(b)] },
      ...this.#ways.filter(({ y }) => storeyOf(y) === storey).map((way) => ({ at: way, rooms: [way.a, way.b], way })),
    ];
    if (!storey) for (const { outer } of plan.houses) for (const x of [outer.x0 - CORNER, outer.x1 + CORNER]) for (const z of [outer.z0 - CORNER, outer.z1 + CORNER]) nodes.push({ at: { x, z }, rooms: [-1] });
    const far = nodes.map(() => Infinity);
    const before = nodes.map(() => -1);
    const done = new Set<number>();
    far[0] = 0;
    for (;;) {
      let now = -1;
      for (let i = 0; i < nodes.length; i++) if (!done.has(i) && far[i]! < (far[now] ?? Infinity)) now = i;
      if (now < 0 || now === 1) break;
      done.add(now);
      for (let i = 0; i < nodes.length; i++) {
        if (done.has(i)) continue;
        const shared = nodes[now]!.rooms.find((room) => nodes[i]!.rooms.includes(room));
        if (shared === undefined || (shared < 0 && !this.#clear(nodes[now]!.at, nodes[i]!.at))) continue;
        const next = far[now]! + Math.hypot(nodes[now]!.at.x - nodes[i]!.at.x, nodes[now]!.at.z - nodes[i]!.at.z);
        if (next >= far[i]!) continue;
        far[i] = next;
        before[i] = now;
      }
    }
    if (far[1] === Infinity) return null;
    const path: Node[] = [];
    for (let i = before[1]!; i > 0; i = before[i]!) path.unshift(nodes[i]!);
    const base = storey * STOREY;
    return path.flatMap(({ at, way }, i) => {
      if (!way) return [new Vector3(at.x, this.#floor(at.x, at.z, base) + LIES, at.z)];
      // Tight round the doorpost that's least out of the way, from one side of the wall to the other.
      const [from, to] = [path[i - 1]?.at ?? a, path[i + 1]?.at ?? b];
      const half = way.width / 2 - 0.05;
      const length = (x: number, z: number) => Math.hypot(from.x - x, from.z - z) + Math.hypot(to.x - x, to.z - z);
      const [dx, dz] = way.along === 'x' ? [half, 0] : [0, half];
      const side = length(way.x + dx, way.z + dz) < length(way.x - dx, way.z - dz) ? 1 : -1;
      const [x, z] = [way.x + dx * side, way.z + dz * side];
      const through = way.along === 'x' ? Math.sign(to.z - from.z) || 1 : Math.sign(to.x - from.x) || 1;
      return [-1, 1].map((end) => {
        const [px, pz] = way.along === 'x' ? [x, z + end * through * 0.14] : [x + end * through * 0.14, z];
        return new Vector3(px, this.#floor(px, pz, base) + LIES, pz);
      });
    });
  }

  /** Whether a straight line out of doors misses every house. */
  #clear(a: { readonly x: number; readonly z: number }, b: { readonly x: number; readonly z: number }): boolean {
    return this.world.plan.houses.every(({ outer }) => {
      let [from, to] = [0, 1];
      for (const [start, step, low, high] of [[a.x, b.x - a.x, outer.x0 + 0.2, outer.x1 - 0.2], [a.z, b.z - a.z, outer.z0 + 0.2, outer.z1 - 0.2]] as const) {
        if (Math.abs(step) < 1e-9) {
          if (start <= low || start >= high) return true;
          continue;
        }
        const [p, q] = [(low - start) / step, (high - start) / step];
        from = Math.max(from, Math.min(p, q));
        to = Math.min(to, Math.max(p, q));
      }
      return from >= to;
    });
  }
}
