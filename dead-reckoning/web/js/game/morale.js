// How the whole house is doing. George: "Is there a general morale mechanic? I think there should be. When morale is low, people behave
// worse - have more infighting events, etc." Everybody has their own spirits (lives.js). This is all of them together: what's behind it,
// what it does to them, and what can be done about it. When it's low, friendships wear away, people hit each other, take food, won't go
// out, act on their own (nerve.js), sleep on watch, and in the end they leave together.
import { true_ } from '../place.js';
import { R, asleep, home, hour, living, member, note, sentence, spend } from './sim.js';
import { outside } from './dead.js';
import * as L from './lives.js';
import * as T from './town.js';

const H = 60, DAY = 1440, clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), COUNT = ['None', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'], count = n => COUNT[n] || String(n), P = (g, id) => { const p = member(g, id); return p && !p.dead ? p : null; };
const next = (g, key, list, f = []) => { list = true_(f, list); const n = (g.told ||= {})[key] ??= Math.floor(R(g) * list.length); g.told[key] = n + 1; return list[n % list.length]; };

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
export const dinner = g => { const n = living(g).length, cost = Math.max(2, Math.ceil(n * (T.canteen(g) ? .5 : 1))); return { cost, off: g.fed > g.t - 1.5 * DAY ? Math.floor(g.fed / DAY) === Math.floor(g.t / DAY) ? 'They’ve had one today' : 'They had one yesterday' : g.stock.food < cost + n ? 'There isn’t enough food' : !home(g).some(p => !asleep(g, p) && !p.shut) ? 'Everybody’s asleep' : '' }; };
export function cook(g) {
  const d = dinner(g); if (d.off) return null; spend(g, 'food', d.cost); g.fed = g.t; for (const p of home(g)) { p.hungry = 0; p.mood = clamp((p.mood ?? 50) + 6); } mark(g, 'dinner', 9, 'A proper dinner', 2);
  const at = home(g).filter(p => !p.shut); for (const a of at) for (const b of at) if (a.id < b.id) L.bond(g, a, b, 1.5); note(g, 'Everybody sat down to a proper dinner.');
  return next(g, 'dinner', ['They pushed two tables together, and everybody ate at the same time for once. Nobody was in a hurry to get up.', 'It was stew, with everything in it. There was enough for seconds.', 'They ate off plates, at a table, with the curtains shut. It took an hour and a half.']);
}
// Till tomorrow morning. It does them more good the longer it goes on
export const resting = g => g.off > g.t, rest = g => { g.off = (Math.floor(g.t / DAY) + (hour(g.t) < 5 ? 0 : 1)) * DAY + 6 * H; g.eased = 0; note(g, 'Everybody’s got the day off.'); }, work = g => { delete g.off; };

/* Every hour, from lives.js */
export function hourly(g, h) {
  for (const p of living(g)) if (p.strike && g.t > p.strike) { delete p.strike; note(g, `${p.name} says it’s all right, and will go out again.`); }
  if (living(g).every(p => p.strike)) for (const p of living(g)) delete p.strike;                              // there's nobody else to do it
  if (resting(g) && h >= 6 && h < 23) { g.eased = Math.min(11, (g.eased || 0) + 1.3); mark(g, 'off', g.eased, 'A day off', 2.5); for (const p of home(g)) p.tired = clamp(p.tired - 2); } if (g.off && !resting(g)) delete g.off;
  if (h !== 3) return; const k = [-4.5, -2.2, .6, 1.3][level(g)], w = home(g);
  for (const a of w) for (const b of w) if (a.id < b.id) { const t = L.tie(g, a, b); if (k > 0 ? t < 40 : R(g) < .6) L.bond(g, a, b, k * (t >= 60 ? .4 : 1)); }
}
// Whoever was meant to be watching
export const dozed = g => { const k = level(g), w = home(g).filter(p => p.task === 'watch'); return w.length && k < 2 && R(g) < (k ? .14 : .34) ? w[0].name : ''; };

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
  const p = g.promise; if (!p || g.t < p.t || h < 7 || h > 11) return false; g.promise = null; const w = p.ids.map(id => P(g, id)).filter(q => q && home(g).includes(q)); if (!w.length) return false; const names = sentence(w.map(q => q.name)), are = w.length > 1;
  if (level(g) > 0) { for (const q of w) q.mood = clamp(q.mood + 6); L.post(g, { kind: 'news', title: 'They’re staying', text: `${names} ${are ? 'have' : 'has'} unpacked. “It’s been better, these last couple of days,” says ${w[0].name}. “We’ll see how it goes.”`, art: 'talk', who: w.map(q => q.id), sound: 'good' }); return true; }
  const n = Math.min(Math.floor(g.stock.food * .3), w.length * 5); if (n) spend(g, 'food', n); for (const q of w) L.leave(g, q, 'gone'); mark(g, 'walk', -7, `${names} walked out`, 3);
  L.post(g, { kind: 'news', title: `${names} ${are ? 'have' : 'has'} gone`, text: `They said they’d give it two days, and nothing’s changed. They left before it was light.${n ? ` They took ${n} food with them.` : ''}`, art: 'leaving', who: [], sound: 'door' }); return true;
}

