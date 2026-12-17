import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseStages, resolveClip } from './stages';

describe('stages.json', () => {
  const data = JSON.parse(readFileSync('public/config/stages.json', 'utf8'));

  it('is valid and has thresholds that never go down', () => {
    const stages = parseStages(data);
    expect(stages.length).toBeGreaterThan(0);
    for (let i = 1; i < stages.length; i++) {
      expect(stages[i].minAgeHours).toBeGreaterThanOrEqual(stages[i - 1].minAgeHours);
      expect(stages[i].carePointsRequired).toBeGreaterThanOrEqual(stages[i - 1].carePointsRequired);
    }
  });

  it('rejects a broken file with a readable message', () => {
    expect(() => parseStages({ stages: [] })).toThrow(/non-empty/);
    expect(() => parseStages({ stages: [{ id: 'a' }] })).toThrow(/displayName/);
  });
});

describe('resolveClip', () => {
  it('uses the clip asked for when it exists', () => {
    expect(resolveClip('walk', ['idle', 'walk'])).toBe('walk');
  });
  it('falls back to idle when the clip is missing', () => {
    expect(resolveClip('eat', ['idle', 'walk'])).toBe('idle');
  });
  it('follows the name mapping from stages.json', () => {
    expect(resolveClip('walk', ['Armature|Idle', 'Armature|Run'], { idle: 'Armature|Idle', walk: 'Armature|Run' })).toBe('Armature|Run');
    expect(resolveClip('sad', ['Armature|Idle'], { idle: 'Armature|Idle' })).toBe('Armature|Idle');
  });
  it('returns null when there is not even an idle clip', () => {
    expect(resolveClip('walk', [])).toBeNull();
  });
});
