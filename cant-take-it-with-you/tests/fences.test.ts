/** Getting over the high fences between gardens. */
import { writeFileSync } from 'node:fs';
import './canvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { beforeAll, describe, expect, it } from 'vitest';
import { linesOf, lowWalls, plotAt, type Region, roomAt, YARD } from '../src/house/plan';
import { BODY } from '../src/tuning';
import { street } from './someone';

beforeAll(() => RAPIER.init());

describe('high fences', () => {
  it('can be climbed from one garden into another, from either side, and never out of them', () => {
    const count: Record<string, number> = {};
    for (const region of ['suburbs', 'highStreet', 'estate'] as Region[]) {
      for (let seed = 1; seed <= 5; seed++) {
        const { world } = street(RAPIER, seed, 1, region);
        const { plan } = world;
        for (const { kind, along, at, from, to } of plan.fences) {
          for (let on = from + 0.2; on < to; on += 0.5) {
            for (const side of [-1, 1]) {
              const away = at + side * (YARD.fence.thick / 2 + BODY.radius + 0.2);
              const spot = along === 'x' ? { x: on, z: away } : { x: away, z: on };
              const way = along === 'x' ? { x: 0, z: -side } : { x: -side, z: 0 };
              if (!world.standsClear(spot.x, spot.z, BODY.radius)) continue;
              const over = world.overFence(spot, way);
              expect(world.overFence(spot, { x: -way.x, z: -way.z }) ?? null).toBeNull();
              if (!over) continue;
              count[`${region} ${kind}`] = (count[`${region} ${kind}`] ?? 0) + 1;
              expect(world.standsClear(over.x, over.z, BODY.radius)).toBe(true);
              const { plot } = plan.houses[plotAt(plan, over.x)]!;
              expect(over.z).toBeLessThan(plot.z1);
              expect(over.z).toBeGreaterThan(linesOf(plan).wall);
              expect(roomAt(plan, over.x, over.z)).toBe(-1);
              // And never a steel fence, a hedge or a low wall, which aren't this.
              expect(['panels', 'wall']).toContain(kind);
            }
          }
        }
        expect(region !== 'suburbs' || lowWalls(plan).length > 0).toBe(true);
        world.free();
      }
    }
    if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(count));
    expect(count['suburbs panels']).toBeGreaterThan(60);
  }, 60000);
});

