// Home, with the front taken off: who's where, what they're doing, and how it's coming along. It keeps moving while you watch.
import { asleep, clock, days, dark, hour, MAXBOARDS, POT, TASK } from './sim.js';
import { all, does, enclosed, fitting, hoursLeft, JOB, next, posted, project, unfinished } from './hold.js';
import { face, picture } from './face.js';
import { shutFor } from './lives.js';
import { figure } from './folk.js';
import { pic } from '../patch.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), bar = (v, bad) => `<i class="fillbar${bad ? ' bad' : ''}"><i style="width:${(clamp(v) * 100).toFixed(1)}%"></i></i>`, past = g => g.t % 10 / 10;
export const span = n => n < .35 ? 'hours left' : n < .8 ? 'half a day' : n < 1.5 ? '1 day' : `${Math.round(n)} days`;
export const about = h => h < .75 ? 'Nearly there' : h < 1.5 ? 'An hour to go' : `${Math.round(h)} hours to go`;
// Work's counted every ten minutes, but it's shown creeping up all the while
export const boards = g => { const w = g.people.filter(p => p.task === 'board' && !p.dead && !g.runs.some(r => r.who.includes(p.id)) && !asleep(g, p)); return Math.min(MAXBOARDS, g.boards + (g.stock.materials >= .5 ? w.reduce((s, p) => s + (p.skill === 'build' ? 1 : .5), 0) * past(g) / 6 : 0)); };
const pot = (g, w) => { const p = w.find(p => p.pot > 0) || w.find(p => !asleep(g, p)); return p && (p.pot > 0 || g.stock.fuel >= 1) ? clamp((p.pot > 0 ? POT - p.pot + past(g) : 0) / POT) : 0; };

/* The sky, seen from the roof and through every window */
export function sky(g) {
  const h = hour(g.t), n = h < 4.5 || h >= 21.5 ? 1 : h < 6.5 ? (6.5 - h) / 2 : h >= 19 ? (h - 19) / 2.5 : 0, d = Math.max(0, 1 - Math.abs(h - 5.8) / 1.5, 1 - Math.abs(h - 19.6) / 1.8), up = h >= 5.5 && h < 20.5, k = up ? (h - 5.5) / 15 : ((h - 20.5 + 24) % 24) / 9;
  return { night: n, dusk: d, up, x: 6 + k * 88, y: 1 - Math.sin(k * Math.PI), style: `--n:${n.toFixed(2)};--d:${d.toFixed(2)}` };
}
// The day as a line, six till six: where you are in it, when it gets dark, and who's due back
export function strip(g) { const at = t => clamp(((t / 60 - 6 + 24) % 24) / 24) * 100, now = at(g.t), n = g.runs.filter(r => r.due > g.t && r.due - g.t < 1440 && at(r.due) > now); return `<div class="strip" role="img" aria-label="${clock(g.t)}"><i class="gone" style="width:${now.toFixed(1)}%"></i>${n.map(r => `<span class="due" data-key="r${r.id}" style="left:${at(r.due).toFixed(1)}%">${face(g.people.find(p => p.id === r.who[0]))}</span>`).join('')}<b style="left:${now.toFixed(1)}%"></b></div>`; }
export function ahead(g) { const h = hour(g.t), r = g.runs.filter(r => r.due > g.t).sort((a, b) => a.due - b.due)[0], H = v => v < .75 ? 'soon' : v < 1.5 ? 'in an hour' : `in ${Math.round(v)} hours`; return r && r.due - g.t < 600 ? `${g.people.find(p => p.id === r.who[0]).name} back about ${clock(Math.round(r.due / 10) * 10)}` : dark(g.t) ? `Light ${H((6 - h + 24) % 24)}` : `Dark ${H(19.5 - h)}`; }

