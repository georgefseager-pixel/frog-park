/**
 * Builds the 500-item test home and writes it to src/world/test-home.json.
 * Run it again after changing an item's size or shape: `npm run test-home`.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const server = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  await server.ssrLoadModule('/tests/canvas.ts');
  const { default: rapier } = await import('@dimforge/rapier3d-compat');
  await rapier.init();
  const { buildTestHome } = await server.ssrLoadModule('/src/world/test-home.ts');
  const { homeToText } = await server.ssrLoadModule('/src/save.ts');
  const text = homeToText(buildTestHome(rapier));
  writeFileSync(new URL('../src/world/test-home.json', import.meta.url), text);
  console.log(`${JSON.parse(text).store.items.length} things, ${Math.round(text.length / 1024)} kB`);
} finally {
  await server.close();
}
