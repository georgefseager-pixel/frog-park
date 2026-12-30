// The title, the squad's files and the menu. The screens between fights are in nights.js.
// How all of it looks: one bold colour a screen (--k), everything on a slant, stencil for headings, no boxes, one big thing to press, and as few words as will do.
import { SQUAD } from '../data/units.js'; import { DISTRICTS } from '../data/districts.js'; import { WEAPONS } from '../data/weapons.js'; import { portrait } from './portraits.js'; import { icon } from './icons.js'; import { file, thing, toned } from './pics.js'; import { ARMED } from '../data/faces.js'; import { el } from './hud.js'; import { NIGHTS, bar } from './nights.js'; import { KIT, WOUNDS, nextRank, brings } from '../data/kit.js'; import { skillOf } from '../data/skills.js'; import { pow } from '../sim/fight.js'; import { rankOf } from '../sim/run.js'; import { quips } from './quips.js';

const item = (go, text, small = '', cls = '') => `<button class="ps ${cls}" data-go="${go}"><b>${text}</b>${small ? `<small>${small}</small>` : ''}</button>`;
// what they are now, and what's next
const rise = p => { const n = nextRank(p), t = rankOf(p).text; return `${t ? t + '. ' : ''}${n ? `${n.name} after ${n.left === 1 ? 'one more fight' : `${n.left} more fights`}.` : ''}`; };
export class Screens {
  constructor(root, snd) { this.root = root; this.snd = snd; }
  // the same page over again, with something on it changed, is just there: it only slides in when it's a different one
  open(cls, html, on) { const was = this.now, s = el('section', 'screen ' + cls, html), head = q => q?.querySelector('h2')?.textContent; if (was && head(was) && head(was) === head(s)) s.classList.add('still'); if (was?.classList.contains('solid')) s.classList.add('flat'); this.close(); this.root.append(s); this.now = s; s.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b) return; this.snd.wake(); this.snd.click(); on(b.dataset.go, b); }); return s; }
  close() { this.now?.remove(); this.now = null; }
  // are you sure? On top of whatever's there, which is still there afterwards
  over(title, text, yes) {
    const s = el('section', 'screen ask on-top', `<div class="hold"><div class="box"><h2>${title}</h2><p>${text}</p><div class="two"><button class="big ghost" data-go="no">Go back</button><button class="big" data-go="yes">${yes}</button></div></div></div>`); this.root.append(s); this.snd.slam(); return new Promise(ok => s.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-go]'); if (!b) return; this.snd.click(); s.remove(); ok(b.dataset.go === 'yes'); }));
  }
  // somebody down one side, and a few things to press. pages: { main: () => [items], ... }: pressing the name of one turns to it, and the ones after 'main' can go back
  poster(cls, who, head, pages, on, foot = '') {
    const [x, y] = ARMED[who]; let at = 'main'; const s = this.open('poster ' + cls, `<div class="hold"><i class="ps-slab"></i><img class="ps-who" src="${file(who + '-armour.webp')}" alt="" draggable="false"></div><div class="ps-head">${head}</div><nav></nav>${foot}`, go => { if (go === 'main' || pages[go]) { at = go; return draw(true); } if (on(go) === 'stay') draw(); });
    for (const [k, v] of [['--c', SQUAD[who].color], ['--x', x / 100], ['--y', y / 100]]) s.style.setProperty(k, v); const pic = s.querySelector('.ps-who'), nav = s.querySelector('nav'); pic.decode?.().catch(() => {}).then(() => s.classList.add('here'));
    // --more: the list leans, so the taller it gets the further in it has to start
    const draw = fresh => { nav.className = fresh ? 'in' : ''; if (fresh) void nav.offsetWidth; const all = pages[at]().filter(Boolean); if (at !== 'main') all.push(item('main', 'Back', '', 'back')); nav.style.setProperty('--more', Math.max(0, all.length - 5)); nav.innerHTML = all.join(''); }; draw(true); return s;
  }
  // everything that can be turned on and off. Pressing one gives back whether it was one of these
  options(more = []) { const snd = this.snd, is = (k, d) => (localStorage.getItem('safe/' + k) || d) === 'on'; return [item('music', 'Music', snd.tunes ? 'On' : 'Off'), item('sound', 'Sounds', snd.on ? 'On' : 'Off'), item('voices', 'Voices', snd.voices ? 'On' : 'Off'), item('fast', 'Speed', is('fast', 'off') ? 'Fast' : 'Normal'), item('film', 'Close-ups', is('film', 'on') ? 'On' : 'Off'), ...more]; }
  flip(go) { const snd = this.snd, turn = (k, d) => localStorage.setItem('safe/' + k, (localStorage.getItem('safe/' + k) || d) === 'on' ? 'off' : 'on'); if (go === 'music') snd.hush(snd.tunes); else if (go === 'sound') snd.mute(!snd.on); else if (go === 'voices') snd.chat(!snd.voices); else if (go === 'fast') turn('fast', 'off'); else if (go === 'film') turn('film', 'on'); else return false; return true; }
  // o.run: one that's going. o.told: they've been through the first day. o.at: how far into it they'd got. o.who: whose picture
  title({ run, past, told, at, who, coins }, on, build) {
    const s = this.poster('title', who, '<h1>SAFE</h1><p>Last Echo</p>', {
      main: () => [run && item('resume', 'Continue', `Night ${run.night}`, 'on'), told ? item('new', 'New run', '', run ? '' : 'on') : item('story', at ? 'Back to the first day' : 'Begin', '', run ? '' : 'on'), told ? item('grub', 'Grub', coins ? `${coins.toLocaleString('en-GB')} EXP` : '') : item('skip', 'Skip the story'), (told || past) && item('files', 'Files'), item('options', 'Options')],
      files: () => [item('squad', 'The squad'), past && item('past', 'Past runs'), told && item('story', 'The first day')], options: () => this.options(),
    }, go => this.flip(go) ? 'stay' : on(go), `<footer>Build ${build}</footer>`); quips(s, who, s.querySelector('.ps-who')); return s;
  }
  // everybody's file. R: the run they are in, if there is one
  squad(on, R) {
    let off = false, k = 0; const ids = R ? R.s.roster.map(p => p.kind) : Object.keys(SQUAD), s = this.open('brief solid', '', (go, b) => { if (go === 'tab') { if (k === +b.dataset.k) return; k = +b.dataset.k; off = false; draw(); } else if (go === 'look') { if (off !== (b.dataset.off === '1')) { off = !off; dress(); } } else on(go); });
    const dress = () => { const a = s.querySelector('.art'), i = document.createElement('template'); i.innerHTML = portrait(ids[k], SQUAD[ids[k]].color, { whole: true, look: off ? 'casual' : 'armour' }); i.content.firstChild.classList.add('change'); a.querySelector('.shot').replaceWith(i.content); for (const b of a.querySelectorAll('.looks button')) b.classList.toggle('on', (b.dataset.off === '1') === off); };   // the same person in different clothes: nothing moves but the picture
    const draw = () => { const d = SQUAD[ids[k]], w = WEAPONS[d.weapon], p = R?.who(ids[k]), dead = p?.state === 'dead', q = p && !dead ? R.sheet(p) : null, line = (i, a, b, c = '') => `<p class="kit ${c}">${icon(i)}<span><b>${a}</b> ${b}</span></p>`; s.style.setProperty('--c', d.color); s.style.setProperty('--k', d.color); s.innerHTML = `${bar(d.callsign, q ? `${d.role}, ${rankOf(p).name.toLowerCase()}` : d.role, { back: true })}
      <div class="tabs" style="--n:${Math.max(5, ids.length)}">${ids.map((q, n) => `<button data-go="tab" data-k="${n}" aria-label="${SQUAD[q].callsign}" class="${n === k ? 'on' : ''} ${R?.who(q).state === 'dead' ? 'kia' : ''}" style="--c:${SQUAD[q].color}"><div class="pic">${portrait(q, SQUAD[q].color)}</div></button>`).join('')}</div>
      <div class="file"><div class="art ${dead ? 'kia' : ''} tall"><i class="slab"${d.card ? ` style="background:${d.card}"` : ''}></i>${portrait(ids[k], d.color, { whole: true, look: off ? 'casual' : 'armour' })}<div class="looks"><button data-go="look" data-off="0" class="${off ? '' : 'on'}">Uniform</button><button data-go="look" data-off="1" class="${off ? 'on' : ''}">Off duty</button></div></div>
      <div class="info"><h3>${d.full}</h3><p>${dead ? `${p.died.left ? 'Left behind' : 'Killed'} on night ${p.died.night}, ${p.died.street}.` : d.bio}</p><dl><div><dt>Health</dt><dd>${q ? q.hp : d.hp}</dd></div><div><dt>Aim</dt><dd>${q ? q.aim : d.aim}</dd></div><div><dt>Move</dt><dd>${q ? q.move : d.move}</dd></div>${p ? `<div><dt>Killed</dt><dd>${p.kills}</dd></div>` : ''}</dl>
      ${q ? line('star', rankOf(p).name, rise(p)) : ''}${p ? (p.skills || []).map(skillOf).map(k => line(k.icon, k.name, k.text, 'got')).join('') : ''}${p ? p.wounds.map(x => line('patch', WOUNDS[x.id].name, `${WOUNDS[x.id].text}. ${x.nights === 1 ? 'One more night' : `${x.nights} more nights`}, or once round in the Medbay.`, 'bad')).join('') + (dead ? '' : R.out.filter(x => DISTRICTS[x].lost.mod).map(x => line(DISTRICTS[x].lost.icon, `${DISTRICTS[x].name} is dark`, DISTRICTS[x].lost.text, 'bad')).join('')) + p.kit.map(i => `<p class="kit has" style="${toned(i)}">${thing(i)}<span><b>${KIT[i].name}</b> ${KIT[i].text}</span></p>`).join('') : ''}<p class="kit">${icon('fire')}<span><b>${w.name}</b> ${w.dmg.join(' to ')} damage</span></p>${d.powers.map(id => pow(p ? { kind: p.kind, skills: p.skills, mod: R.mods(p) } : null, id)).map(k => line(k.icon, k.name, k.text)).join('')}${line('armour', d.passive.name, d.passive.text)}</div></div><div class="pad"></div>`; }; draw();
  }
  // the fight, stopped. o.away: can the squad drive off from where it is? o.lesson: one of the first day's. o.who: whose picture
  menu(on, { away, lesson, again, who }) {
    let sure = false, tips = false; return this.poster('menu', who, '<h1>Paused</h1>', {
      main: () => [item('back', 'Back to the fight', '', 'on'), item('options', 'Options'), lesson && item('pass', 'Skip this fight'), away && item('leave', sure ? 'Sure?' : 'Give up', sure ? 'The job fails' : '', sure ? 'warn' : ''), again ? item('quit', 'Leave the first day') : item('quit', 'Title screen', lesson ? 'Starts this fight again' : 'Saved')],
      options: () => [...this.options(lesson ? [] : [item('hints', 'Tips', tips ? 'On' : 'Show again')]), `<p>Drag to move the view. Pinch to zoom, twist to turn.${away || lesson ? '' : ' To give up on a job, get everybody back to the van.'}</p>`],
    }, go => { if (go === 'leave' && !sure) { sure = true; return 'stay'; } if (go === 'hints') tips = true; const mine = this.flip(go); on(go); return mine || go === 'hints' ? 'stay' : 0; });
  }
}
Object.assign(Screens.prototype, NIGHTS);
