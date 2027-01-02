import { describe, expect, it } from 'vitest';
import type { Region } from '../src/house/plan';
import { Unrest, type Mood } from '../src/life/unrest';
import { FUEL } from '../src/tuning';

const ALL = Object.keys(FUEL.drive) as Region[];
/** Goes somewhere each day, and says how each was on getting there. */
function days(where: readonly (Region | null)[], unrest = new Unrest(undefined, 1), from = 1): Mood[] {
  return where.flatMap((region, i) => {
    if (!region) return [];
    const mood = unrest.mood(region, from + i);
    unrest.visited(region, from + i, ALL);
    return [mood];
  });
}

describe('going back to the same place', () => {
  it('fills up from the third day running, and never gets worse than crawling', () => {
    expect(days(Array.from({ length: 8 }, () => 'suburbs' as const))).toEqual([0, 0, 1, 2, 2, 2, 2, 2]);
  });

  it('is fine for weeks if you mix it up', () => {
    const three = days(Array.from({ length: 30 }, (_, i) => (['suburbs', 'highStreet', 'estate'] as const)[i % 3]!));
    expect(Math.max(...three)).toBe(0);
    const two = days(Array.from({ length: 30 }, (_, i) => (i % 2 ? 'highStreet' : 'suburbs')));
    expect(Math.max(...two.slice(0, 9))).toBe(0);
    expect(Math.max(...two)).toBeGreaterThan(0);
  });

  it('settles down within a few days of being left alone, and is quieter than usual after a week', () => {
    const unrest = new Unrest(undefined, 1);
    days(['suburbs', 'suburbs', 'suburbs', 'suburbs'], unrest);
    expect(Array.from({ length: 12 }, (_, i) => unrest.mood('suburbs', 5 + i))).toEqual([2, 1, 1, 0, 0, 0, 0, 0, 0, 0, -1, -1]);
    // One that's never been visited goes the same way, and nothing ever empties out altogether.
    expect(unrest.mood('estate', 5)).toBe(0);
    expect(unrest.mood('estate', 7)).toBe(-1);
    expect(unrest.stirred('estate', 400)).toBe(-1.5);
    // And then it's as usual again the next day, for having been gone back to.
    unrest.visited('estate', 20, ALL);
    expect(unrest.mood('estate', 21)).toBe(0);
  });

  it('comes back from a save as it was, and a save from before it starts as usual', () => {
    const unrest = new Unrest(undefined, 3);
    days(['estate', 'suburbs', 'estate', 'estate', 'estate'], unrest, 3);
    const again = new Unrest(JSON.parse(JSON.stringify(unrest.save())), 90);
    for (const region of ALL) for (const day of [8, 9, 12, 20]) expect(again.stirred(region, day)).toBe(unrest.stirred(region, day));
    for (const region of ALL) expect(new Unrest(undefined, 40).mood(region, 40)).toBe(0);
  });
});
