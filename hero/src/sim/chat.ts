import { armed, clean, clear, DT, fx, has, persuade, roomAt, say, upright, type Guard, type World } from './sim';
import { quarrel } from './wonders';
import { clockOff, pair } from './pairs';
import { T } from './tuning';
import { silenced } from './wreck';
import { clamp } from './geom';
import { ANY, BEHIND, DRESSED, GRUDGE, HEARD, HERE, HURT, INNER, MATES, SHIFT, TELL, TRADE, type Four, type Name } from './said';

/** Somebody being talked round: who's doing it (-1 is you), who's listening, what gets said, how many lines in they are, how long since the last, and how long since he could last see you. */
export interface Chat { who: number; to: number; l: string[]; n: number; t: number; lost: number; /** You were in somebody else's clothes when you started; he's got something to put down. */ dressed: boolean; arms: boolean; /** Who it's about. */ foe: number; /** You're right behind him, and he hasn't worked it out. */ inner: boolean }
/** A line or two nobody has to stand still for: who (-1 is you), how long after the last one, and what. */
export interface Aside { l: [number, number, string][]; t: number; as: 'calm' | 'up' }

/** He can see you. Nobody has a conversation with a wall. */
export function facing(w: World, g: { x: number; y: number; id?: number }, eyes = false): boolean { const h = w.hero; if (w.k.tail) return !eyes && w.k.tail.id === g.id && has(w, 'x.inner'); return h.hid <= 0 && !h.box && h.nook < 0 && h.sham <= 0 && h.st !== 'dead' && clear(w, g.x, g.y - 1.55, h.x, h.y - h.h * 0.8); }

