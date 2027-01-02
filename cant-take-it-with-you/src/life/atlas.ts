/** The map in the van, for choosing where to go. */
import { litres } from '../handling';
import type { Region } from '../house/plan';
import { FUEL } from '../tuning';
import { paint, styled } from '../art/paint';
import vanUrl from '../scene/travel/right.webp?url';
import estateUrl from './places/estate.webp?url';
import highStreetUrl from './places/highStreet.webp?url';
import suburbsUrl from './places/suburbs.webp?url';
import type { Mood } from './unrest';
import { HOME_AT, paintMap, PLACES, REGIONS, SHEET } from './regions';

const SVG = 'http://www.w3.org/2000/svg';
function stroke(className: string, d: string): SVGPathElement {
  const path = document.createElementNS(SVG, 'path');
  path.setAttribute('class', className);
  path.setAttribute('d', d);
  path.setAttribute('pathLength', '1');
  return path;
}

/** A ring in biro, which never quite meets itself. */
function ring([x, y]: readonly [number, number], r: number): string {
  const at = (angle: number, size: number) => `${(x + Math.cos(angle) * r * size * 1.12).toFixed(1)} ${(y + Math.sin(angle) * r * size * 0.94).toFixed(1)}`;
  let d = `M${at(-2.1, 1.07)}`;
  for (let i = 1; i <= 27; i++) d += ` L${at(-2.1 + i * 0.25, 1.06 - i * 0.004 + Math.sin(i * 0.9) * 0.016)}`;
  return d;
}

/** "home", as somebody wrote it. */
const HOME = 'M0 0 L3 -19 M1.6 -7 C4 -12 9 -12 8 -6 L7.4 0 M17 -9 C12 -10 11 -1 15.4 0 C20 0 21 -8 17 -9 M25 -9 L24.4 0 M25 -6 C28 -11 31 -10 30.4 -5 L30 0 M30.6 -6 C33 -11 37 -10 36.4 -5 C36 -2 36 0 38.4 0 M42 -4.4 C48 -4.6 49 -9.4 45.4 -9.4 C41 -9 40 0 45 0.4 C48 0.4 50 -2 51 -3.4';

/** What you'd be told about going there on this much fuel. */
export function enough(fuel: number, region: Region): 'plenty' | 'there' | 'hardly' | 'none' {
  const needs = FUEL.drive[region];
  if (fuel >= needs * 2) return 'plenty';
  if (fuel >= needs) return 'there';
  // The nearest can always be got to, so there's always somewhere to look for more.
  return region === PLACES[0] ? 'hardly' : 'none';
}
const TELLS = { plenty: '', there: 'Enough to get there, but not back', hardly: 'Hardly any. Find some while you’re out', none: 'Not enough to get there' } as const;

const PHOTOS: Readonly<Record<Region, string>> = { suburbs: suburbsUrl, highStreet: highStreetUrl, estate: estateUrl };

/** One of them, seen from in front, coming your way. */
const ZOMBIE =
  '<svg viewBox="0 0 30 52"><path d="M17.6 1.4 C21.4 1 24 4 23.4 7.8 C23 10.8 21 12.6 18.8 12.8 L18.8 14.6 C22.6 15.4 24.4 17.8 24.6 21.6 L26 31 C26.2 33 23.4 33.4 22.9 31.4 L21.4 24.4 L21 31 L22.4 40 L23.6 49 C23.8 51 19.6 51.4 19 49.4 L16.8 36.6 L14.2 41.4 L13.8 49.2 C13.6 51.2 9.4 50.8 9.6 48.8 L10.4 39.6 L12 30.6 L12.2 23.4 L7.4 21.6 L2.2 23 C0.4 23.4 -0.2 20.8 1.6 20.2 L7.4 17.8 L13.4 15.4 L14.8 12 C12.8 10.4 12.2 8 12.8 5.6 C13.4 3 15.2 1.6 17.6 1.4 Z"/></svg>';

/** How dangerous somewhere is, in words, out of five. */
const DANGER = ['Low', 'Low', 'Lower', 'Medium', 'High', 'Very high'] as const;
/** What's different about somewhere, for having been there a lot or not at all. */
const MOODS: Readonly<Record<Mood, { readonly name: string; readonly tag: string; readonly says: string }>> = {
  [-1]: { name: 'quieter', tag: 'Quieter', says: 'Quieter than usual. You’ve left it alone' },
  0: { name: '', tag: '', says: '' },
  1: { name: 'busier', tag: 'Busier', says: 'More of them than usual. You keep going back' },
  2: { name: 'crawling', tag: 'Crawling', says: 'Crawling with them. You keep going back' },
};
/** Where they're drawn on the map, from the middle of a place, for each of those. */
const MOBS: Readonly<Partial<Record<Mood, readonly (readonly [x: number, y: number, size: number])[]>>> = {
  1: [[-17, 3, 1], [15, -4, 1.1]],
  2: [[-43, 2, 1], [-20, -14, 1.05], [1, 5, 1.25], [24, -11, 1.1], [45, 4, 1]],
};
const BODY = ZOMBIE.match(/ d="([^"]+)"/)![1]!;

