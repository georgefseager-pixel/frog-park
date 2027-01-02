import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

test('no screen is laid out with anything an iPhone gets wrong', () => {
  // Safari 17 gives a box that's measured by its container no height at all, and shows the backs of things turned round in 3D.
  const src = new URL('../src/', import.meta.url);
  for (const file of readdirSync(src).filter((name) => name.endsWith('.css'))) {
    const styles = readFileSync(new URL(file, src), 'utf8');
    for (const not of [/container-type/, /\d(cqw|cqh|cqi|cqb|cqmin|cqmax)\b/, /backface-visibility/, /preserve-3d/]) expect(styles, file).not.toMatch(not);
  }
});
