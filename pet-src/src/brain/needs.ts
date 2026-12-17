/**
 * The pet's four needs, each from 0 to 100 where 100 is fully satisfied
 * (so hunger 100 means full, and hunger 15 means very hungry). Pure logic.
 */
export const NEED_NAMES = ['hunger', 'energy', 'fun', 'affection'] as const;
export type NeedName = (typeof NEED_NAMES)[number];
export type Needs = Record<NeedName, number>;
export type Mood = 'happy' | 'content' | 'sulky';

export interface NeedsTuning {
  decayPerHour: Needs;
  awayDecayFactor: number;
  needFloor: number;
  awayEnergyGainPerHour: number;
  sulkyBelow: number;
  happyAbove: number;
  energyGainPerHourAsleep: number;
  asleepDecayFactor: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Lowers a need, but never below the floor. A need already under the floor is left alone. */
function lower(value: number, amount: number, floor: number): number {
  return value <= floor ? value : Math.max(floor, value - amount);
}

export function changeNeed(needs: Needs, name: NeedName, amount: number): void {
  needs[name] = clamp(needs[name] + amount, 0, 100);
}

/** Time passing while the game is open. */
export function decayWhileOpen(needs: Needs, seconds: number, asleep: boolean, t: NeedsTuning): void {
  const hours = seconds / 3600;
  const factor = asleep ? t.asleepDecayFactor : 1;
  for (const name of NEED_NAMES) {
    if (name === 'energy') continue;
    needs[name] = lower(needs[name], t.decayPerHour[name] * factor * hours, t.needFloor);
  }
  needs.energy = asleep
    ? clamp(needs.energy + t.energyGainPerHourAsleep * hours, 0, 100)
    : lower(needs.energy, t.decayPerHour.energy * hours, t.needFloor);
}

/** Time passing while the game was closed: a gentler decay, and the pet naps. */
export function decayWhileAway(needs: Needs, seconds: number, t: NeedsTuning): void {
  const hours = Math.max(0, seconds) / 3600;
  for (const name of NEED_NAMES) {
    if (name === 'energy') continue;
    needs[name] = lower(needs[name], t.decayPerHour[name] * t.awayDecayFactor * hours, t.needFloor);
  }
  needs.energy = clamp(needs.energy + t.awayEnergyGainPerHour * hours, 0, 100);
}

export function moodOf(needs: Needs, t: NeedsTuning): Mood {
  const values = NEED_NAMES.map((n) => needs[n]);
  if (Math.min(...values) < t.sulkyBelow) return 'sulky';
  const average = values.reduce((a, b) => a + b, 0) / values.length;
  return average >= t.happyAbove ? 'happy' : 'content';
}
