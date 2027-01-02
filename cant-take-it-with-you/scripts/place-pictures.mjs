/**
 * Takes the photographs that are clipped to the map again, one of each region, and saves them in `src/life/places/`.
 * Needs Playwright and a browser for it, which aren't among the game's own packages. Name any to take only those.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'vite';

const { chromium } = createRequire(import.meta.url)('playwright');
/** Which street, and where to stand in it: across, out, which way to look and how far up. */
const FROM = {
  suburbs: { seed: 11, at: [3, -15.6, -2.42, 0.07] },
  highStreet: { seed: 11, at: [33, -15.2, 2.42, 0.08] },
  estate: { seed: 11, at: [30.5, -15.5, 2.42, 0.06] },
};
const folder = new URL('../src/life/places/', import.meta.url);
await mkdir(folder, { recursive: true });
const server = await createServer({ server: { port: 5234 }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(FROM)) {
    const { seed, at } = FROM[name];
    const page = await browser.newPage({ viewport: { width: 480, height: 360 }, deviceScaleFactor: 2 });
    page.on('pageerror', (error) => console.error(name, error));
    await page.goto(new URL(`?street&region=${name}&seed=${seed}&debug&calm`, server.resolvedUrls.local[0]).href);
    await page.waitForFunction(() => document.querySelector('#view.ready'), null, { timeout: 90000 });
    await page.addStyleTag({ content: 'body > :not(#view) { visibility: hidden !important; }' });
    await page.waitForFunction(() => !game.world.anyMoving, null, { timeout: 60000 });
    await page.evaluate((at) => game.debug.stand(...at, 0.2), at);
    await page.waitForTimeout(1500);
    const shot = await page.screenshot({ type: 'png' });
    // Smaller, and a bit faded, like any photograph that's been in a glovebox.
    const data = await page.evaluate(async (from) => {
      const image = new Image();
      image.src = from;
      await image.decode();
      const canvas = Object.assign(document.createElement('canvas'), { width: 480, height: 360 });
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.filter = 'contrast(1.16) saturate(1.22) brightness(1.03)';
      // Just the middle of it.
      ctx.drawImage(image, 96, 110, 768, 576, 0, 0, 480, 360);
      ctx.filter = 'none';
      ctx.fillStyle = 'rgb(255 196 120 / 0.09)';
      ctx.fillRect(0, 0, 480, 360);
      return canvas.toDataURL('image/webp', 0.8);
    }, `data:image/png;base64,${shot.toString('base64')}`);
    const bytes = Buffer.from(data.split(',')[1], 'base64');
    await writeFile(new URL(`${name}.webp`, folder), bytes);
    console.log(`${name}.webp, ${Math.round(bytes.length / 1024)} KB`);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
