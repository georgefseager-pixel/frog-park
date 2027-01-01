/**
 * Takes the pictures for the drive between places again, after a change to the van or the hedges, and saves them
 * in `src/scene/travel/`. Needs Playwright and a browser for it, which aren't among the game's own packages.
 */
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'vite';

const { chromium } = createRequire(import.meta.url)('playwright');
const folder = new URL('../src/scene/travel/', import.meta.url);
const server = await createServer({ server: { port: 5233 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  for (const name of process.argv.length > 2 ? process.argv.slice(2) : ['right', 'left', 'wheel', 'road', 'hedge', 'trees', 'far', 'near']) {
    const page = await browser.newPage();
    page.on('pageerror', (error) => console.error(name, error));
    await page.goto(new URL(`art.html?travel=${name}`, server.resolvedUrls.local[0]).href);
    await page.waitForFunction(() => document.title === 'ready', null, { timeout: 60000 });
    const data = await page.evaluate(() => document.querySelector('#picture').toDataURL('image/webp', 0.82));
    const bytes = Buffer.from(data.split(',')[1], 'base64');
    await writeFile(new URL(`${name}.webp`, folder), bytes);
    console.log(`${name}.webp, ${Math.round(bytes.length / 1024)} KB`);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
