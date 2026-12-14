// The title card: a hello, the three places a town can be saved, and choosing how
// hard a new town has it. main.js says what each choice does.
import { LEVELS, LEVEL_IDS, isLevel, townName, cleanName } from './levels.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// What a saved town looks like at a glance.
export function summary(data) {
  if (!data) return null;
  const frogs = (data.frogs || []).filter((f) => !f.dead && !f.gone).length;
  return { day: data.town?.day || 1, frogs, level: isLevel(data.level) ? data.level : 'normal', name: cleanName(data.name) };
}

const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;

export class Title {
  // act: { slots() -> [{ n, info, current }], carry(), open(n), found(n, level) }
  constructor(el, act) {
    this.el = el;
    this.act = act;
    this.view = 'home';
    this.slot = 1;
    this.back = true;
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const n = +b.dataset.slot;
      switch (b.dataset.do) {
        case 'carry': this.act.carry(); break;
        case 'slot': {
          const s = this.act.slots().find((x) => x.n === n);
          if (s.current && s.info) this.act.carry();
          else if (s.info) this.act.open(n);
          else this.show('level', n);
          break;
        }
        case 'level': this.act.found(this.slot, b.dataset.level, cleanName(this.el.querySelector('#town-name').value) || this.placeholder); break;
        case 'rename': this.placeholder = townName(); this.el.querySelector('#town-name').value = this.placeholder; break;
        case 'back': this.show('home'); break;
      }
    });
  }

  get up() { return !this.el.hidden && !this.el.classList.contains('gone'); }

  // view: 'home', or 'level' to found a new town in `slot`. `back` is whether there is a home to go back to.
  show(view = 'home', slot = 1, back = true) {
    this.view = view;
    this.slot = slot;
    this.back = back;
    this.el.innerHTML = `<div class="title-card">${view === 'level' ? this.levels() : this.home()}</div>`;
    this.el.hidden = false;
    this.el.classList.remove('gone');
  }

  hide() {
    this.el.classList.add('gone');
    clearTimeout(this.hideT);
    this.hideT = setTimeout(() => { if (this.el.classList.contains('gone')) this.el.hidden = true; }, 500);
  }

  home() {
    const slots = this.act.slots();
    const here = slots.find((s) => s.current && s.info);
    const row = (s) => {
      const i = s.info;
      const what = i ? `Day ${i.day}, ${plural(i.frogs, 'frog')} <em>${LEVELS[i.level].name}</em>` : 'Empty: found a new town';
      return `<button class="slot ${s.current && i ? 'here' : ''} ${i ? '' : 'empty'}" type="button" data-do="slot" data-slot="${s.n}">
        <b>${i?.name ? esc(i.name) : `Town ${s.n}`}</b><span>${what}</span>${s.current && i ? '<i>Playing</i>' : ''}</button>`;
    };
    return `<img src="icons/icon-192.png" alt="" width="96" height="96">
      <h2>Froggy Village</h2>
      <p>A pocket town of glossy little frogs. Pick them up, toss them about, and look after them.</p>
      ${here ? `<button class="btn go big" type="button" id="start" data-do="carry">${here.info.name ? `Carry on in ${esc(here.info.name)}` : `Carry on: day ${here.info.day}, ${plural(here.info.frogs, 'frog')}`}</button>` : ''}
      <div class="slots">${slots.map(row).join('')}</div>
      <small>Sound on for the full croak. Add it to your home screen to play like an app.</small>`;
  }

  levels() {
    this.placeholder = townName();
    return `<h2>A new town</h2>
      <label class="naming"><span>Name your town</span>
        <span class="name-row"><input id="town-name" type="text" maxlength="24" autocomplete="off" enterkeyhint="done" value="${esc(this.placeholder)}">
        <button class="reroll" type="button" data-do="rename" aria-label="Think of another name">↻</button></span></label>
      <p>How hard should the frogs have it?</p>
      <div class="levels">${LEVEL_IDS.map((id) => `<button class="level lv-${id}" type="button" data-do="level" data-level="${id}">
        <b>${esc(LEVELS[id].name)}</b><span>${esc(LEVELS[id].blurb)}</span></button>`).join('')}</div>
      ${this.back ? '<button class="btn wide" type="button" data-do="back">Back</button>' : ''}`;
  }
}
