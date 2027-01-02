/** The screen at the end of a day: a diary by the bed, written up a line at a time, and how you are for it. */
import { edged, paint, planked, styled, trimmed } from '../art/paint';
import { makeRng } from '../rng';
import { LIFE } from '../tuning';
import type { Thing } from './evening';
import { gauge, setLevel, type Name } from './gauges';
import type { Night } from './night';

const find = <T extends HTMLElement>(id: string) => document.querySelector<T>(id)!;
const wait = (seconds: number, or: Promise<void>) => Promise.race([new Promise<void>((done) => setTimeout(done, seconds * 1000)), or]);

/** How many pictures get stuck in, how big they are, and how long a word takes to write. */
const PASTED = 4;
const PICTURE = 78;
const WORD = 0.072;

/** What to have pictures of: whatever was done of an evening before what was for supper, and one for each line. */
function pasted({ lines }: Night): ReadonlyMap<number, Thing> {
  const about = lines.flatMap(({ of }, i) => (of?.length ? [{ i, thing: of[0]! }] : []));
  const supper = (i: number) => /^(Ate|Drank)/.test(lines[i]!.text);
  const met = new Set<string>();
  return new Map(
    [...about.filter(({ i }) => !supper(i)), ...about.filter(({ i }) => supper(i))]
      .filter(({ thing: { type, variation } }) => !met.has(`${type}-${variation}`) && met.add(`${type}-${variation}`))
      .slice(0, PASTED)
      .sort((a, b) => a.i - b.i)
      .map(({ i, thing }) => [i, thing] as const),
  );
}

/** Cut out with a white edge, and held down with a bit of tape. */
function stuckIn(picture: HTMLCanvasElement, i: number): HTMLElement {
  const size = PICTURE * 2;
  const thing = trimmed(picture);
  const big = (size - 16) / Math.max(thing.width, thing.height);
  const cut = edged(
    paint(Math.round(thing.width * big) + 16, Math.round(thing.height * big) + 16, (ctx) => {
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(thing, 8, 8, thing.width * big, thing.height * big);
    }),
    6,
  );
  const holder = document.createElement('span');
  holder.className = 'pasted';
  holder.style.width = `${cut.width / 2}px`;
  holder.style.rotate = `${[4, -5, 6, -3][i % 4]}deg`;
  holder.append(cut);
  return holder;
}

/** What the sun leaves in the shade, coming in at a window. Small, as it's out of focus anyway. */
function morning(canvas: HTMLCanvasElement): void {
  const [wide, tall] = innerWidth > innerHeight ? [300, 140] : [140, 300];
  canvas.width = wide;
  canvas.height = tall;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#a19cae';
  ctx.fillRect(0, 0, wide, tall);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.translate(wide * 0.5, tall * 0.5);
  ctx.transform(0.95, 0.24, -0.5, 0.9, 0, 0);
  const pane = Math.min(wide, tall) * 0.36;
  for (let x = -1; x <= 1; x++) for (let y = -2; y < 2; y++) ctx.fillRect((x - 0.5) * pane + 2, y * pane * 1.15 + 2, pane - 4, pane * 1.15 - 4);
}

/** An arrow in biro, longer for more. */
const arrow = (up: boolean, far: number) => `<svg class="arrow" viewBox="0 0 16 30" aria-hidden="true"><path d="${up ? `M8 ${15 + far} C7.4 15 8.6 15 8 ${15 - far} M3.4 ${20.5 - far} L8 ${14.6 - far} L12.9 ${20 - far}` : `M8 ${15 - far} C8.6 15 7.4 15 8 ${15 + far} M3.4 ${9.5 + far} L8 ${15.4 + far} L12.9 ${10 + far}`}"/></svg>`;

