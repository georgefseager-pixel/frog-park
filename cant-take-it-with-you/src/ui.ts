/** The few words and buttons on screen. */
import { litres } from './handling';
import type { Cartridge } from './games/kit';
import { nameOf, packable, typeOf } from './items/catalogue';
import { isWorn, type Item } from './items/store';
import { namedFor } from './items/vessels';
import { PLACING, TOUCH } from './tuning';

const find = <T extends HTMLElement>(id: string) => document.querySelector<T>(id)!;

/** "Jumper (Blue)". Nothing longer. */
export function wordsFor(item: Pick<Item, 'type' | 'variation' | 'part' | 'level' | 'worn' | 'growing' | 'torn'>): string {
  const { name, detail } = namedFor(item) ?? nameOf(item.type, item.variation, item.part);
  const words = [detail, item.part ? null : howFull(item), isWorn(item) ? typeOf(item.type).weapon!.worn : null, item.torn ? 'Torn' : null].filter(Boolean).join(', ');
  return words ? `${name} (${words})` : name;
}

/** How much is left in something, where that isn't just all of it. */
function howFull({ type, level }: Pick<Item, 'type' | 'level'>): string | null {
  const { fuel, charge, gas, goes } = typeOf(type).holds ?? {};
  // A generator says more about itself than this.
  if (fuel) return packable(type) ? litres(level?.fuel ?? fuel.new) : null;
  if (charge) {
    const share = (level?.charge ?? charge.new) / charge.most;
    return share <= 0 ? 'Flat' : share < 0.25 ? 'Nearly flat' : share < 0.7 ? 'Half flat' : null;
  }
  if (goes) {
    const left = Math.ceil(level?.goes ?? goes.new);
    if (left <= 0) return 'Empty';
    // You'd count cigarettes.
    if (type === 'cigarettes') return `${left} left`;
    return left / goes.most < 0.26 ? 'Nearly finished' : null;
  }
  if (!gas) return null;
  const meals = Math.ceil(level?.gas ?? gas.new);
  return meals ? `${meals} meal${meals > 1 ? 's' : ''}` : 'Empty';
}

export type Press = 'worn' | 'belt' | 'main' | 'door' | 'other' | 'tip' | 'bag' | 'close' | 'use' | 'load' | 'fill' | 'first' | 'second';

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
  /** The door in front of you, while your hands are full. It's beside the main button, so that neither stands in for the other. */
  readonly door?: string | null;
  readonly other?: string | null;
  readonly turn?: boolean;
  readonly tip?: string | null;
  readonly bag?: string | null;
  readonly close?: string | null;
  /** Eating or drinking something while you're searching. */
  readonly use?: string | null;
  /** Moving everything into the van, and out of it into your bag. */
  readonly load?: string | null;
  readonly fill?: string | null;
  /** Along the top, while searching. */
  readonly words?: string | null;
};

/** What you play a game with: thumbs on a phone, or the arrows and the space bar. Held down for as long as you hold them. */
export class PlayPads {
  readonly #root = find('#pads');
  readonly #keys = { left: find('#pads .left'), right: find('#pads .right'), fire: find('#pads .fire') };
  /** Every finger that's down, and what it's on. */
  readonly #down = new Map<number | string, 'left' | 'right' | 'fire'>();
  #steers = false;

