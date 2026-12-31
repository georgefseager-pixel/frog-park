// Home: every job, who's on it, how it's coming along, and if it's stopped, why. It keeps moving while you watch.
import { asleep, clock, dark, days, home, hour, living, POT, sentence } from './sim.js';
import { all, boardable, does, enclosed, JOB, price1, suits, thrift, unfinished, unchecked } from './hold.js';
import { boils, find, full, going, hands, idle, jobs, stopped, suited, busyat, WORK } from './jobs.js';
import { face, picture } from './face.js';
import { pic } from '../patch.js';
import { thing } from '../kinds.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), bar = (v, bad) => `<i class="fillbar${bad ? ' bad' : ''}"><i style="width:${(clamp(v) * 100).toFixed(1)}%"></i></i>`, past = g => g.t % 10 / 10;
export const span = n => n < .35 ? 'hours left' : n < .8 ? 'half a day' : n < 1.5 ? '1 day' : `${Math.round(n)} days`;
const big = t => t[0].toUpperCase() + t.slice(1), few = w => w.length > 4 ? `${w.slice(0, 3).map(p => p.name).join(', ')} and ${w.length - 3} others` : sentence(w.map(p => p.name)), is = w => w.length > 1 ? 'are' : 'is';
const team = w => `<span class="team_" data-n="${Math.min(w.length, 4)}">${w.slice(0, w.length > 4 ? 3 : 4).map(p => face(p)).join('')}${w.length > 4 ? `<b>+${w.length - 3}</b>` : ''}</span>`;
export const fixer = (s, id, cls = 'go fix') => s?.fix ? `<button class="${cls}" data-fix="${s.fix}" data-id="${id}">${s.act}${s.small ? `<small>${s.small}</small>` : ''}</button>` : '';
export const artof = (g, j) => j.w ? 'atwall' : j.seal ? picture(j.b) : j.b ? JOB[j.b.work.job][3] : j.id === 'board' ? 'atdoor' : 'atkitchen';

/* One job: who's on it and how it's going, or what it's waiting for and the button that would help */
const row = (esc, id, lead, name, text, { bar: b = null, more = '', act = '', cls = '', attr = `data-open="${id}"` } = {}) => `<article class="task ${cls}" data-key="${id}" data-room="${id}"><button class="tapper" ${attr}>${lead}<span class="words"><b>${esc(name)}</b><span>${esc(text)}</span>${b !== null ? bar(b) : ''}${more ? `<small>${esc(more)}</small>` : ''}</span></button>${act}</article>`;
const thumb = art => `<span class="thumb">${pic(art)}</span>`;

