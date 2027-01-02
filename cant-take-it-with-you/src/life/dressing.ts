/**
 * Changing your clothes. You're a cardboard doll on the back page of an annual, with what you've got on cut out round the edges.
 * Pick a part of you, and then whatever you'd like to change into.
 */
import { cutOut, drawDoll, PLACES, VIEW, type Part, type Piece } from '../art/paperdoll';
import { nameOf, typeOf, type TypeKey } from '../items/catalogue';
import type { Item } from '../items/store';
import { comesOff, saysOf } from '../items/wearing';
import type { ItemStore } from '../items/store';

/** What to ask the game for, and to do. */
export type Wardrobe = {
  readonly store: ItemStore;
  /** Everything you could change into, wherever it is. */
  readonly within: () => readonly Item[];
  readonly atHome: boolean;
  /** These say what went wrong by themselves, and call `refresh` if anything's changed. */
  readonly putOn: (id: string) => void;
  readonly takeOff: (id: string) => void;
  readonly close: () => void;
  readonly pictures: (things: readonly { readonly type: TypeKey; readonly variation: number }[], facing: (type: TypeKey) => readonly [x: number, y: number]) => readonly HTMLCanvasElement[];
};

const PARTS: Readonly<Record<Part, { readonly called: string; readonly none: string; readonly more: string }>> = {
  head: { called: 'Head', none: 'No hat', more: 'hats' },
  top: { called: 'Top', none: 'No top', more: 'tops' },
  legs: { called: 'Legs', none: 'No trousers', more: 'trousers' },
  bag: { called: 'Bag', none: 'No bag', more: 'bags' },
  waist: { called: 'Waist', none: 'No belt', more: 'belts' },
  feet: { called: 'Feet', none: 'No shoes', more: 'shoes' },
};
const SIDES: readonly (readonly Part[])[] = [['head', 'top', 'legs'], ['bag', 'waist', 'feet']];
/** How solid things are turned for their picture: shoes and belts from above, and hats and bags from in front. */
const FACING: Partial<Record<Part, readonly [number, number]>> = { head: [0.12, 0], feet: [0.95, 0], waist: [0.75, 0], bag: [0, 0] };
const partOf = (type: TypeKey): Part => typeOf(type).wear!.on;

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, name = '', text = ''): HTMLElementTagNameMap[K] => {
  const element = document.createElement(tag);
  if (name) element.className = name;
  if (text) element.textContent = text;
  return element;
};

export class Dressing {
  readonly #root = document.querySelector<HTMLElement>('#dressing')!;
  readonly #wardrobe: Wardrobe;
  readonly #doll = make('canvas', 'you');
  readonly #lines = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  readonly #stage = make('div', 'stage');
  readonly #tray = make('div', 'tray');
  readonly #slots = new Map<Part, HTMLButtonElement>();
  readonly #row = make('div', 'row');
  readonly #watch: ResizeObserver;
  /** Pictures of solid things, and everything cut out ready to go on a card. */
  readonly #solid = new Map<string, HTMLCanvasElement>();
  readonly #cut = new Map<string, HTMLCanvasElement>();
  /** Cards still waiting for their picture, one of which is done each frame. */
  #waiting: (() => void)[] = [];
  #frame = 0;
  #on: Part = 'top';
  /** What's offered, in the order it was when you picked this part, with things swapped for each other where they are. */
  #order: string[] = [];
  #flying = false;

