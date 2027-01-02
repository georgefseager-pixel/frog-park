/** How far off things can be heard, in metres. Heavier is always louder. */
import { BODY, NOISE_METRES } from '../tuning';

const within = (v: number, low: number, high: number) => Math.min(Math.max(v, low), high);

/** Something heavy being carried or dragged along. */
export function carryNoise(kilograms: number): number {
  const { from, perKilogram, least, most } = NOISE_METRES.carry;
  return within(from + perKilogram * kilograms, least, most);
}

/** A footstep. `laden` is the weight of any furniture you've got hold of, and `shod` how much louder what you're wearing makes it. Creeping along is quieter, and hurrying isn't. */
export function stepNoise(speed: number, running: boolean, laden: number | null, shod = 1): number {
  const step = (running ? NOISE_METRES.run : NOISE_METRES.walk * within(speed / BODY.walkSpeed, 0.4, 1)) * shod;
  return laden === null ? step : Math.max(carryNoise(laden), running ? step : 0);
}

/** Something landing, `speed` in metres a second. Setting a thing down with care is much quieter than dropping it. */
export function dropNoise(kilograms: number, speed: number): number {
  const { from, perKilogram, least, most } = NOISE_METRES.drop;
  return within(from + perKilogram * kilograms, least, most) * within(speed / 2.4, 0.4, 1);
}

type Falling = { y: number; speed: number; fastest: number };

/** Notices things hitting the floor, and how hard. */
export class Impacts {
  readonly #falling = new Map<string, Falling>();

  /** Something has moved, and its middle is now this high. Returns how fast it hit, if it just did. */
  moved(id: string, y: number, dt: number): number | null {
    const was = this.#falling.get(id);
    if (!was || dt <= 0) {
      this.#falling.set(id, { y, speed: 0, fastest: 0 });
      return null;
    }
    const speed = (was.y - y) / dt;
    // The floor stops it partway through a frame, so the last one looks slower than it was.
    const hit = was.speed > 0.55 && speed < was.speed * 0.45 ? was.fastest : null;
    was.y = y;
    was.speed = speed;
    was.fastest = hit === null ? Math.max(was.fastest, speed) : 0;
    return hit;
  }

  settled(id: string): void {
    this.#falling.delete(id);
  }
}
