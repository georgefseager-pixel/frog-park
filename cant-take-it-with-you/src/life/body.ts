/** You: hungry, thirsty, hurt and tired. Only rules here, so tests can live through weeks of it. */
import { LIFE, SKY_HOURS } from '../tuning';

/** What's written down. */
export type Body = {
  readonly food: number;
  readonly water: number;
  readonly health: number;
  readonly wounds: number;
  /** Hours since midnight before the first day. */
  readonly hours: number;
};

/** What something does for you when it's used up. */
export type Use = { readonly verb: 'Eat' | 'Drink' | 'Bandage'; readonly food?: number; readonly water?: number };

export const NEW_BODY: Body = { food: 0.85, water: 0.85, health: 1, wounds: 0, hours: LIFE.firstHour };

const within = (v: number, low = 0, high = 1) => Math.min(Math.max(v, low), high);

export class Life {
  food: number;
  water: number;
  health: number;
  wounds: number;
  hours: number;
  /** Seconds since you were last hit. */
  #since = Infinity;

  constructor(body: Partial<Body> = {}) {
    const from = { ...NEW_BODY, ...body };
    const good = (v: number, or: number) => (Number.isFinite(v) ? v : or);
    this.food = within(good(from.food, 1));
    this.water = within(good(from.water, 1));
    // However it was saved, opening the game is never what kills you.
    this.health = within(good(from.health, 1), 0.02);
    this.wounds = Math.round(within(good(from.wounds, 0), 0, LIFE.mostWounds));
    this.hours = Math.max(good(from.hours, LIFE.firstHour), 0);
  }

  save(): Body {
    const round = (v: number) => Math.round(v * 1e4) / 1e4;
    return { food: round(this.food), water: round(this.water), health: round(this.health), wounds: this.wounds, hours: round(this.hours) };
  }

  get dead(): boolean {
    return this.health <= 0;
  }

  /** 1 on the first day. */
  get day(): number {
    return Math.floor(this.hours / 24) + 1;
  }

  /** Hours since midnight. */
  get hour(): number {
    return this.hours % 24;
  }

  get dark(): boolean {
    return this.hour >= SKY_HOURS.dusk || this.hour < SKY_HOURS.dawn + 0.8;
  }

  /** Lets real seconds go by. */
  step(dt: number): void {
    this.#since += dt;
    this.pass(dt / LIFE.secondsPerHour);
  }

  /** Lets hours go by. */
  pass(hours: number, asleep = false): void {
    if (this.dead) return;
    const pace = asleep ? LIFE.asleep : 1;
    this.hours += hours;
    this.food = within(this.food - (hours * pace) / LIFE.foodHours);
    this.water = within(this.water - (hours * pace) / LIFE.waterHours);
    const empty = Number(this.food === 0) + Number(this.water === 0);
    if (empty) this.health = within(this.health - (empty * hours * pace) / LIFE.starveHours);
    if (this.wounds && this.health > LIFE.bleedsDownTo) {
      this.health = Math.max(this.health - this.wounds * hours * LIFE.bleedPerHour * pace, LIFE.bleedsDownTo);
    }
    if (!empty && !this.wounds && Math.min(this.food, this.water) > LIFE.healsAbove) this.health = within(this.health + hours * LIFE.healPerHour);
  }

  /** Sleeps until morning. Returns how long that was. */
  sleep(): number {
    const hours = (LIFE.wakeHour - this.hour + 24) % 24 || 24;
    // A long sleep does more good than a nap, and hunger or a wound spoils it.
    const rested = this.wounds || Math.min(this.food, this.water) === 0 ? 0 : Math.min(hours / 8, 1);
    // Nobody dies in their sleep: you wake up with whatever you had left to do something about it.
    const least = Math.min(this.health, LIFE.leftWith);
    this.pass(hours, true);
    this.health = Math.max(within(this.health + LIFE.sleepHeals * rested), least);
    return hours;
  }

  /** Whether it would do you any good now. */
  wants({ verb }: Use): boolean {
    return verb === 'Bandage' ? this.wounds > 0 : verb === 'Eat' ? this.food < 0.93 : this.water < 0.93;
  }

  use({ verb, food = 0, water = 0 }: Use): void {
    this.food = within(this.food + food);
    this.water = within(this.water + water);
    if (verb !== 'Bandage' || !this.wounds) return;
    this.wounds--;
    this.health = within(this.health + LIFE.bandageHeals);
  }

  /** Whether a hit would land. They can't come one on top of another. */
  get open(): boolean {
    return this.#since >= LIFE.hitGap && !this.dead;
  }

  /** Something has hit you. Returns whether it landed. `luck` is from 0 to 1. */
  hit(luck: number): boolean {
    if (!this.open) return false;
    this.#since = 0;
    const left = this.health - LIFE.hit;
    // No one hit takes you from standing to dead: first you're on your last legs, and can see that you are.
    this.health = this.health > LIFE.lastLegs ? Math.max(left, LIFE.leftWith) : Math.max(left, 0);
    if (luck < LIFE.wound && this.wounds < LIFE.mostWounds) this.wounds++;
    return true;
  }
}
