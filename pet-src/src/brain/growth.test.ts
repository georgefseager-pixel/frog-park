import { describe, expect, it } from 'vitest';
import { leftToGrow, reachedStage } from './growth';

const stages = [
  { minAgeHours: 0, carePointsRequired: 0 },
  { minAgeHours: 24, carePointsRequired: 100 },
  { minAgeHours: 72, carePointsRequired: 400 },
];

describe('growth', () => {
  it('needs both age and care points', () => {
    expect(reachedStage(0, 23, 500, stages)).toBe(0); // old enough? no
    expect(reachedStage(0, 500, 99, stages)).toBe(0); // cared for enough? no
    expect(reachedStage(0, 24, 100, stages)).toBe(1);
  });

  it('can pass several stages at once after a long, well-cared-for stretch', () => {
    expect(reachedStage(0, 1000, 1000, stages)).toBe(2);
  });

  it('never goes backward and stops at the last stage', () => {
    expect(reachedStage(2, 0, 0, stages)).toBe(2);
    expect(reachedStage(9, 0, 0, stages)).toBe(2);
  });

  it('reports what is still missing', () => {
    expect(leftToGrow(0, 20, 130, stages)).toEqual({ hours: 4, carePoints: 0 });
    expect(leftToGrow(2, 0, 0, stages)).toBeNull();
  });

  it('works with a single stage', () => {
    expect(reachedStage(0, 999, 999, [stages[0]])).toBe(0);
  });
});
