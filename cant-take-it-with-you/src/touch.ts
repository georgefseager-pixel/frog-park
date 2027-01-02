/**
 * Resting a thumb on the screen is for playing with, and never for reading it with a magnifying glass. An iPhone offers one to
 * anybody who holds down or taps twice, on buttons and empty space alike, unless every touch is claimed as it lands. Claiming one
 * also stops the phone saying that something's been tapped, so that's said from here.
 */
const SLOP = 14;
const TWICE = 400;

type Touched = { readonly x: number; readonly y: number; readonly on: Element; readonly button: HTMLButtonElement | null };

/** What'd move if you dragged here, if anything would. */
function scroller(from: Element | null): Element | null {
  for (let at = from; at && at !== document.body; at = at.parentElement) {
    const { scrollHeight, clientHeight, scrollWidth, clientWidth } = at;
    if (scrollHeight <= clientHeight + 1 && scrollWidth <= clientWidth + 1) continue;
    const { overflowY, overflowX } = getComputedStyle(at);
    if ([overflowY, overflowX].some((each) => each === 'auto' || each === 'scroll')) return at;
  }
  return null;
}

/** Takes charge of every touch on the page. */
export function claimTouches(page: Document): void {
  const touched = new Map<number, Touched>();
  let last = -Infinity;
  const options = { passive: false } as const;

  page.addEventListener('touchstart', (event) => {
    // The game itself has already had it.
    if (event.defaultPrevented) return;
    const again = event.timeStamp - last < TWICE;
    for (const { identifier, clientX: x, clientY: y, target } of event.changedTouches) {
      const on = target as Element;
      const button = on.closest('button');
      touched.set(identifier, { x, y, on, button });
      button?.classList.add('down');
    }
    // Something that scrolls has to be left to, but for the second tap of two.
    if (event.cancelable && (again || !scroller(event.target as Element))) event.preventDefault();
  }, options);

  page.addEventListener('touchmove', (event) => {
    for (const { identifier, clientX, clientY } of event.changedTouches) {
      const from = touched.get(identifier);
      if (from?.button && page.elementFromPoint(clientX, clientY)?.closest('button') !== from.button) from.button.classList.remove('down');
    }
  }, { passive: true });

  const over = (event: TouchEvent, tapped: boolean) => {
    for (const { identifier, clientX, clientY } of event.changedTouches) {
      const from = touched.get(identifier);
      touched.delete(identifier);
      if (!from) continue;
      from.button?.classList.remove('down');
      last = event.timeStamp;
      if (event.cancelable) event.preventDefault();
      // It counts on a button for as long as you're still on it, and anywhere else if you didn't go anywhere.
      const still = Math.hypot(clientX - from.x, clientY - from.y) < SLOP || (!!from.button && !scroller(from.on) && page.elementFromPoint(clientX, clientY)?.closest('button') === from.button);
      if (!tapped || !event.cancelable || !still || from.button?.disabled || !from.on.isConnected) continue;
      from.on.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX, clientY }));
    }
  };
  page.addEventListener('touchend', (event) => over(event, !event.defaultPrevented), options);
  page.addEventListener('touchcancel', (event) => over(event, false), options);
  // And a long press is never for picking out words, saving pictures or dragging them about.
  for (const grab of ['selectstart', 'dragstart', 'contextmenu'] as const) page.addEventListener(grab, (event) => event.preventDefault());
}
