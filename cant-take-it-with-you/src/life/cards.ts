/** A game of solitaire on the table, with a real pack you've found. Tap a card and it goes where it can, or drag it. */
import { back, cardName, face } from '../art/cards';
import { paint, planked, styled } from '../art/paint';
import { Solitaire, type Card, type Place } from '../games/solitaire';
import { makeRng } from '../rng';

export type CardSound = 'deal' | 'turn' | 'lay' | 'done' | 'shuffle';

const COLUMNS = [0, 1, 2, 3, 4, 5, 6].map((n): Place => `column${n}`);
const DONE = [0, 1, 2, 3].map((n): Place => `done${n}`);
const PLACES: readonly Place[] = ['pack', 'turned', ...DONE, ...COLUMNS];
/** As tall as they are wide, and painted big enough for the sharpest phone. */
const SHAPE = 1.4;
const PAINTED = [186, 260] as const;
/** How far down a column each card shows, as a share of its height. There's more room on an upright phone. */
const SHOWS = { upright: { up: 0.42, down: 0.17 }, flat: { up: 0.3, down: 0.13 } } as const;
const SECONDS = { move: 0.19, deal: 0.026, finish: 0.085 } as const;

type Spot = { readonly x: number; readonly y: number };
type One = { readonly root: HTMLElement; readonly side: HTMLElement; at: Spot; up: boolean };

/** Whatever was left half played, by whose pack it is, for as long as the game's open. */
const left = new Map<string, Solitaire>();

