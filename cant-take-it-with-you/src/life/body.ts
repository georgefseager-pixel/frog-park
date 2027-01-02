/** You: hungry, thirsty, hurt and tired. Only rules here, so tests can live through weeks of it. */
import { COOKING, LIFE, SKY_HOURS } from '../tuning';

/** What's written down. */
export type Body = {
  readonly food: number;
  readonly water: number;
  readonly health: number;
  readonly wounds: number;
  /** Hours until the next of them stops bleeding by itself. */
  readonly clots?: number;
  /** Hours since midnight before the first day. */
  readonly hours: number;
  /** Until when you've a coffee inside you. */
  readonly awake?: number;
};

export type Harm = 'bite' | 'claw' | 'glass' | 'fall';

/** What something does for you when it's used up. */
export type Use = {
  readonly verb: 'Eat' | 'Drink' | 'Bandage';
  readonly food?: number;
  readonly water?: number;
  /** How to say one of them, and several, once it's gone: "a tin of {detail}", "# tins of {detail}". */
  readonly served?: readonly [one: string, more: string];
};

export const NEW_BODY: Body = { food: 0.85, water: 0.85, health: 1, wounds: 0, hours: LIFE.firstHour };

const within = (v: number, low = 0, high = 1) => Math.min(Math.max(v, low), high);

export class Life {
  food: number;
  water: number;
  health: number;
  wounds: number;
  #clots: number;
  hours: number;
  #awake: number;
  /** How quickly you get better, for how you're feeling. */
  spirits = 1;
  /** Nothing can finish you off until this hour: a moment to see how bad it is. */
  #spared = 0;

  constructor(body: Partial<Body> = {}) {
    const from = { ...NEW_BODY, ...body };
    const good = (v: number, or: number) => (Number.isFinite(v) ? v : or);
    this.food = within(good(from.food, 1));
    this.water = within(good(from.water, 1));
    // However it was saved, opening the game is never what kills you.
    this.health = within(good(from.health, 1), 0.02);
    this.wounds = Math.round(within(good(from.wounds, 0), 0, LIFE.mostWounds));
    this.#clots = within(good(from.clots ?? LIFE.clots, LIFE.clots), 0, LIFE.clots);
    this.hours = Math.max(good(from.hours, LIFE.firstHour), 0);
    this.#awake = good(from.awake ?? 0, 0);
  }

  save(): Body {
    const round = (v: number) => Math.round(v * 1e4) / 1e4;
    return { food: round(this.food), water: round(this.water), health: round(this.health), wounds: this.wounds, ...(this.wounds && { clots: round(this.#clots) }), hours: round(this.hours), ...(this.#awake > this.hours && { awake: round(this.#awake) }) };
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
    this.pass(dt / LIFE.secondsPerHour);
  }

  /** Lets hours go by. Asleep, it goes slower, unless you went to bed without. */
  pass(hours: number, asleep: { readonly food: boolean; readonly water: boolean } | null = null): void {
    if (this.dead) return;
    const pace = asleep ? LIFE.asleep : 1;
    const of = (fed: boolean | undefined) => (fed === undefined ? 1 : fed ? LIFE.asleep : LIFE.without);
    this.hours += hours;
    this.food = within(this.food - (hours * of(asleep?.food)) / LIFE.foodHours);
    this.water = within(this.water - (hours * of(asleep?.water)) / LIFE.waterHours);
    const empty = Number(this.food === 0) + Number(this.water === 0);
    if (empty) this.health = within(this.#starved(empty * hours * pace));
    // One wound closes after another, however long it's been left.
    for (let left = hours; this.wounds && left > 0; ) {
      const bled = Math.min(left, this.#clots);
      if (this.health > LIFE.bleedsDownTo) this.health = Math.max(this.health - this.wounds * bled * LIFE.bleedPerHour * pace, LIFE.bleedsDownTo);
      left -= bled;
      if ((this.#clots -= bled) <= 1e-9) this.#closed();
    }
    if (!empty && !this.wounds && Math.min(this.food, this.water) > LIFE.healsAbove) this.health = within(this.health + hours * LIFE.healPerHour * this.spirits);
  }

  /** What's left after so many hours with nothing. The last of it goes at half the speed, as there has to be time for one more try. */
  #starved(hours: number): number {
    const quick = Math.min(Math.max(this.health - LIFE.lastLegs, 0) * LIFE.starveHours, hours);
    return this.health - (quick + (hours - quick) / 2) / LIFE.starveHours;
  }

  /** What's wearing you down without anyone touching you, worst first. */
  get failing(): ('thirst' | 'hunger')[] {
    return [...(this.water === 0 ? (['thirst'] as const) : []), ...(this.food === 0 ? (['hunger'] as const) : [])];
  }

  #closed(): void {
    this.wounds--;
    this.#clots = LIFE.clots;
  }

  /** How many hours there are until you'd get up. */
  get untilMorning(): number {
    return (LIFE.wakeHour - this.hour + 24) % 24 || 24;
  }

  /** Sleeps until morning. `full` is whether you'd had enough to eat and drink, and `comfort` how much good it does you there. Returns how long that was. */
  sleep(full: { readonly food: boolean; readonly water: boolean } = { food: true, water: true }, comfort = 1): number {
    const hours = this.untilMorning;
    // A long sleep does more good than a nap. Going without or a wound spoils it.
    const without = Number(!full.food) + Number(!full.water);
    const rested = (this.wounds ? LIFE.sleepsHurt : 1) * Math.min(hours / 8, 1) * [1, 0.35, 0][without]!;
    // Nobody dies in their sleep: you wake up with whatever you had left to do something about it.
    const least = Math.min(this.health, LIFE.wakesWith);
    this.pass(hours, full);
    this.health = Math.max(within(this.health + LIFE.sleepHeals * rested * comfort - (without === 2 ? LIFE.badNight : 0)), least);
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
    this.#closed();
    this.health = within(this.health + LIFE.bandageHeals);
  }

  /** A coffee. It isn't much of a drink, but it keeps you going. */
  coffee(): void {
    this.water = within(this.water + COOKING.coffee.water);
    this.#awake = this.hours + COOKING.coffee.hours;
  }

  /** How much quicker you get your breath back than you would without one. */
  get lively(): number {
    return this.#awake > this.hours ? COOKING.coffee.breath : 1;
  }

  /** You've been bitten, clawed or cut, or had a fall. `luck` is from 0 to 1, and `share` how much of it gets through what you've got on. */
  hurt(how: Harm, luck: number, share = 1): void {
    if (this.dead) return;
    const left = this.health - LIFE[how] * share;
    // Nothing takes you from standing to dead: first you're on your last legs, and can see that you are. Only they ever kill you.
    const spared = this.health > LIFE.lastLegs || this.hours < this.#spared || how === 'glass' || how === 'fall';
    if (this.health > LIFE.lastLegs && left <= LIFE.lastLegs) this.#spared = this.hours + LIFE.mercy / LIFE.secondsPerHour;
    this.health = spared ? Math.max(left, Math.min(this.health, LIFE.leftWith)) : Math.max(left, 0);
    if (how !== 'fall' && luck < (how === 'bite' ? LIFE.wound : LIFE.clawWound) && this.wounds < LIFE.mostWounds) this.wounds++;
  }
}
