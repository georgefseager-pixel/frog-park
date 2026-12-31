// How the whole house is doing. George: "Is there a general morale mechanic? I think there should be. When morale is low, people behave
// worse - have more infighting events, etc." Everybody has their own spirits (lives.js). This is all of them together: what's behind it,
// what it does to them, and what can be done about it. When it's low, friendships wear away, people hit each other, take food, won't go
// out, act on their own (nerve.js), sleep on watch, and in the end they leave together.
import { told } from '../place.js';
import { R, asleep, day, home, hour, living, member, note, sentence, spend } from './sim.js';
import { He, he, him, his } from './people.js';
import { outside } from './dead.js';
import { share } from './jobs.js';
import * as L from './lives.js';
import * as T from './town.js';

const H = 60, DAY = 1440, clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), COUNT = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'], count = n => COUNT[n] || String(n), P = (g, id) => { const p = member(g, id); return p && !p.dead ? p : null; };
const next = (g, key, list, f = []) => told(g, key, list, f, R);

/* Something that happened to all of them. It fades over a few days, and it's in everybody's reasons till it has */
export function mark(g, id, n, text, d = 2) { g.marks = (g.marks || []).filter(m => m.id !== id && g.t - m.t < m.d * DAY); g.marks.push({ id, n, text, d, t: Math.floor(g.t) }); if (g.marks.length > 14) g.marks.shift(); }
export const marks = g => (g.marks || []).map(m => [m.n * Math.max(0, 1 - (g.t - m.t) / (m.d * DAY)), m.text]).filter(([n]) => Math.abs(n) >= 1);

export const LEVEL = ['Very low', 'Low', 'Steady', 'High'], WHAT = ['People have stopped looking after each other. Expect fights, stealing and people leaving.', 'People are short with each other. Jobs take longer, and somebody might do something stupid.', 'Everybody’s getting on with it.', 'People are helping each other, and jobs get done faster.'];
// One very miserable person drags everybody down a bit
export function morale(g) { const w = living(g).map(p => p.mood ?? 55).sort((a, b) => a - b); if (!w.length) return 0; const k = w.slice(0, Math.max(1, Math.ceil(w.length / 4))), av = a => a.reduce((s, n) => s + n, 0) / a.length; return Math.round(av(w) * .75 + av(k) * .25); }
export const level = g => { const m = morale(g); return living(g).length < 2 ? Math.max(1, m < 45 ? 1 : 2) : m < 32 ? 0 : m < 45 ? 1 : m < 66 ? 2 : 3; };

/* Why, biggest first: what's happened, and how many of them feel what */
const ONE = { Thirsty: 'thirsty', Hungry: 'hungry', Bleeding: 'bleeding', Hurting: 'hurt', Ill: 'ill', 'Worn out': 'worn out', Bitten: 'bitten', 'Shut away': 'shut away' };
export function why(g) {
  const w = living(g), all = {}, happened = new Set((g.marks || []).map(m => m.text)), out = marks(g).map(([n, t]) => [n, t]);
  for (const p of w) for (const [n, t] of L.feeling(g, p)) if (!happened.has(t) && !/^Gets on with|^Fell out with/.test(t)) (all[t] ||= { n: 0, who: [] }).n += n, all[t].who.push(p); else if (/^Fell out with/.test(t)) (all.row ||= { n: 0, who: [] }).n += n, all.row.who.push(p);
  for (const [t, { n, who }] of Object.entries(all)) { const k = who.length, some = k === w.length && k > 1 ? 'Everybody’s' : k === 1 ? `${who[0].name}’s` : `${count(k)} of them are`, miss = /^Misses (.*)/.exec(t)?.[1]; out.push([n / w.length, t === 'row' ? k > 1 ? 'People aren’t speaking to each other' : 'Somebody’s fallen out' : ONE[t] ? `${some} ${ONE[t]}` : miss ? `${k === w.length && k > 1 ? 'Everybody misses' : k === 1 ? `${who[0].name} misses` : `${count(k)} of them miss`} ${miss}` : t]); }
  return out.filter(([n]) => Math.abs(n) >= .7).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
}

