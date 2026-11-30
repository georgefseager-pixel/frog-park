import { describe, it, expect } from 'vitest';
import { TRACKS } from '../src/audio/tracks.ts';
const len = (s: string) => s.trim().split(/\s+/).reduce((a, t) => a + Number(t.split(':')[1] || 1), 0);
describe('music tracks', () => {
  for (const [id, t] of Object.entries(TRACKS)) it(`${id}: melody fills its chord bars`, () => {
    if (t.chords) expect(len(t.melody)).toBe(t.chords.length * (t.bar ?? 8));
  });
});
