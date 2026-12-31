import { describe, expect, it } from 'vitest';
import { GRIDS, HOME_SHARES, NOISE_METRES } from '../src/tuning';
import { BASE } from '../vite.config';

describe('tuning', () => {
  it('has home shares that add up to one', () => {
    expect(Object.values(HOME_SHARES).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });

  it('gives every space a usable grid', () => {
    for (const { cols, rows } of Object.values(GRIDS)) {
      expect(Number.isInteger(cols) && cols > 0).toBe(true);
      expect(Number.isInteger(rows) && rows > 0).toBe(true);
    }
  });

  it('makes a crowbar quieter than forcing a door by hand', () => {
    expect(NOISE_METRES.forceDoorWithCrowbar).toBeLessThan(NOISE_METRES.forceDoorByHand);
  });
});

it('is built for its own folder on the shared site', () => {
  expect(BASE).toBe('/frog-park/cant-take-it-with-you/');
});
