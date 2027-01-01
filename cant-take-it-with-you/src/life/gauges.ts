/** How you are, in the corner of the screen, and which way trouble is. */
import { LIFE } from '../tuning';
import type { Life } from './body';

const find = <T extends HTMLElement>(id: string) => document.querySelector<T>(id)!;

const SHAPES = {
  Food: 'M12 7.2C9.7 5 4.2 5.6 4.2 12.2c0 5 3.3 9.3 5.6 9.3 1 0 1.5-.5 2.2-.5s1.2.5 2.2.5c2.3 0 5.6-4.3 5.6-9.3C19.8 5.6 14.3 5 12 7.2zM12 6.2c0-2 .9-3.6 2.6-4.2',
  Water: 'M12 2.2S5 10.4 5 15a7 7 0 0 0 14 0c0-4.6-7-12.8-7-12.8z',
  Health: 'M12 21.2C5.4 16 2.4 12.6 2.4 8.6A5 5 0 0 1 12 6.3a5 5 0 0 1 9.6 2.3c0 4-3 7.4-9.6 12.6z',
} as const;
type Name = keyof typeof SHAPES;
/** Where each shape starts and ends, so a level of nothing really looks like nothing. */
const SPAN: Record<Name, readonly [number, number]> = { Food: [6, 21.5], Water: [3, 22], Health: [4.5, 21.2] };

/** "Day 2, 4:10 pm", to the nearest ten minutes. */
export function clockWords(day: number, hour: number): string {
  const minutes = Math.floor((hour * 60) / 10) * 10;
  const h = Math.floor(minutes / 60) % 24;
  return `Day ${day}, ${h % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

/** Something to point at: which way it is, in radians clockwise from straight ahead, and how strongly. */
export type Sensed = { readonly way: number; readonly strength: number; readonly hunting: boolean };

export class Gauges {
  readonly #root = find('#you');
  readonly #time = find('#time');
  readonly #hurt = find('#hurt');
  readonly #sense = find('#sense');
  readonly #each: Record<Name, { readonly box: HTMLElement; readonly level: SVGElement }>;
  readonly #wounds: HTMLElement;
  #now = '';
  #flash = 0;
  #shown = '';

  constructor() {
    const gauges = find('#gauges');
    gauges.replaceChildren();
    const make = (name: Name) => {
      const box = document.createElement('div');
      box.className = 'gauge';
      box.setAttribute('role', 'img');
      box.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="level-${name}"><rect x="0" y="0" width="24" height="24"/></clipPath></defs><path class="outline" d="${SHAPES[name]}"/><path class="level" clip-path="url(#level-${name})" d="${SHAPES[name]}"/></svg>`;
      gauges.append(box);
      return { box, level: box.querySelector('rect')! };
    };
    this.#each = { Food: make('Food'), Water: make('Water'), Health: make('Health') };
    this.#wounds = document.createElement('span');
    this.#wounds.className = 'wounds';
    this.#each.Health.box.append(this.#wounds);
    this.#sense.replaceChildren(...Array.from({ length: 3 }, () => document.createElement('i')));
  }

  /** Something has just hit you. */
  hit(): void {
    this.#flash = 1;
  }

  /** `near` is whether the clock is worth showing, and null hides all of it. */
  show(dt: number, life: Life, where: 'walking' | 'searching' | 'nowhere', sensed: readonly Sensed[]): void {
    const { food, water, health, wounds, day, hour } = life;
    this.#flash = Math.max(0, this.#flash - dt * 1.5);
    const weak = health < 0.45 ? (1 - health / 0.45) * 0.62 : 0;
    const hurt = where === 'nowhere' ? '0' : Math.min(1, weak + this.#flash).toFixed(2);
    if (this.#shown !== hurt) this.#hurt.style.opacity = this.#shown = hurt;
    this.#point(where === 'nowhere' ? [] : sensed);
    const key = [where, food.toFixed(2), water.toFixed(2), health.toFixed(2), wounds, day, Math.floor(hour * 6)].join();
    if (key === this.#now) return;
    this.#now = key;
    this.#root.hidden = where === 'nowhere';
    this.#time.hidden = where !== 'walking';
    this.#time.textContent = clockWords(day, hour);
    for (const [name, level] of [['Food', food], ['Water', water], ['Health', health]] as const) {
      const { box, level: rect } = this.#each[name];
      const [top, bottom] = SPAN[name];
      rect.setAttribute('y', (bottom - level * (bottom - top)).toFixed(2));
      box.classList.toggle('low', level < LIFE.low);
      box.classList.toggle('empty', level < LIFE.empty);
      box.setAttribute('aria-label', `${name} ${Math.round(level * 100)}%`);
    }
    if (this.#wounds.childElementCount !== wounds) this.#wounds.replaceChildren(...Array.from({ length: wounds }, () => document.createElement('i')));
  }

  /** Smudges round the edge of the screen. */
  #point(sensed: readonly Sensed[]): void {
    const { clientWidth: wide, clientHeight: tall } = document.documentElement;
    [...this.#sense.children].forEach((mark, i) => {
      const { style, classList } = mark as HTMLElement;
      const at = sensed[i];
      if (!at) {
        if (style.opacity !== '0') style.opacity = '0';
        return;
      }
      const [x, y] = [Math.sin(at.way) * (wide / 2 - 26), -Math.cos(at.way) * (tall / 2 - 34)];
      style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${Math.atan2(x, -y).toFixed(3)}rad)`;
      style.opacity = at.strength.toFixed(2);
      classList.toggle('hunting', at.hunting);
    });
  }
}
