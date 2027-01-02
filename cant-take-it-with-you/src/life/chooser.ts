/**
 * Who you are. A shelf for each of the arts, with one of every kind there is to find on it: pick out your favourite, and turn
 * the one you can't stand to face the wall. Then whether you smoke. Under a minute, and any of it can be skipped.
 */
import { paint, planked, speckle, styled, trimmed, type Ctx } from '../art/paint';
import { type TypeKey, TYPE_KEYS, typeOf } from '../items/catalogue';
import { makeRng } from '../rng';
import type { Thing } from './evening';
import { type Art, artOf, ARTS, genreOf, genresOf, type Taste, type Tastes } from './self';

export type Chosen = { readonly tastes: Tastes; readonly smoker: boolean };
type Draw = (things: readonly Thing[], facing: (type: TypeKey) => readonly [x: number, y: number]) => readonly HTMLCanvasElement[];

const ASKS: Readonly<Record<Art, string>> = { books: 'What do you like to read?', music: 'What do you like to listen to?', films: 'What do you like to watch?', games: 'What do you like to play?' };
/** Any that say more about their kind than the newest one does. */
const BETTER: Readonly<Record<string, string>> = { Classical: 'Nocturnes', Puzzle: 'Attic', Action: 'Bramble', Space: 'Moon Post' };

/** One of each kind, and nothing that only turns up in some other form. */
function oneOfEach(art: Art): readonly (Thing & { readonly genre: string })[] {
  const all = TYPE_KEYS.filter((type) => artOf(type) === art && type !== 'comic' && type !== 'boxSet').flatMap((type) => typeOf(type).variations.map((look, variation) => ({ type, variation, look, genre: genreOf(type, variation) })));
  return genresOf(art).map((genre) => {
    const some = all.filter((each) => each.genre === genre);
    // Something you hold beats something the size of a wardrobe.
    const { type, variation } = some.find(({ look }) => look.name === BETTER[genre] || look.detail === BETTER[genre]) ?? some.filter((each) => typeOf(each.type).weight < 20).at(-1) ?? some.at(-1)!;
    return { type, variation, genre };
  });
}

/** How many go on each shelf: as few shelves as will do, with the fuller ones at the bottom. */
export function shelved(count: number, wide: boolean): readonly number[] {
  const rows = wide ? (count > 5 ? 2 : 1) : count > 8 ? 3 : count > 5 ? 3 : 2;
  const least = Math.floor(count / rows);
  return Array.from({ length: rows }, (_, i) => least + (i >= rows - (count % rows) ? 1 : 0));
}

// The wall behind, which is different for each of them ----------------------------------

