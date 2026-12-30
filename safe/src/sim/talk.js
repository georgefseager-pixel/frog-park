// Who says something, and when. It reads the events an order gave back, and puts people's words in among them.
// The words are in data/chatter.js. Nothing here changes the fight, so it uses its own dice.
import { CHATTER, WORDS, MURMUR } from '../data/chatter.js';
import { SQUAD, MOTHS } from '../data/units.js';

const KIND = Object.fromEntries(Object.entries(SQUAD).map(([k, d]) => [d.name, k])), nameOf = k => SQUAD[k].name, WHO = new RegExp(`^(${Object.keys(KIND).join('|')}|Boss|them): `);
const ANT = Object.fromEntries(Object.entries(MOTHS).map(([k, d]) => [k, d.name.toLowerCase()]));   // what they're called in the brackets
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
// "[atlas, to Rae] Boss: Look out." becomes { need: ['atlas', 'to rabbit'], lines: [{ who: 'you', text }] }. who: undefined is whoever the list belongs to
export function read(entry) {
  const need = [], lines = [].concat(entry).map((s, n) => {
    const b = !n && /^\[(.+?)\]\s*/.exec(s); if (b) { need.push(...b[1].split(',').map(t => { const [w, who] = t.trim().split(' '); return who ? `${w} ${KIND[who] || who}` : w; })); s = s.slice(b[0].length); }
    const m = WHO.exec(s); return m ? { who: m[1] === 'Boss' ? 'you' : m[1] === 'them' ? 'them' : KIND[m[1]], text: s.slice(m[0].length) } : { who: undefined, text: s };
  });
  return { need, lines, id: hash(lines[0].text + lines.length) };
}
const BOOK = {}; for (const [key, v] of Object.entries(CHATTER)) BOOK[key] = Array.isArray(v) ? { all: v.map(read) } : Object.fromEntries(Object.entries(v).map(([n, l]) => [KIND[n] || n, l.map(read)]));
export { BOOK };

const near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const QUIET_SAYS = new Set(['kill', 'miss', 'hurt', 'mate_down', 'mate_dead', 'rescue', 'carry', 'stray']);   // worked out from what happened instead
const OFTEN = new Set(['acid', 'acid_miss', 'rustle', 'found', 'vanish', 'wind', 'scream_miss']);   // these can happen every turn. Always worth mentioning once
export class Talk {
  // heard: what's been said lately, so it isn't said again. info: gone, fresh and sore are lists of people, and known is whether you've found out who the Moth is. lesson: only what's happening, no small talk
  constructor(F, { heard = [], info = {}, lesson = false, rand = Math.random, keep } = {}) {
    Object.assign(this, { F, heard, info, lesson, rand, keep, once: new Set(), idle: 0, badAt: -9, order: 0, last: -9 }); this.u = new Map(); for (const u of F.s.units) this.meet(u); this.saved = F.s.stats.saved;
  }
  meet(u) { const m = { id: u.id, kind: u.kind, side: u.side, state: u.state, hp: u.hp, max: u.max, x: u.x, z: u.z, kills: u.kills || 0, row: 0, alone: u.alone }; this.u.set(u.id, m); return m; }
  get squad() { return [...this.u.values()].filter(u => u.side === 'squad' && !u.alone); }   // whoever's cut off is only on the end of the radio
  get caller() { return this.u.get(this.F.s.call); }
  get up() { return this.squad.filter(u => u.state === 'ok'); }
  get place() { const F = this.F, n = F.level.job?.night || 1; return [F.kind, F.level.place || 'street', F.level.weather === 'in' ? 'inside' : F.level.weather, n <= 2 ? 'early' : n >= 6 ? 'late' : '', this.info.known ? 'known' : '', ...(this.info.gone || []).map(k => 'gone ' + k), ...(this.info.fresh || []).map(k => 'new ' + k), ...(this.info.sore || []).map(k => 'sore ' + k), ...(this.info.out?.length ? ['dark', ...this.info.out.map(d => 'dark ' + d)] : []), ...this.up.map(u => 'with ' + u.kind)]; }

