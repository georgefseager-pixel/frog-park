import './canvas';
import { beforeAll, describe as group, expect, it } from 'vitest';
import { CATALOGUE, DRAWER_KEYS, TYPE_KEYS, typeOf, type TypeKey } from '../src/items/catalogue';
import { partsOf } from '../src/items/packing';
import { gridFor } from '../src/items/store';
import { makeRng } from '../src/rng';
import { Body } from '../src/rummage/body';
import { makeCloth } from '../src/rummage/cloth';
import { fillChest } from '../src/rummage/fill';
import { frameFor, TRAY } from '../src/rummage/frame';
import { Pile, scatter } from '../src/rummage/pile';
import { awayFrom, layOut, middleOf, nearestTo, toSquares } from '../src/rummage/pockets';
import { profileOf } from '../src/rummage/profile';
import { BAG_EDGES } from '../src/scene/bags';
import { DRAWER } from '../src/tuning';

/** A plain block the size of the item stands in for its model, which needs a browser to build. */
function block([w, h, l]: readonly [number, number, number]) {
  const [x, z] = [w / 2, l / 2];
  const top = [-x, h, -z, x, h, -z, x, h, z, -x, h, -z, x, h, z, -x, h, z];
  return profileOf([...top, ...top.map((v, i) => (i % 3 === 1 ? 0 : v))], null);
}

function bodyFor(type: TypeKey, id: string, seed: number): Body {
  const { cloth, size, footprint } = typeOf(type);
  if (!cloth) return new Body(id, block(size), null);
  const room = { width: footprint.cols * DRAWER.square - 0.012, length: footprint.rows * DRAWER.square - 0.012, height: 0.056 };
  const made = makeCloth(cloth, room, makeRng(seed));
  return new Body(id, made.profile, made);
}

function drawersFor(seed: number): Pile[] {
  const rng = makeRng(seed);
  return fillChest(rng).map((contents) => {
    const pile = new Pile(DRAWER.width, DRAWER.depth, DRAWER.height);
    scatter(pile, contents.map(({ type }, i) => bodyFor(type, `${type}-${i}`, seed * 100 + i)), rng);
    return pile;
  });
}

let piles: Pile[];
beforeAll(() => {
  piles = [1, 2, 3, 4, 5, 6].flatMap(drawersFor);
});

