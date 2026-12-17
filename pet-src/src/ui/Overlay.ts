import { NEED_NAMES, type Needs } from '../brain/needs';

function el<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

export interface OverlayHandlers {
  onBegin: () => void;
  onMove: () => void;
  onExit: () => void;
  onFeed: () => void;
  onPlay: () => void;
  onPet: () => void;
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
  private readonly needs = el('needs');
  private readonly actions = el('actions');
  private readonly bars = new Map<string, HTMLElement>();
  /** The diagnostics start folded away; tap the small chip to open them. */
  private diagOpen = false;
  private lastDiag = '';
  private hintTimer = 0;

  constructor(handlers: OverlayHandlers) {
    this.begin.addEventListener('click', handlers.onBegin);
    this.move.addEventListener('click', handlers.onMove);
    el('exit').addEventListener('click', handlers.onExit);
    el('feed').addEventListener('click', handlers.onFeed);
    el('play').addEventListener('click', handlers.onPlay);
    el('pet').addEventListener('click', handlers.onPet);
    this.diag.addEventListener('click', () => {
      this.diagOpen = !this.diagOpen;
      this.lastDiag = '';
    });
    // In WebXR, stop a tap on a button from also counting as a tap on the floor.
    for (const button of this.root.querySelectorAll('button')) {
      button.addEventListener('beforexrselect', (e) => e.preventDefault());
    }
    for (const bar of this.needs.querySelectorAll<HTMLElement>('.need')) {
      this.bars.set(bar.dataset.need!, bar);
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
    clearTimeout(this.hintTimer); // replaces any short message still showing
    this.hintTimer = 0;
    if (this.hint.textContent !== text) this.hint.textContent = text;
  }

  /** Shows a message for a few seconds, then clears it. */
  flashHint(text: string, seconds = 4): void {
    clearTimeout(this.hintTimer);
    this.hint.textContent = text;
    this.hintTimer = window.setTimeout(() => {
      this.hintTimer = 0;
      this.hint.textContent = '';
    }, seconds * 1000);
  }

  /** While the pet is out: care buttons, need bars and the Move button. */
  setPetOut(out: boolean): void {
    this.move.hidden = !out;
    this.needs.hidden = !out;
    this.actions.hidden = !out;
  }

  setNeeds(needs: Needs, lowBelow: number): void {
    for (const name of NEED_NAMES) {
      const bar = this.bars.get(name);
      if (!bar) continue;
      bar.style.setProperty('--level', (needs[name] / 100).toFixed(2));
      bar.classList.toggle('low', needs[name] < lowBelow);
    }
  }

  setDiagnostics(lines: Record<string, string>): void {
    const text = this.diagOpen
      ? Object.entries(lines)
          .map(([k, v]) => `${k.padEnd(9)}${v}`)
          .join('\n')
      : 'ⓘ';
    if (text !== this.lastDiag) {
      this.diag.textContent = text;
      this.lastDiag = text;
    }
  }
}