type Paper = { readonly ground: string; readonly draw: (ctx: Ctx, size: number) => void };
const ring = (ctx: Ctx, colour: string, x: number, y: number, r: number, width = 0) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (width) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.stroke();
  } else {
    ctx.fillStyle = colour;
    ctx.fill();
  }
};
/** Does something at the corners of a tile and in the middle, so that it joins up with the next. */
const halfDrop = (size: number, draw: (x: number, y: number) => void) => {
  for (const [x, y] of [[0, 0], [size, 0], [0, size], [size, size], [size / 2, size / 2]] as const) draw(x, y);
};
const PAPERS: Readonly<Record<Art | 'smokes', Paper>> = {
  // Leaves up a stalk.
  books: {
    ground: '#55643f',
    draw: (ctx, size) =>
      halfDrop(size, (x, y) => {
        ctx.strokeStyle = '#64744b';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x, y - size / 2);
        ctx.lineTo(x, y + size / 2);
        ctx.stroke();
        for (let i = -2; i < 3; i++) for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(x, y + i * size * 0.18);
          ctx.rotate(side * 0.95);
          ctx.fillStyle = i % 2 ? '#64744b' : '#6d7c50';
          ctx.beginPath();
          ctx.ellipse(0, -size * 0.13, size * 0.045, size * 0.11, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }),
  },
  // Circles in circles, as everybody had.
  music: {
    ground: '#8f4526',
    draw: (ctx, size) =>
      halfDrop(size, (x, y) => {
        ring(ctx, '#9d5430', x, y, size * 0.33);
        ring(ctx, '#85391f', x, y, size * 0.24);
        ring(ctx, '#a8622f', x, y, size * 0.15);
        ring(ctx, '#8f4526', x, y, size * 0.07);
      }),
  },
  // Flock.
  films: {
    ground: '#57222c',
    draw: (ctx, size) =>
      halfDrop(size, (x, y) => {
        ctx.fillStyle = '#662c37';
        ctx.beginPath();
        ctx.moveTo(x, y - size * 0.42);
        ctx.bezierCurveTo(x + size * 0.1, y - size * 0.2, x + size * 0.27, y - size * 0.14, x + size * 0.2, y + size * 0.06);
        ctx.bezierCurveTo(x + size * 0.17, y + size * 0.17, x + size * 0.06, y + size * 0.14, x, y + size * 0.36);
        ctx.bezierCurveTo(x - size * 0.06, y + size * 0.14, x - size * 0.17, y + size * 0.17, x - size * 0.2, y + size * 0.06);
        ctx.bezierCurveTo(x - size * 0.27, y - size * 0.14, x - size * 0.1, y - size * 0.2, x, y - size * 0.42);
        ctx.fill();
        ring(ctx, '#57222c', x, y, size * 0.075);
        ring(ctx, '#70343f', x, y, size * 0.035);
      }),
  },
  // Somebody's old bedroom.
  games: {
    ground: '#285560',
    draw: (ctx, size) => {
      halfDrop(size, (x, y) => {
        ring(ctx, '#32636e', x, y, size * 0.13);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.35);
        ctx.scale(1, 0.3);
        ring(ctx, '#3b6f79', 0, 0, size * 0.21, size * 0.035);
        ctx.restore();
      });
      for (const [x, y, r] of [[0.5, 0.08, 0.018], [0.24, 0.3, 0.012], [0.78, 0.26, 0.016], [0.2, 0.74, 0.017], [0.8, 0.72, 0.012], [0.5, 0.9, 0.014], [0.06, 0.5, 0.013]] as const) ring(ctx, '#4f848c', x * size, y * size, r * size);
    },
  },
  // Gone a bit yellow.
  smokes: {
    ground: '#8d7440',
    draw: (ctx, size) => {
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 ? '#957c48' : '#86693a';
        ctx.fillRect((i * size) / 8 + size / 32, 0, size / 20, size);
      }
    },
  },
};
/** Painted small, and repeated. */
function papered({ ground, draw }: Paper): string {
  const size = 128;
  const scale = 2;
  return styled(paint(size * scale, size * scale, (ctx) => {
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, size * scale, size * scale);
    ctx.scale(scale, scale);
    draw(ctx, size);
    speckle(ctx, makeRng(4), 700, 0.06);
  }));
}
// ---------------------------------------------------------------------------------------

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, name = '', text = ''): HTMLElementTagNameMap[K] => {
  const element = document.createElement(tag);
  if (name) element.className = name;
  if (text) element.textContent = text;
  return element;
};
const pressable = (name: string, text = '') => Object.assign(make('button', name, text), { type: 'button' as const });
/** The back of something, if all you can see is that it's turned round. */
function backOf(front: HTMLCanvasElement): HTMLCanvasElement {
  const [r = 90, g = 70, b = 50] = paint(1, 1, (ctx) => ctx.drawImage(front, 0, 0, 1, 1)).getContext('2d')!.getImageData(0, 0, 1, 1).data;
  const back = paint(front.width, front.height, (ctx) => {
    ctx.drawImage(front, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = `rgb(${r * 0.5 + 54}, ${g * 0.5 + 44}, ${b * 0.5 + 34})`;
    ctx.fillRect(0, 0, front.width, front.height);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.strokeStyle = ctx.fillStyle = 'rgba(255,244,220,0.26)';
    ctx.lineWidth = front.width * 0.014;
    ctx.strokeRect(front.width * 0.05, front.width * 0.05, front.width * 0.9, front.height - front.width * 0.1);
    for (let i = 0; i < 6; i++) ctx.fillRect(front.width * 0.2, front.height * (0.24 + i * 0.07), front.width * (i === 5 ? 0.34 : 0.6), front.height * 0.022);
  });
  back.className = 'rear';
  return back;
}
const HEART = '<svg viewBox="0 0 40 38" aria-hidden="true"><path d="M20 35 C6 25 3 18 3 12 C3 6 8 3 12 3 C16 3 19 6 20 9 C21 6 24 3 28 3 C32 3 37 6 37 12 C37 18 34 25 20 35 Z"/></svg>';
/** Two strokes of a fat brush. */
const CROSS = '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M13 7 C20 14 25 20 30 25 C36 19 42 12 49 6 C52 7 54 10 55 13 C48 20 41 26 36 31 C42 37 48 43 54 51 C52 54 49 55 46 56 C40 49 35 43 30 37 C24 43 18 50 12 55 C9 54 6 51 5 48 C12 42 18 36 24 31 C18 25 12 19 6 13 C7 10 10 8 13 7 Z"/></svg>';

/** Asks it all, and waits. `draw` makes the pictures. */
export async function choose(draw: Draw): Promise<Chosen> {
  const root = document.querySelector<HTMLElement>('#who')!;
  const answers: (string | null)[] = ARTS.flatMap(() => [null, null]);
  root.style.setProperty('--plank', styled(planked(760, 44, 1, '#8a5a32', makeRng(12))));
  const covers = new Map<Art | 'smokes', readonly HTMLCanvasElement[]>();
  const pictured = (at: Art | 'smokes') => {
    let made = covers.get(at);
    if (!made) {
      const things: readonly Thing[] = at === 'smokes' ? (['matches', 'cigarettes', 'ashtray'] as const).map((type) => ({ type, variation: type === 'ashtray' ? 1 : 0 })) : oneOfEach(at);
      // Covers are looked at straight on, and machines from in front.
      covers.set(at, (made = draw(things, (type) => (typeOf(type).weight > 20 ? [0.06, -0.3] : at === 'smokes' ? [1.1, 0] : [Math.PI / 2, 0])).map(trimmed)));
    }
    return made;
  };
  const steps = [...ARTS, 'smokes'] as const;
  await document.fonts.load('20px Caprasimo').catch(() => null);

  for (let at = 0; at < steps.length; ) {
    const step = steps[at]!;
    const pictures = pictured(step);
    // The next lot are got ready while you're looking at these.
    const next = steps[at + 1];
    const soon = next ? setTimeout(() => pictured(next), 260) : 0;
    at += await (step === 'smokes' ? smokes(root, pictures, steps.length, answers) : shelf(root, step, at, steps.length, pictures, answers));
    clearTimeout(soon);
  }
  root.hidden = true;
  root.replaceChildren();
  return read(answers);
}

const page = (root: HTMLElement, step: Art | 'smokes', at: number, of: number) => {
  root.style.setProperty('--paper', papered(PAPERS[step]));
  root.className = `printed ${step}`;
  const head = make('header');
  const asks = make('h2');
  const far = make('div', 'far');
  far.setAttribute('aria-hidden', 'true');
  far.append(...Array.from({ length: of }, (_, i) => make('i', i < at ? 'done' : i === at ? 'now' : '')));
  head.append(far, asks);
  const foot = make('footer');
  const back = pressable('plain back', 'Back');
  back.hidden = !at;
  foot.append(back);
  root.hidden = false;
  return { head, asks, foot, back };
};

/** One of the four shelves. Gives back which way to go on from it. */
function shelf(root: HTMLElement, art: Art, at: number, of: number, pictures: readonly HTMLCanvasElement[], answers: (string | null)[]): Promise<1 | -1> {
  const { head, asks, foot, back } = page(root, art, at, of);
  const go = pressable('go');
  foot.append(go);
  const things = oneOfEach(art);
  const books = things.map(({ genre, type }, i) => {
    const one = pressable(`one ${type}`);
    const cover = make('span', 'cover');
    const front = pictures[i]!;
    front.className = 'front';
    const turns = make('span', 'turns');
    turns.append(front, backOf(front));
    const [heart, cross] = [make('span', 'heart'), make('span', 'cross')];
    heart.innerHTML = HEART;
    cross.innerHTML = CROSS;
    turns.append(heart, cross);
    cover.append(turns);
    one.append(cover, make('b', '', genre));
    one.dataset.genre = genre;
    return one;
  });
  const unit = make('div', 'unit');
  const lay = () => {
    let next = 0;
    unit.replaceChildren(
      ...shelved(things.length, innerWidth > innerHeight).map((count) => {
        const row = make('div', 'shelf');
        row.append(...books.slice(next, (next += count)));
        return row;
      }),
    );
  };
  // Each is as big as there's room for, without changing shape. It's worked out here because Safari leaves no room at all if it's asked to.
  const fit = () => {
    const sizes = books.map((one) => [one.clientWidth - 6, one.clientHeight - 33] as const);
    books.forEach((one, i) => {
      const { width, height } = pictures[i]!;
      const share = Math.min(Math.max(sizes[i]![0], 20) / width, Math.max(sizes[i]![1], 20) / height);
      const { style } = one.querySelector<HTMLElement>('.turns')!;
      [style.width, style.height] = [`${Math.round(width * share)}px`, `${Math.round(height * share)}px`];
    });
  };
  const turned = () => {
    lay();
    fit();
  };
  root.replaceChildren(head, unit, foot);
  lay();
  addEventListener('resize', turned);

  // Which of the two questions it's on, and the two answers.
  let second = answers[at * 2] !== null || answers[at * 2 + 1] !== null;
  const show = () => {
    const [loves, hates] = [answers[at * 2], answers[at * 2 + 1]];
    asks.textContent = second ? 'And what can’t you stand?' : ASKS[art];
    for (const one of books) {
      const { genre } = one.dataset;
      one.classList.toggle('loved', genre === loves);
      const turns = one.classList.contains('hated') !== (genre === hates);
      one.classList.toggle('hated', genre === hates);
      // Turned round and back by hand, which looks the same everywhere.
      if (turns && one.isConnected) one.querySelector('.turns')!.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.04)', offset: 0.4, easing: 'ease-out' }, { transform: 'scaleX(1)' }], { duration: 300, easing: 'ease-in' });
      one.setAttribute('aria-label', `${genre}${genre === loves ? ', your favourite' : genre === hates ? ', can’t stand it' : ''}`);
    }
    go.textContent = !second ? 'No favourite' : hates ? 'Next' : 'I don’t mind any of them';
    go.classList.toggle('plain', !second || !hates);
    back.hidden = !at && !second;
    // A longer question leaves less room.
    fit();
  };
  show();
  return new Promise((done) => {
    const tap = ({ target }: Event) => {
      const button = (target as Element).closest('button');
      if (!button) return;
      const leave = (way: 1 | -1) => {
        root.removeEventListener('click', tap);
        removeEventListener('resize', turned);
        done(way);
      };
      const genre = button.dataset.genre;
      if (button === go) {
        if (second) return leave(1);
        second = true;
      } else if (button === back) {
        if (!second) return leave(-1);
        answers[at * 2] = answers[at * 2 + 1] = null;
        second = false;
      } else if (genre) {
        const [loves, hates] = [answers[at * 2], answers[at * 2 + 1]];
        // A second tap on either takes it back.
        if (genre === loves) {
          answers[at * 2] = answers[at * 2 + 1] = null;
          second = false;
        } else if (genre === hates) answers[at * 2 + 1] = null;
        else if (second) answers[at * 2 + 1] = genre;
        else {
          answers[at * 2] = genre;
          second = true;
        }
      }
      show();
    };
    root.addEventListener('click', tap);
  });
}