export const BEGIN = {
  fight(g, _, { a, b }) {
    const p = P(g, a), q = P(g, b); q.hp = Math.max(8, q.hp - 6 - R(g) * 6); L.bond(g, p, q, -8);
    return { title: `${p.name} and ${q.name}`, art: 'fight', who: [a, b], text: next(g, 'fight', [`${p.name} has hit ${q.name}. They were arguing about whose turn it was to fetch the water. ${q.name} is on the kitchen floor, and ${p.name} is standing over them.`, `${q.name} said something about ${p.name} not pulling any weight, and ${p.name} hit ${q.name} in the mouth. They’re both bleeding, and there’s broken china all over the kitchen floor.`, `There’s a crash in the kitchen. ${p.name} has got ${q.name} up against the cooker by the collar, and ${q.name}’s nose is bleeding.`]) };
  },
  refuse(g, _, { a }) {
    const p = P(g, a); p.strike = Math.round(g.t + 2 * DAY); return { title: `${p.name} won’t go out`, art: 'chair', who: [a], text: next(g, 'refuse', [`“I’m not going out there again,” says ${p.name}. “Send somebody else. I’ve done my share.”`, `${p.name} is sitting on the stairs, and won’t put any shoes on. “What’s the point? We go out, we come back, somebody’s hurt. I’m not doing it.”`, `“No,” says ${p.name}, without looking up. “I’m not going today. I’m not going tomorrow either.”`]) };
  },
  walkout(g, _, { ids }) {
    const w = ids.map(id => P(g, id)).filter(Boolean), names = sentence(w.map(p => p.name)); return { title: `${names} are leaving`, art: 'leaving', who: ids, text: `${names} have got their coats on, and their bags are by the door. “We’ve talked about it,” says ${w[0].name}. “This isn’t working. We’d sooner take our chances. We want our share of the food.”` };
  }
};
const DONE = [{ label: 'Carry on', act: () => '' }];
export const CHOICE = {
  fight(g, _, { a, b }) {
    const p = P(g, a), q = P(g, b); if (!p || !q) return DONE; const r = home(g).filter(o => o !== p && o !== q && !asleep(g, o) && !o.shut && o.hp > 35).sort((x, y) => (y.skill === 'fight') - (x.skill === 'fight') || y.hp - x.hp)[0];
    return [
      ...(r ? [{ label: `${r.name} gets between them`, cost: 'And might get hit', by: [r.id, p.id], risk: r.skill === 'fight' ? .18 : .32, beats: [`“That’s enough!” says ${r.name}.`, `${r.name} gets hold of ${p.name}’s arm, and pulls.`], act: hit => { L.bond(g, p, q, 5); if (hit) { r.hp = Math.max(6, r.hp - 8 - R(g) * 10); g.hurts = r.id; return `${r.name} got an elbow in the face for it, and there’s blood all down that shirt. ${p.name} stopped when the blood started. They’re at opposite ends of the house now.`; } return `${r.name} pulled ${p.name} off. They’re at opposite ends of the house now, and it’s gone quiet.`; } }] : []),
      ...T.locks(g, p),
      { label: `Send ${p.name} outside to calm down`, cost: 'On the step, for an hour', by: [p.id], slow: true, beats: [`${p.name} slams the door on the way out.`, `From the window, they can see ${p.name} sitting on the step.`], act: () => { p.mood = clamp(p.mood - 5); if (R(g) < .6) { L.bond(g, p, q, 12); return `${p.name} came back in after an hour, and said sorry to ${q.name}. ${q.name} said it was all right.`; } L.bond(g, p, q, -5); return `${p.name} came back in after an hour and went straight upstairs. They still aren’t speaking.`; } },
      { label: 'Let them get on with it', cost: 'It might clear the air', by: [p.id, q.id], slow: true, beats: ['Everybody else goes into the other room and shuts the door.', 'Something heavy falls over.'], act: () => { p.hp = Math.max(6, p.hp - 5 - R(g) * 7); if (R(g) < .5) { L.bond(g, p, q, 16); q.hp = Math.max(6, q.hp - 4); return `It was over in a couple of minutes. They’re both bruised, and they’re sitting on the back step together, sharing a cigarette.`; } q.hp = Math.max(5, q.hp - 14 - R(g) * 12); q.wound = true; g.hurts = q.id; L.bond(g, p, q, -14); mark(g, 'fight', -5, `${p.name} put ${q.name} in bed`, 3); return `${q.name} hit the corner of the table going down, and needs stitches. ${p.name} keeps saying it was an accident.`; } }
    ];
  },
  refuse(g, _, { a }) {
    const p = P(g, a); if (!p) return DONE; const up = home(g).filter(o => o !== p && !asleep(g, o) && !o.shut), q = up.length ? L.closest(g, p, up) : null;
    return [
      { label: `Leave ${p.name} alone`, cost: 'Won’t go out for two days', act: () => { p.mood = clamp(p.mood + 8); for (const o of up) if (L.tie(g, p, o) < 40) L.bond(g, p, o, -3); return `${p.name} has gone back upstairs. ${up.length ? `The others will have to do it for now, and they’re not all happy about that.` : ''}`.trim(); } },
      ...(q ? [{ label: `${q.name} talks to ${p.name}`, cost: 'It might help', by: [q.id, p.id], slow: true, beats: [`${q.name} sits down on the stairs next to ${p.name}.`, 'They’re there for a long time.'], act: () => { L.bond(g, p, q, 8); if (R(g) < (L.tie(g, p, q) >= 40 ? .82 : .5)) { delete p.strike; p.mood = clamp(p.mood + 8); return `${p.name} is putting some shoes on. “All right,” says ${p.name}. “But not with nobody watching my back.”`; } p.mood = clamp(p.mood + 3); return `${p.name} was glad of the company, but isn’t going anywhere. ${q.name} says to give it a couple of days.`; } }] : []),
      { label: `Tell ${p.name} it’s not a choice`, cost: `${p.name} will go, and won’t forget it`, act: () => { delete p.strike; p.mood = clamp(p.mood - 13); for (const o of up) L.bond(g, p, o, -4); return `${p.name} looked round the room for somebody to say something. Nobody did. ${p.name} will go when it’s time to go.`; } }
    ];
  },
  walkout(g, _, { ids }) {
    const w = ids.map(id => P(g, id)).filter(Boolean), n = Math.min(Math.floor(g.stock.food), w.length * 4), names = sentence(w.map(p => p.name)); if (!w.length) return DONE; const go = () => { for (const p of w) L.leave(g, p, 'gone'); mark(g, 'walk', -6, `${names} left`, 3); };
    return [
      { label: 'Give them their share', cost: n ? `${n} food` : 'There’s nothing to share', act: () => { if (n) spend(g, 'food', n); go(); return { title: `${names} have gone`, text: `They shook hands with everybody at the door, and went off up the road together. The house is a lot quieter.` }; } },
      { label: 'Ask them for two more days', cost: 'Things would have to get better', by: ids, slow: true, beats: [`${w[0].name} looks at the others.`, 'They go into the kitchen to talk about it, and shut the door.'], act: () => { if (R(g) < .72) { g.promise = { t: Math.floor(g.t / DAY) * DAY + 2 * DAY + 7 * H, ids: [...ids] }; for (const p of w) p.mood = clamp(p.mood + 4); return `“Two days,” says ${w[0].name}. “If it’s still like this, we’re going.” Their bags are still by the door.`; } go(); return `“We’ve heard that before,” says ${w[0].name}. They’ve gone. They didn’t wait for the food.`; } },
      { label: 'They can go, but the food stays', cost: 'They won’t like that', by: ids, risk: .4, beats: [`“That’s our food as well,” says ${w[0].name}.`, 'Somebody picks up a chair.'], act: hit => { const o = home(g).filter(p => !w.includes(p) && p.hp > 20)[0]; if (hit && o) { o.hp = Math.max(5, o.hp - 16 - R(g) * 14); o.wound = true; g.hurts = o.id; const k = Math.min(Math.floor(g.stock.food), w.length * 5); if (k) spend(g, 'food', k); go(); return `There was a fight in the hall. ${o.name} is bleeding, and they’ve gone${k ? ` with ${k} food` : ''}.`; } go(); for (const p of home(g)) p.mood = clamp(p.mood - 5); return `Nobody hit anybody, but it was close. They’ve gone without it. Nobody left in the house is proud of that.`; } }
    ];
  }
};
