/** A plain question with two answers, over everything else. */
const find = <T extends HTMLElement>(id: string) => document.querySelector<T>(id)!;

export function ask(question: string, yes: string, no: string): Promise<boolean> {
  const root = find('#ask');
  const [words, agree, refuse] = [find('#ask p'), find<HTMLButtonElement>('#ask .yes'), find<HTMLButtonElement>('#ask .no')];
  words.textContent = question;
  agree.textContent = yes;
  refuse.textContent = no;
  root.hidden = false;
  const since = performance.now();
  return new Promise((done) => {
    const answer = ({ target }: Event) => {
      // The tap that asked isn't the answer.
      if (performance.now() - since < 350 || (target !== agree && target !== refuse)) return;
      root.removeEventListener('click', answer);
      root.hidden = true;
      done(target === agree);
    };
    root.addEventListener('click', answer);
  });
}