/* What can be done about it */
export const dinner = g => { const n = living(g).length, cost = Math.max(2, Math.ceil(n * (T.canteen(g) ? .5 : 1))); return { cost, off: g.fed > g.t - 1.5 * DAY ? Math.floor(g.fed / DAY) === Math.floor(g.t / DAY) ? 'They’ve had one today' : 'They had one yesterday' : g.table ? 'They’re having it now' : !home(g).length ? 'There’s nobody at home' : outside(g).length || (g.dead || []).some(q => q.mode === 'hunt') || g.deed || g.ask ? 'Not while they’re outside' : hour(g.t) < 17 ? 'From five o’clock' : hour(g.t) >= 21 ? 'It’s too late tonight' : g.stock.food < cost + n ? 'There isn’t enough food' : !sitting(g).length ? 'Nobody’s well enough to cook' : '' }; };
const sitting = g => home(g).filter(p => !asleep(g, p) && !p.shut && !p.sick);
export function cook(g) {
  const d = dinner(g); if (d.off) return null; spend(g, 'food', d.cost); g.fed = g.t; g.table = { t: g.t, due: g.t + 90, who: sitting(g).map(p => p.id) }; share(g); return g.table;
}
// It takes them an hour and a half, and nobody does anything else till it's over. Anybody who wasn't there gets a plate kept for them
export function served(g) {
  const { who } = g.table, at = home(g).filter(p => who.includes(p.id) && !p.shut), not = living(g).filter(p => !at.includes(p)), kept_ = not.length ? ` They’ve kept a plate for ${not.length > 3 ? 'everybody who wasn’t there' : sentence(not.map(p => p.name))}.` : ''; delete g.table; share(g); if (!at.length) return;
  for (const p of living(g)) p.hungry = 0; for (const p of at) p.mood = clamp((p.mood ?? 50) + 6); mark(g, 'dinner', 9, 'A proper dinner', 2); for (const a of at) for (const b of at) if (a.id < b.id) L.bond(g, a, b, 1.5);
  note(g, `${not.length ? `${sentence(at.map(p => p.name))} sat down to a proper dinner.` : at.length > 1 ? 'Everybody sat down to a proper dinner.' : `${at[0].name} had a proper dinner.`}`); L.post(g, { kind: 'news', title: 'Dinner', text: ate(g, at) + kept_, art: at.length < 5 ? 'atkitchen' : 'dinner', who: at.map(p => p.id), sound: 'good' });
}
function ate(g, at) {
  const f = [at.length > 1 ? 'two' : 'alone', ...(at.length > 4 ? ['many'] : [])]; return next(g, 'dinner', [['many', 'They pushed two tables together, and all ate at the same time for once. Nobody was in a hurry to get up.'], 'It was stew, with everything in it. There was enough for seconds.', ['two', 'They ate off plates, at a table, with the curtains shut. It took an hour and a half.'], ['two', 'It was rice, and something out of a tin, but it was hot and there was plenty of it. They sat round the table till the candle had nearly gone.']], f);
}
// Till tomorrow morning. It does them more good the longer it goes on
export const resting = g => g.off > g.t, till = g => (g.off > g.t ? day(g.off) === day(g.t) : hour(g.t) < 5) ? 'till six' : 'till six tomorrow', rest = g => { g.off = (Math.floor(g.t / DAY) + (hour(g.t) < 5 ? 0 : 1)) * DAY + 6 * H; g.eased = 0; const b = home(g).find(p => p.task === 'boil'), w = living(g), away = home(g).length < w.length; note(g, `${w.length < 2 ? `${w[0]?.name} is taking the day off` : away ? 'Everybody who’s in has got the day off' : 'Everybody’s got the day off'}.${b && w.length > 1 ? ` ${b.name}’s just keeping an eye on the water.` : ''}`); }, work = g => { delete g.off; };

