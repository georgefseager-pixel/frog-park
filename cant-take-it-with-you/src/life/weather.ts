/**
 * The weather. Rain that starts of an evening and goes on into the next morning, which is rare, and now and then a shower or
 * fog in the day, when you're out in it. It all follows from the home's own seed, so there's nothing to save, and closing the
 * game can't change it. Hours are since midnight before the first day.
 */
import { makeRng } from '../rng';
import { RAIN, WEATHER } from '../tuning';

export type Spell = { readonly from: number; readonly to: number; /** From 0 to 1. */ readonly heavy: number };
export type Fog = { readonly from: number; readonly to: number; /** From 0 to 1. */ readonly thick: number };
const between = ([low, high]: readonly [number, number], share: number) => low + share * (high - low);

/** The rain that starts in the evening of a day, if any does. */
export function spellOn(seed: number, day: number): Spell | null {
  if (day < RAIN.notBefore) return null;
  const rng = makeRng((seed * 131 + day * 40503) ^ 0x510e527f);
  rng();
  const [roll, starts, stops, heavy] = [rng(), rng(), rng(), rng()];
  if (roll > RAIN.chance) return null;
  const midnight = (day - 1) * 24;
  return { from: midnight + between(RAIN.starts, starts), to: midnight + 24 + between(RAIN.stops, stops), heavy: between(RAIN.heavy, heavy) };
}

/** What a day itself is like. Never both, and mostly neither. */
export function dayOf(seed: number, day: number): { readonly rain?: Spell; readonly fog?: Fog } {
  if (day < RAIN.notBefore) return {};
  const { shower, fog } = WEATHER;
  const rng = makeRng((seed * 193 + day * 60493) ^ 0x3ad8025f);
  rng();
  const [roll, starts, lasts, much] = [rng(), rng(), rng(), rng()];
  const midnight = (day - 1) * 24;
  if (roll < shower.chance) {
    const from = midnight + between(shower.starts, starts);
    return { rain: { from, to: from + between(shower.lasts, lasts), heavy: between(shower.heavy, much) } };
  }
  if (roll < shower.chance + fog.chance) return { fog: { from: midnight + fog.starts, to: midnight + between(fog.stops, lasts), thick: between(fog.thick, much) } };
  return {};
}

export class Weather {
  constructor(
    readonly seed: number,
    /** One that's always there, for trying it out. */
    readonly extra: { readonly rain?: Spell; readonly fog?: Fog } | null = null,
  ) {}

  /** Every spell with any of itself between two times. */
  #spells(from: number, to: number): Spell[] {
    const found: Spell[] = this.extra?.rain ? [this.extra.rain] : [];
    for (let day = Math.max(Math.floor(from / 24), 1); day <= Math.floor(to / 24) + 1; day++) {
      for (const spell of [spellOn(this.seed, day), dayOf(this.seed, day).rain]) if (spell) found.push(spell);
    }
    return found.filter((spell) => spell.to > from && spell.from < to);
  }

  /** How hard it's raining, from 0 to 1. It comes on over a while, and goes off the same way. */
  raining(hour: number): number {
    return this.#spells(hour - 0.01, hour + 0.01).reduce((most, { from, to, heavy }) => Math.max(most, heavy * Math.min(Math.max((hour - from) / RAIN.comesOn, 0), Math.max((to - hour) / RAIN.comesOn, 0), 1)), 0);
  }

  /** How thick the fog is, from 0 to 1. It's there before you're up, and goes slowly. */
  foggy(hour: number): number {
    const fogs = [this.extra?.fog, dayOf(this.seed, Math.max(Math.floor(hour / 24) + 1, 1)).fog];
    return fogs.reduce((most, fog) => (fog ? Math.max(most, fog.thick * Math.min(Math.max((hour - fog.from) / 1.5, 0), Math.max((fog.to - hour) / WEATHER.fog.thins, 0), 1)) : most), 0);
  }

  /** Whether it's the kind of rain that comes with thunder. */
  stormy(hour: number): boolean {
    return this.raining(hour) >= WEATHER.stormy;
  }

  /** What to expect, setting off now: what it's doing, or will be before you've been there long. */
  ahead(hour: number): 'storm' | 'rain' | 'fog' | 'later' | null {
    const now = this.raining(hour);
    if (now > 0.1) return this.#spells(hour, hour + 1).some(({ heavy }) => heavy >= WEATHER.stormy) ? 'storm' : 'rain';
    if (this.foggy(hour + 1) > 0.25) return 'fog';
    return [1, 2, 3, 4, 5].some((on) => this.raining(hour + on) > 0.1) ? 'later' : null;
  }

  /** How much cloud there is, which is there before the rain and after it. */
  cloud(hour: number): number {
    return this.#spells(hour - RAIN.clouds, hour + RAIN.clouds).reduce((most, { from, to }) => Math.max(most, Math.min((hour - from) / RAIN.clouds + 1, (to - hour) / RAIN.clouds + 1, 1)), 0);
  }

  /** How wet the ground is. It takes a few hours to dry. */
  wet(hour: number): number {
    return this.#spells(hour - RAIN.dries, hour + 0.01).reduce((most, { from, to }) => Math.max(most, Math.min((hour - from) / (RAIN.comesOn * 2), 1, 1 - (hour - to) / RAIN.dries)), 0);
  }

  /** How many cups have come down on each square metre between two times. */
  fallen(from: number, to: number): number {
    return this.#spells(from, to).reduce((sum, spell) => sum + Math.max(Math.min(to, spell.to) - Math.max(from, spell.from), 0) * spell.heavy * RAIN.falls, 0);
  }
}