  constructor(wardrobe: Wardrobe) {
    this.#wardrobe = wardrobe;
    const head = make('header');
    const shut = make('button', 'plain', 'Close');
    shut.type = 'button';
    shut.addEventListener('click', () => wardrobe.close());
    head.append(make('h2', '', 'What you’re wearing'), shut);
    const sides = SIDES.map((parts) => {
      const side = make('div', 'side');
      for (const part of parts) {
        const slot = make('button', `slot ${part}`);
        slot.type = 'button';
        slot.append(make('span', 'pic'), make('b', '', PARTS[part].called));
        slot.addEventListener('click', () => this.#pick(part));
        this.#slots.set(part, slot);
        side.append(slot);
      }
      return side;
    });
    const figure = make('button', 'figure');
    figure.type = 'button';
    figure.setAttribute('aria-label', 'You');
    figure.append(this.#doll);
    figure.addEventListener('click', (event) => this.#touch(event));
    this.#lines.classList.add('lines');
    this.#stage.append(this.#lines, sides[0]!, figure, sides[1]!);
    this.#root.replaceChildren(head, this.#stage, this.#tray);
    this.#root.hidden = false;
    document.body.classList.add('dressing');
    // Whichever has something else to put on, or your top.
    const others = wardrobe.within();
    this.#on = others.some(({ type }) => partOf(type) === 'top') ? 'top' : others[0] ? partOf(others[0].type) : 'top';
    this.#watch = new ResizeObserver(() => this.#fit());
    this.#watch.observe(this.#stage);
    this.#pick(this.#on, true);
    this.refresh();
  }

  close(): void {
    cancelAnimationFrame(this.#frame);
    this.#watch.disconnect();
    for (const canvas of [...this.#solid.values(), ...this.#cut.values(), this.#doll]) canvas.width = canvas.height = 0;
    this.#solid.clear();
    this.#cut.clear();
    this.#root.hidden = true;
    this.#root.replaceChildren();
    document.body.classList.remove('dressing');
  }

  /** Something's been put on or taken off. */
  refresh(): void {
    this.#paint();
    for (const [part, slot] of this.#slots) {
      const item = this.#worn(part);
      slot.classList.toggle('none', !item);
      slot.setAttribute('aria-label', `${PARTS[part].called}: ${item ? this.#words(item) : PARTS[part].none}`);
      const pic = slot.querySelector('.pic')!;
      const key = item ? this.#keyOf(item) : '';
      if (pic.getAttribute('data-of') === key) continue;
      pic.setAttribute('data-of', key);
      pic.replaceChildren(...(item ? [this.#card(item, 76, 76)] : []));
    }
    this.#fill();
  }

  #worn(part: Part): Item | null {
    return this.#wardrobe.store.wearing(part);
  }

  #words({ type, variation }: Item): string {
    const { name, detail } = nameOf(type, variation);
    return detail ? `${name} (${detail})` : name;
  }

  #keyOf = ({ type, variation, torn }: Item) => `${type}/${variation}/${torn ? 'torn' : ''}`;

  #piece(item: Item): Piece {
    const { type, variation, torn } = item;
    const { model, variations, cloth } = typeOf(type);
    const key = `${type}/${variation}`;
    if (!cloth && !this.#solid.has(key)) this.#take([item]);
    return { on: partOf(type), model, look: variations[variation]!.look, torn: !!torn, picture: cloth ? null : this.#solid.get(key)! };
  }

  /** Takes the pictures of anything solid that there isn't one of yet, all in one go. */
  #take(items: readonly Item[]): void {
    const wanted = new Map<string, { type: TypeKey; variation: number }>();
    for (const { type, variation } of items) if (!typeOf(type).cloth && !this.#solid.has(`${type}/${variation}`)) wanted.set(`${type}/${variation}`, { type, variation });
    if (!wanted.size) return;
    const made = this.#wardrobe.pictures([...wanted.values()], (type) => FACING[partOf(type)] ?? [0, 0]);
    [...wanted.keys()].forEach((key, i) => this.#solid.set(key, made[i]!));
  }

  /** A picture of it with its edges cut round, a frame or two from now if it hasn't been made yet. */
  #card(item: Item, wide: number, tall: number): HTMLCanvasElement {
    const shown = make('canvas');
    const scale = Math.min(devicePixelRatio || 1, 3);
    shown.width = Math.round(wide * scale);
    shown.height = Math.round(tall * scale);
    shown.style.width = `${wide}px`;
    const key = `${this.#keyOf(item)}/${wide}x${tall}`;
    const draw = () => {
      let cut = this.#cut.get(key);
      if (!cut) this.#cut.set(key, (cut = cutOut(this.#piece(item), wide, tall, scale)));
      shown.getContext('2d')!.drawImage(cut, 0, 0);
      shown.classList.add('in');
    };
    if (this.#cut.has(key)) draw();
    else this.#later(draw);
    return shown;
  }

  #later(job: () => void): void {
    this.#waiting.push(job);
    if (this.#waiting.length > 1) return;
    const next = () => {
      const since = performance.now();
      while (this.#waiting.length && performance.now() - since < 7) this.#waiting.shift()!();
      if (this.#waiting.length) this.#frame = requestAnimationFrame(next);
    };
    this.#frame = requestAnimationFrame(next);
  }

  /** You, with all of it on, cut out like everything else. */
  #paint(): void {
    const worn = [...this.#slots.keys()].flatMap((part) => this.#worn(part) ?? []);
    this.#take(worn);
    const { clientHeight } = this.#stage;
    const scale = Math.min(devicePixelRatio || 1, 2.5) * (Math.max(Math.min(clientHeight, 640), 200) / VIEW[3]);
    const [left, top, wide, tall] = VIEW;
    const page = make('canvas');
    for (const canvas of [page, this.#doll]) {
      canvas.width = Math.round(wide * scale);
      canvas.height = Math.round(tall * scale);
    }
    const ctx = page.getContext('2d')!;
    ctx.scale(scale, scale);
    ctx.translate(-left, -top);
    drawDoll(ctx, worn.map((item) => this.#piece(item)));
    const out = this.#doll.getContext('2d')!;
    const edge = 4.5 * scale;
    for (let i = 0; i < 24; i++) out.drawImage(page, Math.cos((i / 24) * Math.PI * 2) * edge, Math.sin((i / 24) * Math.PI * 2) * edge);
    out.globalCompositeOperation = 'source-in';
    out.fillStyle = '#fffaf0';
    out.fillRect(0, 0, page.width, page.height);
    out.globalCompositeOperation = 'source-over';
    out.drawImage(page, 0, 0);
    page.width = page.height = 0;
  }

  /** Where each part is pointed at from, once everything has found its size. */
  #fit(): void {
    const stage = this.#stage.getBoundingClientRect();
    const doll = this.#doll.getBoundingClientRect();
    if (!stage.width || !doll.width) return;
    this.#lines.setAttribute('viewBox', `0 0 ${stage.width} ${stage.height}`);
    const each = doll.width / VIEW[2];
    this.#lines.replaceChildren(
      ...[...this.#slots].map(([part, slot]) => {
        const box = slot.getBoundingClientRect();
        const [x0, y0, x1, y1] = PLACES[part];
        const onLeft = box.left < doll.left + doll.width / 2;
        const from = [onLeft ? box.right - stage.left - 8 : box.left - stage.left + 8, box.top - stage.top + box.height * 0.42] as const;
        const to = [doll.left - stage.left + ((onLeft ? x0 : x1) - VIEW[0]) * each, doll.top - stage.top + ((y0 + y1) / 2 - VIEW[1]) * each] as const;
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const bend = (to[0] - from[0]) * 0.5;
        path.setAttribute('d', `M${from[0]} ${from[1]} C${from[0] + bend} ${from[1]} ${to[0] - bend * 0.6} ${to[1]} ${to[0]} ${to[1]}`);
        path.classList.toggle('on', part === this.#on);
        path.setAttribute('data-part', part);
        return path;
      }),
    );
  }

  /** A tap on the doll is a tap on whatever's there. */
  #touch({ clientX, clientY }: MouseEvent): void {
    const { left, top, width } = this.#doll.getBoundingClientRect();
    const each = width / VIEW[2];
    const [x, y] = [(clientX - left) / each + VIEW[0], (clientY - top) / each + VIEW[1]];
    let best: { part: Part; away: number } | null = null;
    for (const part of ['head', 'waist', 'feet', 'legs', 'top'] as const) {
      const [x0, y0, x1, y1] = PLACES[part];
      const away = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));
      // Your belt's only in the way when you've got one on.
      if (part === 'waist' && !this.#worn('waist')) continue;
      if (!best || away < best.away) best = { part, away };
    }
    if (best && best.away < 60) this.#pick(best.part);
  }

  #pick(part: Part, first = false): void {
    if (this.#flying) return;
    this.#on = part;
    this.#order = this.#wardrobe
      .within()
      .filter(({ type }) => partOf(type) === part)
      .sort((a, b) => a.type.localeCompare(b.type) || a.variation - b.variation)
      .map(({ id }) => id);
    for (const [each, slot] of this.#slots) slot.classList.toggle('on', each === part);
    for (const path of this.#lines.children) path.classList.toggle('on', path.getAttribute('data-part') === part);
    if (first) return;
    this.#fill();
    this.#row.scrollTo(0, 0);
  }

  /** What you've got on there, and what you could have. */
  #fill(): void {
    const { store, atHome } = this.#wardrobe;
    const { none, more } = PARTS[this.#on];
    const now = this.#worn(this.#on);
    const about = make('div', 'about');
    const words = make('div');
    words.append(make('h3', '', now ? this.#words(now) : none));
    const says = now && saysOf(store, now);
    if (says) words.append(make('p', now.torn ? 'bad' : '', says));
    about.append(words);
    if (now && comesOff(now)) {
      const off = make('button', 'plain', 'Take off');
      off.type = 'button';
      off.addEventListener('click', () => this.#wardrobe.takeOff(now.id));
      about.append(off);
    }
    const there = new Map(this.#wardrobe.within().filter(({ type }) => partOf(type) === this.#on).map((item) => [item.id, item]));
    this.#order = [...this.#order.filter((id) => there.has(id)), ...[...there.keys()].filter((id) => !this.#order.includes(id))];
    const others = this.#order.map((id) => there.get(id)!);
    this.#take(others);
    const across = this.#row.scrollLeft;
    const down = this.#row.scrollTop;
    this.#row.replaceChildren(
      ...others.map((item) => {
        const { name, detail } = nameOf(item.type, item.variation);
        const one = make('button', 'one');
        one.type = 'button';
        const title = make('span', 'name');
        title.append(make('b', '', detail || name));
        if (detail) title.append(make('i', '', name));
        one.append(this.#card(item, 84, 92), title);
        const tells = saysOf(store, item);
        if (tells) one.append(make('em', item.torn ? 'bad' : '', item.torn ? 'Ripped' : tells));
        one.setAttribute('aria-label', `Put on ${this.#words(item)}${tells ? `. ${tells}` : ''}`);
        one.addEventListener('click', () => this.#wear(item, one));
        return one;
      }),
    );
    const where = atHome ? 'at home' : 'in your bag or near you';
    const row = make('h4', '', others.length ? (atHome ? 'Change into' : 'In your bag or near you') : `No other ${more} ${where}`);
    this.#tray.replaceChildren(about, row, this.#row);
    this.#tray.classList.toggle('bare', !others.length);
    this.#row.scrollLeft = across;
    this.#row.scrollTop = down;
  }

  /** It goes from its card onto you, and what you had on takes its place. */
  #wear(item: Item, card: HTMLElement): void {
    if (this.#flying) return;
    const old = this.#worn(this.#on);
    const swap = () => {
      this.#flying = false;
      const order = this.#order.map((id) => (id === item.id && old ? old.id : id));
      this.#wardrobe.putOn(item.id);
      if (this.#wardrobe.store.wearing(this.#on)?.id !== item.id) return;
      this.#order = order;
      this.refresh();
      this.#doll.animate([{ transform: 'rotate(-1.6deg) scale(1.025)' }, { transform: 'rotate(1deg) scale(1.01)', offset: 0.45 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
    };
    const picture = card.querySelector('canvas');
    if (!picture || matchMedia('(prefers-reduced-motion: reduce)').matches) return swap();
    const from = picture.getBoundingClientRect();
    const doll = this.#doll.getBoundingClientRect();
    const each = doll.width / VIEW[2];
    const [x0, y0, x1, y1] = PLACES[this.#on];
    const to = [doll.left + ((x0 + x1) / 2 - VIEW[0]) * each, doll.top + ((y0 + y1) / 2 - VIEW[1]) * each] as const;
    const flown = make('canvas', 'flown');
    flown.width = picture.width;
    flown.height = picture.height;
    flown.getContext('2d')!.drawImage(picture, 0, 0);
    Object.assign(flown.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px` });
    this.#root.append(flown);
    picture.style.visibility = 'hidden';
    this.#flying = true;
    const [dx, dy] = [to[0] - from.left - from.width / 2, to[1] - from.top - from.height / 2];
    const big = Math.max(((y1 - y0) * each) / from.height, 0.8);
    flown.animate([{ transform: 'none' }, { transform: `translate(${dx * 0.55}px, ${dy * 0.75 - 24}px) scale(${1 + (big - 1) * 0.6}) rotate(5deg)`, offset: 0.55 }, { transform: `translate(${dx}px, ${dy}px) scale(${big})` }], { duration: 260, easing: 'cubic-bezier(0.4, 0, 0.5, 1)' }).finished.then(
      () => {
        flown.remove();
        picture.style.visibility = '';
        if (!this.#root.hidden) swap();
      },
      () => flown.remove(),
    );
  }
}