/* The whole page */
export function board(g, esc, { speed, ground, street: outside_ = '' } = {}) {
  const at = home(g), S = jobs(g).map(j => [j, going(g, j)]), on = S.filter(([, s]) => s.who.length), off = S.filter(([, s]) => s.stop), bad = off.filter(([, s]) => !s.stop.calm), calm = off.filter(([, s]) => s.stop.calm), out = [], working = [], could = [];
  const cook = hands(g, 'boil'), eyes = at.filter(p => p.task === 'watch'), spare = at.filter(p => p.task === 'rest' && idle(g, p)), live = (j, s) => j.id === 'board' ? (g.boards + s.who.reduce((n, p) => n + (p.skill === 'build' ? 1 : .5), 0) * past(g) / 6) / full(g) : s.bar;
  if (eyes.length) working.push(row(esc, 'watch', team(eyes), 'Night watch', `${sentence(eyes.map(p => p.name))} ${is(eyes)} at the window till six.`));
  for (const [j, s] of on) working.push(row(esc, j.id, team(s.who), j.name, s.say, { bar: live(j, s), more: s.more }));
  if (cook.length) { const p = cook[0], v = p.pot > 0 ? (POT - p.pot + past(g)) / POT : 0; working.push(row(esc, 'boil', team(cook), 'Kitchen', `${sentence(cook.map(p => p.name))} ${is(cook)} boiling water.`, { bar: v, more: `8 more ${p.pot > 0 ? `about ${clock(Math.round((g.t + p.pot * 10) / 10) * 10)}` : 'soon'}. It takes 1 fuel.` })); }
  for (const r of g.runs) { const w = r.who.map(id => g.people.find(p => p.id === id)).filter(p => !p.dead), s = r.stops[Math.min(r.leg, r.stops.length - 1)], bag = Math.floor(Object.values(r.bag).reduce((a, b) => a + b, 0)); if (w.length) out.push(row(esc, 'run' + r.id, team(w), 'Out', r.lure ? `${few(w)} ${is(w)} drawing them off.` : r.camp ? `${few(w)} ${is(w)} holed up in ${s.title} till morning.` : r.home ? `${few(w)} ${is(w)} on the way home from ${s.title}.` : r.phase === 'walk' ? `${few(w)} ${is(w)} on the way to ${s.title}.` : `${few(w)} ${is(w)} in ${s.title}.`, { more: `${r.due > g.t ? `Back about ${clock(Math.round(r.due / 10) * 10)}. ` : ''}${bag ? `Carrying ${bag}.` : ''}`, attr: `data-run="${r.id}"` })); }
  const stop = ([j, s]) => row(esc, j.id, thumb(artof(g, j)), j.name, s.stop.text, { cls: `brief${s.stop.calm ? '' : ' bad'}`, act: fixer(s.stop, j.id, s.stop.calm ? 'go plain fix' : 'go fix'), more: s.more, bar: s.bar || null }), idea = (id, art, name, text, attr = `data-open="${id}"`) => could.push(row(esc, id, thumb(art), name, text, { cls: 'brief', attr }));
  const loose = ground ? unchecked(g).length : 0; if (loose) idea('loose', 'ajar', `${loose === 1 ? 'One house' : `${loose} houses`} nobody’s checked`, 'Inside the barricades. Anything shut in one could get out at night.', 'data-fix="loose"');
  if (!g.walls.length && ground) idea('plan', 'block', 'Shut the road', 'Barricades, so nothing walks past the door.', 'data-fix="ring"'); else if (g.zone && !unfinished(g).length && ground) idea('plan', 'closed', 'Take another street', `Push a barricade out. ${g.zone.ids.length} buildings inside now.`, 'data-fix="ring"');
  for (const b of all(g)) if (!b.job && !b.work) idea('use' + b.id, b === g.base ? 'spare' : picture(b), b === g.base ? 'Spare room' : b.title, `Empty. ${price1(g, b)} ${price1(g, b) > 1 ? 'materials' : 'material'} would make something of it.`, `data-make="${b.id}"`);
  if (g.stock.fuel >= 1 && !boils(g)) idea('boil', 'atkitchen', 'Boil some water', `1 fuel makes 8 water.${g.skip?.includes('boil') ? ' You’ve said to save it.' : ''}`);
  if (!g.thick && !find(g, 'board')) idea('board', 'atdoor', 'Front door', 'Boarded up. It could be thicker.');
  if (!eyes.length && at.length > 1) idea('watch', 'atwatch', 'Night watch', watchers(g));
  const free = spare.length ? row(esc, 'free', team(spare), 'Free', `${few(spare)} ${spare.length > 1 ? 'have' : 'has'} nothing to do.`, { attr: 'data-tab="people"', act: g.runs.length || dark(g.t) ? '' : '<button class="go plain fix" data-fix="out">Send somebody out</button>' }) : '';
  const sec = (t, a) => a.length ? `<h3 data-key="h${t}">${t}</h3>${a.join('')}` : '';
  return `<div class="tasks${speed ? '' : ' still'}">${outside_}${speed ? '' : '<button class="paused" data-key="paused" data-pace="1"><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg><span>The clock’s stopped. Press play and they’ll get on with it.</span></button>'}${sec('Stopped', bad.map(stop))}${sec('Under way', [...working, ...out])}${sec('Waiting', [...calm.map(stop), ...(free ? [free] : [])])}${sec('We could', could)}</div>`;
}
const watchers = g => { const w = home(g).filter(p => p.own === 'watch'); return w.length ? `${sentence(w.map(p => p.name))} ${w.length > 1 ? 'sit' : 'sits'} up every night, from seven.` : 'Somebody sits up every night, from seven. They take turns.'; };

