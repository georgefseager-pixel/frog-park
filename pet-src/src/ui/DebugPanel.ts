export interface DebugHandlers {
  /** Jump forward in time by this many hours, as if the game had been closed. */
  onSkip: (hours: number) => void;
  onAddCare: (points: number) => void;
  onSetStage: (index: number) => void;
  onReset: () => void;
  /** Each returns the new label for its button. */
  onToggleOcclusion: () => string;
  onFlipDepth: () => string;
}

/**
 * A hidden panel for testing growth without waiting days.
 * Open it by tapping the need bars five times quickly, or by adding ?debug to the address.
 */
export class DebugPanel {
  private readonly panel = document.getElementById('debug')!;
  private readonly info = document.getElementById('debug-info')!;
  private taps: number[] = [];

  constructor(stageNames: string[], handlers: DebugHandlers) {
    const row = (label: string) => {
      const div = document.createElement('div');
      div.className = 'row';
      const span = document.createElement('span');
      span.textContent = label;
      div.append(span);
      this.panel.append(div);
      return div;
    };
    const button = (parent: HTMLElement, text: string, onClick: (b: HTMLButtonElement) => void) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.addEventListener('click', () => onClick(b));
      // In WebXR, a tap on the panel must not also count as a tap on the floor.
      b.addEventListener('beforexrselect', (e) => e.preventDefault());
      parent.append(b);
      return b;
    };

    const time = row('Time warp');
    for (const [text, hours] of [['+1 hour', 1], ['+8 hours', 8], ['+1 day', 24], ['+1 week', 168]] as const) {
      button(time, text, () => handlers.onSkip(hours));
    }
    const care = row('Care');
    button(care, '+50 points', () => handlers.onAddCare(50));
    const stage = row('Set stage');
    stageNames.forEach((name, i) => button(stage, name, () => handlers.onSetStage(i)));

    const ar = row('Hiding behind real things (Android full AR)');
    button(ar, 'Hiding: on', (b) => (b.textContent = handlers.onToggleOcclusion()));
    button(ar, 'Depth: normal', (b) => (b.textContent = handlers.onFlipDepth()));

    const last = row('');
    // Reset needs two taps, because browser confirm boxes do not work inside AR.
    let armed = 0;
    button(last, 'Reset pet', (b) => {
      if (armed) {
        clearTimeout(armed);
        armed = 0;
        b.textContent = 'Reset pet';
        handlers.onReset();
      } else {
        b.textContent = 'Tap again to reset';
        armed = window.setTimeout(() => {
          armed = 0;
          b.textContent = 'Reset pet';
        }, 3000);
      }
    });
    button(last, 'Close', () => this.setOpen(false));

    this.panel.addEventListener('beforexrselect', (e) => e.preventDefault());

    const needs = document.getElementById('needs')!;
    needs.addEventListener('beforexrselect', (e) => e.preventDefault());
    needs.addEventListener('click', () => {
      const now = performance.now();
      this.taps = this.taps.filter((t) => now - t < 2000);
      this.taps.push(now);
      if (this.taps.length >= 5) {
        this.taps = [];
        this.setOpen(this.panel.hasAttribute('hidden'));
      }
    });

    if (new URLSearchParams(location.search).has('debug')) this.setOpen(true);
  }

  setOpen(open: boolean): void {
    this.panel.hidden = !open;
  }

  setInfo(text: string): void {
    if (!this.panel.hasAttribute('hidden') && this.info.textContent !== text) this.info.textContent = text;
  }
}