/** Shows it, and waits to be told to get up. A tap brings up the rest at once. */
export async function showNight(night: Night, pictures: (things: readonly Thing[]) => readonly HTMLCanvasElement[] = () => [], written: (words: number) => void = () => {}): Promise<void> {
  const root = find('#night');
  const said = find('#night ul');
  const levels = find('#night .levels');
  const up = find<HTMLButtonElement>('#night button');
  root.style.setProperty('--table', styled(planked(900, 660, 5, '#4a2c19', makeRng(30))));
  // The page is for the day that's just gone.
  find('#night h2').textContent = `Day ${night.day - 1}`;
  const about = pasted(night);
  const made = about.size ? pictures([...about.values()]) : [];
  // There's a whole page for them when it's on its side.
  const wide = innerWidth > innerHeight;
  morning(root.querySelector('canvas.morning')!);
  const pieces = new Map([...about.keys()].map((line, i) => [line, made[i] && stuckIn(made[i], i)] as const));
  const lines = night.lines.map(({ text, bad }, i) => {
    const line = document.createElement('li');
    const piece = pieces.get(i);
    if (piece && !wide) line.append(piece);
    // A word at a time. Titles are underlined.
    text.split('*').forEach((part, i) => {
      const into = i % 2 ? line.appendChild(document.createElement('em')) : line;
      for (const word of part.split(/(?<= )/)) into.append(Object.assign(document.createElement('span'), { textContent: word }));
    });
    if (bad) line.className = 'bad';
    return line;
  });
  said.replaceChildren(...lines);
  find('#night .stuck').replaceChildren(...(wide ? [...pieces.values()].filter((piece) => !!piece) : []));
  const gauges = ([['Food', 'food'], ['Water', 'water'], ['Health', 'health'], ['Comfort', 'comfort'], ['Boredom', 'boredom']] as const).filter(([, key]) => night.after[key] !== undefined).map(([name, key]) => {
    const { box, level } = gauge(name as Name, 'night');
    const [was, is] = [night.before[key] ?? 0, night.after[key] ?? 0];
    // The only one that's better empty.
    const good = (level: number) => (key === 'boredom' ? 1 - level : level);
    const row = document.createElement('div');
    row.className = key;
    const label = Object.assign(document.createElement('b'), { textContent: name });
    const change = document.createElement('i');
    const by = is - was;
    if (Math.abs(by) >= 0.02) {
      change.innerHTML = arrow(by > 0, 4 + Math.min(Math.abs(by) * 18, 8));
      change.className = good(is) >= good(was) ? 'better' : 'worse';
    }
    row.append(box, change, label);
    row.setAttribute('aria-label', `${name} ${Math.round(was * 100)}%, now ${Math.round(is * 100)}%`);
    const show = (to: number) => setLevel(name as Name, level, to);
    show(was);
    const finish = () => {
      row.classList.add('in');
      box.classList.toggle('low', good(is) < LIFE.low);
    };
    return { row, was, is, show, finish };
  });
  levels.replaceChildren(...gauges.map(({ row }) => row));

  root.hidden = false;
  root.className = 'printed';
  said.scrollTop = 0;
  let hurry!: () => void;
  let hurrying = false;
  const hurried = new Promise<void>((done) => (hurry = () => ((hurrying = true), done())));
  root.addEventListener('pointerdown', hurry, { once: true });
  // The screen has to have been drawn once as it was, for the change to be seen.
  await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
  root.classList.add('in');
  await wait(0.9, hurried);
  for (const [i, line] of lines.entries()) {
    const words = line.querySelectorAll<HTMLElement>('span:not(.pasted)');
    line.classList.add('in');
    pieces.get(i)?.classList.add('in');
    if (hurrying) continue;
    words.forEach((word, i) => (word.style.transitionDelay = `${(i * WORD).toFixed(2)}s`));
    // A long day runs off the bottom of the page.
    if (line.offsetTop + line.offsetHeight > said.scrollTop + said.clientHeight) said.scrollTo({ top: said.scrollHeight, behavior: 'smooth' });
    written(words.length);
    await wait(words.length * WORD + 0.42, hurried);
    if (hurrying) for (const word of said.querySelectorAll<HTMLElement>('span')) word.style.transitionDelay = '';
  }
  // And then it's morning.
  root.classList.add('dawn');
  await wait(0.5, hurried);
  const from = performance.now();
  await new Promise<void>((done) => {
    const step = (now: number) => {
      const t = hurrying ? 1 : Math.min(1, Math.max(0, now - from) / 900);
      const eased = 1 - (1 - t) ** 3;
      for (const { was, is, show } of gauges) show(was + (is - was) * eased);
      if (t < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  });
  for (const { finish } of gauges) finish();
  await wait(0.35, hurried);
  up.classList.add('in');
  up.disabled = false;
  await new Promise<void>((done) => up.addEventListener('click', () => done(), { once: true }));
  up.disabled = true;
  root.removeEventListener('pointerdown', hurry);
  root.classList.add('out');
  setTimeout(() => {
    root.hidden = true;
    up.classList.remove('in');
    said.replaceChildren();
    find('#night .stuck').replaceChildren();
  }, 650);
}