  // ---- finding the words ----
  find(key, { by, them, tags = [], need } = {}) {
    const up = new Map(this.up.map(u => [u.kind, u])), have = new Set([...this.place, ...tags].filter(Boolean)), set = BOOK[key]; if (!set) return null; if (by) have.add('by ' + by.kind); if (them?.side === 'squad') have.add('to ' + them.kind);
    const mine = set.all || [...(set[by?.kind] || []), ...(set.any || [])], can = who => who === 'you' || (who === undefined ? by && (by.state === 'ok' || key === 'down') : who === 'them' ? them?.side === 'squad' && them.state === 'ok' && them !== by : up.has(who) && !(key === 'bleed' && up.get(who) === them));
    let fit = mine.filter(e => e.need.every(t => t[0] === '!' ? !have.has(t.slice(1)) : have.has(t)) && (!need || e.need.includes(need)) && e.lines.every(l => can(l.who) && !(l.text.includes('{') && !them && !by))); if (!fit.length) return null;
    if (key === 'crit' && fit.length > 1) { const at = e => this.heard.indexOf(e.id), was = Math.max(...fit.map(at)); if (was >= 0) fit = fit.filter(e => at(e) !== was); }   // a recording's the same every time, so never the one they said last
    const w = fit.map(e => { const h = this.heard.indexOf(e.id), fresh = h < 0 ? 1 : 0.002 + 0.12 * (1 - h / this.heard.length) ** 3; return fresh * (1 + e.need.reduce((s, t) => s + (/^(new|sore)/.test(t) ? 9 : /^gone/.test(t) ? 3 : 1.4), 0) + 0.5 * (e.lines.length - 1)); }); let r = this.rand() * w.reduce((a, b) => a + b, 0), k = 0; while (k < fit.length - 1 && (r -= w[k]) > 0) k++;
    const e = fit[k], other = them?.side === 'squad' ? them : by, p = other && WORDS[nameOf(other.kind)], fill = s => !p ? s : s.replace(/\{(who|he|him|his|He|His)\}/g, (_, q) => { const w = q === 'who' ? nameOf(other.kind) : p[{ he: 0, him: 1, his: 2 }[q.toLowerCase()]]; return q[0] === 'H' ? w[0].toUpperCase() + w.slice(1) : w; }).replace(/^./, c => c.toUpperCase());
    return { id: e.id, need: e.need, lines: e.lines.map(l => { const u = l.who === 'you' ? null : l.who === undefined ? by : l.who === 'them' ? them : up.get(l.who); return { who: u ? u.kind : 'you', id: u ? u.id : null, text: fill(l.text) }; }) };
  }
  said(id) { const h = this.heard; const k = h.indexOf(id); if (k >= 0) h.splice(k, 1); h.push(id); if (h.length > 320) h.shift(); this.keep?.(h); }

  // ---- before the first order ----
  open() { const c = this.caller, g = c?.alone ? this.find('called', { by: c }) : this.find('open', { need: ['last', 'beast'].includes(this.F.kind) && this.rand() < 0.8 ? this.F.kind : undefined }); return g && { t: 'talk', key: 'open', pri: 2, ...g }; }

