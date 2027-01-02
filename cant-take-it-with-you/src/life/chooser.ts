/** Who you are, a tap at a time: what you like, what you can't stand, and whether you smoke. Under a minute, and any of it can be skipped. */
import { type Art, ARTS, genresOf, type Taste, type Tastes } from './self';

const find = <T extends HTMLElement>(id: string) => document.querySelector<T>(id)!;
const ASKS: Readonly<Record<Art, readonly [loves: string, hates: string]>> = {
  books: ['What do you like to read?', 'And what can’t you stand?'],
  music: ['What do you like to listen to?', 'And what can’t you stand?'],
  films: ['What do you like to watch?', 'And what can’t you stand?'],
  games: ['What do you like to play?', 'And what can’t you stand?'],
};

export type Chosen = { readonly tastes: Tastes; readonly smoker: boolean };
type Step = { readonly asks: string; readonly choices: readonly string[]; readonly skip: string | null; readonly kind: 'likes' | 'smokes' };

/** Asks it all, and waits. */
export function choose(): Promise<Chosen> {
  const root = find('#who');
  const [asks, choices, skip, back, far] = [find('#who h2'), find('#who .choices'), find<HTMLButtonElement>('#who .skip'), find<HTMLButtonElement>('#who .back'), find('#who .far')];
  const total = ARTS.length * 2 + 1;
  const answers: (string | null)[] = [];
  const stepAt = (at: number): Step => {
    const art = ARTS[Math.floor(at / 2)];
    if (!art) return { asks: 'Do you smoke?', choices: ['No', 'Yes'], skip: null, kind: 'smokes' };
    const [loves, hates] = ASKS[art];
    const all = genresOf(art);
    return at % 2 ? { asks: hates, choices: all.filter((genre) => genre !== answers[at - 1]), skip: 'I’d put up with any of them', kind: 'likes' } : { asks: loves, choices: all, skip: 'No favourite', kind: 'likes' };
  };
  const show = () => {
    const { asks: words, choices: all, skip: none, kind } = stepAt(answers.length);
    asks.textContent = words;
    choices.className = `choices ${kind}`;
    choices.replaceChildren(
      ...all.map((name) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = name;
        return button;
      }),
    );
    skip.hidden = none === null;
    skip.textContent = none;
    back.hidden = !answers.length;
    far.replaceChildren(...Array.from({ length: total }, (_, i) => Object.assign(document.createElement('i'), { className: i < answers.length ? 'done' : i === answers.length ? 'now' : '' })));
  };
  show();
  root.hidden = false;
  return new Promise((done) => {
    let since = performance.now();
    const tap = ({ target }: Event) => {
      const button = (target as Element).closest('button');
      // Two taps in the same place aren't two answers.
      if (!button || performance.now() - since < 220) return;
      since = performance.now();
      if (button === back) answers.pop();
      else answers.push(button === skip ? null : button.textContent);
      if (answers.length < total) return show();
      root.removeEventListener('click', tap);
      root.hidden = true;
      done(read(answers));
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
