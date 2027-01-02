/** How you are, in the corner of the screen, and which way trouble is. */
import { LIFE } from '../tuning';
import type { Life } from './body';
import type { Breath } from './breath';
import { boredomWords, comfortWords, type Self } from './self';

const find = <T extends HTMLElement>(id: string) => document.querySelector<T>(id)!;

const SHAPES = {
  Food: 'M12 7.2C9.7 5 4.2 5.6 4.2 12.2c0 5 3.3 9.3 5.6 9.3 1 0 1.5-.5 2.2-.5s1.2.5 2.2.5c2.3 0 5.6-4.3 5.6-9.3C19.8 5.6 14.3 5 12 7.2zM12 6.2c0-2 .9-3.6 2.6-4.2',
  Water: 'M12 2.2S5 10.4 5 15a7 7 0 0 0 14 0c0-4.6-7-12.8-7-12.8z',
  /** An armchair, and time standing still. */
  Comfort: 'M5.5 11V7.5A3.5 3.5 0 0 1 9 4h6a3.5 3.5 0 0 1 3.5 3.5V11a2.5 2.5 0 0 1 2.5 2.5V19h-2v2h-2v-2H7v2H5v-2H3v-5.5A2.5 2.5 0 0 1 5.5 11zM7 14h10',
  Boredom: 'M6 3h12c0 5-4.4 6.6-4.4 9S18 16 18 21H6c0-5 4.4-6.6 4.4-9S6 8 6 3z',
  Health: 'M12 21.2C5.4 16 2.4 12.6 2.4 8.6A5 5 0 0 1 12 6.3a5 5 0 0 1 9.6 2.3c0 4-3 7.4-9.6 12.6z',
} as const;
export type Name = keyof typeof SHAPES;
/** Where each shape starts and ends, so a level of nothing really looks like nothing. */
const SPAN: Record<Name, readonly [number, number]> = { Food: [6, 21.5], Water: [3, 22], Comfort: [4, 20], Boredom: [3, 21], Health: [4.5, 21.2] };

/** One of them, and the part of it that goes up and down. */
export function gauge(name: Name, where = 'level'): { readonly box: HTMLElement; readonly level: SVGElement } {
  const box = document.createElement('div');
  box.className = 'gauge';
  box.setAttribute('role', 'img');
  const clip = `${where}-${name}`;
  box.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="${clip}"><rect x="0" y="0" width="24" height="24"/></clipPath></defs><path class="outline" d="${SHAPES[name]}"/><path class="level" clip-path="url(#${clip})" d="${SHAPES[name]}"/></svg>`;
  return { box, level: box.querySelector('rect')! };
}

export function setLevel(name: Name, rect: SVGElement, level: number): void {
  const [top, bottom] = SPAN[name];
  rect.setAttribute('y', (bottom - level * (bottom - top)).toFixed(2));
}

/** "Day 2, 4:10 pm", to the nearest ten minutes. */
export function clockWords(day: number, hour: number): string {
  const minutes = Math.floor((hour * 60) / 10) * 10;
  const h = Math.floor(minutes / 60) % 24;
  return `Day ${day}, ${h % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

const FAILING = { thirst: 'Dying of thirst', hunger: 'Starving' } as const;

/** Something to point at: which way it is, in radians clockwise from straight ahead, and how strongly. */
export type Sensed = { readonly way: number; readonly strength: number; readonly hunting: boolean };

export class Gauges {
  readonly #root = find('#you');
  readonly #time = find('#time');
  readonly #hurt = find('#hurt');
  readonly #sense = find('#sense');
  readonly #each: Record<'Food' | 'Water' | 'Health', { readonly box: HTMLElement; readonly level: SVGElement }>;
  readonly #mood = find('#mood');
  readonly #wounds = find('#wounds');
  readonly #breath = find('#breath');
  #puff = '';
  #now = '';
  #flash = 0;
  #shown = '';

  constructor() {
    const gauges = find('#gauges');
    gauges.replaceChildren();
    const make = (name: Name) => {
      const made = gauge(name);
      gauges.append(made.box);
      return made;
    };
    this.#each = { Food: make('Food'), Water: make('Water'), Health: make('Health') };
    this.#sense.replaceChildren(...Array.from({ length: 3 }, () => document.createElement('i')));
  }

  /** Something has just hit you. */
  hit(): void {
    this.#flash = 1;
  }

  /** `self` is only worth showing at home. */
  show(dt: number, life: Life, where: 'walking' | 'searching' | 'nowhere', sensed: readonly Sensed[], breath: Breath | null = null, self: Self | null = null): void {
    this.#pant(where === 'nowhere' ? null : breath);
    const { food, water, health, wounds, day, hour } = life;
    this.#flash = Math.max(0, this.#flash - dt * 1.5);
    const weak = health < 0.45 ? (1 - health / 0.45) * 0.62 : 0;
    const hurt = where === 'nowhere' ? '0' : Math.min(1, weak + this.#flash).toFixed(2);
    if (this.#shown !== hurt) {
      this.#hurt.style.opacity = this.#shown = hurt;
      this.#hurt.style.visibility = Number(hurt) ? 'visible' : 'hidden';
    }
    this.#point(where === 'nowhere' ? [] : sensed);
    const key = [where, food.toFixed(2), water.toFixed(2), health.toFixed(2), wounds, ...life.failing, day, Math.floor(hour * 6), self?.comfort, self?.boredom].join();
    if (key === this.#now) return;
    this.#now = key;
    this.#root.hidden = where === 'nowhere';
    this.#time.hidden = where !== 'walking';
    this.#time.textContent = clockWords(day, hour);
    for (const [name, level] of [['Food', food], ['Water', water], ['Health', health]] as const) {
      const { box, level: rect } = this.#each[name];
      setLevel(name, rect, level);
      box.classList.toggle('low', level < LIFE.low);
      box.classList.toggle('empty', level < LIFE.empty);
      box.setAttribute('aria-label', `${name} ${Math.round(level * 100)}%`);
    }
    this.#mood.hidden = where !== 'walking' || !self;
    if (self) this.#mood.textContent = `${comfortWords(self.comfort)}, ${boredomWords(self.boredom)}`;
    // Whatever's making you worse, in words. A wound has a drop for each.
    const says = [...(wounds ? [`${`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SHAPES.Water}"/></svg>`.repeat(wounds)}Bleeding`] : []), ...life.failing.map((why) => FAILING[why])];
    this.#wounds.hidden = !says.length;
    this.#wounds.innerHTML = says.map((each) => `<b>${each}</b>`).join('');
  }

  /** How much breath you've got left, once you've used any. */
  #pant(breath: Breath | null): void {
    const key = !breath || breath.level > 0.97 ? '' : `${breath.level.toFixed(2)}${breath.spent}`;
    if (key === this.#puff) return;
    this.#puff = key;
    this.#breath.classList.toggle('used', key !== '');
    if (!breath || !key) return;
    this.#breath.classList.toggle('spent', breath.spent);
    (this.#breath.firstElementChild as HTMLElement).style.transform = `scaleX(${breath.level.toFixed(2)})`;
  }

  #pointing = true;

  /** Smudges round the edge of the screen. */
  #point(sensed: readonly Sensed[]): void {
    if (!sensed.length && !this.#pointing) return;
    this.#pointing = sensed.length > 0;
    const { innerWidth: wide, innerHeight: tall } = window;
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
