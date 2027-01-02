import { describe, expect, it } from 'vitest';
import './canvas';
import { windowsOf } from '../src/house/plan';
import { typeOf, type TypeKey } from '../src/items/catalogue';
import { furnish, type Thing } from '../src/street/furnish';
import { streetFrom } from '../src/street/street';
import { DAILY } from '../src/tuning';

const street = (seed: number, owned: readonly TypeKey[] = [], learning: readonly number[] = []) => {
  const { plan, kinds } = streetFrom(seed);
  return { plan, ...furnish(plan, kinds, seed, 3, new Set(owned), learning) };
};
const MANY = Array.from({ length: 250 }, (_, i) => street(i * 31 + 7));
const of = (type: TypeKey) => MANY.map(({ things }) => things.filter((thing) => thing.type === type));
const share = (type: TypeKey) => of(type).filter(({ length }) => length).length / MANY.length;
/** Nights there are in everything of a kind on a street, for somebody who finds it all. */
const nights = (type: TypeKey, each: number) => of(type).flat().reduce((sum, { level }) => sum + (level?.goes ?? typeOf(type).holds!.goes!.most), 0) / MANY.length / each;

describe('everyday things', () => {
  it('has all of them about somewhere', () => {
    for (const type of ['toothbrush', 'toothpaste', 'soap', 'pillow', 'blanket', 'doormat', 'bathMat', 'glass', 'bucket', 'matches', 'film', 'cigarettes'] as const) expect(share(type), type).toBeGreaterThan(0.5);
    for (const type of ['filmPlayer', 'washingUpBowl', 'ashtray', 'lighter', 'waterButt', 'lessonBook'] as const) expect(share(type), type).toBeGreaterThan(0.2);
    for (const type of ['keyboard', 'violin', 'guitar', 'tinBath'] as const) expect(share(type), type).toBeGreaterThan(0.06);
  });

  it('leaves enough of what gets used up to keep looking for, and no more', () => {
    for (const [type, each] of [['toiletRoll', DAILY.paper], ['toothpaste', DAILY.paste], ['soap', DAILY.soap], ['cigarettes', DAILY.smokes]] as const) {
      expect(nights(type, each), type).toBeGreaterThan(3);
      // A roll lasts a good while.
      expect(nights(type, each), type).toBeLessThan(type === 'toiletRoll' ? 16 : 10);
    }
    for (const { type, level } of MANY.flatMap(({ things }) => things)) {
      const most = typeOf(type).holds?.goes?.most;
      if (!most) continue;
      // Anything in the back of a car had only just been bought.
      const left = level?.goes ?? most;
      expect(left, type).toBeGreaterThanOrEqual(1);
      expect(left, type).toBeLessThanOrEqual(most);
    }
  });

  it('doesn’t change what else is in a street, whatever you’ve got', () => {
    const plain = ({ things }: { readonly things: readonly Thing[] }) => things.filter(({ type }) => ['book', 'tin', 'bed', 'mug', 'record', 'sofa', 'letter'].includes(type)).map(({ type, variation, room }) => `${type} ${variation} ${room}`);
    for (const seed of [3, 88, 412]) expect(plain(street(seed, ['guitar', 'filmPlayer'], [1]))).toEqual(plain(street(seed)));
  });

  it('is likelier to have the next book for somebody who’s learning', () => {
    const next = typeOf('lessonBook').variations.findIndex(({ look }) => look === 'violin-intermediate');
    const found = (learning: readonly number[]) => Array.from({ length: 150 }, (_, i) => street(i * 17 + 3, ['violin'], learning)).filter(({ things }) => things.some(({ type, variation }) => type === 'lessonBook' && variation === next)).length / 150;
    expect(found([next])).toBeGreaterThan(0.5);
    expect(found([])).toBeLessThan(0.15);
  });

  it('never stands a water butt under a window you could come out of', () => {
    let seen = 0;
    for (const { plan, things } of MANY) for (const { type, at } of things) {
      if (type !== 'waterButt' || at.how !== 'set') continue;
      seen++;
      const half = typeOf('waterButt').size[0] / 2;
      for (const { room, side, opening } of windowsOf(plan)) if (side === 'back' && Math.abs(plan.rooms[room]!.z1 - at.z) < 1.2) expect(Math.abs(opening.at - at.x)).toBeGreaterThan(opening.width / 2 + half);
      for (const { x, z } of plan.doors) if (Math.abs(z - at.z) < 1) expect(Math.abs(x - at.x)).toBeGreaterThan(0.45 + half);
    }
    expect(seen).toBeGreaterThan(40);
  });
});