/* The rooms */
export function tiles(g, at) {
  const w = next(g), left = unfinished(g).length, on = id => at.filter(p => p.task === id), B = boards(g), late = hour(g.t) >= 18 || hour(g.t) < 6, eyes = on('watch').length, cook = on('boil'), P = pot(g, cook), hands = on('board').length;
  const out = [
    { id: 'watch', art: 'atwatch', name: 'Lookout', note: eyes ? 'Eyes open' : 'Nobody’s watching', bad: !eyes && late, wide: true, lit: g.light },
    { id: 'rest', art: 'atbeds', name: 'Beds', note: 'Rest and heal', big: g.people.filter(p => !p.dead).length > 6 },
    { id: 'boil', art: 'atkitchen', name: 'Kitchen', note: cook.length && P ? `${8 * cook.length} water on the boil` : g.stock.fuel < 1 ? 'No fuel for the stove' : 'Boil 8 water with 1 fuel', bar: cook.length && P ? P : null, off: g.stock.fuel < 1 && !g.people.some(p => p.pot > 0), hot: P > 0 },
    { id: 'board', art: 'atdoor', name: 'Front door', note: g.boards >= MAXBOARDS ? 'Nothing’s getting in quietly' : g.stock.materials < 1 && g.boards < 1 ? 'No planks left' : B < 1 ? 'Needs boarding up' : `${Math.round(B / MAXBOARDS * 100)}% boarded`, bad: B < 1, bar: hands || g.boards ? B / MAXBOARDS : null, off: g.stock.materials < 1 || g.boards >= MAXBOARDS, planks: B / MAXBOARDS * 8 }
  ];
  const wall = g.walls.length && ({ id: 'wall', art: 'atroad', over: 'atwall', name: 'Barricades', note: !w ? 'All sound' : w.made < 1 ? `${w.st ? w.st[0].toUpperCase() + w.st.slice(1) : 'The alley'}${left > 1 ? `, and ${left - 1} more` : ''}` : 'Patching up', bar: w ? w.made < 1 ? w.made : null : null, up: w && w.made < 1 ? w.made : 1, off: !w, wide: true });
  for (const b of all(g)) {
    const mine = b === g.base, k = b.work, j = k ? k.job : b.job, open = !mine && !b.shut && !enclosed(g, b.id), where = mine ? '' : b.title;
    out.push({ id: k ? 'fit' : '', make: b.id, art: k ? 'spare' : j ? JOB[j][3] : mine ? 'spare' : picture(b), over: k && JOB[j][3], wipe: k ? k.made : 0, name: j ? JOB[j][0] : mine ? 'Spare room' : b.title, note: k ? fitting(g).length ? about(hoursLeft(g)) : g.people.some(p => p.task === 'fit' && !p.dead) ? 'Waiting for morning' : 'Nobody’s on it' : open ? 'Wide open at night' : j ? where || does(b, j) : 'Empty. Use it', bad: k ? !g.people.some(p => p.task === 'fit' && !p.dead) : open, bar: k ? k.made : null, free: !j }); if (mine && wall) out.push(wall);
  }
  const kept = on('apart'); if (kept.length) out.push({ id: 'apart', art: 'spare', name: 'Box room', note: shutFor(g, kept[0]), shut: true });
  let half = 0; for (const [i, t] of out.entries()) { if (t.big) t.wide = true; if (t.wide) half = 0; else if (!half && (!out[i + 1] || out[i + 1].wide)) t.wide = true; else half = 1 - half; } return out;
}
const PLANKS = [[300, 300, -4], [300, 96, 6], [300, 204, -7], [300, 252, 5], [300, 142, -3], [300, 328, 3], [300, 174, 8], [300, 66, -5]];
const nailed = n => `<svg class="ov" viewBox="0 0 600 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${PLANKS.slice(0, Math.ceil(n)).map(([x, y, r], i) => `<g data-key="k${i}" transform="rotate(${i + 1 > n ? r * 3 : r} ${x} ${y})" opacity="${i + 1 > n ? .55 : 1}"><path d="M${x - 124} ${y - 15}h248v30h-248z" fill="${i % 2 ? '#a77a4b' : '#bd8d59'}" stroke="#191f24" stroke-width="5" stroke-linejoin="round"/>${i + 1 > n ? '' : `<path d="M${x - 110} ${y}h.1M${x + 110} ${y}h.1" stroke="#191f24" stroke-width="9" stroke-linecap="round"/>`}</g>`).join('')}</svg>`;

