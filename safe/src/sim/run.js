// A run: nights of calls with a boss at the end of each lot, a map of the city, and whoever is still alive. State is one plain object, saved after every step.
import { PLACES } from '../data/places.js'; import { DISTRICTS, MISSIONS, REWARDS, LIGHTS } from '../data/districts.js'; import { PHASES } from '../data/phases.js';
import { KIT, TIERS, ODDS, PAYS, RARE, WOUNDS, RANKS, rankOf, brings } from '../data/kit.js'; import { HOUSE } from '../data/house.js'; import { SKILLS } from '../data/skills.js'; import { open, away, bondMods, bondPowers, pull, fresh } from './house.js';
import { SQUAD } from '../data/units.js'; import { WORDS } from '../data/chatter.js';
import { WEAPONS } from '../data/weapons.js';
import { T } from '../data/tuning.js';
import { dice, makeLevel } from './mapgen.js';
import { Fight } from './fight.js';

export { rankOf };
const CHOICES = RANKS.filter(r => r.choice);
const sum = (...m) => { const o = {}; for (const a of m) for (const k in a) o[k] = (o[k] || 0) + a[k]; return o; };

export class Run {
  constructor(state) {
    this.s = state; if (state.phase === undefined) { state.phase = 0; state.beaten = []; state.due = state.offers?.[0]?.kind === 'last' || state.job?.kind === 'last' ? state.night : Math.max(PHASES[0].nights, state.night) + 1; }   // a run from before there were phases: the nest is next
  }
  // which lot of nights this is, whether tonight is the boss at the end of it, and how many nights there are to go if not
  get phase() { return PHASES[Math.min(this.s.phase, PHASES.length - 1)]; }
  get boss() { return this.s.night >= this.s.due ? this.phase : null; }
  get left() { return Math.max(0, this.s.due - this.s.night); }
  // what everybody is counting down to, in words. knows: the ones you've come up against before, in any run
  get soon() { const P = this.phase, n = this.left; return { name: P.first && !this.s.knows?.includes(P.id) ? P.first : P.soon, when: n > 1 ? `in ${n} nights` : n ? 'tomorrow night' : 'tonight' }; }
  // o, from Grub: first: who has to be there, more: how many extra, fights: what they've already been through, undos: turns she can take back, gifts: how many things she kept, rare: some of them may be out of the nest, craft: how much better the workshop is, known: what the Lab found out last time
  static begin(seed, o = {}) {
    const s = { v: 1, seed: seed >>> 0 || 1, step: 0, night: 1, stage: 'map', roster: [], waiting: [], stash: [], lights: Object.fromEntries(Object.keys(DISTRICTS).map(d => [d, LIGHTS])), offers: [], job: null, going: [], result: null, finds: null, picks: 0, over: null, log: [], kills: 0, saved: 0, undos: o.undos || 0, craft: o.craft || 0, gifts: null, phase: 0, due: PHASES[0].nights + 1, beaten: [] }, R = new Run(s), r = R.dice();
    // four of the eight, or up to six if she can manage it. The others join later, in this order
    const want = o.first || [], all = [...want, ...r.mix(Object.keys(SQUAD)).filter(k => !want.includes(k))], first = all.slice(0, T.roster + (o.more || 0)); for (const d of r.mix(Object.keys(DISTRICTS)).slice(0, T.worn)) s.lights[d]--; for (const k of Object.keys(SQUAD)) if (first.includes(k)) R.join(k); for (const p of s.roster) if (o.close?.includes(p.kind)) p.bond = { lv: 1, n: 0 }; s.waiting = all.slice(first.length); for (const p of s.roster) p.fights = o.fights || 0; R.dawn(); if (o.known?.length) { s.house = { ...fresh(), known: [...o.known] }; s.kept = [...o.known]; }
    if (o.gifts) { s.gifts = o.rare ? r.mix(RARE).slice(0, 2) : []; while (s.gifts.length < 2 + o.gifts) s.gifts.push(pull(r, ODDS[o.gifts], s.gifts)); s.gifts.sort((a, b) => KIT[b].tier - KIT[a].tier); s.picks = o.gifts; } return R;
  }
  dice() { return dice(this.s.seed * 131 + ++this.s.step * 7919); }
  join(kind) { const p = { kind, state: 'ok', kit: [], wounds: [], fights: 0, kills: 0, falls: 0, saved: 0, since: this.s.night }; this.s.roster.push(p); return p; }
  who(kind) { return this.s.roster.find(p => p.kind === kind); }
  get alive() { return this.s.roster.filter(p => p.state === 'ok'); }
  // the districts with no lights on, and what each of them is costing
  get out() { return Object.keys(DISTRICTS).filter(d => this.s.lights[d] <= 0); }
  get dark() { return this.out.length; }
  get lost() { return this.out.map(d => DISTRICTS[d].lost); }
  mods(p) { return sum(rankOf(p).mod, bondMods(p), p.rested ? HOUSE.rested : {}, ...p.kit.map(k => KIT[k].mod || {}), ...p.wounds.map(w => WOUNDS[w.id].mod), ...this.lost.map(l => l.mod || {})); }
  maxHp(p) { return Math.max(1, SQUAD[p.kind].hp + (this.mods(p).hp || 0)); }
  // Anybody who's got to a rank with a choice in it and hasn't made it yet, the earliest first. pair: the two they can choose from, and rank: what for
  get choices() { return this.alive.flatMap(p => CHOICES.map((r, n) => RANKS.indexOf(rankOf(p)) >= RANKS.indexOf(r) && !SKILLS[p.kind][n].some(k => p.skills?.includes(k.id)) && { kind: p.kind, rank: r.name, n, pair: SKILLS[p.kind][n] }).filter(Boolean)); }
  // and which one it is. It's for good: there's no going back and having the other
  learn(kind, id) { const c = this.choices.find(c => c.kind === kind && c.pair.some(k => k.id === id)); if (!c) return false; (this.who(kind).skills ||= []).push(id); return true; }
  // the numbers as they'll be on the street, for the file on the screen
  sheet(p) { const d = SQUAD[p.kind], m = this.mods(p); return { hp: this.maxHp(p), move: d.move + (m.move || 0), aim: d.aim + (m.aim || 0), ammo: WEAPONS[d.weapon].ammo + (m.ammo || 0) }; }

