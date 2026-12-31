/**
 * Builds the game and updates only its own folder on gh-pages.
 *
 *   npm run publish:pages -- "What changed"       test, build, publish, wait until live
 *   npm run publish:pages -- --dry-run            everything except the push
 *
 * The other games share gh-pages, so this never checks the branch out or copies
 * over it. It takes the branch's current top-level listing, swaps the one entry
 * for this game, and commits that on top. Every other entry keeps the same hash.
 * It pushes without force: if another game was published meanwhile, it starts
 * again from the new commit.
 */
import { execFile, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

export const FOLDER = 'cant-take-it-with-you';
export const PAGES_BRANCH = 'gh-pages';
export const SOURCE_BRANCH = 'cant-take-it-with-you';
const SITE = 'https://georgefseager-pixel.github.io/frog-park/';
const ATTEMPTS = 5;

/**
 * @param {string} cwd
 * @param {string[]} args
 * @param {{ input?: string, env?: Record<string, string> }} [options]
 */
function git(cwd, args, { input, env } = {}) {
  return execFileSync('git', args, {
    cwd,
    input,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    env: { ...process.env, ...env },
    stdio: ['pipe', 'pipe', 'pipe'],
  });
}

/** @param {string} dir @returns {string[]} */
function filesIn(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(dir, join(entry.parentPath, entry.name)).split(sep).join('/'))
    .sort();
}

/**
 * Top-level entries of a commit, by name. Every ls-tree here needs --full-tree:
 * without it git lists only the folder it is run from, and the other games
 * would be missing from the new commit.
 * @param {string} cwd
 * @param {string} commit
 */
function topLevel(cwd, commit) {
  const entries = git(cwd, ['ls-tree', '--full-tree', '-z', commit]).split('\0').filter(Boolean);
  return new Map(entries.map((line) => [line.slice(line.indexOf('\t') + 1), line]));
}

/**
 * Files from the build that is live now, so a phone holding a cached page can
 * still load the scripts that page asks for. Only the last build is kept.
 * @param {string} cwd
 * @param {string} parent
 * @returns {Map<string, string>} path to blob hash
 */
function previousBuild(cwd, parent) {
  const blobs = new Map();
  if (!topLevel(cwd, parent).has(FOLDER)) return blobs;
  /** @type {string[]} */
  let files;
  try {
    files = JSON.parse(git(cwd, ['cat-file', 'blob', `${parent}:${FOLDER}/build.json`])).files;
  } catch {
    return blobs;
  }
  for (const line of git(cwd, ['ls-tree', '--full-tree', '-r', '-z', `${parent}:${FOLDER}`]).split('\0').filter(Boolean)) {
    const [meta, path] = line.split('\t');
    if (path.startsWith('assets/') && files.includes(path)) blobs.set(path, meta.split(' ')[2]);
  }
  return blobs;
}