  // ---- the Moth, trying to say something ----
  // One at a time. The first thing it ever says is only a noise, or as near to a word as it has been hurt. The first of each kind always comes, and after that only now and then. What it says is only for show, and so is when
  murmur(e, n, cue) {
    const M = this.mur ||= { got: {}, used: new Set(), at: -1, looks: 0 }, m = this.F.unit(e.id), hurt = m.hp <= m.max / 3 ? 'word' : m.hp <= m.max * 2 / 3 ? 'nearly' : 'noise'; if (e.t === 'watch' && !M.looks++ && this.F.s.turn < 4) return; if (M.at === this.order) return;
    const who = e.t === 'watch' ? e.who.map(i => this.u.get(i)) : [this.u.get(e.to)], frog = hurt !== 'noise' && who.find(u => u?.kind === 'frog'), fresh = !Object.keys(M.got).length, kind = fresh ? hurt : e.t === 'lost' ? 'where' : e.t === 'stuck' ? 'stuck' : frog && !M.got.ff ? 'ff' : hurt, first = !M.got[kind]; if (!first && this.rand() > 0.35) return;
    M.at = this.order; M.got[kind] = (M.got[kind] || 0) + 1; const them = e.t === 'stuck' ? null : frog || who[0]; cue(e.t === 'watch' ? n - 1 : n, 'murmur', 3, 1, { them, tags: [kind], need: ['where', 'stuck', 'ff'].includes(kind) ? kind : undefined, mute: !first && this.rand() < 0.5, hold: true, says: { t: 'murmur', id: e.id, to: them?.id, how: kind, text: this.mutter(kind) } });   // before it settles on somebody, while it's still making up its mind
  }
  mutter(kind) { const M = this.mur ||= { got: {}, used: new Set(), at: -1, looks: 0 }, all = MURMUR[kind], left = all.filter(t => !M.used.has(t)), t = (left.length ? left : all)[Math.floor(this.rand() * (left.length || all.length))]; M.used.add(t); return t; }

