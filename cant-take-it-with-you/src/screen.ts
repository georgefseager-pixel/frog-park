/**
 * The whole of the screen, when it's played from the Home Screen. iPhones start a game like that in a page
 * that's short by the height of the bar with the clock in, even sideways, where there's no such bar. What's
 * left over is a strip along the bottom that nothing can be drawn in. The page only grows into it once
 * something in it is as tall as the screen really is.
 */

export type Measured = {
  /** What the page has been told, and what the phone says it has. An iPhone always gives its screen upright. */
  readonly page: { readonly width: number; readonly height: number };
  readonly screen: { readonly width: number; readonly height: number };
  /** How far down the page the clock comes. */
  readonly top: number;
};

/** How tall the page should be, or null if there's nothing wrong with it. */
export function shouldBe({ page, screen, top }: Measured): number | null {
  const [short, long] = [Math.min(screen.width, screen.height), Math.max(screen.width, screen.height)];
  const sideways = page.width > page.height;
  // Not the whole width of the screen, so it isn't meant to be the whole height either.
  if (Math.abs(page.width - (sideways ? long : short)) > 1) return null;
  const height = sideways ? short : long;
  const missing = height - page.height;
  // An upright page that starts below the clock is right to be shorter.
  if (missing < 2 || missing > 90 || (!sideways && !top) || (sideways && short > 500)) return null;
  return height;
}

const measure = (): Measured => ({
  page: { width: document.documentElement.clientWidth, height: window.innerHeight },
  screen: { width: screen.width, height: screen.height },
  top: parseFloat(getComputedStyle(document.querySelector('#safe')!).paddingTop) || 0,
});

/** Only iPhones and iPads have this, and only from the Home Screen. */
const fromHomeScreen = () => (navigator as { standalone?: boolean }).standalone === true;

/** Keeps the page as tall as the screen, however the phone's turned. */
export function fillScreen(): void {
  if (!fromHomeScreen()) return;
  const { style } = document.documentElement;
  let waiting: ReturnType<typeof setTimeout> | undefined;
  const look = (tries: number) => {
    clearTimeout(waiting);
    if (window.scrollY || window.visualViewport?.offsetTop) window.scrollTo(0, 0);
    const height = shouldBe(measure());
    // It notices a change, so each try has to be one.
    if (height) style.height = `${height + (tries % 2)}px`;
    else if (style.height && parseFloat(style.height) !== window.innerHeight) style.height = '';
    // The phone takes a moment to make up its mind after it's turned.
    if (tries > 0) waiting = setTimeout(look, 250, tries - 1);
  };
  const again = () => look(8);
  for (const when of ['resize', 'orientationchange', 'pageshow'] as const) window.addEventListener(when, again);
  document.addEventListener('visibilitychange', () => document.hidden || again());
  again();
}

/** What's wrong, in numbers, for the pause screen. Empty when nothing is. */
export function screenTrouble(): string {
  if (!fromHomeScreen()) return '';
  const { page, screen, top } = measure();
  if (!shouldBe({ page, screen, top })) return '';
  const bottom = parseFloat(getComputedStyle(document.querySelector('#safe')!).paddingBottom) || 0;
  return `Screen ${screen.width} × ${screen.height}, page ${page.width} × ${page.height}, edges ${top} and ${bottom}`;
}