/** What you're known as round here. */
export const known = (w: World): Name => (w.rep <= -2 ? 'feared' : w.rep < 0 ? 'rough' : w.rep >= 2 ? 'loved' : w.rep > 0 ? 'trusted' : w.mixed ? 'mixed' : 'new');
const one = <A>(l: A[], n: number) => l[((n % l.length) + l.length) % l.length];
const KIT: Record<string, string> = { thug: 'bat', look: 'radio' }, it = (g: Guard) => KIT[g.look] ?? 'gun';
/** What a conversation's remembered by. */
const mark = (l: Four) => { let n = 7; for (const c of l[0] + l[1] + l[3]) n = (n * 31 + c.charCodeAt(0)) >>> 0; return `t:${n.toString(36)}`; };
/** One you haven't heard. If you've heard the lot, it's whichever was longest ago. */
const novel = (w: World, l: Four[]) => l.filter((q) => !w.told.includes(mark(q)));
function next(w: World, l: Four[], n: number): Four { const f = novel(w, l), q = f.length ? one(f, n) : l.slice().sort((a, b) => w.told.indexOf(mark(a)) - w.told.indexOf(mark(b)))[0], k = mark(q); w.told = [...w.told.filter((o) => o !== k), k]; return q; }
/** The ones to remember next time. */
export const recall = (w: World) => w.told.filter((k) => k.startsWith('t:')).slice(-240);
const roll = (w: World, g: Guard, k = 0) => Math.imul(w.tick + g.id * 977 + k * 7919, 0x9e3779b1) >>> 9;
export const tell = (w: World, g: Guard): string[] => next(w, w.k.tail && has(w, 'x.inner') ? GRUDGE : TELL, roll(w, g));
/** Which of them it is tonight: it might be about you, or him, or where you both are, or nothing much. */
export function lines(w: World, g: Guard): string[] {
  if (w.k.tail && has(w, 'x.inner')) return next(w, INNER, roll(w, g)); const h = w.hero, out = roomAt(w.lv, g.x, g.y - 0.8) < 0, sort = w.lv.sort ?? 'museum', fits = (l: Four) => !g.bare || !l.some((s) => /\{gun\}|[Pp]ut(ting)? \S+ down|s down!/.test(s)), ok = (l: Four[] | undefined) => (l ?? []).filter(fits); const fear = w.rep < -1;
  const you = ok(fear && (h.x - g.x) * g.f < 0 ? [...HEARD.feared, ...BEHIND] : HEARD[known(w)]), here = (sort === 'club' && silenced(w)) || ((sort === 'train' || sort === 'road') && !out) ? [] : ok(HERE[sort]), his = g.bare ? [] : ok(TRADE[g.kind === 'shot' ? 'gun' : g.kind]), hurt = h.wounds > 0 ? ok(HURT) : [];
  const all: [number, Four[]][] = h.guise > 0 ? [[1, ok(DRESSED)]] : [[Math.abs(w.rep) > 1 ? 5 : 3, you], [2, here], [1, his], [1, hurt], [fear ? 0 : 3, ok(ANY)]], bag = all.filter(([n, l]) => n > 0 && novel(w, l).length); if (!bag.length) return dub(next(w, all.flatMap(([n, l]) => (n > 0 ? l : [])), 0), g);
  let k = roll(w, g, 1) % bag.reduce((n, q) => n + q[0], 0); const l = bag.find(([n]) => (k -= n) < 0)![1]; return dub(next(w, l, roll(w, g)), g);
}
const dub = (l: Four, g: Guard): string[] => l.map((s) => s.replace('{gun}', it(g)));
/** Long enough to read it. */
const read = (s: string) => clamp(0.62 + s.length * 0.033, 0.9, 1.6);
/** He hears you, and then he looks round. Putting it on the floor takes a moment, too. */
export const TURN = 0.3, LAY = 0.62;
export const laying = (c: Chat) => (c.n >= c.l.length ? clamp((c.t - 0.75) / LAY, 0, 1) : 0);
export const chatOf = (w: World, g: Guard) => w.chats.find((c) => c.to === g.id || c.who === g.id);
/** You, talking. */
export const mine = (w: World) => w.chats.find((c) => c.who < 0);
const quiet = (w: World, s: number) => { w.mum = Math.max(w.mum, w.tick + Math.ceil(s * 60)); };
export function begin(w: World, who: number, g: Guard, l: string[], foe = -1) {
  const inner = who < 0 && !facing(w, g, true); if (inner) pair(w, 'x.inner', g.x, g.y - 2);
  Object.assign(g, { st: 'calm', job: 'none', urge: 0, delay: 0, t: 0, aware: 0, aimT: 0, vx: 0, waitT: 1.5, wary: 0 }); w.chats = [...w.chats, { who, to: g.id, l, n: 0, t: 0, lost: 0, dressed: who < 0 && w.hero.guise > 0, arms: !g.bare && foe < 0, foe, inner }]; quiet(w, 5.5);
}
/** He stops, looks over, and doesn't take his eyes off whoever it is till they're done. */
export function attend(w: World, g: Guard) {
  const c = chatOf(w, g)!, o = c.who === g.id ? w.guards[c.to] : c.who < 0 ? w.hero : w.guards[c.who]; g.seen = false; g.vx = g.aimT = g.aware = 0; g.moving = false; if (c.inner) return; if ((c.who === g.id || c.n > 1 || c.t >= TURN) && Math.abs(o.x - g.x) > 0.35) g.f = Math.sign(o.x - g.x);
}
/** Something louder than you has happened. A cough or a footstep doesn't count. */
export function butIn(w: World, g: Guard, what: string, x: number, y: number): boolean {
  const c = chatOf(w, g), h = w.hero; if (!c || c.who === g.id) return false; if ((what === 'kapow' && c.n < 1) || ((what === 'thud' || what === 'land') && Math.hypot(x - h.x, y - h.y) < 0.9) || ['click', 'steps', 'whoosh', 'door', 'creak', 'slide', 'hiss', 'voice', 'ring', 'hic', 'coin', 'hush'].includes(what)) return true;
  w.chats = w.chats.filter((o) => o !== c); return false;
}
/** Who's saying it, and a murmur to go with it. */
function speak(w: World, who: number, s: string) { const g = w.guards[who], o = g ?? w.hero; if (g) say(w, g, s); else w.ev.push({ k: 'say', g: -1, text: s }); fx(w, 'word', o.x, o.y - 1.6, Math.min(99, s.length) + (g ? (g.id + 1) * 100 : 0), who); }
function beat(w: World, c: Chat): Chat | null {
  const g = w.guards[c.to], a = c.who < 0 ? null : w.guards[c.who], h = w.hero; if (!w.chats.includes(c)) return null;
  if (!upright(g) || !['calm', 'curious', 'search'].includes(g.st) || (a ? a.st !== 'yield' : h.st === 'dead')) { if (g.st === 'fight' && c.n > 1) say(w, g, one(['I nearly fell for that.', 'Was any of that true?', 'And I was starting to like you!', 'You had me there.', 'Nearly. You nearly had me.'], g.id + w.tick)); return null; }
  const lost = a || c.inner || (facing(w, g) && Math.hypot(g.x - h.x, g.y - h.y) < T.aimed + 3) ? 0 : c.lost + DT; if (lost > 0.8) { say(w, g, one(['Hello?', 'Rude.', 'Nobody ever finishes.', 'I was listening to that.', 'Fine. Go, then.'], g.id + w.tick)); g.waitT = 2; return null; } // you've walked out on him
  const t = c.t + DT; if (!a && !c.inner && h.st === 'ground' && Math.abs(h.vx) < 0.3 && h.tool === null && Math.abs(g.x - h.x) > 0.35) h.f = Math.sign(g.x - h.x);
  if (c.n < c.l.length) { if (c.n && t < read(c.l[c.n - 1])) return { ...c, t, lost }; speak(w, c.n % 2 ? g.id : c.who, c.l[c.n]); return { ...c, n: c.n + 1, t: 0, lost }; }
  if (t < 0.75 + (c.arms ? LAY : 0)) return { ...c, t, lost };
  const foe = w.guards[c.foe]; if (foe && upright(foe) && foe.st !== 'yield') { clean(foe); quarrel(w, g, foe); if (c.dressed && has(w, 'x.shift')) g.was.off = foe.was.off = true; return null; }
  const gun = armed(g); if (gun) { fx(w, 'laid', g.x, g.y - 0.12, g.f, g.id); g.kind = 'thug'; g.bare = true; w.stats.disarmed++; }
  g.sworn = w.rep < 0 && !c.dressed ? 2 : 1; persuade(w, g, !a); if (a) a.was.pass = Math.max(0, a.was.pass - 1);
  if (c.dressed && has(w, 'x.shift')) clockOff(w, g); return null;
}
export function stepChats(w: World) {
  if (w.chats.length) { const l: Chat[] = []; for (const c of w.chats) { const q = beat(w, c); if (q) l.push(q); } w.chats = l; }
  if (!w.asides.length) return; const l: Aside[] = []; for (const a of w.asides) {
    const [who, after, s] = a.l[0], g = w.guards[who], t = a.t + DT; if (who < 0 ? w.hero.st === 'dead' : !upright(g) || g.st === 'stun' || (a.as === 'calm' && g.st !== 'calm')) continue; // not in the mood any more
    if (t < after) { l.push({ ...a, t }); continue; } speak(w, who, s); if (a.l.length > 1) l.push({ ...a, l: a.l.slice(1), t: 0 });
  } w.asides = l;
}
export function aside(w: World, as: Aside['as'], ...l: Aside['l']) { if (!l.length) return; w.asides = [...w.asides, { l, t: 0, as }]; quiet(w, l.reduce((n, q) => n + q[1], 1.2)); }
/** One he's just talked round goes and has a word with the next. */
export const preachTo = (w: World, g: Guard, o: Guard) => begin(w, g.id, o, dub(next(w, !has(w, 'talk.two') || (has(w, 'x.shift') && g.was.pass > 1) ? SHIFT : MATES, roll(w, o)), g));
/** What he says to "Evening." and the rest of them. */
export const greeted = (w: World, g: Guard, v: number) => aside(w, 'calm', [g.id, 0.85, ['Evening.', 'Don\u2019t.', 'What\u2019ve I done?', 'Which one?', 'It\u2019s a clip-on.'][v]]);
