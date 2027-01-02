/** The booklet that comes with a set: everyone in it, ticked off as you find them. */
import { nameOf, typeOf, type TypeKey } from '../items/catalogue';
import { SETS, type SetKey } from './sets';

/** A tick, in pencil, no two quite alike. */
function tick(i: number): SVGElement {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 40 36');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const lean = ((i * 7) % 5) - 2;
  path.setAttribute('d', `M5 ${19 + lean} C9 ${22 + lean} 12 ${27 - lean} 14 31 C18 ${20 + lean} 26 ${9 - lean} ${36 - Math.abs(lean)} 3`);
  svg.append(path);
  return svg;
}

/** Opens it, and waits for it to be put away. `draw` makes the pictures. */
export function showGuide(set: SetKey, have: ReadonlySet<number>, draw: (things: readonly { readonly type: TypeKey; readonly variation: number }[]) => readonly HTMLCanvasElement[]): Promise<void> {
  const { type, title, under } = SETS[set];
  const root = document.querySelector<HTMLElement>('#guide')!;
  const find = <T extends HTMLElement>(part: string) => root.querySelector<T>(part)!;
  const all = typeOf(type).variations.map((_, variation) => ({ type, variation }));
  root.className = `printed ${set}`;
  find('h2').textContent = title;
  find('header p').textContent = under;
  find('header b').textContent = `${have.size} of ${all.length}`;
  const pictures = draw(all);
  find('ul').replaceChildren(
    ...all.map(({ variation }, i) => {
      const one = document.createElement('li');
      const name = Object.assign(document.createElement('span'), { textContent: nameOf(type, variation).detail });
      one.append(pictures[i]!, name);
      if (have.has(variation)) {
        one.className = 'have';
        one.append(tick(i));
      }
      one.setAttribute('aria-label', `${name.textContent}, ${have.has(variation) ? 'found' : 'not found'}`);
      return one;
    }),
  );
  root.hidden = false;
  const since = performance.now();
  return new Promise((done) => {
    const close = ({ target }: Event) => {
      // The tap that opened it doesn't shut it, and nor does one on the page.
      if (performance.now() - since < 350 || (target !== root && !(target as Element).closest('button'))) return;
      root.removeEventListener('click', close);
      root.hidden = true;
      find('ul').replaceChildren();
      done();
    };
    root.addEventListener('click', close);
  });
}