  // ---- after every order ----
  weave(ev) {
    const F = this.F, told = this.lesson || F.level.doom, cues = [], cue = (at, key, pri, p, o = {}) => cues.push({ at, key, pri, p, ...o }), U = id => id === undefined || id === null ? undefined : this.u.get(id) || (F.unit(id) && this.meet(F.unit(id)));   // lessons bring people in by hand, so there can be somebody it hasn't met
    let shot = null, reveal = [], to = null, dead = null, theirs = false, kills = [], fell = false; this.order++;
    ev.forEach((e, n) => {
      const t = e.t, a = U(e.id);
      if (t === 'spawn') { const u = F.unit(e.id); if (u) this.meet({ ...u, x: e.x, z: e.z, state: 'ok', hp: u.max }); }
      else if (t === 'move' && a) [a.x, a.z] = e.path.at(-1); else if (t === 'leap') [a.x, a.z] = e.to;
      else if (t === 'shot' || t === 'bite') {
        shot = e; const by = U(e.from), on = U(e.to); if (by?.side === 'squad') { if (e.hit) by.row = 0; else { by.row++; const tags = [e.p >= 80 && 'sure', by.row > 1 && 'again', near(by, on) >= 9 && 'far', near(by, on) < 2.5 && 'near'].filter(Boolean); if (!e.more) cue(n, 'miss', tags.includes('sure') || tags.includes('again') ? 2 : 1, tags[0] === 'sure' || tags.includes('again') ? 0.8 : 0.4, { by, tags }); } if (t === 'shot' && F.unit(e.from)?.ammo === 0) cue(n, 'empty', 0, 0.4, { by }); }
        else if (on?.side === 'squad' && !e.hit) cue(n, 'dodged', 0, 0.25, { by: on });
      } else if (t === 'cut') { shot = { ...e, cut: true }; if (!e.guard) cue(n, 'lunge', 1, 0.45, { by: U(e.from) }); }
      else if (t === 'burst' || t === 'acid') shot = { from: e.id }; else if (t === 'shove') cue(n, 'shove', 2, 0.7, { by: a }); else if (['arc', 'thump', 'frag', 'mineGo'].includes(t)) { shot = null; if (t === 'thump') cue(n, 'thump', 1, 0.6, { by: a }); }
      else if (t === 'hurt' && a) { a.hp = e.hp; if (a.side === 'squad' && e.hp > 0) { const tags = [e.dmg >= 4 && 'big', e.hp <= a.max / 3 && 'low', ANT[U(shot?.from)?.kind]].filter(Boolean), bad = e.dmg >= 4 || e.hp <= a.max / 3; cue(n, 'hurt', bad ? 3 : 1, bad ? 0.95 : 0.4, { by: a, tags }); } }
      if (t === 'hurt' && a?.side === 'moth' && e.crit && a.kind !== 'great') { const by = U(shot?.from); if (by?.side === 'squad' && shot.to === e.id) cue(n, 'crit', 3, 0.9, { by, tags: [ev.some((o, q) => q > n && o.t === 'dead' && o.id === e.id) && 'kill'] }); }   // the voice comes in on the hit, not once it's finished falling over
      else if (t === 'down') { a.state = 'down'; a.hp = 0; cue(n, 'down', 4, 1, { by: a }); }
      else if (t === 'dead' && a) {
        a.state = 'dead'; if (a.side === 'squad') { dead = a; fell = true; cue(n, 'dead', 5, 1, { by: a }); }
        else if (a.side === 'moth' && a.kind !== 'clutch') {
          const by = U(e.by); if (by?.side !== 'squad') return; by.kills++; const s = shot && (shot.to === e.id) ? shot : null, saved = this.up.find(u => u !== by && near(u, a) < 1.7 && u.hp <= u.max / 2), left = F.moths.length, d = near(by, a), tags = [ANT[a.kind], s?.crit && 'crit', s?.reaction && 'watch', s && s.p <= 45 && 'lucky', d >= 9 && 'far', d < 2 && 'near', F.high?.(F.unit(by.id)) > 1 && 'roof', F.unit(a.id)?.mark && 'marked', by.kills === 3 && 'three', by.kills === 5 && 'five', !left && 'end', saved && 'saved'].filter(Boolean), big = ['crit', 'lucky', 'three', 'five', 'end', 'saved', 'atlas'].filter(q => tags.includes(q)).length;
          kills.push({ at: n, by }); cue(n, 'kill', big ? 2 : 1, big ? 0.85 : 0.5, { by, tags, them: saved }); if (this.up.length > 1) cue(n, 'gang', big ? 2 : 1, big ? 0.3 : 0.14, { by, tags });
        }
      } else if (t === 'heal' && a) { a.hp = e.hp; if (a.state === 'down') a.state = 'ok'; to = a; } else if (t === 'status') { if (e.by !== undefined && e.by !== e.id) to = a; if (e.what === 'steady') cue(n, 'steady', 3, 1, { by: U(e.by), them: a }); else if (['web', 'venom', 'daze'].includes(e.what)) { if (!(e.what === 'daze' && cues.some(c => c.key === 'daze'))) cue(n, e.what, 2, 0.9, { by: a }); } else if (e.what === 'overwatch') cue(n, 'watch', 0, 0.25, { by: a }); }
      else if (t === 'swap') { [a.x, a.z] = e.to; const o = U(e.with); [o.x, o.z] = e.from; to = o; }
      else if (t === 'reveal') { reveal = e.ids.map(i => ANT[F.unit(i)?.kind]); }
      else if (t === 'rescue') { this.saved++; const enough = F.kind === 'rescue' && this.saved === F.job.need; if (enough && !told) cue(n, 'enough', 4, 1); else cue(n, 'rescue', 2, 0.85, { by: U(e.by) }); const c = U(e.id); if (c) c.state = 'gone'; }
      else if (t === 'joined') { a.alone = false; if (e.down) cue(n, 'got_down', 4, 1, { by: U(e.by), them: a }); else cue(n, 'reached', 4, 1, { by: a, them: U(e.by) }); }
      else if (t === 'bleed' && e.left === 1) { const k = ev.findIndex((o, q) => q > n && o.t === 'turn' && o.side === 'squad'); if (k >= 0) cue(k, 'bleed', 4, 1, { them: a }); }
      else if (t === 'turn') { theirs ||= e.side === 'moth'; if (e.side === 'squad') { for (const u of this.squad) if (u.state === 'ok') u.hp = F.unit(u.id)?.hp ?? u.hp; if (!told) this.turn(n, cue, fell); } }
      else if (t === 'carry') cue(n, 'carry', 3, 1, { by: U(e.by), them: a }); else if (t === 'stray') cue(n, 'stray', 5, 1, { them: a || U(e.ids[0]), tags: [e.ids.length > 1 ? 'two' : ''] });
      else if (t === 'over') { if (e.win && !told && F.kind !== 'last' && F.kind !== 'beast') { const S = this.squad, lost = S.filter(u => u.state === 'dead').pop(), ok = this.up; cue(n - 1, 'win', 4, 1, { them: lost || this.caller, tags: [lost ? 'lost' : S.some(u => u.state === 'down') || ok.filter(u => u.hp <= u.max / 2).length > 1 ? 'close' : S.every(u => (F.unit(u.id)?.hp ?? 0) >= u.max) ? 'clean' : ''], hold: true }); } }
      else if (['watch', 'lost', 'stuck'].includes(t)) { if (!told) this.murmur(e, n, cue); }
      else if (t === 'say') {
        if (e.key === 'moth_dead') { const m = F.unit(F.s.moth?.id); return cue(n, e.key, 4, 1, { need: this.info.known ? 'known' : '!known', hold: true, says: m && { t: 'murmur', id: m.id, how: 'last', last: true, text: this.mutter('last') } }); }
        if (QUIET_SAYS.has(e.key) || e.key === 'daze') return; const by = U(e.who); if (by) return cue(n, e.key, e.key === 'back_up' ? 3 : 2, e.key === 'back_up' ? 1 : 0.75, { by, them: ['after', 'swap', 'patch', 'mark'].includes(e.key) ? to : null });
        if (e.key === 'contact' || (e.key.startsWith('see_') && e.key !== 'see_clutch')) { const special = e.key !== 'contact' && e.key.slice(4); if (!special && F.inView().length > 3 && this.rand() < 0.6) cue(n, 'many', 3, 1); else cue(n, 'contact', 3, 1, { tags: reveal, need: special || undefined }); }
        else if (OFTEN.has(e.key)) { const first = !this.once.has(e.key); this.once.add(e.key); cue(n, e.key, first ? 3 : 2, first ? 1 : 0.4); }
        else cue(n, e.key, ['civ_dead', 'genny_dead', 'too_few', 'too_late', 'last_dead', 'moth_dead'].includes(e.key) ? 4 : 3, 1, ['too_late', 'wave_flare'].includes(e.key) ? { them: this.caller } : {});
      }
    });
    for (const u of F.s.units) { const m = U(u.id); Object.assign(m, { state: u.state, hp: u.hp, x: u.x, z: u.z, alone: u.alone }); }
    // two or more at once is worth more than two separate remarks
    for (const by of new Set(kills.map(k => k.by))) { const mine = kills.filter(k => k.by === by); if (mine.length > 1 && !theirs) { for (let k = cues.length; k--;) if (cues[k].by === by && ['kill', 'gang'].includes(cues[k].key)) cues.splice(k, 1); cue(mine.at(-1).at, 'double', 2, 1, { by }); } }
    if (dead) { const last = Math.max(...cues.filter(c => c.key === 'dead').map(c => c.at)); if (!F.s.over && this.up.length && !told) cue(last, 'after_dead', 5, 0.8, { them: dead }); for (let k = cues.length; k--;) if (cues[k].pri < 3 || cues[k].key === 'murmur' || cues[k].key === 'crit' || cues[k].key === 'down' && cues[k].by.state === 'dead') cues.splice(k, 1); }
    return this.place_(ev, cues, told, theirs);
  }
  place_(ev, cues, told, theirs) {
    const F = this.F; if (F.level.doom && (F.s.turn > 1 || theirs)) return ev.filter(e => e.t !== 'say');
    if (told) cues = cues.filter(c => ['crit', 'kill', 'gang', 'double', 'miss', 'down', 'bolt', 'red', 'thump', 'after', 'leap', 'curl', 'arc', 'mark', 'lunge', 'rescue', 'hurt'].includes(c.key));
    const gap = this.order - this.last < 2 ? 0.6 : 1, won = cues.some(c => c.key === 'win'), out = []; let room = theirs ? 3 : 1;
    if (won) cues = cues.filter(c => (c.pri > 3 || c.key === 'crit') && c.key !== 'last_dead' && c.key !== 'enough');
    cues.sort((a, b) => b.pri - a.pri || a.at - b.at); const used = new Set();
    for (const c of cues) {
      const must = c.pri >= 4 || (c.pri === 3 && c.p === 1); if (!must && (room <= 0 || out.some(o => Math.abs(o.at - c.at) < 4))) continue; if (this.rand() > c.p * (c.pri < 2 ? gap : 1)) continue;
      if (c.says) out.push({ at: c.at, e: c.says }); if (c.mute) continue;
      const g = this.find(c.key, c) || (c.says && this.find(c.key, { ...c, need: undefined })); if (!g || used.has(g.id) || (c.pri < 3 && this.heard.indexOf(g.id) >= Math.max(0, this.heard.length - 190) && this.rand() < 0.92)) continue;   // better to say nothing than to say it again so soon
      used.add(g.id); room--;
      if (c.key === 'dead') { const l = g.lines[0], more = this.up.length > 2 && BOOK.dead[c.by.kind].filter(e => e.lines[0].who !== l.who && this.up.some(u => u.kind === e.lines[0].who)), m = more?.length && more[Math.floor(this.rand() * more.length)], u = m && this.up.find(q => q.kind === m.lines[0].who); out.push({ at: c.at, e: { t: 'cry', list: [l, ...(u ? [{ who: u.kind, id: u.id, text: m.lines[0].text }] : [])] } }); continue; }
      out.push({ at: c.at, e: { t: 'talk', key: c.key, pri: c.pri, hold: c.hold, ...g } });
    }
    if (out.length) this.last = this.order; const all = []; ev.forEach((e, n) => { if (e.t !== 'say') all.push(e); for (const o of out) if (o.at === n) all.push(o.e); }); return all;
  }