/* One job, opened up: how it's going, and who's on it */
export function sheet(g, id, esc) {
  const j = find(g, id), task = j?.task || (id === 'boil' || id === 'watch' ? id : 'board'), s = j && going(g, j), at = living(g), named = at.filter(p => p.own === task), first_ = j && !j.hold && jobs(g).filter(o => !o.hold && o.cost > .02)[0]?.id === id;
  const top = j ? `<p class="verdict${s.stop && !s.stop.calm ? ' bad' : ''}">${esc(s.say || s.stop.text)}</p>${s.bar !== null ? bar(s.bar) : ''}${s.more ? `<p class="also">${esc(s.more)}</p>` : ''}${j.cost > .5 ? `<p class="price">${thing('materials')}<span>Takes <b>${Math.ceil(j.cost)}</b> more. We’ve got <b>${Math.floor(g.stock.materials)}</b>.</span></p>` : ''}`
    : id === 'boil' ? `<p class="verdict">${hands(g, 'boil').length ? `${esc(few(hands(g, 'boil')))} ${is(hands(g, 'boil'))} at the stove.` : g.stock.fuel < 1 ? 'There’s no fuel for the stove.' : g.skip?.includes('boil') ? 'Saving the fuel, because you said so.' : 'The stove’s off.'}</p><p class="price">${thing('fuel')}<span>1 fuel makes 8 water. We’ve got <b>${Math.floor(g.stock.fuel)}</b> fuel.</span></p>`
      : id === 'watch' ? `<p class="verdict">${esc(watchers(g))}</p><p class="also">With nobody at the window, the first you’ll know is the door.</p>` : `<p class="verdict">Boarded up. ${g.thick ? 'It won’t get any stronger than this.' : 'It’d hold for a while.'}</p>`;
  const acts = [...(s?.stop?.fix && s.stop.fix !== 'who' ? [fixer(s.stop, id)] : []), ...(j && !first_ && !j.hold && s.stop?.fix !== 'first' ? [`<button class="go plain" data-fix="first" data-id="${id}">Do this first</button>`] : []), ...(j?.w ? ['<button class="go plain" data-fix="ring">See them on the map</button>'] : []), ...(j?.b && !j.seal ? [`<button class="go plain" data-make="${j.b.id}">Make it something else</button>`] : []), ...(id === 'board' && !j && !g.thick ? [`<button class="go plain" data-fix="thick">Make it thicker<small>${Math.ceil(10 * 1.5 * thrift(g))} materials</small></button>`] : []), ...(id === 'boil' ? [g.skip?.includes('boil') || !boils(g) && g.stock.fuel >= 1 ? '<button class="go" data-fix="boil">Boil some now</button>' : '', g.skip?.includes('boil') ? '' : '<button class="go plain" data-fix="hold" data-id="boil">Save the fuel</button>', g.stock.fuel < 1 ? '<button class="go" data-fix="fuel">Find some fuel</button>' : ''].filter(Boolean) : []), ...(j && !j.hold ? [`<button class="go plain" data-fix="hold" data-id="${id}">Leave it for now</button>`] : [])];
  return `<div class="job">${top}${acts.length ? `<div class="acts">${acts.join('')}</div>` : ''}<h3>${task === 'watch' ? 'Who sits up?' : 'Who does it?'}</h3>
    <ul class="picks"><li><button data-own="" data-task="${task}" aria-pressed="${!named.length}"><b>They sort it out</b><small>${task === 'watch' ? 'They take turns' : 'Whoever’s best, and they rest when they’re tired'}</small></button></li>${at.map(p => `<li data-key="p${p.id}"><button data-own="${p.id}" data-task="${task}" aria-pressed="${p.own === task}">${face(p)}<b>${esc(p.name)}</b><small>${esc([suited(p, task), busyat(g, p)].filter(Boolean).join('. '))}</small></button></li>`).join('')}</ul></div>`;
}
/* What one person could be asked to do */
export function asks(g, p) {
  const open = new Set(jobs(g).map(j => j.task)), o = [['', 'Whatever needs doing'], ...['wall', 'board', 'fit'].filter(t => open.has(t) || p.own === t).map(t => [t, WORK[t]]), ...(g.stock.fuel >= 1 || p.own === 'boil' ? [['boil', WORK.boil]] : []), ['watch', 'Night watch'], ['rest', 'Rest']];
  return `<div class="asks">${o.map(([t, l]) => `<button class="chip" data-ask="${t}" data-id="${p.id}" aria-pressed="${(p.own || '') === t}"><b>${l}</b></button>`).join('')}</div>`;
}

/* Everywhere that's ours, what it's for, and whether it's safe */
export const safe = (g, b) => b === g.base ? [`Front door ${Math.round(g.boards / full(g) * 100)}% boarded`, g.boards < 2] : enclosed(g, b.id) ? ['Behind the barricades', 0] : b.shut ? ['Outside the barricades. Boarded up', 0] : b.seal !== undefined ? [`Being boarded up, ${Math.round(b.seal * 100)}%`, 1] : [g.zone ? 'Outside the barricades, with a barred door' : 'Only a barred door. Something could get in at night', 1];
export const use = (g, b) => b.work ? `Turning into a ${JOB[b.work.job][0].toLowerCase()}, ${Math.round(b.work.made * 100)}%` : b.job ? `${JOB[b.job][0]}. ${does(b, b.job)}` : 'Empty';
export function places(g, esc, { watch } = {}) {
  const n = all(g).length, loose = unchecked(g).length;
  return `<p class="room4">${n > 1 ? `${n} buildings. ` : 'Just the one. '}${g.zone ? `${g.zone.ids.length} behind the barricades${loose ? `, and ${loose === 1 ? 'one' : loose} nobody’s checked` : ''}.` : 'Clear out the place next door and it can be ours too.'}</p>${watch ? `<p class="room4${watch.bad ? ' bad' : ''}" data-key="spread">${esc(watch.text)}</p>` : ''}${loose ? '<button class="go plain" data-fix="loose">Check one of them</button>' : ''}${all(g).map(b => { const [t, bad] = safe(g, b), mine = b === g.base, j = b.work?.job || b.job; return `<article class="task spot" data-key="b${b.id}"><button class="tapper" data-visit="${b.id}">${thumb(j ? JOB[j][3] : mine ? 'spare' : picture(b))}<span class="words"><b>${esc(b.title)}</b><span>${mine ? 'Home. ' : ''}${mine ? `Spare room: ${use(g, b)[0].toLowerCase()}${use(g, b).slice(1)}` : esc(use(g, b))}.</span><small class="${bad ? 'bad' : ''}">${t}</small></span></button><div class="pair"><button class="go plain" data-make="${b.id}">${j ? 'Change it' : 'Make something of it'}</button>${mine || b.shut || b.seal !== undefined || enclosed(g, b.id) ? '' : `<button class="go plain" data-shut="${b.id}">Board it up<small>${boardable(g)} materials</small></button>`}</div></article>`; }).join('')}`;
}

