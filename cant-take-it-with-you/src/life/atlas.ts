/** The map in the van, for choosing where to go. */
import { litres } from '../handling';
import type { Region } from '../house/plan';
import { FUEL } from '../tuning';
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
const TELLS = { plenty: '', there: 'Enough fuel to get there, but not back', hardly: 'Hardly any fuel. Find some while you’re out', none: 'Not enough fuel to get there' } as const;

/** Opens it, and waits for somewhere to be chosen, or for it to be folded up again. */
export function showAtlas(fuel: number, last: Region): Promise<Region | null> {
  const root = document.querySelector<HTMLElement>('#atlas')!;
  const find = <T extends Element>(part: string) => root.querySelector<T>(part)!;
  const sheet = find<HTMLElement>('.sheet');
  const marks = document.createElementNS(SVG, 'svg');
  marks.setAttribute('viewBox', `0 0 ${SHEET.wide} ${SHEET.tall}`);
  const route = stroke('route', '');
  const chosenRing = stroke('ring', '');
  const name = stroke('biro', HOME);
  name.setAttribute('transform', `translate(${HOME_AT[0] - 84} ${HOME_AT[1] + 7})`);
  marks.append(route, stroke('biro', ring(HOME_AT, 15)), name, chosenRing);
  const map = paintMap(Math.min(2, Math.max(1, devicePixelRatio)));
  sheet.replaceChildren(map, marks);

  const go = find<HTMLButtonElement>('.go');
  const tells = find<HTMLElement>('.tells');
  let chosen = enough(fuel, last) === 'none' ? PLACES[0]! : last;
  const cards = PLACES.map((region) => {
    const { name, danger, likely } = REGIONS[region];
    const card = Object.assign(document.createElement('button'), { type: 'button' });
    card.setAttribute('role', 'radio');
    const line = (tag: string, text: string, className = '') => Object.assign(document.createElement(tag), { textContent: text, className });
    card.append(line('b', name), line('span', `Danger: ${danger}`, `danger ${danger.toLowerCase()}`), line('span', likely), line('span', `${FUEL.drive[region]} litres each way`, 'fuel'));
    card.onclick = () => choose(region);
    return card;
  });
  find('.places').replaceChildren(...cards);
  const choose = (region: Region) => {
    chosen = region;
    const { at, ring: size, route: way } = REGIONS[region];
    for (const [i, card] of cards.entries()) card.setAttribute('aria-checked', String(PLACES[i] === region));
    route.setAttribute('d', way);
    chosenRing.setAttribute('d', ring(at, size));
    // Drawn again each time.
    for (const each of [route, chosenRing]) {
      each.style.animation = 'none';
      each.getBoundingClientRect();
      each.style.animation = '';
    }
    const have = enough(fuel, region);
    tells.textContent = TELLS[have];
    tells.classList.toggle('bad', have !== 'plenty');
    go.disabled = have === 'none';
  };
  find('.have').textContent = `Van: ${litres(fuel).toLowerCase()}`;
  sheet.onclick = ({ clientX, clientY }) => {
    const box = sheet.getBoundingClientRect();
    const [x, y] = [((clientX - box.left) / box.width) * SHEET.wide, ((clientY - box.top) / box.height) * SHEET.tall];
    const near = PLACES.map((region) => ({ region, far: Math.hypot(REGIONS[region].at[0] - x, REGIONS[region].at[1] - y) / (REGIONS[region].ring * 1.5) })).sort((a, b) => a.far - b.far)[0]!;
    if (near.far < 1) choose(near.region);
  };
  root.hidden = false;
  choose(chosen);
  return new Promise((done) => {
    const shut = (where: Region | null) => {
      root.hidden = true;
      // It's a big picture to keep hold of.
      map.width = map.height = 0;
      sheet.replaceChildren();
      done(where);
    };
    go.onclick = () => shut(chosen);
    find<HTMLButtonElement>('.stay').onclick = () => shut(null);
  });
}