function smokes(root: HTMLElement, pictures: readonly HTMLCanvasElement[], of: number, answers: (string | null)[]): Promise<1 | -1> {
  const { head, asks, foot, back } = page(root, 'smokes', of - 1, of);
  asks.textContent = 'Do you smoke?';
  const row = make('div', 'shelf');
  for (const [i, picture] of pictures.entries()) {
    picture.className = ['matches', 'packet', 'ashtray'][i]!;
    row.append(picture);
  }
  const unit = make('div', 'unit');
  unit.append(row);
  const [no, yes] = [pressable('go', 'No'), pressable('go', 'Yes')];
  foot.append(no, yes);
  root.replaceChildren(head, unit, foot);
  return new Promise((done) => {
    const tap = ({ target }: Event) => {
      const button = (target as Element).closest('button');
      if (button !== back && button !== no && button !== yes) return;
      root.removeEventListener('click', tap);
      if (button !== back) answers[ARTS.length * 2] = button === yes ? 'Yes' : 'No';
      done(button === back ? -1 : 1);
    };
    root.addEventListener('click', tap);
  });
}

/** What the answers come to: two for each of the arts, in order, and then whether you smoke. */
export function read(answers: readonly (string | null)[]): Chosen {
  const tastes: Partial<Record<Art, Taste>> = {};
  ARTS.forEach((art, i) => {
    const [loves, hates] = [answers[i * 2], answers[i * 2 + 1]];
    tastes[art] = { ...(loves && { loves }), ...(hates && { hates }) };
  });
  return { tastes, smoker: answers[ARTS.length * 2] === 'Yes' };
}
