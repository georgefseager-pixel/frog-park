import { expect, it } from 'vitest';
import { news, readPage } from '../src/update';
import { SAVE_VERSION } from '../src/version';

const page = (build: string, save = SAVE_VERSION) =>
  `<!doctype html><head><meta charset="utf-8" /><meta name="build" content="${build}">\n<meta name="save" content="${save}"></head>`;

it('says nothing while the newest version is being played, or if it can’t tell', () => {
  expect(news(readPage(page('abc-1')), 'abc-1')).toBeNull();
  expect(news(readPage('<h1>404</h1>'), 'abc-1')).toBeNull();
});

it('offers a newer version, and warns if it would lose your home', () => {
  expect(news(readPage(page('def-2')), 'abc-1')).toBe('New version ready');
  expect(news(readPage(page('def-2', SAVE_VERSION + 1)), 'abc-1')).toMatch(/start your home again/);
});