  // ---- what has been reported tonight ----
  dawn() {
    const s = this.s, r = this.dice(); s.stage = 'map'; s.job = null; s.going = []; s.result = null; s.finds = null;
    const B = this.boss; if (B) { s.offers = [{ seed: r.n(1e9) + 1, kind: B.kind, district: B.district, night: s.night, threat: B.threat, dark: this.dark, reward: B.prize || null }]; return; }
    const kinds = r.mix(['clutch', 'rescue', 'hold', 'relight']), places = r.mix(Object.keys(DISTRICTS)).sort((a, b) => (s.lights[a] <= 0) - (s.lights[b] <= 0)), hurt = this.alive.reduce((n, p) => n + p.wounds.length, 0);
    // One of the others puts a flare up. It doesn't happen often: never on the first night, and not for a few nights after the last time, whether you went or not. When there are less than four of you it always does, but never two nights running
    const since = s.night - (s.called || -9), short = this.alive.length < T.roster, flare = s.waiting.length && s.night > 1 && (short ? since > 1 : since > T.flareGap && r() < T.flareOdds), wants = r.mix(['kit', hurt > 1 ? 'medic' : 'kit', flare ? 'recruit' : hurt ? 'medic' : 'kit']);
    const threats = s.night === 1 ? [1, 1, 2] : [1, 2, 3]; wants.sort((a, b) => (a !== 'kit') - (b !== 'kit') || r() - 0.5); if (r() < 0.4) wants.reverse();   // the best pay is usually, but not always, for the worst street
    s.offers = [0, 1, 2].map(n => ({ seed: r.n(1e9) + 1, kind: kinds[n], district: places[n], night: s.night, threat: threats[n], dark: this.dark, reward: wants[n], ...(wants[n] === 'recruit' && { kind: 'join', who: s.waiting[0] }) })); if (flare) s.called = s.night;
    // somewhere that has gone dark can always be turned back on
    const out = Object.keys(DISTRICTS).filter(d => s.lights[d] <= 0 && !s.offers.some(o => o.district === d)); if (out.length && r() < T.relight) { const o = s.offers.find(o => o.kind === 'relight') || s.offers.filter(o => o.kind !== 'join').at(-1); o.kind = 'relight'; o.district = r.of(out); const seen = new Set(); for (const q of s.offers) { if (seen.has(q.kind)) q.kind = kinds.find(k => !s.offers.some(o => o.kind === k)); seen.add(q.kind); } }
    // and most of them aren't on a street at all. Never the same sort of place twice in a night, or anywhere you've just been
    for (const o of s.offers) { const near = Object.keys(PLACES).filter(p => PLACES[p].in[o.district] && !s.offers.some(q => q.place === p) && !(s.been || []).slice(-3).includes(p)), w = near.map(p => PLACES[p].in[o.district]); if (!near.length || r() > T.elsewhere) continue; let k = r() * w.reduce((a, b) => a + b, 0), n = 0; while ((k -= w[n]) > 0) n++; o.place = near[n]; }
    // the best thing you could come home with. Worse streets pay better
    for (const o of s.offers) if (o.reward === 'kit') o.tier = this.pays(o, r);
  }
  pays(o, r) { const row = PAYS[Math.min(PAYS.length - 1, o.threat - 1 + (this.s.phase > 0 ? 1 : 0))]; let k = r() * 100, t = 1; while (t < row.length && (k -= row[t - 1]) >= 0) t++; return t; }
  choose(n) { const s = this.s; if (s.stage !== 'map' || !s.offers[n]) return false; s.job = s.offers[n]; s.stage = 'ready'; const fit = [...this.alive].sort((a, b) => a.wounds.length - b.wounds.length); s.going = fit.slice(0, T.roster).map(p => p.kind); return true; }
  back() { if (this.s.stage === 'ready') { this.s.stage = 'map'; this.s.job = null; } }
  toggle(kind) { const s = this.s, p = this.who(kind); if (!p || p.state !== 'ok') return false; if (s.going.includes(kind)) { if (s.going.length < 2) return false; s.going = s.going.filter(k => k !== kind); } else { if (s.going.length >= T.roster) return false; s.going.push(kind); } return true; }
  // give somebody a thing from the stash (or take one back, with id null)
  equip(kind, slot, id) { const p = this.who(kind), s = this.s; if (!p || p.state !== 'ok') return false; if (id && !s.stash.includes(id)) return false; const was = p.kit[slot]; if (id) s.stash.splice(s.stash.indexOf(id), 1); if (was) s.stash.push(was); p.kit.splice(slot, was ? 1 : 0, ...(id ? [id] : [])); p.kit = p.kit.slice(0, T.carry); return true; }

