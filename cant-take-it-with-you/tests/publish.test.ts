import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FOLDER, assertOnlyOurFolder, assertSourceIsReady, publishFolder } from '../scripts/publish.mjs';

let dir: string;
let remote: string;
let work: string;
let dist: string;

const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: 'pipe' }).trim();

function write(root: string, files: Record<string, string>) {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
}

function commitAll(cwd: string, message: string) {
  git(cwd, 'add', '-A');
  git(cwd, 'commit', '-q', '-m', message);
}

function clone(name: string, branch: string) {
  const path = join(dir, name);
  git(dir, 'clone', '-q', '-b', branch, remote, path);
  git(path, 'config', 'user.name', 'Test');
  git(path, 'config', 'user.email', 'test@example.com');
  return path;
}

function build(id: string, script: string) {
  rmSync(dist, { recursive: true, force: true });
  write(dist, {
    'index.html': `<script src="assets/${script}">`,
    [`assets/${script}`]: id,
    'build.json': JSON.stringify({ id, files: ['index.html', `assets/${script}`] }),
  });
}

const filesOnPages = () => git(remote, 'ls-tree', '-r', '--name-only', 'gh-pages').split('\n');
const othersOnPages = () =>
  git(remote, 'ls-tree', '-r', 'gh-pages').split('\n').filter((line) => !line.includes(`\t${FOLDER}/`));

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'ctiwy-test-'));
  remote = join(dir, 'remote.git');
  dist = join(dir, 'dist');
  git(dir, 'init', '-q', '--bare', '-b', 'main', remote);

  const seed = join(dir, 'seed');
  git(dir, 'init', '-q', '-b', 'main', seed);
  git(seed, 'config', 'user.name', 'Test');
  git(seed, 'config', 'user.email', 'test@example.com');
  write(seed, { 'README.md': 'source', [`${FOLDER}/package.json`]: '{}' });
  commitAll(seed, 'source');
  git(seed, 'push', '-q', remote, 'main', 'main:cant-take-it-with-you');
  git(seed, 'checkout', '-q', '--orphan', 'gh-pages');
  git(seed, 'rm', '-rfq', '.');
  write(seed, {
    '.nojekyll': '',
    'index.html': 'front page',
    'rae/index.html': 'rae',
    'sword/js/näme with space.js': 'sword',
    // Starts with the same letters as our folder, so a sloppy prefix check would miss it.
    [`${FOLDER}-too/index.html`]: 'a different game',
  });
  commitAll(seed, 'other games');
  git(seed, 'push', '-q', remote, 'gh-pages');
  // The real script runs from inside the game's folder, where git lists paths differently.
  work = join(clone('work', 'cant-take-it-with-you'), FOLDER);
  build('one', 'a.js');
});

afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe('publishing', () => {
  it('adds our folder and leaves main and every other game exactly as they were', () => {
    const others = othersOnPages();
    const main = git(remote, 'rev-parse', 'main');
    const before = git(remote, 'rev-parse', 'gh-pages');

    publishFolder({ cwd: work, dist, message: 'publish' });

    expect(filesOnPages()).toContain(`${FOLDER}/index.html`);
    expect(othersOnPages()).toEqual(others);
    expect(git(remote, 'rev-parse', 'main')).toBe(main);
    expect(git(remote, 'rev-parse', 'gh-pages^')).toBe(before);
  });

  it('starts again when another game is published at the same moment', () => {
    const rival = clone('rival', 'gh-pages');
    publishFolder({
      cwd: work,
      dist,
      message: 'publish',
      beforePush: (attempt) => {
        if (attempt > 1) return;
        write(rival, { 'rae/index.html': 'rae, updated' });
        commitAll(rival, 'rae update');
        git(rival, 'push', '-q', 'origin', 'gh-pages');
      },
    });
    expect(git(remote, 'show', 'gh-pages:rae/index.html')).toBe('rae, updated');
    expect(filesOnPages()).toContain(`${FOLDER}/index.html`);
    expect(git(remote, 'log', '--format=%s', 'gh-pages').split('\n')).toEqual(['publish', 'rae update', 'other games']);
  });

  it('keeps the last build’s scripts for cached pages, and drops older ones', () => {
    publishFolder({ cwd: work, dist, message: '1' });
    build('two', 'b.js');
    publishFolder({ cwd: work, dist, message: '2' });
    expect(filesOnPages()).toEqual(expect.arrayContaining([`${FOLDER}/assets/a.js`, `${FOLDER}/assets/b.js`]));
    build('three', 'c.js');
    publishFolder({ cwd: work, dist, message: '3' });
    expect(filesOnPages()).not.toContain(`${FOLDER}/assets/a.js`);
    expect(filesOnPages()).toContain(`${FOLDER}/assets/b.js`);
  });

  it('pushes nothing on a dry run, or when the build is already live', () => {
    const before = git(remote, 'rev-parse', 'gh-pages');
    publishFolder({ cwd: work, dist, message: 'publish', dryRun: true });
    expect(git(remote, 'rev-parse', 'gh-pages')).toBe(before);

    publishFolder({ cwd: work, dist, message: 'publish' });
    const after = git(remote, 'rev-parse', 'gh-pages');
    publishFolder({ cwd: work, dist, message: 'again' });
    expect(git(remote, 'rev-parse', 'gh-pages')).toBe(after);
  });

  it('refuses a commit that touches another game', () => {
    const rival = clone('rival', 'gh-pages');
    write(rival, { [`${FOLDER}-too/index.html`]: 'changed' });
    commitAll(rival, 'stray');
    expect(() => assertOnlyOurFolder(rival, 'HEAD^', 'HEAD')).toThrow(/Refusing/);
  });

  it('refuses to publish from another branch or with uncommitted work', () => {
    expect(() => assertSourceIsReady(work)).not.toThrow();
    write(work, { '../README.md': 'edited' });
    expect(() => assertSourceIsReady(work)).toThrow(/Commit/);
    git(work, 'checkout', '-q', '--', ':/');
    git(work, 'checkout', '-q', '-b', 'main');
    expect(() => assertSourceIsReady(work)).toThrow(/On main/);
  });
});