  // ---- your turn again: how is it going? ----
  turn(at, cue, fell) {
    const F = this.F, up = this.up, seen = F.inView(), awake = F.moths.filter(m => m.awake && m.kind !== 'clutch'), hurt = this.squad.filter(u => u.state !== 'ok' || u.hp <= u.max / 2).length, down = this.squad.some(u => u.state === 'down'), n = F.s.turn, say = (k, o) => { this.idle = n; cue(at, k, 2, 1, o); };
    if (F.s.over || !up.length) return; if (up.length === 1 && this.squad.length > 1 && !this.once.has('alone')) { this.once.add('alone'); return cue(at, 'alone', 4, 1, { by: up[0] }); }
    if (fell) return; const c = this.caller; if (c?.alone && c.state === 'ok' && this.idle < n - 1 && this.rand() < 0.7) return say('waiting', { by: c }); if (F.kind === 'hold' && n === F.job.turns && !F.s.failed) return cue(at, 'nearly', 3, 1); if (F.kind === 'relight' && F.boxes.filter(b => !b.on).length === 1 && !this.once.has('box')) { this.once.add('box'); return cue(at, 'one_box', 3, 1); }
    const far = seen.length && up.length > 1 && up.find(u => Math.min(...up.filter(o => o !== u).map(o => near(o, u))) >= 8); if (far && this.idle < n - 1 && this.rand() < 0.7) return say('lonely', { by: far });
    if (hurt > 1 && awake.length > 1 && n - this.badAt > 2) { this.badAt = n; return say('bad'); }
    if (!hurt && awake.length < 3 && F.s.stats.kills > 3 && !this.once.has('good') && F.kind !== 'hold') { this.once.add('good'); return say('good'); }
    if (!seen.length && !down && up.length > 1 && this.rand() < (this.idle === n - 1 ? 0.35 : 0.75)) say('quiet');
  }
}