/* What's in the cupboards, how long it'll last and what it's for */
export function stores(g, esc, { GOODS, LABEL, need, kit }) {
  const n = need(g), J = jobs(g), want = Math.ceil(J.reduce((s, j) => s + (j.hold ? 0 : j.cost), 0)), hurt = living(g).filter(p => p.wound).length, S = k => Math.floor(g.stock[k]), last = k => big(span(days(g, k)).replace('hours left', 'a few hours'));
  const say = { food: `${last('food')}. ${living(g).length} of us eat ${Math.round(n.food)} a day.`, water: `${last('water')}. We drink ${Math.round(n.water)} a day.`, medicine: `Dresses wounds and brings fevers down.${hurt ? ` ${hurt} hurt now.` : ''}`, materials: want ? `The jobs we’ve got on need ${want}.` : 'Barricades, boards and rooms.', fuel: '1 boils 8 water.', ammo: 'Loud, and it works.' }, low = { food: days(g, 'food') < 1.2, water: days(g, 'water') < 1.2, medicine: hurt && S('medicine') < 1, materials: want > S('materials'), fuel: false, ammo: false };
  return `<ul class="stores">${GOODS.map(k => `<li data-key="${k}" class="${low[k] ? 'low' : ''}">${thing(k)}<b>${S(k)}</b><span><b>${LABEL[k]}</b><small>${esc(say[k])}</small></span><button class="link" data-seek="${k}">Find some</button></li>`).join('')}</ul>${kit ? `<h3>Kit</h3><p class="also">${esc(kit)}</p>` : ''}`;
}

// What to make of a place. You can ask for it with nothing in the cupboard: it goes on the list, and they start when there's the wood
export function choices(g, b, esc) {
  const have = Math.floor(g.stock.materials), at = b.work?.job || b.job, cost = price1(g, b), made = Object.keys(JOB).map(j => ({ j, best: suits(b).includes(j), here: at === j, else: all(g).find(o => o !== b && (o.job === j || o.work?.job === j)) })).sort((a, c) => c.here - a.here || c.best - a.best || !!a.else - !!c.else), good = made.filter(q => q.best), rest = made.filter(q => !q.best), what = `${cost} ${cost > 1 ? 'materials' : 'material'}`;
  const row = q => `<button class="use${q.here ? ' here' : ''}" data-job="${q.j}" data-b="${b.id}"${q.here ? ' disabled' : ''}>${thumb(JOB[q.j][3])}<span><b>${JOB[q.j][0]}</b><small>${does(b, q.j)}</small>${q.else ? `<small class="bad">Moves here from ${esc(q.else === g.base ? 'the spare room' : q.else.title)}</small>` : ''}</span>${q.here ? `<em>${b.work ? 'Started' : 'Now'}</em>` : ''}</button>`;
  return `<div class="make"><p class="price${!b.work && have < cost ? ' bad' : ''}">${thing('materials')}<span>${b.work ? 'You can change your mind. Half of what’s done will still be some use.' : have < cost ? `Each of these takes <b>${what}</b>, and we’ve got <b>${have}</b>. Pick one now, and they’ll ${have ? 'start on it and finish' : 'start'} when there’s more.` : `Each of these takes <b>${what}</b> out of our <b>${have}</b>, and about four hours.`}</span></p>${!b.work && have < cost ? '<button class="go plain" data-seek="materials">Find some materials</button>' : ''}${good.length ? `<h3>Made for it</h3>${good.map(row).join('')}<h3>It’d do</h3>` : ''}${rest.map(row).join('')}</div>`;
}
// What's running short, for the corner of the map
export const short = g => [['water', 'Water'], ['food', 'Food']].map(([k, l]) => [k, l, days(g, k)]).filter(([, , d]) => d < 1.2);