/** Lays it out and waits for it to be put away. `began` is for when you've really started. */
export async function playCards(id: string, look: string, sound: (what: CardSound) => void, began: () => void): Promise<void> {
  const root = document.querySelector<HTMLElement>('#cards')!;
  const table = root.querySelector<HTMLElement>('.table')!;
  const says = root.querySelector<HTMLElement>('h2')!;
  const button = (name: string) => root.querySelector<HTMLButtonElement>(`button.${name}`)!;
  await document.fonts.load('20px Caprasimo').catch(() => []);
  root.style.setProperty('--wood', styled(planked(900, 900, 6, '#6e4526', makeRng(52))));
  root.style.setProperty('--back', styled(paint(PAINTED[0], PAINTED[1], (ctx) => back(ctx, look, ...PAINTED))));

  const ends = new AbortController();
  const { signal } = ends;
  const cards: One[] = Array.from({ length: 52 }, (_, card) => {
    const one = document.createElement('div');
    const side = document.createElement('div');
    one.className = 'card';
    one.dataset['card'] = String(card);
    one.setAttribute('aria-label', cardName(card));
    side.append(paint(PAINTED[0], PAINTED[1], (ctx) => face(ctx, card, look, ...PAINTED)));
    one.append(side);
    return { root: one, side, at: { x: 0, y: 0 }, up: false };
  });
  const slots = new Map(PLACES.filter((place) => place !== 'turned').map((place) => {
    const slot = document.createElement('div');
    slot.className = `slot ${place.replace(/\d/, '')}`;
    slot.dataset['place'] = place;
    return [place, slot] as const;
  }));
  slots.get('pack')!.innerHTML = '<svg viewBox="0 0 40 40"><path d="M31 14a13 13 0 1 0 2 9M32 6v9h-9"/></svg>';
  table.replaceChildren(...slots.values(), ...cards.map(({ root: each }) => each));

  let game = left.get(id) ?? Solitaire.shuffled(Math.random);
  let wide = 50;
  let size: readonly [number, number] = [0, 0];
  let busy = 0;
  let over = false;

  // Where everything goes -----------------------------------------------------------------

  const high = () => wide * SHAPE;
  const flat = () => size[0] > size[1];
  const measure = () => {
    size = [table.clientWidth, table.clientHeight];
    const [w, h] = size;
    // On its side, what's finished goes down one edge and the pack down the other.
    wide = flat() ? Math.min((h - 18) / 4 / SHAPE, (w - 84) / 9) : Math.min((w - 30) / 7, 92);
    table.style.setProperty('--wide', `${wide}px`);
    table.style.setProperty('--high', `${high()}px`);
    for (const [place, slot] of slots) {
      const { x, y } = spot(place, 0);
      slot.style.transform = `translate(${x}px, ${y}px)`;
    }
  };
  const column = (n: number): number => {
    const from = flat() ? wide + 22 : 0;
    const room = size[0] - from * 2;
    return from + ((room - wide) / 6) * n;
  };
  const spot = (place: Place, index: number): Spot => {
    const n = Number(place.slice(-1));
    const [w, h] = size;
    if (place === 'pack') return flat() ? { x: 0, y: 0 } : { x: column(6), y: 0 };
    if (place === 'turned') {
      // The last three, so you can see what you've just been through.
      const shown = Math.max(index - Math.max(game.at('turned').length - 3, 0), 0);
      return flat() ? { x: 0, y: high() + 8 + shown * high() * 0.27 } : { x: column(5) - (Math.min(game.at('turned').length, 3) - 1 - shown) * wide * 0.36, y: 0 };
    }
    if (place.startsWith('done')) return flat() ? { x: w - wide, y: ((h - high()) / 3) * n } : { x: column(n), y: 0 };
    const top = flat() ? 0 : high() + Math.min(wide * 0.3, 18);
    const count = game.at(place).length;
    const under = game.hidden(n);
    const shows = SHOWS[flat() ? 'flat' : 'upright'];
    // A long column closes up, rather than running off the table. What's face down does most of it.
    const [down, up] = [under * shows.down * high(), Math.max(count - 1 - under, 0) * shows.up * high()];
    const extra = Math.max(down + up - (h - top - high()), 0);
    const squashDown = down ? 1 - Math.min(extra / down, 0.55) : 1;
    const squashUp = up ? 1 - Math.max(extra - down * (1 - squashDown), 0) / up : 1;
    return { x: column(n), y: top + high() * (Math.min(index, under) * shows.down * squashDown + Math.max(index - under, 0) * shows.up * squashUp) };
  };
  const faceUp = (place: Place, index: number) => place !== 'pack' && (!place.startsWith('column') || index >= game.hidden(Number(place.slice(-1))));

  const show = (one: One, { x, y }: Spot, extra = '') => {
    one.at = { x, y };
    one.root.style.transform = `translate(${x}px, ${y}px)${extra}`;
  };
  const turn = (one: One, up: boolean, slowly: boolean) => {
    if (one.up === up) return;
    one.up = up;
    const swap = () => one.side.classList.toggle('up', one.up);
    if (!slowly) return swap();
    one.side.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0.02)' }], { duration: 75, easing: 'ease-in' }).finished.then(() => {
      swap();
      one.side.animate([{ transform: 'scaleX(0.02)' }, { transform: 'scaleX(1)' }], { duration: 95, easing: 'ease-out' });
    }, swap);
  };
  /** Puts everything where it belongs. */
  const lay = (slowly = true, each?: (card: Card) => number) => {
    for (const place of PLACES) {
      game.at(place).forEach((card, index) => {
        const one = cards[card]!;
        const to = spot(place, index);
        const moves = Math.hypot(to.x - one.at.x, to.y - one.at.y) > 1;
        const wait = each?.(card) ?? 0;
        const { style } = one.root;
        style.transition = slowly && moves ? `transform ${SECONDS.move}s cubic-bezier(.3,.7,.4,1) ${wait}s` : 'none';
        // Whatever's moving goes over the top of everything that isn't.
        style.zIndex = String(index + (slowly && moves ? 100 : 0));
        if (slowly && moves) setTimeout(() => style.zIndex === String(index + 100) && (style.zIndex = String(index)), (SECONDS.move + wait) * 1000 + 30);
        show(one, to);
        if (wait) setTimeout(() => turn(one, faceUp(place, game.at(place).indexOf(card)), true), (wait + SECONDS.move * 0.6) * 1000);
        else turn(one, faceUp(place, index), slowly);
      });
    }
    button('undo').disabled = !game.begun || over;
    const words = over ? 'You won' : game.stuck ? 'No moves left' : '';
    says.hidden = !words;
    says.textContent = words;
    root.classList.toggle('won', over);
  };

  // Playing -------------------------------------------------------------------------------

  const deal = () => {
    busy++;
    const mine = busy;
    over = false;
    left.set(id, game);
    for (const one of cards) {
      one.root.style.transition = 'none';
      one.root.style.opacity = '';
      turn(one, false, false);
      show(one, spot('pack', 0));
    }
    lay(false);
    for (const one of cards) show(one, spot('pack', 0)), turn(one, false, false);
    void table.offsetWidth;
    const order = new Map<Card, number>();
    for (let row = 0; row < 7; row++) for (let n = row; n < 7; n++) order.set(game.at(`column${n}`)[row]!, order.size);
    sound('shuffle');
    lay(true, (card) => (order.has(card) ? 0.45 + order.get(card)! * SECONDS.deal : 0));
    for (let i = 0; i < order.size; i += 2) setTimeout(() => mine === busy && sound('deal'), (0.45 + i * SECONDS.deal) * 1000);
  };
  const after = (to: Place) => {
    sound(to.startsWith('done') ? 'done' : 'lay');
    began();
    if (game.won) return celebrate();
    lay();
    if (game.open) finish();
  };
  /** Nothing left to work out, so it sees to itself. */
  const finish = () => {
    const mine = ++busy;
    const step = () => {
      if (mine !== busy || signal.aborted) return;
      const move = game.next();
      if (!move) return;
      game.move(move.from, move.index, move.to);
      sound('done');
      lay();
      setTimeout(game.won ? () => mine === busy && celebrate() : step, game.won ? 260 : SECONDS.finish * 1000);
    };
    setTimeout(step, 260);
  };
  /** All over the table. */
  const celebrate = () => {
    const mine = ++busy;
    over = true;
    left.delete(id);
    lay(false);
    const rng = makeRng(Math.floor(Math.random() * 1e6));
    const flying = [...Array(13).keys()].reverse().flatMap((rank) => DONE.map((place) => game.at(place)[rank]!)).map((card, i) => ({ one: cards[card]!, from: 0.25 + i * 0.07, vx: (rng() < 0.5 ? -1 : 1) * (50 + rng() * 260), vy: -rng() * 420, spin: (rng() - 0.5) * 420, turned: 0, x: cards[card]!.at.x, y: cards[card]!.at.y }));
    flying.forEach(({ one }, i) => ((one.root.style.zIndex = String(200 - i)), (one.root.style.transition = 'none')));
    let last = performance.now();
    let time = 0;
    const floor = root.clientHeight - table.offsetTop - high();
    const step = (now: number) => {
      if (mine !== busy || signal.aborted) return;
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      time += dt;
      let going = false;
      for (const each of flying) {
        if (time < each.from) {
          going = true;
          continue;
        }
        if (each.x < -wide * 3 || each.x > size[0] + wide * 2) continue;
        going = true;
        each.vy += 1500 * dt;
        each.x += each.vx * dt;
        each.y += each.vy * dt;
        each.turned += each.spin * dt;
        if (each.y > floor && each.vy > 0) {
          each.y = floor;
          each.vy *= -0.72;
          each.spin *= 0.5;
        }
        each.one.root.style.transform = `translate(${each.x}px, ${each.y}px) rotate(${each.turned}deg)`;
      }
      if (going) requestAnimationFrame(step);
    };
    sound('shuffle');
    requestAnimationFrame(step);
  };

  // By hand -------------------------------------------------------------------------------

  let held: { readonly pointer: number; readonly place: Place; readonly index: number; readonly group: readonly One[]; readonly x: number; readonly y: number; far: boolean } | null = null;
  const placeOf = (card: Card) => {
    for (const place of PLACES) {
      const index = game.at(place).indexOf(card);
      if (index >= 0) return { place, index };
    }
    return null;
  };
  const drop = () => {
    held = null;
    for (const one of cards) one.root.classList.remove('held');
  };
  table.addEventListener('pointerdown', (event) => {
    if (held || over) return;
    const on = event.target as Element;
    const card = on.closest<HTMLElement>('.card')?.dataset['card'];
    const slot = on.closest<HTMLElement>('.slot')?.dataset['place'] as Place | undefined;
    const where = card ? placeOf(Number(card)) : slot === 'pack' ? { place: slot, index: 0 } : null;
    if (!where) return;
    table.setPointerCapture(event.pointerId);
    held = { pointer: event.pointerId, ...where, group: game.lift(where.place, where.index).map((each) => cards[each]!), x: event.clientX, y: event.clientY, far: false };
  }, { signal });
  table.addEventListener('pointermove', (event) => {
    if (held?.pointer !== event.pointerId) return;
    const [dx, dy] = [event.clientX - held.x, event.clientY - held.y];
    if (!held.far && Math.hypot(dx, dy) < 7) return;
    held.far = true;
    held.group.forEach(({ root: each, at }, i) => {
      each.classList.add('held');
      each.style.transition = 'none';
      each.style.zIndex = String(300 + i);
      each.style.transform = `translate(${at.x + dx}px, ${at.y + dy}px)`;
    });
  }, { signal });
  table.addEventListener('pointerup', (event) => {
    if (held?.pointer !== event.pointerId) return;
    const { place, index, group, far, x, y } = held;
    drop();
    if (place === 'pack') {
      if (!far && game.draw()) {
        sound('turn');
        began();
        lay();
      }
      return;
    }
    let to: Place | null = null;
    if (!far) to = game.best(place, index);
    else if (group.length) {
      // Wherever most of it's over, as long as it can go there.
      const [px, py] = [group[0]!.at.x + event.clientX - x, group[0]!.at.y + event.clientY - y];
      const lifted = game.lift(place, index);
      const near = [...DONE, ...COLUMNS].filter((each) => each !== place && game.fits(lifted, each)).map((each) => {
        const at = spot(each, Math.max(game.at(each).length - 1, 0));
        return { each, far: Math.hypot(at.x - px, Math.max(Math.abs(at.y - py) - high() * 0.6, 0)) };
      }).sort((a, b) => a.far - b.far)[0];
      if (near && near.far < wide * 0.95) to = near.each;
    }
    if (to && game.move(place, index, to)) return after(to);
    if (far) return lay();
    // Nowhere for it to go.
    for (const { side } of group) side.animate([{ translate: '0' }, { translate: '-4px' }, { translate: '4px' }, { translate: '-2px' }, { translate: '0' }], { duration: 220 });
  }, { signal });
  table.addEventListener('pointercancel', () => {
    drop();
    lay();
  }, { signal });
  button('undo').addEventListener('click', () => {
    busy++;
    if (!game.undo()) return;
    sound('lay');
    lay();
  }, { signal });
  button('again').addEventListener('click', () => {
    game = Solitaire.shuffled(Math.random);
    deal();
  }, { signal });

  root.hidden = false;
  measure();
  const watch = new ResizeObserver(() => {
    if (table.clientWidth === size[0] && table.clientHeight === size[1]) return;
    measure();
    if (!over) lay(false);
  });
  watch.observe(table);
  if (game.begun) lay(false);
  else deal();

  const since = performance.now();
  await new Promise<void>((done) => button('away').addEventListener('click', () => performance.now() - since > 350 && done(), { signal }));
  ends.abort();
  watch.disconnect();
  busy++;
  root.hidden = true;
  // Fifty-two pictures is a lot to leave lying about.
  for (const canvas of table.querySelectorAll('canvas')) canvas.width = canvas.height = 0;
  table.replaceChildren();
  root.style.removeProperty('--wood');
  root.style.removeProperty('--back');
}
