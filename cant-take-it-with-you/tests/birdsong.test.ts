/** Nobody can listen in a test, but a whistle and a chirp can be told apart by how long a note holds still. */
import { describe, expect, it } from 'vitest';
import { BIRD_RATE, birdsong, nextSinger, SINGER_KEYS } from '../src/birdsong';

/** The pitch of every loud hundredth of a second, by counting how often it crosses nothing. */
function pitches(song: Float32Array): (number | null)[] {
  const step = BIRD_RATE / 100;
  return Array.from({ length: Math.floor(song.length / step) }, (_, k) => {
    let [crossed, loudest] = [0, 0];
    for (let i = k * step + 1; i < (k + 1) * step; i++) {
      if (song[i]! >= 0 !== song[i - 1]! >= 0) crossed++;
      loudest = Math.max(loudest, Math.abs(song[i]!));
    }
    return loudest > 0.25 ? crossed * 50 : null;
  });
}

describe('birdsong', () => {
  it('is mostly quiet between notes, and dies away at the end', () => {
    for (const who of SINGER_KEYS) {
      for (const seed of [1, 2, 3]) {
        const song = birdsong(who, seed);
        const loudest = song.reduce((most, v) => Math.max(most, Math.abs(v)), 0);
        expect(loudest, who).toBeCloseTo(1, 5);
        expect(Math.abs(song.at(-1)!), who).toBeLessThan(0.01);
        expect(song.length / BIRD_RATE, who).toBeLessThan(9);
      }
    }
  });

  it('never holds a high note the way a whistle does', () => {
    for (const who of SINGER_KEYS.filter((each) => each !== 'pigeon')) {
      for (const seed of [1, 2, 3, 4]) {
        let [held, longest] = [0, 0];
        const heard = pitches(birdsong(who, seed));
        heard.forEach((hertz, i) => {
          const before = heard[i - 1];
          held = hertz && before && Math.abs(hertz - before) < hertz * 0.03 ? held + 1 : 0;
          longest = Math.max(longest, held);
        });
        // In hundredths of a second. The old ones held still for ten and more.
        expect(longest, `${who} ${seed}`).toBeLessThan(5);
      }
    }
  });

  it('has all of them in it, and sparrows most of the time', () => {
    const counts = new Map<string, number>();
    for (let i = 0; i < 1000; i++) counts.set(nextSinger(i / 1000), (counts.get(nextSinger(i / 1000)) ?? 0) + 1);
    expect(counts.size).toBe(SINGER_KEYS.length);
    expect(counts.get('sparrows')).toBeGreaterThan(450);
  });
});