const CLOUD = '<path class="cloud" d="M7.5 17.5 C3.5 17.5 2 14.6 2.6 12.3 C3.2 10 5.4 9 7.2 9.3 C7.6 5.6 10.6 3.4 14 3.6 C17.6 3.8 20 6.4 20.2 9.6 C23.4 9.2 26 11 26 13.7 C26 16.2 24 17.5 21.8 17.5 Z"/>';
const DROPS = '<path d="M9.4 20.6 L8 24.6 M15 20.6 L13.6 24.6 M20.6 20.6 L19.2 24.6"/>';
/** What the weather's doing, and a picture of it. */
const OUTLOOK = {
  rain: ['Raining', CLOUD + DROPS],
  later: ['Rain on the way', `${CLOUD}<path d="M14.6 20.6 L13.2 24.6"/>`],
  storm: ['Thunderstorm', `${CLOUD}<path class="bolt" d="M15.6 15.4 L10.8 21.4 L14.2 21.4 L12.4 26.4 L18.4 19.6 L14.9 19.6 Z"/>`],
  fog: ['Foggy', '<path d="M3 7 H19 M8 12 H26 M2.6 17 H22 M9 22 H24.6"/>'],
} as const;

/** What the seat it's spread out on is covered in. */
function seat(): string {
  const size = 48;
  return styled(paint(size * 2, size * 2, (ctx) => {
    ctx.scale(2, 2);
    ctx.fillStyle = '#4d4034';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgb(122 84 48 / 0.55)';
    ctx.fillRect(6, 0, 13, size);
    ctx.fillRect(0, 6, size, 13);
    ctx.fillStyle = 'rgb(26 20 16 / 0.5)';
    ctx.fillRect(28, 0, 11, size);
    ctx.fillRect(0, 28, size, 11);
    ctx.fillStyle = 'rgb(214 150 72 / 0.5)';
    ctx.fillRect(23, 0, 1.4, size);
    ctx.fillRect(0, 23, size, 1.4);
    // Woven.
    for (let y = 0; y < size; y += 1.5) {
      ctx.fillStyle = (y / 1.5) % 2 ? 'rgb(255 236 200 / 0.05)' : 'rgb(0 0 0 / 0.13)';
      for (let x = (y / 1.5) % 2; x < size; x += 2) ctx.fillRect(x, y, 1, 1);
    }
  }));
}

