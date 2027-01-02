import { describe, expect, it } from 'vitest';
import { landing, Leg, ROUND, scoreAt, settled, WIRES } from '../src/games/darts';
import { DARTS } from '../src/tuning';

const round = (number: number, r: number) => {
  const turn = (ROUND.indexOf(number as (typeof ROUND)[number]) / 20) * Math.PI * 2;
  return scoreAt(Math.sin(turn) * r, Math.cos(turn) * r);
};
const middle = (wires: readonly [number, number]) => (wires[0] + wires[1]) / 2;
const board = { x: 196, y: 330, scale: 600 };
const flick = (vx: number, vy: number, x = 196) => landing({ x, y: 660, vx, vy }, board);

describe('a dartboard', () => {
  it('has twenty at the top, and everything where it should be', () => {
    expect(new Set(ROUND).size).toBe(20);
    expect(scoreAt(0, 0.05).worth).toBe(20);
    expect(scoreAt(0.05, 0).worth).toBe(6);
    expect(scoreAt(0, -0.05).worth).toBe(3);
    expect(scoreAt(-0.05, 0).worth).toBe(11);
    for (const number of ROUND) {
      expect(round(number, 0.05)).toEqual({ worth: number, says: `${number}` });
      expect(round(number, middle(WIRES.treble))).toEqual({ worth: number * 3, says: `Treble ${number}` });
      expect(round(number, middle(WIRES.double))).toEqual({ worth: number * 2, says: `Double ${number}` });
      expect(round(number, WIRES.double[1] + 0.005).worth).toBe(0);
    }
    expect([scoreAt(0, 0.003).worth, scoreAt(0.012, 0).worth]).toEqual([50, 25]);
  });
});

describe('a leg of darts', () => {
  it('counts down to nothing, and not past it', () => {
    const leg = new Leg();
    for (let i = 0; i < 4; i++) leg.throw(round(20, middle(WIRES.treble)));
    expect([leg.left, leg.thrown, leg.spent]).toEqual([61, 4, true]);
    leg.next();
    leg.throw(round(20, middle(WIRES.treble)));
    expect([leg.left, leg.spent]).toEqual([1, false]);
    leg.throw(round(5, 0.05));
    // Too many, so none of that turn counts.
    expect([leg.left, leg.bust, leg.spent, leg.out]).toEqual([61, true, true, false]);
    leg.next();
    leg.throw(round(20, middle(WIRES.treble)));
    leg.throw(round(1, 0.05));
    expect([leg.left, leg.out, leg.thrown]).toEqual([0, true, 8]);
  });
});

describe('throwing one', () => {
  it('goes where you flick it, and higher the harder you do', () => {
    const straight = flick(0, -DARTS.usual)!;
    expect(Math.hypot(straight.x, straight.y)).toBeLessThan(1e-9);
    expect(flick(150, -DARTS.usual)!.x).toBeGreaterThan(0.03);
    expect(flick(-150, -DARTS.usual)!.x).toBeLessThan(-0.03);
    expect(flick(0, -DARTS.usual * 1.5)!.y).toBeGreaterThan(0.05);
    expect(flick(0, -DARTS.usual / 1.5)!.y).toBeLessThan(-0.05);
    // From one side, it's flicked back towards the middle.
    expect(flick(0, -DARTS.usual, 256)!.x).toBeCloseTo(0.1, 5);
  });

  it('stays in your hand if it’s hardly moved, or moved the wrong way', () => {
    for (const [vx, vy] of [[0, 0], [0, -100], [0, 900], [1200, -400]] as const) expect(flick(vx, vy)).toBeNull();
  });

  it('can be learnt by a hand that’s always too fast or too slow', () => {
    for (const mine of [380, 700, 4000, 7000]) {
      let usual: number = DARTS.usual;
      let throws = 0;
      for (; throws < 12; throws++) {
        const { y } = landing({ x: 196, y: 660, vx: 0, vy: -mine }, board, usual)!;
        if (Math.abs(y) < WIRES.edge) break;
        usual = settled(usual, mine, y);
      }
      expect(throws, `${mine}`).toBeLessThan(4);
      // And once it's on the board, nothing's being adjusted behind your back.
      expect(settled(usual, mine, 0.1)).toBe(usual);
    }
  });

  it('is hard enough that nobody gets three hundred and one in a minute', () => {
    // A steady hand: a tenth either way on speed, and a couple of degrees.
    let seed = 7;
    const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const wobble = () => rng() + rng() + rng() - 1.5;
    const darts = Array.from({ length: 200 }, () => {
      const leg = new Leg();
      while (!leg.out && leg.thrown < 400) {
        const speed = DARTS.usual * Math.exp(wobble() * 0.2);
        const { x, y } = flick(speed * wobble() * 0.07, -speed)!;
        if (leg.spent) leg.next();
        leg.throw(scoreAt(x, y));
      }
      return leg.thrown;
    }).sort((a, b) => a - b);
    expect(darts[100]).toBeGreaterThan(14);
    expect(darts[100]).toBeLessThan(60);
  });
});