  // what there is to talk about on the way there: who's gone, who's new, who's hurt
  news() { const s = this.s; return { gone: s.roster.filter(p => p.state === 'dead' && p.died && p.died.night < s.night).map(p => p.kind), fresh: this.alive.filter(p => p.found ? p.fights < 2 : p.since > 1 && !p.fights).map(p => p.kind), sore: this.alive.filter(p => p.wounds.length).map(p => p.kind), out: this.out }; }
  level() { return makeLevel(this.s.job); }
  // everybody starts a fight with all their health: only injuries last from one to the next
  fighters() { return this.s.going.map(k => { const p = this.who(k); return { kind: k, mod: this.mods(p), extra: [...p.kit.map(i => KIT[i].power).filter(Boolean), ...bondPowers(p)], skills: [...(p.skills || [])] }; }); }
  start() { this.s.stage = 'fight'; (this.s.been ||= []).push(this.s.job.place || 'street'); return Fight.begin(this.level(), this.s.job.seed ^ 0x5bd1e995, this.fighters(), { known: this.s.house?.known }); }

  // ---- afterwards ----
  finish(F) {
    const s = this.s, r = this.dice(), win = F.s.over === 'win', job = s.job, B = PHASES.find(p => p.kind === job.kind), street = F.level.name, res = { how: F.s.over, kind: job.kind, district: job.district, street, night: s.night, people: [], saved: F.s.stats.saved, lost: F.s.stats.lost, kills: F.s.stats.kills, turns: F.s.turn, lights: [], back: [], reward: win ? job.reward : null, joined: null, who: job.who || null, boss: B?.id || null };
    s.slain ||= {}; for (const u of F.s.units) if (u.side === 'moth' && u.state === 'dead') s.slain[u.kind] = (s.slain[u.kind] || 0) + 1;
    for (const u of F.squad) {
      // whoever we went out for: they're one of us now, or they're dead, or they're still out there
      if (u.id === F.s.call) { const dead = u.state === 'dead'; if (!dead && !win) continue; s.waiting = s.waiting.filter(k => k !== u.kind); this.join(u.kind).found = true; if (!dead) res.joined = u.kind; }
      const p = this.who(u.kind), was = rankOf(p).name; if (u.stayed && p.bond) p.bond.spent = true; const o = { kind: u.kind, kills: u.kills, dead: u.state === 'dead' }; res.people.push(o); p.kills += u.kills;
      if (o.dead) { p.state = 'dead'; p.died = { night: s.night, street, left: !!u.left }; if (win && !u.left) { s.stash.push(...p.kit); res.back.push(...p.kit); } p.kit = []; continue; }
      p.rested = false; p.fights++; if (rankOf(p).name !== was) { o.rank = rankOf(p).name; o.gives = brings(rankOf(p)); }
      if (u.fell) { p.falls++; const w = r.of(Object.keys(WOUNDS).filter(k => !p.wounds.some(x => x.id === k)).concat(p.wounds.length > 2 ? ['ribs'] : [])); if (w && !p.wounds.some(x => x.id === w)) { p.wounds.push({ id: w, nights: T.woundNights }); o.wound = w; } }
    }
    s.kills += res.kills; s.saved += res.saved;
    const light = (d, by) => { const a = s.lights[d]; s.lights[d] = Math.max(0, Math.min(LIGHTS, a + by)); if (s.lights[d] !== a) res.lights.push([d, a, s.lights[d]]); };
    if (B) { if (win) for (const d of Object.keys(s.lights)) light(d, 1); }
    else { light(job.district, win ? (job.kind === 'relight' ? 2 : 1) : -1); for (const o of s.offers) if (o !== job && o.seed !== job.seed) light(o.district, -1); }
    s.log.push({ night: s.night, kind: job.kind, district: job.district, street, how: res.how, dead: res.people.filter(p => p.dead).map(p => p.kind) });
    if (win && job.reward === 'recruit' && !job.who && s.waiting.length) { res.joined = s.waiting.shift(); this.join(res.joined); }
    if (win && job.reward === 'medic') for (const p of this.alive) p.wounds = [];
    const have = [...s.stash, ...this.alive.flatMap(p => p.kit)]; if (win && job.reward === 'rare') { s.finds = r.mix(RARE.filter(k => !have.includes(k))).slice(0, 3); s.picks = 1; if (!s.finds.length) s.finds = null; }
    if (win && job.reward === 'kit') {   // one as good as it said, and the rest the same or a tier or two worse
      const top = job.tier || this.pays(job, r), l = s.finds = []; for (let n = 0; n < (job.threat === 3 ? 4 : 3); n++) { const id = pull(r, [1, 2, 3].map(t => n ? t === top ? 45 : t === top - 1 ? 40 : t < top ? 15 : 0 : t === top ? 1 : 0), [...have, ...l]); if (id) l.push(id); }
      l.sort((a, b) => KIT[b].tier - KIT[a].tier); s.picks = Math.min(l.length, job.threat === 3 ? 2 : 1); if (!l.length) s.finds = null;
    }
    s.result = res; s.stage = 'after';
    // a boss has to be beaten: anything else is the end of the run. Beating the last one there is wins it
    if (B && win) { s.beaten.push(B.id); if (++s.phase >= PHASES.length) s.over = 'win'; else s.due = s.night + PHASES[s.phase].nights + 1; } else if (B || !this.alive.length) s.over = 'lose';
    if (s.over) { s.finds = null; } return res;
  }
  take(id) { const s = this.s; if (!s.finds?.includes(id)) return false; s.stash.push(id); s.finds = --s.picks > 0 ? s.finds.filter(k => k !== id) : null; return true; }
  gift(id) { const s = this.s; if (!s.gifts?.includes(id)) return false; s.stash.push(id); s.gifts = --s.picks > 0 ? s.gifts.filter(k => k !== id) : null; return true; }
  // a job went wrong and there are some of you left: go on with them, or call it a night for good
  get canStop() { const s = this.s; return s.stage === 'after' && !s.over && s.result?.how !== 'win' && this.alive.length > 0; }
  stop() { if (!this.canStop) return false; this.s.over = 'lose'; this.s.quit = true; this.s.finds = null; return true; }
  // sleep on it
  next() {
    const s = this.s; if (s.over) return false; const out = s.going; away(this, out); for (const p of this.alive) { const off = !out.includes(p.kind) && p.since <= s.night && s.result?.joined !== p.kind; p.wounds = p.wounds.map(w => ({ ...w, nights: w.nights - (off ? 2 : 1) })).filter(w => w.nights > 0); }
    s.night++; this.dawn(); return true;
  }
  // a day in the House, until the siren goes. Then it's the map, and who goes
  home() { if (this.s.over) return false; open(this); return true; }
  siren() { if (this.s.stage !== 'house') return false; this.s.stage = 'map'; return true; }
  ledger() { const s = this.s; return { won: s.over === 'win', ...(s.quit && { quit: true }), night: s.night, kills: s.kills, slain: { ...s.slain }, saved: s.saved, dark: this.dark, bosses: [...s.beaten], known: [...s.house?.known || []], at: s.over === 'lose' ? s.result?.boss || null : null, people: s.roster.map(p => ({ kind: p.kind, dead: p.state === 'dead', night: p.died?.night, street: p.died?.street, kills: p.kills })) }; }
}
export const describe = job => {
  const M = MISSIONS[job.kind], P = job.who && SQUAD[job.who], w = P && WORDS[P.name], fill = s => !P ? s : s.replaceAll('{who}', P.name).replaceAll('{he}', w[0]).replaceAll('{him}', w[1]).replaceAll('{his}', w[2]).replaceAll('{He}', w[0].replace(/^./, c => c.toUpperCase()));
  return { ...M, name: fill(M.name), brief: fill(M.brief), where: DISTRICTS[job.district].name, reward: P ? { name: 'Somebody new', win: `${P.name} joins you`, text: fill(`${P.role}. Once somebody gets to {him}, {he} fights with you. Get {him} home and {he} stays.`) } : job.reward && { ...REWARDS[job.reward], ...(job.tier && { name: `${TIERS[job.tier].name} equipment`, short: TIERS[job.tier].name, color: TIERS[job.tier].color }) } };
};