group('a drawer', () => {
  it('is the same every time for the same seed, and has one of everything across the chest', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const chest = fillChest(makeRng(seed));
      expect(fillChest(makeRng(seed))).toEqual(chest);
      expect(new Set(chest.flat().map(({ type }) => type)).size).toBe(DRAWER_KEYS.length);
      for (const { type, variation } of chest.flat()) expect(CATALOGUE[type].variations[variation]).toBeDefined();
    }
  });

  it('keeps everything inside it and lets it shut', () => {
    for (const pile of piles) {
      for (const { target, wanted } of pile.bodies) {
        expect(target.y).toBeLessThan(DRAWER.height);
        if (!wanted) continue;
        for (let i = 0; i < wanted.length; i += 3) {
          expect(Math.abs(wanted[i]!)).toBeLessThanOrEqual(DRAWER.width / 2);
          expect(Math.abs(wanted[i + 2]!)).toBeLessThanOrEqual(DRAWER.depth / 2);
          expect(wanted[i + 1]!).toBeGreaterThanOrEqual(0);
          expect(wanted[i + 1]!).toBeLessThan(DRAWER.height);
        }
      }
    }
  });

  it('never lets anything show through what is lying on it', () => {
    const cell = 0.005;
    const cols = Math.round(DRAWER.width / cell);
    const rows = Math.round(DRAWER.depth / cell);
    /** The height of a body's top over each bit of the drawer. */
    const topOf = ({ target, wanted, cloth, profile: p }: Body) => {
      const out = new Float32Array(cols * rows).fill(-Infinity);
      const made = cloth && profileOf(wanted!, cloth.index, cell);
      const cos = Math.cos(target.angle);
      const sin = Math.sin(target.angle);
      for (let i = 0; i < out.length; i++) {
        const x = ((i % cols) + 0.5) * cell - DRAWER.width / 2;
        const z = (Math.floor(i / cols) + 0.5) * cell - DRAWER.depth / 2;
        const from = made ?? p;
        const dx = made ? x : x - target.x;
        const dz = made ? z : z - target.z;
        const col = Math.floor((made ? dx : dx * cos - dz * sin) / from.cell + from.nx / 2);
        const row = Math.floor((made ? dz : dx * sin + dz * cos) / from.cell + from.nz / 2);
        if (col < 0 || row < 0 || col >= from.nx || row >= from.nz) continue;
        const top = from.top[row * from.nx + col]!;
        out[i] = made ? top : target.y + top + dx * target.slopeX + dz * target.slopeZ;
      }
      return out;
    };
    const count = { clothCovered: 0, clothThrough: 0, solidCovered: 0, solidThrough: 0 };
    for (const pile of piles) {
      const below = new Float32Array(cols * rows).fill(-Infinity);
      for (const body of pile.bodies) {
        topOf(body).forEach((y, i) => {
          if (y === -Infinity) return;
          if (below[i]! > -Infinity) {
            const over = body.cloth ? 'cloth' : 'solid';
            count[`${over}Covered`]++;
            if (y < below[i]! - 0.0015) count[`${over}Through`]++;
          }
          below[i] = Math.max(below[i]!, y);
        });
      }
    }
    expect(count.clothCovered).toBeGreaterThan(10000);
    expect(count.solidCovered).toBeGreaterThan(1000);
    expect(count.clothThrough / count.clothCovered).toBeLessThan(0.001);
    expect(count.solidThrough / count.solidCovered).toBeLessThan(0.002);
  });

  it('makes held things clear the heap and the edge on the way out', () => {
    for (const pile of piles.slice(0, 6)) {
      for (let x = -0.4; x <= 0.4; x += 0.01) {
        for (let z = -0.2; z <= 0.4; z += 0.01) {
          const trail = pile.trailAt(x, z);
          if (Math.abs(x) > DRAWER.width / 2 || z > DRAWER.depth / 2) expect(trail).toBeGreaterThan(DRAWER.height + 0.01);
          else expect(trail).toBeGreaterThanOrEqual(pile.heightAt(x, z));
        }
      }
      // Something long has to come up sooner than something small.
      expect(pile.rimAt(0, 0.1, 0.15)).toBeGreaterThan(pile.rimAt(0, 0.1, 0.02));
    }
  });

  it('hides some of what is in it, and gives all of it up in the end', () => {
    for (const pile of drawersFor(9)) {
      const showing = () => {
        const seen = new Set<Body>();
        for (let x = -0.29; x < 0.3; x += 0.01) {
          for (let z = -0.21; z < 0.22; z += 0.01) {
            const body = pile.pick(x, z, 0.02);
            if (body) seen.add(body);
          }
        }
        return seen;
      };
      expect(showing().size).toBeLessThan(pile.bodies.length);
      for (let left = pile.bodies.length; left > 0; left--) {
        const [next] = showing();
        expect(next).toBeDefined();
        pile.remove(next!);
        pile.settleNow();
      }
      expect(pile.bodies).toHaveLength(0);
    }
  });
});

group('cloth', () => {
  it('keeps sleeves sewn on, loose, folded, and on the way between', () => {
    const jumper = bodyFor('jumper', 'j', 5);
    const { seams, folded, loose } = jumper.cloth!;
    expect(seams.length).toBeGreaterThan(12);
    const pile = new Pile(DRAWER.width, DRAWER.depth, DRAWER.height);
    pile.add(bodyFor('tin', 't', 1));
    pile.add(jumper);
    pile.settle();
    for (let i = 0; i < 4; i++) jumper.ease(0.02, 15);
    for (let i = 0; i < seams.length; i += 2) {
      const [a, b] = [seams[i]!, seams[i + 1]!];
      for (let k = 0; k < 3; k++) {
        expect(folded[a * 3 + k]).toBeCloseTo(folded[b * 3 + k]!, 5);
        expect(jumper.points![a * 3 + k]).toBeCloseTo(jumper.points![b * 3 + k]!, 5);
      }
      expect(Math.hypot(loose[a * 2]! - loose[b * 2]!, loose[a * 2 + 1]! - loose[b * 2 + 1]!)).toBeLessThan(1e-5);
    }
  });

  it('never doubles back through itself, which would leave holes at a sleeve or a heel', () => {
    for (const type of TYPE_KEYS) {
      if (!typeOf(type).cloth) continue;
      for (let seed = 1; seed <= 25; seed++) {
        const { index, loose } = bodyFor(type, type, seed).cloth!;
        let over = 0;
        for (let t = 0; t < index.length; t += 3) {
          const [a, b, c] = [index[t]! * 2, index[t + 1]! * 2, index[t + 2]! * 2];
          const abX = loose[b]! - loose[a]!;
          const abZ = loose[b + 1]! - loose[a + 1]!;
          if (abX * (loose[c + 1]! - loose[a + 1]!) > abZ * (loose[c]! - loose[a]!)) over++;
        }
        expect(over % (index.length / 3), `${type}, seed ${seed}`).toBe(0);
      }
    }
  });

  it('folds up small enough for its squares, and not too thick for the backpack', () => {
    for (const type of TYPE_KEYS) {
      const { cloth, footprint } = typeOf(type);
      if (!cloth) continue;
      const { folded } = bodyFor(type, type, 3).cloth!;
      for (let i = 0; i < folded.length; i += 3) {
        expect(Math.abs(folded[i]!)).toBeLessThan((footprint.cols * DRAWER.square) / 2);
        expect(folded[i + 1]!).toBeLessThan(0.07);
        expect(Math.abs(folded[i + 2]!)).toBeLessThan((footprint.rows * DRAWER.square) / 2);
      }
    }
  });
});

