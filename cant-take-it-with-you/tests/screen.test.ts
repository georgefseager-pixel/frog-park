/** Filling the screen from the Home Screen, where iPhones say the page is shorter than it is. */
import { describe, expect, it } from 'vitest';
import { shouldBe } from '../src/screen';

const phone = { width: 390, height: 844 };
const at = (width: number, height: number, top = 0, screen = phone) => shouldBe({ page: { width, height }, screen, top });

describe('the height of the page', () => {
  it('is the whole screen sideways, however far short the phone says it is', () => {
    expect(at(844, 343)).toBe(390);
    expect(at(852, 334, 0, { width: 393, height: 852 })).toBe(393);
    expect(at(844, 390)).toBeNull();
    // Some phones give their screen the way it's being held.
    expect(at(844, 343, 0, { width: 844, height: 390 })).toBe(390);
  });

  it('is the whole screen upright, if it goes behind the clock', () => {
    expect(at(390, 797, 47)).toBe(844);
    expect(at(390, 844, 47)).toBeNull();
    // Starting below the clock is how some were added to the Home Screen, and right.
    expect(at(390, 797)).toBeNull();
  });

  it('is left alone when there’s a good reason for it', () => {
    // A keyboard, or half a screen on an iPad.
    expect(at(390, 508, 47)).toBeNull();
    expect(at(507, 1024, 24, { width: 768, height: 1024 })).toBeNull();
    // iPads keep the clock whichever way up they are.
    expect(at(1024, 744, 0, { width: 768, height: 1024 })).toBeNull();
  });
});
