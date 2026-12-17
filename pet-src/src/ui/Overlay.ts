function el<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

/** All the DOM the player sees: the start screen, the "not here" screen, and the in-session overlay. */
export class Overlay {
  readonly root = el<HTMLDivElement>('overlay');
  private readonly screen = el('screen');
  private readonly title = el('screen-title');
  private readonly text = el('screen-text');
  private readonly detail = el('screen-detail');
  private readonly begin = el<HTMLButtonElement>('begin');
  private readonly mockLink = el('mock-link');
  private readonly diag = el<HTMLButtonElement>('diag');
  private readonly hint = el('hint');
  private readonly move = el<HTMLButtonElement>('move');
  private readonly exit = el<HTMLButtonElement>('exit');
  private diagSmall = false;
  private lastDiag = '';

  constructor(handlers: { onBegin: () => void; onMove: () => void; onExit: () => void }) {
    this.begin.addEventListener('click', handlers.onBegin);
    this.move.addEventListener('click', handlers.onMove);
    this.exit.addEventListener('click', handlers.onExit);
    this.diag.addEventListener('click', () => {
      this.diagSmall = !this.diagSmall;
      this.lastDiag = '';
    });
    // In WebXR, stop a tap on a button from also counting as a tap on the floor.
    for (const button of [this.diag, this.move, this.exit]) {
      button.addEventListener('beforexrselect', (e) => e.preventDefault());
    }
  }

  showBegin(detail: string): void {
    this.showScreen('Your pet is waiting', 'It lives in your home. Look through the camera to find it.', detail);
    this.begin.hidden = false;
    this.begin.disabled = false;
    this.mockLink.hidden = true;
  }

  /** The pet is never shown without a camera; this explains why it is missing. */
  showNotHere(detail: string): void {
    this.showScreen("Your pet isn't here", 'Open the camera to find it.', detail);
    this.begin.hidden = true;
    this.mockLink.hidden = false;
  }

  setBusy(busy: boolean): void {
    this.begin.disabled = busy;
  }

  private showScreen(title: string, text: string, detail: string): void {
    this.title.textContent = title;
    this.text.textContent = text;
    this.detail.textContent = detail;
    this.screen.hidden = false;
    this.root.hidden = true;
  }

  showSession(): void {
    this.screen.hidden = true;
    this.root.hidden = false;
  }

  setHint(text: string): void {
    if (this.hint.textContent !== text) this.hint.textContent = text;
  }

  setMoveVisible(visible: boolean): void {
    this.move.hidden = !visible;
  }

  setDiagnostics(lines: Record<string, string>): void {
    const text = this.diagSmall
      ? `${lines.mode ?? ''} ▸`
      : Object.entries(lines)
          .map(([k, v]) => `${k.padEnd(9)}${v}`)
          .join('\n');
    if (text !== this.lastDiag) {
      this.diag.textContent = text;
      this.lastDiag = text;
    }
  }
}
