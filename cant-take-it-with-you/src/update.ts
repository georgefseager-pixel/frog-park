/**
 * Notices when a newer version has been published. A game opened from the Home Screen has no
 * address bar or reload button, so without this there would be no way to get one.
 */
import { SAVE_VERSION } from './version';

const EVERY = 10 * 60 * 1000;
/** Coming back to the game checks again, but not more often than this. */
const REST = 30 * 1000;

export type Published = { readonly build: string; readonly save: number };

/** Reads which build a page is, from the tags the build puts in it. */
export function readPage(html: string): Published | null {
  const tag = (name: string) => new RegExp(`<meta name="${name}" content="([^"]+)"`).exec(html)?.[1];
  const build = tag('build');
  return build ? { build, save: Number(tag('save')) } : null;
}

/** What to say about a published build, or null if it's the one being played. */
export function news(published: Published | null, playing: string): string | null {
  if (!published || published.build === playing) return null;
  return published.save === SAVE_VERSION ? 'New version ready' : 'New version ready. It can’t open this home, so you would start again';
}

/** `save` is called just before the page is replaced. */
export function watchForUpdates(save: () => void): void {
  const box = document.querySelector<HTMLElement>('#update')!;
  const [words, update, later] = [box.querySelector('p')!, box.querySelector('.yes')!, box.querySelector('.no')!];
  let turnedDown = '';
  let found = '';
  let last = 0;

  const check = async () => {
    if (document.hidden || Date.now() - last < REST) return;
    last = Date.now();
    try {
      // Skips the browser's copy and replaces it, so that reloading gets this page and not the old one.
      const response = await fetch(location.pathname, { cache: 'reload' });
      if (!response.ok) return;
      const published = readPage(await response.text());
      const message = news(published, __BUILD_ID__);
      if (!message || published!.build === turnedDown) return;
      found = published!.build;
      words.textContent = message;
      box.hidden = false;
    } catch {
      // No signal. There's always next time.
    }
  };

  update.addEventListener('click', () => {
    save();
    location.reload();
  });
  later.addEventListener('click', () => {
    turnedDown = found;
    box.hidden = true;
  });
  document.addEventListener('visibilitychange', () => void check());
  window.addEventListener('pageshow', () => void check());
  setInterval(() => void check(), EVERY);
  setTimeout(() => void check(), 4000);
}