/* Who's where. Everybody's on one layer over the rooms, so they can walk from one to another */
const GAP = 4, TALL = 112, HALF = 138, FLOOR = { rest: [50, 19, 81, 35, 66], boil: [58, 27, 86, 42], board: [22, 80, 51, 36, 66], fit: [36, 70, 14, 88, 53], wall: [34, 60, 22, 74, 46], watch: [34, 64, 48, 20, 80] };
// Where each of n people goes in a room, so nobody's stood in front of anybody you might want to tap: [across %, up px], back row first
const even = (n, a, b) => Array.from({ length: n }, (_, i) => n < 2 ? (a + b) / 2 : a + (b - a) * i / (n - 1));
const spots = (id, n, bed, wide) => { if (bed && n < 5) return [[20, 24], [80, 24], ...(n < 4 ? [[50, 0]] : [[37, 0], [63, 0]])]; if (bed && wide) { const rows = Math.ceil(n / 4); return Array.from({ length: n }, (_, i) => [14 + i % 4 * 24, (rows - 1 - Math.floor(i / 4)) * 24]); } if (bed) { const rows = Math.ceil(n / 3); return Array.from({ length: n }, (_, i) => [20 + i % 3 * 30, (rows - 1 - Math.floor(i / 3)) * 24]); } if (n < 4) return (FLOOR[id] || FLOOR.rest).map(x => [x, 0]); if (n < 6) return even(n, 13, 87).map(x => [x, 0]); const back = n >> 1; if (wide) return [...even(back, 40, 92).map(x => [x, 58]), ...even(n - back, 8, 92).map(x => [x, 0])]; return [...even(back, 24, 76).map(x => [x, 32]), ...even(n - back, 12, 88).map(x => [x, 0])]; };
const pose = (g, p) => p.hp < 28 || asleep(g, p) ? 'sleep' : p.task === 'watch' ? 'watch' : p.task === 'boil' && (p.pot > 0 || g.stock.fuel >= 1) ? 'stir' : p.task === 'board' && g.boards < MAXBOARDS && g.stock.materials >= .5 || p.task === 'fit' && project(g) || p.task === 'wall' && posted(g, p) ? 'hammer' : 'sit';
const where = (g, p) => p.task === 'apart' ? 'apart' : p.task !== 'watch' && asleep(g, p) || p.task === 'wall' && !posted(g, p) ? 'rest' : p.task;
const was = {}, walking = {};
function people(g, at, rows, esc, picked, said) {
  const now = performance.now(), n = {}, many = {}, spot = p => (rows[where(g, p)] || rows.rest).id, abed = at.some(p => pose(g, p) === 'sleep' && spot(p) === 'rest'); let bubble = ''; for (const p of at) many[spot(p)] = (many[spot(p)] || 0) + 1; const CAP = t => t.big ? 12 : t.id === 'watch' ? 5 : 6;
  const list = at.map(p => {
    const k = pose(g, p), t = rows[where(g, p)] || rows.rest, i = n[t.id] = (n[t.id] ?? -1) + 1, lots = many[t.id] > CAP(t), bed = k === 'sleep' && t.id === 'rest', [x, up] = spots(t.id, Math.min(many[t.id], CAP(t)), abed && t.id === 'rest', t.big)[i] || [50, 0], X = t.x + t.w * x / 100, Y = t.y + t.h - up, flip = t.id === 'board' ? x > 50 : t.id === 'watch' || bed ? i % 2 : 0;
    if (was[p.id] && was[p.id] !== t.id) walking[p.id] = now + 900; was[p.id] = t.id; const go = walking[p.id] > now; if (lots && i >= CAP(t)) return i === CAP(t) ? `<button class="more" data-key="more${t.id}" data-tab="people" style="left:${t.x + t.w}%;top:${t.y}px" aria-label="${many[t.id] - i} more">+${many[t.id] - i}</button>` : '';
    if (said?.who === p.id && k !== 'sleep' && !go) bubble = `<div class="chat" data-key="chat" style="left:${t.id === 'watch' ? X + (X < 50 ? 34 : -34) : clamp(X, 25, 75).toFixed(1)}%;top:${(Y - (t.id === 'watch' ? 34 : 88)).toFixed(0)}px"><p>${esc(said.text)}</p></div>`;
    return `<button class="person at-${go ? 'walk' : k}${picked === p.id ? ' on' : ''}" data-person="${p.id}" data-in="${t.id}" style="left:${X.toFixed(1)}%;top:${Y.toFixed(0)}px;--f:${flip ? -1 : 1};--i:${p.id % 5}" aria-label="${esc(p.name)}, ${(TASK[p.task] || '').toLowerCase()}"><span class="fig">${figure(p, go ? 'stand' : k)}</span><b>${esc(p.name)}</b>${p.wound || p.hp < 50 ? '<i class="cut"></i>' : p.mood < 25 && k !== 'sleep' ? '<i class="glum"></i>' : ''}</button>`;
  }).join(''); return list + bubble;
}
export function house(g, at, esc, { picked, want, said, still, low } = {}) {
  const s = sky(g), T = tiles(g, at), rows = {}; let y = GAP, col = 0; const WIDE = low ? 84 : TALL; for (const t of T) { t.h = t.big ? WIDE + 40 : t.wide ? WIDE : HALF; t.w = t.wide ? 100 : 50; t.x = t.wide ? 0 : col * 50; t.y = y; if (t.wide) { y += t.h + GAP; col = 0; } else if (col) { y += HALF + GAP; col = 0; } else col = 1; if (t.id) rows[t.id] = t; }
  const lit = Object.fromEntries(at.map(p => [where(g, p), true])), dim = clamp(s.night) * .62, orb = `<i class="orb${s.up ? '' : ' moon'}" data-key="${s.up ? 'sun' : 'moon'}" style="left:${s.x.toFixed(1)}%;top:${(10 + s.y * 46).toFixed(0)}px"></i>`;
  return `<div class="house${low ? ' low' : ''}${picked ? ' choosing' : ''}${want ? ' asking' : ''}${still ? ' still' : ''}${g.rain ? ' wet' : ''}" style="${s.style}">${T.map(t => `<div class="room${t.wide ? ' wide' : ''}${t.off ? ' off' : ''}${t.free ? ' free' : ''}${want && want === t.id ? ' want' : ''}" data-key="${t.make ? 'm' + t.make : t.id}"${t.id ? ` data-room="${t.id}"` : ''}${t.make ? ` data-make="${t.make}"` : ''}${t.big ? ` style="height:${t.h}px"` : ''}><i class="sky"></i>${t.id === 'watch' ? `<i class="stars"></i>${orb}` : ''}${pic(t.art)}${t.over ? pic(t.over).replace('class="art"', `class="art over" style="${t.id === 'wall' ? `clip-path:inset(${(78 - t.up * 78).toFixed(1)}% 0 0 0)` : `clip-path:inset(0 ${(100 - t.wipe * 100).toFixed(1)}% 0 0)`}"`) : ''}${t.planks ? nailed(t.planks) : ''}${t.hot ? '<i class="steam"></i>' : ''}${t.lit ? '<i class="lit"></i>' : ''}<i class="dim" style="opacity:${t.id === 'watch' ? 0 : (dim * (lit[t.id] ? .55 : 1)).toFixed(2)}"></i>${lit[t.id] && t.id !== 'watch' ? `<i class="glow" style="opacity:${s.night.toFixed(2)}"></i>` : ''}<div class="tag"><b>${esc(t.name)}</b><small class="${t.bad ? 'bad' : ''}">${esc(t.note)}</small>${t.bar !== null && t.bar !== undefined ? bar(t.bar) : ''}</div>${t.free ? '<i class="plus"></i>' : ''}</div>`).join('')}<div class="everybody">${people(g, at, rows, esc, picked, said)}</div><div class="pops" data-key="pops" data-still></div></div>`;
}
// Two bars worth keeping an eye on
export const larder = g => `<div class="larder" data-key="larder">${[['food', 'Food'], ['water', 'Water']].map(([k, l]) => { const d = days(g, k); return `<span><b>${l}</b>${bar(d / 5, d < 1)}<em class="${d < 1 ? 'bad' : ''}">${span(d)}</em></span>`; }).join('')}</div>`;

