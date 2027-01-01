/** How puffed you are. Running, swinging, shoving and struggling all take it out of you, and standing still gives it back. */
import { FIGHT } from '../tuning';

export class Breath {
  level = 1;
  /** Seconds since you last used any. */
  #since = 99;
  #spent = false;

  /** Worn right out, until enough of it is back. */
  get spent(): boolean {
    return this.#spent;
  }

  /** How much there is behind a blow, from `FIGHT.weak` to 1. */
  get strength(): number {
    return this.#spent ? FIGHT.weak : FIGHT.weak + (1 - FIGHT.weak) * Math.min(this.level / 0.4, 1);
  }

  spend(much: number): void {
    this.level = Math.max(0, this.level - much);
    this.#since = 0;
    if (this.level <= FIGHT.spent) this.#spent = true;
  }

  /** `lively` is how much quicker than usual it comes back. */
  step(dt: number, walking: boolean, lively = 1): void {
    this.#since += dt;
    if (this.#since > FIGHT.pause) this.level = Math.min(1, this.level + (walking ? FIGHT.backWalking : FIGHT.back) * lively * dt);
    if (this.level >= FIGHT.recovered) this.#spent = false;
  }
}
