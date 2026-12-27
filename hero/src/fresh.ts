// Saved to the Home Screen, the game can sit open for days. This notices when there's a newer one.

/** Which build a page is, going by the files it asks for. Nothing for a page that isn't a build. */
export const build = (html: string) => [...new Set(html.match(/assets\/index-[\w-]+\.(?:js|css)/g) ?? [])].sort().join();

/** Opened from the Home Screen, not in a browser tab. */
export const saved = () => (navigator as { standalone?: boolean }).standalone === true || ['fullscreen', 'standalone', 'minimal-ui'].some((k) => matchMedia(`(display-mode:${k})`).matches);

/** Looks when you open it, when you come back to it and every ten minutes. Calls `found` each time there's a build you haven't put off. */
export class Fresh {
  private mine = build(document.head.innerHTML); private next = ''; private no = ''; private at = -Infinity;
  constructor(private found: () => void) {
    if (!saved() || !this.mine) return; void this.look(); setInterval(() => void this.look(), 600e3);
    document.addEventListener('visibilitychange', () => void this.look());
  }
  get ready() { return this.next !== '' && this.next !== this.no; }
  later() { this.no = this.next; }
  /** Skips the browser's copy and replaces it, so reloading gets what this saw. */
  private async look() {
    if (document.hidden || performance.now() - this.at < 20e3) return; this.at = performance.now();
    try { const r = await fetch(location.href.split('#')[0], { cache: 'reload' }), b = r.ok ? build(await r.text()) : ''; if (b) this.next = b === this.mine ? '' : b; if (this.ready) this.found(); } catch { /* no signal */ }
  }
}