/** @param {string} cwd @param {string} dist @param {string} parent */
function writeFolderTree(cwd, dist, parent) {
  const scratch = mktemp();
  try {
    const env = { GIT_INDEX_FILE: join(scratch, 'index') };
    const blobs = previousBuild(cwd, parent);
    for (const file of filesIn(dist)) {
      blobs.set(file, git(cwd, ['hash-object', '-w', '--no-filters', join(dist, file)]).trim());
    }
    const input = [...blobs].map(([path, sha]) => `100644 ${sha}\t${path}\0`).join('');
    git(cwd, ['update-index', '-z', '--index-info'], { env, input });
    return git(cwd, ['write-tree'], { env }).trim();
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

const mktemp = () => mkdtempSync(join(tmpdir(), 'ctiwy-publish-'));

/**
 * Throws unless `commit` differs from `parent` only inside this game's folder.
 * @param {string} cwd @param {string} parent @param {string} commit
 */
export function assertOnlyOurFolder(cwd, parent, commit) {
  const changed = git(cwd, ['diff-tree', '-r', '-z', '--no-renames', '--no-relative', '--name-only', parent, commit])
    .split('\0')
    .filter(Boolean);
  const strays = changed.filter((path) => !path.startsWith(`${FOLDER}/`));
  if (strays.length) throw new Error(`Refusing to publish: this would change ${strays.slice(0, 5).join(', ')}`);
  return changed;
}

/**
 * @param {{
 *   cwd: string, dist: string, message: string, remote?: string, dryRun?: boolean,
 *   beforePush?: (attempt: number) => void, log?: (line: string) => void,
 * }} options
 */
export function publishFolder({ cwd, dist, message, remote = 'origin', dryRun = false, beforePush, log = () => {} }) {
  const files = filesIn(dist);
  if (!files.includes('index.html')) throw new Error(`No index.html in ${dist}. Build first.`);
  const tracking = `refs/remotes/${remote}/${PAGES_BRANCH}`;

  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    git(cwd, ['fetch', '--no-tags', remote, `+refs/heads/${PAGES_BRANCH}:${tracking}`]);
    const parent = git(cwd, ['rev-parse', tracking]).trim();

    const entries = topLevel(cwd, parent);
    entries.set(FOLDER, `040000 tree ${writeFolderTree(cwd, dist, parent)}\t${FOLDER}`);
    const tree = git(cwd, ['mktree', '-z'], { input: [...entries.values()].map((e) => `${e}\0`).join('') }).trim();
    const commit = git(cwd, ['commit-tree', tree, '-p', parent], { input: message }).trim();

    const changed = assertOnlyOurFolder(cwd, parent, commit);
    if (!changed.length) {
      log('This build is already published.');
      return { commit: parent, parent, changed };
    }
    log(`${changed.length} files change, all inside ${FOLDER}/:`);
    for (const path of changed) log(`  ${path}`);
    if (dryRun) {
      log('Dry run: nothing pushed.');
      return { commit, parent, changed };
    }

    beforePush?.(attempt);
    try {
      git(cwd, ['push', remote, `${commit}:refs/heads/${PAGES_BRANCH}`]);
      return { commit, parent, changed };
    } catch (error) {
      const why = String(/** @type {{ stderr?: string }} */ (error).stderr ?? error);
      if (!/non-fast-forward|fetch first|cannot lock ref|failed to update ref/.test(why)) throw new Error(why);
      log('Another game was published just now. Starting again on top of it.');
    }
  }
  throw new Error(`${PAGES_BRANCH} kept moving. Nothing was published; try again.`);
}

/** @param {string} cwd */
export function assertSourceIsReady(cwd) {
  const branch = git(cwd, ['rev-parse', '--abbrev-ref', 'HEAD']).trim();
  if (branch !== SOURCE_BRANCH) throw new Error(`On ${branch}. Publish from ${SOURCE_BRANCH}.`);
  if (git(cwd, ['status', '--porcelain']).trim()) throw new Error('Commit your changes before publishing.');
}

/** @param {string} id */
async function waitUntilLive(id) {
  const deadline = Date.now() + 5 * 60_000;
  while (Date.now() < deadline) {
    const response = await fetch(`${SITE}${FOLDER}/build.json?t=${Date.now()}`, { cache: 'no-store' }).catch(() => null);
    if (response?.ok && (await response.json()).id === id) return;
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  throw new Error('Pushed, but the new build was not live after 5 minutes. Check the Pages run on GitHub.');
}

/**
 * Asks for every other game's page and reports any that don't answer.
 * @param {string} cwd @param {string} commit
 */
async function checkOtherGames(cwd, commit) {
  const pages = git(cwd, ['ls-tree', '--full-tree', '-r', '-z', '--name-only', commit])
    .split('\0')
    .filter((path) => /^([^/]+\/)?index\.html$/.test(path) && !path.startsWith(`${FOLDER}/`))
    .map((path) => path.replace(/index\.html$/, ''));
  const down = [];
  await Promise.all(
    pages.map(async (path) => {
      const response = await fetch(SITE + path, { method: 'HEAD' }).catch(() => null);
      if (!response?.ok) down.push(`${path || '(front page)'} ${response?.status ?? 'no answer'}`);
    }),
  );
  if (down.length) throw new Error(`Other games not answering: ${down.join(', ')}`);
  return pages.length;
}

async function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const summary = args.find((arg) => !arg.startsWith('--')) ?? 'new build';

  assertSourceIsReady(root);
  const run = promisify(execFile);
  await Promise.all(
    ['typecheck', 'test', 'build'].map(async (script) => {
      try {
        await run('npm', ['run', '--silent', script], { cwd: root, maxBuffer: 64 * 1024 * 1024 });
        console.log(`${script}: passed`);
      } catch (error) {
        const { stdout, stderr } = /** @type {{ stdout?: string, stderr?: string }} */ (error);
        throw new Error(`${script} failed\n${stdout}\n${stderr}`);
      }
    }),
  );

  const dist = join(root, 'dist');
  const { id } = JSON.parse(readFileSync(join(dist, 'build.json'), 'utf8'));
  const { commit } = publishFolder({
    cwd: root,
    dist,
    message: `You Can't Take It With You: ${summary}\n`,
    dryRun,
    log: console.log,
  });
  if (dryRun) return;

  console.log(`Pushed ${commit.slice(0, 8)}. Waiting for GitHub Pages to serve build ${id}.`);
  await waitUntilLive(id);
  console.log(`Live: ${SITE}${FOLDER}/`);
  console.log(`${await checkOtherGames(root, commit)} other pages on the site still answer.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