/** Opens it, and waits for somewhere to be chosen, or for it to be folded up again. */
export async function showAtlas(fuel: number, last: Region, outlook: keyof typeof OUTLOOK | null = null, moods: Readonly<Partial<Record<Region, Mood>>> = {}): Promise<Region | null> {
  const root = document.querySelector<HTMLElement>('#atlas')!;
  const find = <T extends Element>(part: string) => root.querySelector<T>(part)!;
  root.style.setProperty('--seat', seat());

  // The map, what's been drawn on it in biro, and a ticket for everywhere there is to go.
  const sheet = find<HTMLElement>('.map');
  const marks = document.createElementNS(SVG, 'svg');
  marks.setAttribute('viewBox', `0 ${-SHEET.north} ${SHEET.wide} ${SHEET.tall}`);
  const route = stroke('route', '');
  const chosenRing = stroke('ring', '');
  const name = stroke('biro', HOME);
  name.setAttribute('transform', `translate(${HOME_AT[0] - 27} ${HOME_AT[1] + 41})`);
  const mobs = PLACES.flatMap((region) => (MOBS[moods[region] ?? 0] ?? []).map(([x, y, size]) => {
    const one = stroke('mob', BODY);
    const { at: [cx, cy], label } = REGIONS[region];
    // Clear of its ticket, whichever side that's on.
    one.setAttribute('transform', `translate(${cx + x - 15 * size} ${cy + y + (label[1] < cy ? 15 : -5) - 26 * size}) scale(${size})`);
    return one;
  }));
  marks.append(...mobs, route, stroke('biro', ring(HOME_AT, 15)), name, chosenRing);
  const map = paintMap(Math.min(2, Math.max(1, devicePixelRatio)));
  const put = (what: HTMLElement | SVGElement, [x, y]: readonly [number, number]) => {
    what.style.left = `${(x / SHEET.wide) * 100}%`;
    what.style.top = `${((y + SHEET.north) / SHEET.tall) * 100}%`;
  };
  const van = Object.assign(new Image(), { src: vanUrl, alt: '', className: 'van' });
  put(van, HOME_AT);
  let chosen = enough(fuel, last) === 'none' ? PLACES[0]! : last;
  const tickets = PLACES.map((region) => {
    const { name: how, tag } = MOODS[moods[region] ?? 0];
    const ticket = Object.assign(document.createElement('button'), { type: 'button' as const, className: `plain ${how} ${REGIONS[region].tag}`, textContent: REGIONS[region].name });
    if (tag) ticket.append(Object.assign(document.createElement('i'), { textContent: tag }));
    put(ticket, REGIONS[region].label);
    ticket.onclick = () => choose(region);
    return ticket;
  });
  sheet.replaceChildren(map, marks, van, ...tickets);

  const photos = PLACES.map((region, i) => {
    const photo = Object.assign(new Image(), { src: PHOTOS[region], alt: '' });
    photo.style.setProperty('--lean', `${[-3, 4, -7, 8, 2][i % 5]}deg`);
    return photo;
  });
  find('.photos').replaceChildren(...photos);

  const sky = find<HTMLElement>('.sky');
  sky.hidden = !outlook;
  if (outlook) sky.innerHTML = `<svg viewBox="0 0 28 28" aria-hidden="true">${OUTLOOK[outlook][1]}</svg>${OUTLOOK[outlook][0]}`;

  const go = find<HTMLButtonElement>('.go');
  const stay = find<HTMLButtonElement>('.stay');
  const choose = (region: Region) => {
    if (root.classList.contains('off')) return;
    chosen = region;
    const { at, ring: size, route: way, name, likely, about: usual } = REGIONS[region];
    const mood = moods[region] ?? 0;
    const about = Math.min(Math.max(usual + mood, 1), 5);
    tickets.forEach((ticket, i) => ticket.setAttribute('aria-pressed', String(PLACES[i] === region)));
    photos.forEach((photo, i) => photo.classList.toggle('top', PLACES[i] === region));
    route.setAttribute('d', way);
    chosenRing.setAttribute('d', ring(at, size));
    // Drawn again each time.
    for (const each of [route, chosenRing]) {
      each.style.animation = 'none';
      each.getBoundingClientRect();
      each.style.animation = '';
    }
    find('h2').textContent = name;
    find('.likely').textContent = likely;
    find('.danger b').textContent = `${DANGER[about]} danger`;
    const told = find<HTMLElement>('.mood');
    told.className = `mood ${MOODS[mood].name}`;
    told.textContent = MOODS[mood].says;
    find('.crowd').innerHTML = Array.from({ length: 5 }, (_, i) => (i < about ? ZOMBIE.replace('<svg', '<svg class="in"') : ZOMBIE)).join('');
    // How much is in the tank, and what part of it there and back would use.
    const needs = FUEL.drive[region] * 2;
    const have = enough(fuel, region);
    const part = (v: number) => `${(Math.min(v, FUEL.tank) / FUEL.tank) * 100}%`;
    find<HTMLElement>('.have').style.width = part(fuel);
    const use = find<HTMLElement>('.use');
    use.style.left = part(Math.max(0, fuel - needs));
    use.style.width = part(needs);
    use.classList.toggle('short', fuel < needs);
    find('.takes').textContent = `${litres(needs)} there and back. ${fuel <= 0 ? 'The tank’s empty' : `${litres(fuel)} in the tank`}`;
    const tells = find('.tells');
    tells.textContent = TELLS[have];
    go.disabled = have === 'none';
  };
  root.classList.remove('off');
  root.hidden = false;
  choose(chosen);
  const going = await new Promise<boolean>((done) => {
    go.onclick = () => done(true);
    stay.onclick = () => done(false);
  });
  if (going) {
    root.classList.add('off');
    await along(route, (at, ahead) => {
      put(van, at);
      van.style.scale = ahead < 0 ? '-1 1' : '';
    });
  }
  root.hidden = true;
  // It's a big picture to keep hold of.
  map.width = map.height = 0;
  sheet.replaceChildren();
  find('.photos').replaceChildren();
  return going ? chosen : null;
}

/** Takes something along a line on the map, in about a second. */
function along(line: SVGPathElement, move: (at: readonly [number, number], ahead: number) => void): Promise<void> {
  const long = line.getTotalLength();
  const takes = Math.min(1300, 620 + long * 1.3);
  return new Promise((done) => {
    let since = 0;
    const step = (now: number) => {
      since ||= now;
      const t = Math.min(1, (now - since) / takes);
      const eased = t * t * (3 - 2 * t);
      const [here, next] = [line.getPointAtLength(eased * long), line.getPointAtLength(Math.min(long, eased * long + 6))];
      move([here.x, here.y], next.x - here.x);
      if (t < 1) requestAnimationFrame(step);
      else setTimeout(done, 130);
    };
    requestAnimationFrame(step);
  });
}
