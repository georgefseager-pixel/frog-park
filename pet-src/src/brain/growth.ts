/** Growth through the stages in stages.json. Pure logic. */
export interface GrowthStage {
  minAgeHours: number;
  carePointsRequired: number;
}

/**
 * The stage the pet should be at. It only ever moves forward from `current`, and it
 * moves on when BOTH the next stage's age and its care points have been reached.
 */
export function reachedStage(
  current: number,
  ageHours: number,
  carePoints: number,
  stages: readonly GrowthStage[],
): number {
  let i = Math.max(0, Math.min(current, stages.length - 1));
  while (
    i + 1 < stages.length &&
    ageHours >= stages[i + 1].minAgeHours &&
    carePoints >= stages[i + 1].carePointsRequired
  ) {
    i++;
  }
  return i;
}

/** What is still missing for the next stage, or null at the final stage. */
export function leftToGrow(
  current: number,
  ageHours: number,
  carePoints: number,
  stages: readonly GrowthStage[],
): { hours: number; carePoints: number } | null {
  const next = stages[current + 1];
  if (!next) return null;
  return {
    hours: Math.max(0, next.minAgeHours - ageHours),
    carePoints: Math.max(0, next.carePointsRequired - carePoints),
  };
}