/* Every hour, from lives.js */
export function hourly(g, h) {
  for (const p of living(g)) if (p.strike && g.t > p.strike) { delete p.strike; note(g, `${p.name} says ${he(p)}’ll go out again.`); }
  { const w = living(g); if (w.length && w.every(p => p.strike)) { for (const p of w) delete p.strike; note(g, `There’s nobody else to go, so ${sentence(w.map(p => p.name))} will have to go out again.`); } }
  if (resting(g) && h >= 6 && h < 23) { g.eased = Math.min(11, (g.eased || 0) + 1.3); mark(g, 'off', g.eased, 'A day off', 2.5); for (const p of home(g)) p.tired = clamp(p.tired - 2); } if (g.off && !resting(g)) delete g.off;
  if (h !== 3) return; const k = [-4.5, -2.2, .6, 1.3][level(g)], w = home(g);
  for (const a of w) for (const b of w) if (a.id < b.id) { const t = L.tie(g, a, b); if (k > 0 ? t < 40 : R(g) < .6) L.bond(g, a, b, k * (t >= 60 ? .4 : 1)); }
}
// Whoever was meant to be watching
export const dozed = g => { if (g.guard) return ''; const k = level(g), w = home(g).filter(p => p.task === 'watch'); return w.length && k < 2 && R(g) < (k ? .14 : .34) ? w[0].name : ''; };

/* What comes of it. Weights for lives.js, on top of what usually happens */
export function trouble(g, up, once) {
  const k = level(g), many = up.length, sore = [...up].sort((a, b) => a.mood - b.mood)[0], foe = sore && up.filter(q => q !== sore).sort((a, b) => L.tie(g, sore, a) - L.tie(g, sore, b))[0], sulk = up.filter(p => p.mood < 42 && !p.strike && p.hp > 40)[0], L_ = living(g).length;
  return [
    ['fight', k < 2 && many > 1 && foe && L.tie(g, sore, foe) < 40 && once('fight', (k ? 2.5 : 1.2) / T.crimes(g)) ? (k ? 2.4 : 5) * T.crimes(g) * T.rows(g) : 0, () => ({ a: sore.id, b: foe.id })],
    ['refuse', k < 2 && many > 1 && sulk && living(g).filter(p => !p.strike).length > 1 && once('refuse', k ? 3 : 1.5) ? k ? 2 : 3.5 : 0, () => ({ a: sulk.id })],
    ['walkout', !k && many > 3 && L_ > 4 && !g.promise && once('walkout', 6) ? 4 : 0, () => { const lot = [...up].sort((a, b) => a.mood - b.mood), a = lot[0], w = [a, ...lot.slice(1).sort((x, y) => L.tie(g, a, y) - L.tie(g, a, x))].slice(0, Math.min(3, Math.max(2, Math.floor(L_ / 3)))); return { ids: w.map(p => p.id) }; }]
  ];
}
// They said they'd give it two more days
export function kept(g, h) {
  const p = g.promise; if (!p || g.t < p.t || h < 7 || h > 11) return false; const all = p.ids.map(id => P(g, id)).filter(Boolean), w = all.filter(q => home(g).includes(q)); if (all.length && (!w.length || w.length < all.length && g.t < p.t + DAY)) return false;      // some of them are still out
  g.promise = null; if (!w.length) return false; const names = sentence(w.map(q => q.name)), are = w.length > 1;
  if (level(g) > 0) { for (const q of w) q.mood = clamp(q.mood + 6); L.post(g, { kind: 'news', title: are ? 'They’re staying' : `${names} is staying`, text: `${names} ${are ? 'have' : 'has'} unpacked. “It’s been better, these last couple of days,” ${are ? `says ${w[0].name}` : `${he(w[0])} says`}. “${are ? 'We’ll' : 'I’ll'} see how it goes.”`, art: 'talk', who: w.map(q => q.id), sound: 'good' }); return true; }
  const n = Math.min(Math.floor(g.stock.food * .3), w.length * 5); if (n) spend(g, 'food', n); for (const q of w) L.leave(g, q, 'gone'); mark(g, 'walk', -7, `${names} walked out`, 3);
  L.post(g, { kind: 'news', title: `${names} ${are ? 'have' : 'has'} gone`, text: `${are ? 'They' : He(w[0])} said ${are ? 'they' : he(w[0])}’d give it two days, and nothing’s changed. ${are ? 'They' : He(w[0])} left this morning.${n ? ` ${are ? 'They' : He(w[0])} took ${n} food with ${are ? 'them' : him(w[0])}.` : ''}`, art: 'leaving', who: [], sound: 'door' }); return true;
}