  constructor(signal: AbortSignal) {
    const root = this.#root;
    const on = (event: PointerEvent) => {
      const { clientX: x, clientY: y } = event;
      for (const key of ['left', 'right', 'fire'] as const) {
        const { left, right, top, bottom } = this.#keys[key].getBoundingClientRect();
        // Thumbs wander, so the buttons are bigger than they look.
        const near = 22;
        if (right > left && x > left - near && x < right + near && y > top - near && y < bottom + near) {
          // Between the two of them, it's whichever's closer.
          if (key === 'left' && this.#steers && x > (right + this.#keys.right.getBoundingClientRect().left) / 2) continue;
          return key;
        }
      }
      return null;
    };
    const press = (event: PointerEvent) => {
      const key = on(event);
      if (key) this.#down.set(event.pointerId, key);
      else this.#down.delete(event.pointerId);
      this.#light();
    };
    root.addEventListener('pointerdown', (event) => {
      root.setPointerCapture(event.pointerId);
      press(event);
    }, { signal });
    // Sliding from one to the other works, as it would on a real one.
    root.addEventListener('pointermove', (event) => this.#down.has(event.pointerId) && press(event), { signal });
    for (const end of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      root.addEventListener(end, ({ pointerId }) => {
        this.#down.delete(pointerId);
        this.#light();
      }, { signal });
    }
    root.addEventListener('contextmenu', (event) => event.preventDefault(), { signal });
    const keys: Readonly<Record<string, 'left' | 'right' | 'fire'>> = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ' ': 'fire', ArrowUp: 'fire', w: 'fire' };
    window.addEventListener('keydown', ({ key }) => {
      if (keys[key] && !root.hidden) this.#down.set(key, keys[key]);
    }, { signal });
    window.addEventListener('keyup', ({ key }) => this.#down.delete(key), { signal });
  }

  #light(): void {
    for (const key of ['left', 'right', 'fire'] as const) this.#keys[key].classList.toggle('down', this[key]);
  }

  #is(which: 'left' | 'right' | 'fire'): boolean {
    for (const each of this.#down.values()) if (each === which) return true;
    return false;
  }
  get left(): boolean {
    return this.#is('left');
  }
  get right(): boolean {
    return this.#is('right');
  }
  get fire(): boolean {
    return this.#is('fire');
  }

  /** Only what this game needs. */
  set({ steer, fire, apart }: Pick<Cartridge, 'steer' | 'fire' | 'apart'>): void {
    this.#steers = steer;
    this.#root.classList.toggle('apart', !!apart);
    this.#keys.left.hidden = this.#keys.right.hidden = !steer;
    this.#keys.fire.hidden = !fire;
    this.#keys.fire.textContent = fire;
  }

  show(shown: boolean): void {
    if (this.#root.hidden === !shown) return;
    this.#root.hidden = !shown;
    this.clear();
  }

  clear(): void {
    this.#down.clear();
    this.#light();
  }
}

export class Buttons {
  readonly #label = find('#label');
  readonly #main = find('#main');
  readonly #door = find('#door');
  readonly #other = find('#other');
  readonly #turn = find('#turn');
  readonly #tip = find('#tip');
  readonly #bag = find('#bag');
  readonly #worn = find('#worn');
  readonly #belt = find('#belt');
  readonly #close = find('#close');
  readonly #use = find('#use');
  readonly #load = find('#load');
  readonly #fill = find('#fill');
  readonly #first = find('#first');
  readonly #second = find('#second');
  readonly #words = find('#words');
  readonly #zone = find('#zone');
  #now = '';

  constructor(onPress: (press: Press) => void, onTurn: (radians: number) => void, signal: AbortSignal) {
    const wire = (button: HTMLElement, press: Press) => button.addEventListener('click', () => onPress(press), { signal });
    wire(this.#main, 'main');
    wire(this.#door, 'door');
    wire(this.#other, 'other');
    wire(this.#tip, 'tip');
    wire(this.#bag, 'bag');
    wire(this.#close, 'close');
    wire(this.#use, 'use');
    wire(this.#load, 'load');
    wire(this.#fill, 'fill');
    wire(this.#worn, 'worn');
    // These go off as a thumb comes down, not as it leaves.
    for (const [button, press] of [[this.#first, 'first'], [this.#second, 'second'], [this.#belt, 'belt']] as const) {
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
    set(this.#door, shown.door);
    set(this.#other, shown.other);
    set(this.#tip, shown.tip);
    set(this.#bag, shown.bag);
    set(this.#close, shown.close);
    set(this.#use, shown.use);
    set(this.#load, shown.load);
    set(this.#fill, shown.fill);
    set(this.#words, shown.words);
    set(this.#second, shown.second);
    this.#first.hidden = !shown.first;
    if (shown.first) this.#first.querySelector('span')!.textContent = shown.first;
    this.#turn.hidden = !shown.turn;
    this.#main.classList.toggle('big', !!shown.big);
    this.#main.classList.toggle('urgent', !!shown.urgent);
    // The pause button comes and goes with the rest of them, and is never there by itself.
    const { main, door, other, turn, tip, bag, close, use, first } = shown;
    document.body.classList.toggle('bare', !(main || door || other || turn || tip || bag || close || use || first));
  }

  /** The way to what you're wearing, and what's on your belt or could go there. */
  about(shown: boolean, belt: string | null): void {
    this.#worn.hidden = !shown;
    this.#belt.hidden = !belt;
    if (belt && this.#belt.textContent !== belt) this.#belt.textContent = belt;
  }

  /** What's on your back, on the button. */
  wear(draw: (canvas: HTMLCanvasElement) => void): void {
    draw(this.#worn.querySelector('canvas')!);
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