/** Everything there is to carry things in, and some of it at once. */
const OUTFITS = (['rucksack', 'schoolBag', 'holdall', 'hikingRucksack', 'bigRucksack'] as const).flatMap((bag) =>
  ([[], ['bumBag'], ['toolBelt'], ['coat'], ['coat', 'bumBag'], ['coat', 'toolBelt']] as const).map((also) => ({ bag, grid: gridFor([bag, ...also]), called: [bag, ...also].join(' and ') })),
);

group('the view of a drawer', () => {
  it.each(['drawer', 'bag'] as const)('fits everything on any phone, either way up, whatever you have on (%s)', (kind) => {
    const none = { left: 0, right: 0 };
    for (const [w, h] of [[375, 553], [390, 700], [430, 932], [667, 330], [844, 340], [932, 430]] as const) {
      for (const { bag, grid, called } of OUTFITS) {
        const wide = w > h;
        const insets = { ...none, top: wide ? 52 : 58, bottom: wide ? 8 : 72 };
        const frame = frameFor(kind, w, h, insets, { grid, edges: BAG_EDGES[bag] });
        const toScreen = (x: number, z: number) => [
          (x - frame.x) * frame.pixelsPerMetre + w / 2,
          (z - frame.z) * frame.pixelsPerMetre + h / 2,
        ];
        const boxes = frame.laid.map(({ part: { cols, rows }, x, z, round }) => {
          const [across, along] = round ? [rows, cols] : [cols, rows];
          return [frame.bagX + x, frame.bagZ + z, (across * DRAWER.square) / 2, (along * DRAWER.square) / 2] as const;
        });
        const first = kind === 'drawer' ? DRAWER : TRAY;
        for (const [cx, cz, hw, hl] of [[0, 0, first.width / 2, first.depth / 2], ...boxes] as const) {
          const [x0, y0] = toScreen(cx - hw, cz - hl) as [number, number];
          const [x1, y1] = toScreen(cx + hw, cz + hl) as [number, number];
          expect(x0, called).toBeGreaterThan(-0.01);
          expect(x1, called).toBeLessThan(w + 0.01);
          expect(y0, called).toBeGreaterThan(insets.top - 0.01);
          expect(y1, called).toBeLessThan(h - insets.bottom + 0.01);
        }
        // Nothing's on top of anything else, or too close to tell which you're over.
        boxes.forEach(([ax, az, aw, al], i) => {
          for (const [bx, bz, bw, bl] of boxes.slice(i + 1)) expect(Math.max(Math.abs(ax - bx) - aw - bw, Math.abs(az - bz) - al - bl), called).toBeGreaterThan(0.04);
        });
        // None of it's under the top of whatever the drawer's in.
        if (kind === 'drawer') expect(frame.bagZ - (grid.rows * DRAWER.square) / 2, called).toBeGreaterThan(-DRAWER.depth / 2);
        // A square must stay big enough for a thumb. With everything on, on the smallest phone there is, it's a near thing.
        const least = called === 'rucksack' ? 34 : Math.min(w, h) < 380 && h < 600 ? 28 : 35;
        expect(frame.pixelsPerMetre * DRAWER.square, `${w}x${h}, ${called}`).toBeGreaterThan(least);
      }
    }
  });

  it('finds the square you see, in every pocket, however it has been turned', () => {
    for (const { grid, called } of OUTFITS) {
      for (const way of ['below', 'right', 'sides'] as const) {
        const laid = layOut(grid, way);
        for (const { from, cols, rows } of partsOf(grid)) {
          for (let col = from; col < from + cols; col++) {
            for (let row = 0; row < rows; row++) {
              const { x, z } = middleOf(laid, { cols: 1, rows: 1 }, { col, row, turned: false });
              const over = nearestTo(laid, x, z);
              expect(awayFrom(over, x, z), called).toBe(0);
              const [across, along] = toSquares(over, x, z);
              expect([across, along].map((n) => Math.floor(n)), `${called} ${way}`).toEqual([col, row]);
            }
          }
        }
      }
    }
  });
});
