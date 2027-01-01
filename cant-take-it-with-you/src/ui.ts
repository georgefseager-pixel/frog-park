/** The few words and buttons on screen. */
import { nameOf } from './items/catalogue';
import type { Item } from './items/store';
import { PLACING, TOUCH } from './tuning';

const find = <T extends HTMLElement>(id: string) => document.querySelector<T>(id)!;

/** "Jumper (Blue)". Nothing longer. */
export function wordsFor(item: Pick<Item, 'type' | 'variation' | 'part'>): string {
  const { name, detail } = nameOf(item.type, item.variation, item.part);
  return detail ? `${name} (${detail})` : name;
}

export type Press = 'main' | 'other' | 'tip' | 'bag' | 'close' | 'use' | 'first' | 'second';

export type Shown = {
  /** Beside the buttons: what they would act on. */
  readonly label?: string | null;
  readonly main?: string | null;
  /** For dealing with one of them. They have a place of their own, and never stand in for anything else. */
  readonly first?: string | null;
  readonly second?: string | null;
  /** The main button is bigger while your hands are full, and red when something's after you. */
  readonly big?: boolean;
  readonly urgent?: boolean;
  readonly other?: string | null;
  readonly turn?: boolean;
  readonly tip?: string | null;
  readonly bag?: string | null;
  readonly close?: string | null;
  /** Eating or drinking something while you're searching. */
  readonly use?: string | null;
  /** Along the top, while searching. */
  readonly words?: string | null;
};

export class Buttons {
  readonly #label = find('#label');
  readonly #main = find('#main');
  readonly #other = find('#other');
  readonly #turn = find('#turn');
  readonly #tip = find('#tip');
  readonly #bag = find('#bag');
  readonly #close = find('#close');
  readonly #use = find('#use');
  readonly #first = find('#first');
  readonly #second = find('#second');
  readonly #words = find('#words');
  readonly #zone = find('#zone');
  #now = '';

  constructor(onPress: (press: Press) => void, onTurn: (radians: number) => void, signal: AbortSignal) {
    const wire = (button: HTMLElement, press: Press) => button.addEventListener('click', () => onPress(press), { signal });
    wire(this.#main, 'main');
    wire(this.#other, 'other');
    wire(this.#tip, 'tip');
    wire(this.#bag, 'bag');
    wire(this.#close, 'close');
    wire(this.#use, 'use');
    // These go off as a thumb comes down, not as it leaves.
    for (const [button, press] of [[this.#first, 'first'], [this.#second, 'second']] as const) {
      button.addEventListener('pointerdown', () => onPress(press), { signal });
      button.addEventListener('click', (event) => event.detail === 0 && onPress(press), { signal });
      button.addEventListener('contextmenu', (event) => event.preventDefault(), { signal });
    }

    // A tap turns it a step. Dragging sideways on the button turns it as far as you like.
    const turn = this.#turn;
    let from: { id: number; x: number; far: boolean } | null = null;
    turn.addEventListener('pointerdown', (event) => {
      turn.setPointerCapture(event.pointerId);
      from = { id: event.pointerId, x: event.clientX, far: false };
    }, { signal });
    turn.addEventListener('pointermove', (event) => {
      if (!from || from.id !== event.pointerId) return;
      const dx = event.clientX - from.x;
      if (!from.far && Math.abs(dx) < TOUCH.tapPixels) return;
      from.far = true;
      from.x = event.clientX;
      onTurn(dx * PLACING.turnRadiansPerPixel);
    }, { signal });
    turn.addEventListener('pointerup', (event) => {
      if (from?.id === event.pointerId && !from.far) onTurn((PLACING.turnStep * Math.PI) / 180);
      from = null;
    }, { signal });
    turn.addEventListener('pointercancel', () => (from = null), { signal });
    turn.addEventListener('touchstart', (event) => event.preventDefault(), { passive: false, signal });
    turn.addEventListener('contextmenu', (event) => event.preventDefault(), { signal });
  }

  show(shown: Shown): void {
    const key = JSON.stringify(shown);
    if (key === this.#now) return;
    this.#now = key;
    const set = (element: HTMLElement, text: string | null | undefined) => {
      element.hidden = !text;
      if (text) element.textContent = text;
    };
    set(this.#label, shown.label);
    set(this.#main, shown.main);
    set(this.#other, shown.other);
    set(this.#tip, shown.tip);
    set(this.#bag, shown.bag);
    set(this.#close, shown.close);
    set(this.#use, shown.use);
    set(this.#words, shown.words);
    set(this.#second, shown.second);
    this.#first.hidden = !shown.first;
    if (shown.first) this.#first.querySelector('span')!.textContent = shown.first;
    this.#turn.hidden = !shown.turn;
    this.#main.classList.toggle('big', !!shown.big);
    this.#main.classList.toggle('urgent', !!shown.urgent);
    // The pause button comes and goes with the rest of them, and is never there by itself.
    const { main, other, turn, tip, bag, close, use, first } = shown;
    document.body.classList.toggle('bare', !(main || other || turn || tip || bag || close || use || first));
  }

  /** How far along a job is, from 0 to 1, or null when there isn't one. */
  progress(share: number | null): void {
    const bar = find('#progress');
    bar.hidden = share === null;
    if (share !== null) find('#progress i').style.transform = `scaleX(${share.toFixed(3)})`;
  }

  /** How near you are to getting loose, round the edge of the button, or null when nobody has hold of you. */
  struggle(share: number | null): void {
    const ring = this.#first.querySelector('i')!;
    ring.hidden = share === null;
    if (share !== null) ring.style.setProperty('--done', share.toFixed(3));
  }

  /** The place to drop things out of a drawer, or out of the backpack into your hands. */
  zone(text: string | null, over: boolean): void {
    this.#zone.hidden = text === null;
    if (text !== null) this.#zone.textContent = text;
    this.#zone.classList.toggle('over', over);
  }

  inZone(px: number, py: number): boolean {
    if (this.#zone.hidden) return false;
    const { left, right, top, bottom } = this.#zone.getBoundingClientRect();
    return px >= left && px <= right && py >= top && py <= bottom;
  }

  /** A short message that goes away by itself. */
  tell(message: string, seconds = 3): void {
    const note = find('#note');
    note.textContent = message;
    note.hidden = false;
    clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => (note.hidden = true), seconds * 1000);
  }

  /** Takes the last message away early, once it's been dealt with. */
  hush(): void {
    clearTimeout(this.#timer);
    find('#note').hidden = true;
  }
  #timer = 0;
}