// What to make of a place
export function choices(g, b, esc, cost, icon) {
  const have = Math.floor(g.stock.materials), made = Object.keys(JOB).map(j => ({ j, best: does(b, j) === JOB[j][1], here: (b.work?.job || b.job) === j, else: all(g).find(o => o !== b && o.job === j) })).sort((a, c) => c.here - a.here || c.best - a.best || !!a.else - !!c.else), row = q => `<button class="use${q.here ? ' here' : ''}" data-job="${q.j}" data-b="${b.id}"${q.here || have < cost ? ' disabled' : ''}><span class="thumb">${pic(JOB[q.j][3])}</span><span><b>${JOB[q.j][0]}</b><small>${does(b, q.j)}</small>${q.else ? `<small>Moves here from ${esc(q.else === g.base ? 'the spare room' : q.else.title)}</small>` : ''}</span>${q.here ? '<em>Now</em>' : ''}</button>`, good = made.filter(q => q.best), rest = made.filter(q => !q.best);
  return `<div class="make"><p class="price${have < cost ? ' bad' : ''}">${!cost ? 'Change your mind for nothing' : have < cost ? `${icon}Needs <b>${cost}</b> materials. You’ve got <b>${have}</b>.` : `${icon}<b>${cost}</b> of your ${have}, and ${b.fitted ? 'some' : 'about four'} hours’ work`}</p>${good.length ? `<h3>Made for it</h3>${good.map(row).join('')}<h3>It’d do</h3>` : ''}${rest.map(row).join('')}</div>`;
}