// What came of something that took a while (lives.js, `presently`)
export const DUE = {
  cooled(g, { a, b }) {
    const p = P(g, a), q = P(g, b); if (!p) return; delete p.cool; share(g); if (!q || !home(g).includes(p) || !home(g).includes(q)) return; const well = R(g) < .6; L.bond(g, p, q, well ? 12 : -5);
    L.post(g, { kind: 'news', title: `${p.name}’s back in`, text: well ? `${p.name} came in off the step and said sorry to ${q.name}. ${q.name} said it was all right.` : `${p.name} came in off the step and went straight ${L.upstairs(g)}. ${He(p)} and ${q.name} still aren’t speaking.`, art: well ? 'talk' : 'ajar', who: [a, b], sound: 'door' });
  }
};
export const BEGIN = {
  fight(g, _, { a, b }) {
    const p = P(g, a), q = P(g, b); p.hp = Math.max(8, p.hp - 2 - R(g) * 3); q.hp = Math.max(8, q.hp - 6 - R(g) * 6); L.bond(g, p, q, -8);
    return { title: `${p.name} and ${q.name}`, art: 'fight', who: [a, b], text: next(g, 'fight', [`${p.name} has hit ${q.name}. They were arguing about whose turn it was to fetch the water. ${q.name} is on the kitchen floor, and ${p.name} is standing over ${him(q)}.`, `${q.name} said something about ${p.name} not pulling ${his(p)} weight, and ${p.name} hit ${him(q)} in the mouth. There’s blood on both of them, and broken china all over the kitchen floor.`, `There’s a crash in the kitchen. ${p.name} has got ${q.name} up against the cooker by the collar, and ${q.name}’s nose is bleeding.`]) };
  },
  refuse(g, _, { a }) {
    const p = P(g, a); p.strike = Math.round(g.t + 2 * DAY); const f = [...(p.did?.runs ? ['been'] : []), ...(living(g).some(o => o.wound || o.hp < 45) || g.people.some(o => o.dead?.out) ? ['harm'] : [])];
    return { title: `${p.name} won’t go out`, art: 'chair', who: [a], text: next(g, 'refuse', [['been', `“I’m not going out there again,” says ${p.name}. “Send somebody else. I’ve done my share.”`], ['been harm', `${p.name} is sitting ${L.stairs(g)}, and won’t put ${his(p)} shoes on. “What’s the point? We go out, we come back, somebody’s hurt. I’m not doing it.”`], `“No,” says ${p.name}, without looking up. “I’m not going today. I’m not going tomorrow either.”`, ['!been', `“Don’t ask me to go out there,” says ${p.name}. “I can’t. I’ve been lying awake thinking about it.”`]], f) };
  },
  walkout(g, _, { ids }) {
    const w = ids.map(id => P(g, id)).filter(Boolean), names = sentence(w.map(p => p.name)); return { title: `${names} are leaving`, art: 'leaving', who: ids, text: `${names} have got their coats on, and their bags are by the door. “We’ve talked about it,” says ${w[0].name}. “This isn’t working. We’d sooner take our chances. We want our share of the food.”` };
  }
};
const DONE = [{ label: 'Carry on', act: () => '' }];
export const CHOICE = {
  fight(g, _, { a, b }) {
    const p = P(g, a), q = P(g, b); if (!p || !q) return DONE; const w = home(g).filter(o => o !== p && o !== q && !asleep(g, o) && !o.shut), r = w.filter(o => o.hp > 35).sort((x, y) => (y.skill === 'fight') - (x.skill === 'fight') || y.hp - x.hp)[0], back = L.yard(g) ? 'on the back step' : 'on the kitchen floor';
    return [
      ...(r ? [{ label: `${r.name} gets between them`, cost: `And ${he(r)} might get hit`, by: [r.id, p.id], risk: r.skill === 'fight' ? .18 : .32, beats: [`“That’s enough!” says ${r.name}.`, `${r.name} gets hold of ${p.name}’s arm, and pulls.`], act: hit => { L.bond(g, p, q, 5); if (hit) { r.hp = Math.max(6, r.hp - 8 - R(g) * 10); g.hurts = r.id; return `${r.name} got an elbow in the face for it, and there’s blood all down ${his(r)} shirt. ${p.name} stopped when ${he(p)} saw it. ${p.name} and ${q.name} are at opposite ends of the house now.`; } return `${r.name} pulled ${p.name} off ${him(q)}. ${p.name} and ${q.name} are at opposite ends of the house now, and it’s gone quiet.`; } }] : []),
      ...T.locks(g, p),
      ...(outside(g).length ? [] : [{ label: `Send ${p.name} outside to calm down`, cost: 'On the step, for an hour', by: [p.id], slow: true, beats: [`${p.name} slams the door on ${his(p)} way out.`, `From the window, they can see ${him(p)} sitting on the step.`], act: () => { p.mood = clamp(p.mood - 5); p.cool = g.t + H; share(g); L.presently(g, p.cool, 'cooled', { a: p.id, b: q.id }); return `${p.name} says ${he(p)}’ll come in when ${he(p)}’s ready.`; } }]),
      { label: 'Let them get on with it', cost: 'It might clear the air', by: [p.id, q.id], slow: true, beats: [w.length > 1 ? 'Everybody else goes into the other room and shuts the door.' : w.length ? `${w[0].name} goes into the other room and shuts the door.` : 'Neither of them’s going to stop.', 'Something heavy falls over.'], act: () => { p.hp = Math.max(6, p.hp - 5 - R(g) * 7); if (R(g) < .5) { L.bond(g, p, q, 16); q.hp = Math.max(6, q.hp - 4); return `It was over in a couple of minutes. They’re both bruised, and they’re sitting ${back} together, sharing a cigarette.`; } q.hp = Math.max(5, q.hp - 14 - R(g) * 12); q.wound = true; g.hurts = q.id; L.bond(g, p, q, -14); mark(g, 'fight', -5, `${p.name} put ${q.name} in bed`, 3); return `${q.name} hit the corner of the table going down, and needs stitches. ${p.name} keeps saying it was an accident.`; } }
    ];
  },
  refuse(g, _, { a }) {
    const p = P(g, a); if (!p) return DONE; const up = home(g).filter(o => o !== p && !asleep(g, o) && !o.shut), q = up.length ? L.closest(g, p, up) : null;
    return [
      { label: `Leave ${p.name} alone`, cost: `${He(p)} won’t go out for two days`, act: () => { p.mood = clamp(p.mood + 8); for (const o of up) if (L.tie(g, p, o) < 40) L.bond(g, p, o, -3); return `${p.name} has gone back ${L.upstairs(g)}.${up.length > 1 ? ' The others will have to do it for now, and they’re not all happy about that.' : up.length ? ` ${up[0].name} will have to do it for now.` : ''}`; } },
      ...(q ? [{ label: `${q.name} talks to ${p.name}`, cost: 'It might help', by: [q.id, p.id], slow: true, beats: [`${q.name} sits down next to ${p.name}.`, 'Neither of them says anything for a bit.'], act: () => { L.bond(g, p, q, 8); if (R(g) < (L.tie(g, p, q) >= 40 ? .82 : .5)) { delete p.strike; p.mood = clamp(p.mood + 8); return `${p.name} is putting ${his(p)} shoes on. “All right,” ${he(p)} says. “But I’m not going anywhere without somebody watching my back.”`; } p.mood = clamp(p.mood + 3); return `${p.name} was glad of the company, but ${he(p)} isn’t going anywhere. ${q.name} says to give ${him(p)} a couple of days.`; } }] : []),
      { label: `Tell ${p.name} it’s not a choice`, cost: `${He(p)}’ll go, and won’t forget it`, act: () => { delete p.strike; p.mood = clamp(p.mood - 13); for (const o of up) L.bond(g, p, o, -4); return `${up.length > 1 ? `${p.name} looked round the room for somebody to say something. Nobody did.` : up.length ? `${p.name} looked at ${up[0].name}, who didn’t say anything.` : `${p.name} didn’t say anything.`} ${He(p)}’ll go when it’s time to go.`; } }
    ];
  },
  walkout(g, _, { ids }) {
    const w = ids.map(id => P(g, id)).filter(Boolean), n = Math.min(Math.floor(g.stock.food), w.length * 4), names = sentence(w.map(p => p.name)); if (!w.length) return DONE; const go = () => { for (const p of w) L.leave(g, p, 'gone'); mark(g, 'walk', -6, `${names} left`, 3); };
    return [
      { label: 'Give them their share', cost: n ? `${n} food` : 'There’s nothing to share', act: () => { if (n) spend(g, 'food', n); go(); return { title: `${names} have gone`, text: 'They shook hands with everybody who was up, and went off up the road together. The house is a lot quieter.' }; } },
      { label: 'Ask them for two more days', cost: 'Things would have to get better', by: ids, slow: true, beats: [`${w[0].name} looks at ${w.length > 2 ? 'the others' : w[1]?.name || 'the door'}.`, 'They go into the kitchen to talk about it, and shut the door.'], act: () => { const before = g.asked2; g.asked2 = true; if (R(g) < .72) { g.promise = { t: Math.floor(g.t / DAY) * DAY + 2 * DAY + 7 * H, ids: [...ids] }; for (const p of w) p.mood = clamp(p.mood + 4); return `“Two days,” says ${w[0].name}. “If it’s still like this, we’re going.” Their bags are still by the door.`; } go(); return { title: `${names} have gone`, text: `“${before ? 'We’ve heard that before' : 'No. We’ve made our minds up'},” says ${w[0].name}. They’ve gone. They didn’t wait for the food.` }; } },
      { label: 'They can go, but the food stays', cost: 'They won’t like that', by: ids, risk: .4, beats: [`“That’s our food as well,” says ${w[0].name}.`, `${(w[1] || w[0]).name} picks up a chair.`], act: hit => { const o = home(g).filter(p => !w.includes(p) && p.hp > 20 && !p.shut && !asleep(g, p))[0]; if (hit && o) { o.hp = Math.max(5, o.hp - 16 - R(g) * 14); o.wound = true; g.hurts = o.id; const k = Math.min(Math.floor(g.stock.food), w.length * 5); if (k) spend(g, 'food', k); go(); return { title: `${names} have gone`, text: `There was a fight by the front door. ${o.name} is bleeding, and they’ve gone${k ? `. They took ${k} food` : ''}.` }; } go(); for (const p of home(g)) p.mood = clamp(p.mood - 5); return { title: `${names} have gone`, text: 'Nobody hit anybody, but it was close. They’ve gone without it.' }; } }
    ];
  }
};
