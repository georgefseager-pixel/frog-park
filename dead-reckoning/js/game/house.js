// Home, with the front taken off: who's where, and what it's doing for you. Drag somebody to a room, or tap them and then a room.
import { days, hour, MAXBOARDS } from './sim.js';
import { next, unfinished, posted } from './hold.js';
import { face } from './face.js';
import { pic } from '../patch.js';
const span = n => n < .35 ? 'Hours left' : n < .8 ? 'Half a day' : n < 1.5 ? '1 day' : `${Math.round(n)} days`, bar = (v, bad) => `<i class="fillbar${bad ? ' bad' : ''}"><i style="width:${Math.round(Math.max(0, Math.min(1, v)) * 100)}%"></i></i>`;
export function rooms(g) {
  const w = next(g), left = unfinished(g).length, B = Math.round(g.boards / MAXBOARDS * 100);
  return [
    { id: 'watch', art: 'atwatch', name: 'Lookout', note: p => p.length ? 'Eyes open' : 'Nobody’s watching', bad: p => !p.length && (hour(g.t) >= 18 || hour(g.t) < 6) },
    { id: 'rest', art: 'atbeds', name: 'Beds', note: () => 'Rest and heal' },
    { id: 'boil', art: 'atkitchen', name: 'Kitchen', note: () => g.stock.fuel < 1 ? 'No fuel to boil water' : 'Boil water, 1 fuel for 8', more: `<span class="gauge"><b>Food</b>${bar(days(g, 'food') / 5, days(g, 'food') < 1)}<em>${span(days(g, 'food'))}</em></span><span class="gauge"><b>Water</b>${bar(days(g, 'water') / 5, days(g, 'water') < 1)}<em>${span(days(g, 'water'))}</em></span>`, off: g.stock.fuel < 1 && !g.people.some(p => p.pot > 0) },
    { id: 'board', art: 'atdoor', name: 'Front door', note: () => g.boards >= MAXBOARDS ? 'Nothing’s getting in quietly' : g.stock.materials < 1 ? 'No planks left' : 'Board it up', more: `<span class="gauge"><b>Boards</b>${bar(g.boards / MAXBOARDS, B < 20)}<em>${B}%</em></span>`, off: g.stock.materials < 1 || g.boards >= MAXBOARDS },
    ...(g.walls.length ? [{ id: 'wall', art: 'atwall', name: 'Barricades', note: () => !w ? 'All sound' : w.made < 1 ? `${left} to finish` : 'Repairs', more: w && w.made < 1 ? `<span class="gauge"><b>${w.st || 'The alley'}</b>${bar(w.made)}<em>${Math.round(w.made * 100)}%</em></span>` : '', off: !w }] : [])
  ];
}
export function house(g, at, esc, picked) {
  return `<div class="house${picked ? ' choosing' : ''}">${rooms(g).map(r => { const p = at.filter(q => q.task === r.id); return `<div class="room${r.off ? ' off' : ''}" data-room="${r.id}">${pic(r.art)}<div class="tag"><b>${r.name}</b><small class="${r.bad?.(p) ? 'bad' : ''}">${r.note(p)}</small></div>${r.more ? `<div class="gauges">${r.more}</div>` : ''}<div class="inroom">${p.map(q => `<button class="person${picked === q.id ? ' on' : ''}" data-person="${q.id}" aria-label="${esc(q.name)}">${face(q)}<b>${esc(q.name)}</b>${q.wound || q.hp < 50 ? '<i class="cut"></i>' : ''}</button>`).join('')}</div></div>`; }).join('')}</div>`;
}
