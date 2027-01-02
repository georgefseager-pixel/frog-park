/** The screen at the end of a day: what you did, a line at a time, and how you are for it. */
import { LIFE } from '../tuning';
import { gauge, setLevel, type Name } from './gauges';
import type { Night } from './night';

const find = <T extends HTMLElement>(id: string) => document.querySelector<T>(id)!;
const wait = (seconds: number, or: Promise<void>) => Promise.race([new Promise<void>((done) => setTimeout(done, seconds * 1000)), or]);

/** Shows it, and waits to be told to get up. A tap brings up the rest at once. */
export async function showNight(night: Night): Promise<void> {
  const root = find('#night');
  const said = find('#night ul');
  const levels = find('#night .levels');
  const up = find<HTMLButtonElement>('#night button');
  find('#night h2').textContent = `Day ${night.day}`;
  said.replaceChildren(
    ...night.lines.map(({ text, bad }) => {
      const line = document.createElement('li');
      // Titles are in italics.
      line.append(...text.split('*').map((part, i) => (i % 2 ? Object.assign(document.createElement('em'), { textContent: part }) : part)));
      if (bad) line.className = 'bad';
      return line;
    }),
  );
  const made = ([['Food', 'food'], ['Water', 'water'], ['Health', 'health'], ['Comfort', 'comfort'], ['Boredom', 'boredom']] as const).filter(([, key]) => night.after[key] !== undefined).map(([name, key]) => {
    const { box, level } = gauge(name as Name, 'night');
    const [was, is] = [night.before[key] ?? 0, night.after[key] ?? 0];
    // The only one that's better empty.
    const good = (level: number) => (key === 'boredom' ? 1 - level : level);
    const row = document.createElement('div');
    const bar = document.createElement('div');
    bar.className = 'bar';
    // What was there before, what's there now, and the difference between them.
    const [now, change] = [document.createElement('i'), document.createElement('b')];
    change.className = good(is) >= good(was) ? (is < was ? 'up less' : 'up') : 'down';
    const label = Object.assign(document.createElement('span'), { textContent: name });
    bar.append(now, change);
    row.append(box, label, bar);
    row.setAttribute('aria-label', `${name} ${Math.round(was * 100)}%, now ${Math.round(is * 100)}%`);
    const show = (to: number) => {
      setLevel(name as Name, level, to);
      box.classList.toggle('low', good(to) < LIFE.low);
      box.classList.toggle('empty', good(to) < LIFE.empty);
      now.style.width = `${to * 100}%`;
      change.style.left = `${Math.min(was, to) * 100}%`;
      change.style.width = `${Math.abs(was - to) * 100}%`;
    };
    show(was);
    return { row, show: () => show(is) };
  });
  levels.replaceChildren(...made.map(({ row }) => row));

  root.hidden = false;
  root.className = '';
  let hurry!: () => void;
  const hurried = new Promise<void>((done) => (hurry = done));
  root.addEventListener('pointerdown', hurry, { once: true });
  // The screen has to have been drawn once as it was, for the change to be seen.
  await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
  root.classList.add('in');
  await wait(0.7, hurried);
  for (const line of said.children) {
    line.classList.add('in');
    await wait(0.75, hurried);
  }
  levels.classList.add('in');
  await wait(0.5, hurried);
  for (const { show } of made) show();
  await wait(0.9, hurried);
  up.classList.add('in');
  up.disabled = false;
  await new Promise<void>((done) => up.addEventListener('click', () => done(), { once: true }));
  up.disabled = true;
  root.removeEventListener('pointerdown', hurry);
  root.classList.add('out');
  setTimeout(() => {
    root.hidden = true;
    levels.classList.remove('in');
    up.classList.remove('in');
  }, 650);
}
