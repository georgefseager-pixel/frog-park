import { execFileSync } from 'node:child_process';
import { defineConfig, type Plugin } from 'vite';
import { SAVE_VERSION } from './src/version.ts';

/** Must match where GitHub Pages serves the folder: /<repository>/<folder>/ */
export const BASE = '/frog-park/cant-take-it-with-you/';

function buildId(): string {
  const sha = execFileSync('git', ['rev-parse', '--short=8', 'HEAD'], { encoding: 'utf8' }).trim();
  return `${sha}-${new Date().toISOString().slice(0, 16).replace(/[-:]/g, '')}`;
}

/** Writes build.json, which the publisher reads to tell which build is live. */
function manifest(id: string): Plugin {
  return {
    name: 'build-manifest',
    apply: 'build',
    generateBundle(_options, bundle) {
      const files = ['index.html', ...Object.keys(bundle)].filter((f, i, all) => all.indexOf(f) === i);
      this.emitFile({ type: 'asset', fileName: 'build.json', source: JSON.stringify({ id, files }, null, 2) });
    },
  };
}

/** Puts the build and save version in the page, so a game already open can tell when a newer one is out. */
function label(id: string): Plugin {
  const meta = (name: string, content: string) => ({ tag: 'meta', attrs: { name, content }, injectTo: 'head' as const });
  return {
    name: 'build-label',
    transformIndexHtml: () => [meta('build', id), meta('save', String(SAVE_VERSION))],
  };
}

export default defineConfig(() => {
  const id = buildId();
  return {
    base: BASE,
    define: { __BUILD_ID__: JSON.stringify(id) },
    build: { target: 'es2022', chunkSizeWarningLimit: 900 },
    plugins: [manifest(id), label(id)],
    test: { include: ['tests/**/*.test.ts'], testTimeout: 20000 },
  };
});
