import { describe, expect, it } from 'vitest';
import { build } from '../src/fresh';

const page = (js: string, css = 'aa') => `<script type="module" src="./assets/index-${js}.js"></script><link rel="modulepreload" href="./assets/Graphics-x.js"><link rel="stylesheet" href="./assets/index-${css}.css">`;
describe('noticing a new version', () => {
  it('tells one build from another, by its code or its styles', () => { expect(build(page('a-_1'))).toBe(build(page('a-_1'))); expect(build(page('a'))).not.toBe(build(page('b'))); expect(build(page('a'))).not.toBe(build(page('a', 'bb'))); });
  it('takes no notice of anything that isn\u2019t the game', () => { expect(build('<h1>404</h1>')).toBe(''); expect(build('<script src="/src/main.ts"></script>')).toBe(''); });
});
