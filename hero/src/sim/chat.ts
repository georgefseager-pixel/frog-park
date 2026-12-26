import { armed, clean, clear, DT, fx, has, persuade, roomAt, say, upright, type Guard, type World } from './sim';
import { quarrel } from './wonders';
import { clockOff, pair } from './pairs';
import { T } from './tuning';
import { silenced } from './wreck';
import { clamp } from './geom';

/** Somebody being talked round: who's doing it (-1 is you), who's listening, what gets said, how many lines in they are, how long since the last, and how long since he could last see you. */
export interface Chat { who: number; to: number; l: string[]; n: number; t: number; lost: number; /** You were in somebody else's clothes when you started; he's got something to put down. */ dressed: boolean; arms: boolean; /** Who it's about. */ foe: number; /** You're right behind him, and he hasn't worked it out. */ inner: boolean }
/** A line or two nobody has to stand still for: who (-1 is you), how long after the last one, and what. */
export interface Aside { l: [number, number, string][]; t: number; as: 'calm' | 'up' }

/** He can see you. Nobody has a conversation with a wall. */
export function facing(w: World, g: { x: number; y: number; id?: number }, eyes = false): boolean { const h = w.hero; if (w.k.tail) return !eyes && w.k.tail.id === g.id && has(w, 'x.inner'); return h.hid <= 0 && !h.box && h.nook < 0 && h.sham <= 0 && h.st !== 'dead' && clear(w, g.x, g.y - 1.55, h.x, h.y - h.h * 0.8); }

type Four = [string, string, string, string];
type Name = 'loved' | 'trusted' | 'new' | 'mixed' | 'rough' | 'feared';
/** What you're known as round here. */
export const known = (w: World): Name => (w.rep <= -2 ? 'feared' : w.rep < 0 ? 'rough' : w.rep >= 2 ? 'loved' : w.rep > 0 ? 'trusted' : w.mixed ? 'mixed' : 'new');
/** You, him, you, him. What he makes of you depends on what he's heard. */
const HEARD: Record<Name, Four[]> = {
  loved: [
    ['Evening.', 'Oh my God. It\u2019s you.', 'Can you put that down?', 'Course. Sorry. God. Sorry.'],
    ['Does your mum know about this?', 'She\u2019s got your poster.', 'Has she?', 'Please don\u2019t tell her.'],
    ['Can we have a word?', 'Is this about the mural?', 'It\u2019s about the {gun}.', 'Right. Yeah. Fair enough.'],
    ['You all right?', 'My daughter\u2019s got your lunchbox.', 'What does she think you do?', '\u2026Catering.'],
  ],
  trusted: [
    ['Rough night?', 'You\u2019re that one off the news.', 'Yeah.', 'My nan likes you. Go on, then.'],
    ['What do they pay you?', 'They said Friday.', 'Which Friday?', '\u2026You know what? I\u2019m done.'],
    ['You don\u2019t have to do this.', 'I know.', 'So?', 'Nobody\u2019s ever asked before.'],
  ],
  new: [
    ['Put it down.', 'Who are you?', 'I\u2019m new.', 'Me too, actually.'],
    ['What would your mum say?', 'She\u2019d ask who you were.', 'And then?', '\u201cPut that down, Darren.\u201d'],
    ['First night?', 'Yeah. You?', 'Yeah.', 'I don\u2019t think this is for me.'],
  ],
  mixed: [
    ['You\u2019ve heard of me.', 'My wife likes you. I don\u2019t.', 'Is she usually right?', '\u2026Yeah.'],
    ['Don\u2019t believe the papers.', 'They said you were nice.', 'Believe that one.', 'Right you are.'],
    ['Do you think I\u2019m a menace?', 'We had a vote.', 'And?', 'Five all. I\u2019m not risking it.'],
  ],
  rough: [
    ['Nice knees.', '\u2026What?', 'Shame.', 'I\u2019m putting it down!'],
    ['You\u2019ve got two choices.', 'What\u2019s the second one?', 'You wouldn\u2019t like it.', 'First one. First one\u2019s good.'],
    ['Evening.', 'Are you going to hit me?', 'I haven\u2019t decided.', 'What if I sat down?'],
  ],
  feared: [
    ['Boo.', 'I\u2019ve got kids!', 'Have you?', 'I\u2019ve got a fish.'],
    ['\u2026', 'I didn\u2019t say anything.', '\u2026', 'Fine! It\u2019s down! Look!'],
    ['Evening.', 'No.', 'I only said evening.', 'Take it. Take my shoes.'],
  ],
};
/** Only if you are. */
const BEHIND: Four = ['Behind you.', 'Please be Kevin.', 'No.', 'OK. OK. OK.'];
/** He thinks you work here. */
const DRESSED: Four[] = [
  ['Boss says take five.', 'What, now?', 'On full pay.', 'Don\u2019t have to tell me twice.'],
  ['Heard about the pay?', 'What about it?', 'Exactly.', 'Right. I\u2019m on strike.'],
  ['Is that Kevin\u2019s {gun}?', 'Is it?', 'He\u2019s livid.', 'You have it, then.'],
];
/** What he does. */
const TRADE: Record<string, Four> = {
  taker: ['What do you want?', 'A helicopter.', 'Can you fly one?', '\u2026No.'],
  snipe: ['Is it lonely up here?', 'You\u2019ve no idea.', 'Do you want to talk about it?', '\u2026Have you got long?'],
  thug: ['What\u2019s the bat for?', 'People like you.', 'Does it help?', '\u2026Not really, no.'],
  look: ['What are you looking out for?', 'You.', 'Well done.', 'Can I stop now?'],
};
const HURT: Four = ['Can we not?', 'You look terrible.', 'You should see the other one.', 'I\u2019d rather not.'];
/** Where you are. */
const HERE: Record<string, Four> = {
  hospital: ['This is a hospital.', 'Sorry.', 'Shh.', 'Sorry.'],
  club: ['GIVE UP!', 'WHAT?', 'GIVE! UP!', 'OH. ALL RIGHT.'],
  tower: ['What do you do here?', 'Meetings, mostly.', 'With a {gun}?', '\u2026It does sound bad.'],
  fair: ['When did you last have fun?', 'Nineteen ninety-eight.', 'And after that?', '\u2026Can I sit down?'],
  bank: ['It\u2019s not your money.', 'It\u2019s not yours.', 'No.', '\u2026I feel silly now.'],
  house: ['Take your shoes off.', 'Sorry?', 'There\u2019s carpet.', 'God. Sorry.'],
  flats: ['People live here.', 'I live here.', 'What do you tell them you do?', '\u2026Sales.'],
  museum: ['Don\u2019t touch anything.', 'I\u2019ve touched everything.', 'Put it down, then.', 'Sorry.'],
  docks: ['What\u2019s that smell?', 'It\u2019s the fish.', 'It\u2019s you.', '\u2026It is me.'],
  depot: ['What\u2019s in the boxes?', 'They won\u2019t tell us.', 'Doesn\u2019t that worry you?', 'It does now.'],
  site: ['Where\u2019s your hard hat?', 'I\u2019m not a builder.', 'Do bricks know that?', '\u2026Good point.'],
  lord: ['What\u2019s he like to work for?', 'He\u2019s put my rent up.', 'He\u2019s your landlord?', '\u2026What am I doing?'],
  train: ['Mind the tunnel.', 'What tunnel?', 'Do you want to find out?', 'I\u2019ll sit down.'],
  road: ['Mind the bridge.', 'What bridge?', 'Do you want to find out?', 'I\u2019ll sit down.'],
};
/** One of them to another. */
const MATES: Four[] = [
  ['I\u2019ve been thinking.', 'Don\u2019t.', 'Nursing.', '\u2026They do need people.'],
  ['I feel so much lighter.', 'Where\u2019s your {gun}?', 'Exactly.', 'Go on, then.'],
  ['We could just sit down.', 'Who says?', 'My knees.', '\u2026My back agrees with your knees.'],
], SHIFT: Four[] = [
  ['Boss says take five.', 'Says who?', 'The boss.', 'Which boss?'],
  ['Shift\u2019s over.', 'It\u2019s midnight.', 'New rota.', 'Nobody tells me anything.'],
];
const one = <A>(l: A[], n: number) => l[((n % l.length) + l.length) % l.length];
const KIT: Record<string, string> = { thug: 'bat', look: 'radio' }, it = (g: Guard) => KIT[g.look] ?? 'gun';
/** You're only telling him because you like him. */
const TELL: Four[] = [
  ['Can I tell you something?', 'What?', 'It\u2019s what he calls you.', 'He calls me WHAT?'],
  ['You didn\u2019t hear this from me.', 'Hear what?', 'Ask him about your sandwich.', '\u2026I KNEW it.'],
  ['Is that him? Over there?', 'Why?', 'He does an impression of you.', 'Does he now.'],
  ['He says you snore.', 'We don\u2019t even share a van.', 'He says you cry, too.', 'Right.'],
];
export const tell = (w: World, g: Guard) => one(TELL, g.id * 3 + Math.floor(w.tick / 60));
/** Which of them it is tonight. Mostly it's about you; sometimes it's about him, or where you both are. Never the same one twice in a call. */
export function lines(w: World, g: Guard): string[] {
  const h = w.hero, out = roomAt(w.lv, g.x, g.y - 0.8) < 0, sort = w.lv.sort ?? 'museum', his = g.bare ? undefined : TRADE[g.kind], fits = (l: Four) => !g.bare || !l.some((s) => /\{gun\}|[Pp]ut(ting)? \S+ down|s down!/.test(s));
  const you = w.rep < -1 && (h.x - g.x) * g.f < 0 ? [...HEARD.feared, BEHIND] : HEARD[known(w)], here = (sort === 'club' && silenced(w)) || ((sort === 'train' || sort === 'road') && !out) ? undefined : HERE[sort], side = [his, here, h.wounds > 0 ? HURT : undefined].filter((l): l is Four => !!l && fits(l));
  const ok = (h.guise > 0 ? DRESSED : (w.tick * 7 + g.id * 31) % 100 < (Math.abs(w.rep) > 1 ? 85 : 70) || !side.length ? you : side).filter(fits), fresh = ok.filter((l) => !w.told.includes('t:' + l[1])), from = fresh.length ? fresh : ok, l = from[(w.tick * 5 + g.id * 3) % from.length]; w.told = [...w.told, 't:' + l[1]];
  return l.map((s) => s.replace('{gun}', it(g)));
}
/** What a man hears when there's nobody there. */
const INNER: Four[] = [
  ['Put it down.', 'Who said that?', 'Your conscience.', 'Oh. Where\u2019ve you been?'],
  ['Your mum would be ashamed of you.', '\u2026Mum?', 'No. Your conscience.', 'I thought you\u2019d quit.'],
  ['Is this really you?', 'I\u2019ve got a mortgage.', 'Think about it.', '\u2026Yeah. All right.'],
];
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
  const inner = who < 0 && !facing(w, g, true); if (inner) { l = one(INNER, g.id + Math.floor(w.tick / 60)); pair(w, 'x.inner', g.x, g.y - 2); }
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
  if (!upright(g) || !['calm', 'curious', 'search'].includes(g.st) || (a ? a.st !== 'yield' : h.st === 'dead' || h.st === 'bound')) { if (g.st === 'fight' && c.n > 1) say(w, g, one(['I nearly fell for that.', 'Was any of that true?', 'And I was starting to like you!'], g.id + w.tick)); return null; }
  const lost = a || c.inner || (facing(w, g) && Math.hypot(g.x - h.x, g.y - h.y) < T.aimed + 3) ? 0 : c.lost + DT; if (lost > 0.8) { say(w, g, one(['Hello?', 'Rude.', 'Nobody ever finishes.'], g.id + w.tick)); g.waitT = 2; return null; } // you've walked out on him
  const t = c.t + DT; if (!a && !c.inner && h.st === 'ground' && Math.abs(h.vx) < 0.3 && h.tool === null && Math.abs(g.x - h.x) > 0.35) h.f = Math.sign(g.x - h.x);
  if (c.n < c.l.length) { if (c.n && t < read(c.l[c.n - 1])) return { ...c, t, lost }; speak(w, c.n % 2 ? g.id : c.who, c.l[c.n]); return { ...c, n: c.n + 1, t: 0, lost }; }
  if (t < 0.75 + (c.arms ? LAY : 0)) return { ...c, t, lost };
  const foe = w.guards[c.foe]; if (foe && upright(foe) && foe.st !== 'yield') { clean(foe); quarrel(w, g, foe); return null; }
  const gun = armed(g); if (gun) { fx(w, 'laid', g.x, g.y - 0.12, g.f, g.id); g.kind = 'thug'; g.bare = true; w.stats.disarmed++; }
  g.sworn = w.rep < 0 && !c.dressed ? 2 : 1; persuade(w, g);
  if (c.dressed && has(w, 'x.shift')) clockOff(w, g); return null;
}
export function stepChats(w: World) {
  if (w.chats.length) { const l: Chat[] = []; for (const c of w.chats) { const q = beat(w, c); if (q) l.push(q); } w.chats = l; }
  if (!w.asides.length) return; const l: Aside[] = []; for (const a of w.asides) {
    const [who, after, s] = a.l[0], g = w.guards[who], t = a.t + DT; if (who < 0 ? ['dead', 'bound'].includes(w.hero.st) : !upright(g) || g.st === 'stun' || (a.as === 'calm' && g.st !== 'calm')) continue; // not in the mood any more
    if (t < after) { l.push({ ...a, t }); continue; } speak(w, who, s); if (a.l.length > 1) l.push({ ...a, l: a.l.slice(1), t: 0 });
  } w.asides = l;
}
export function aside(w: World, as: Aside['as'], ...l: Aside['l']) { if (!l.length) return; w.asides = [...w.asides, { l, t: 0, as }]; quiet(w, l.reduce((n, q) => n + q[1], 1.2)); }
/** One he's just talked round goes and has a word with the next. */
export const preachTo = (w: World, g: Guard, o: Guard) => begin(w, g.id, o, one(has(w, 'talk.two') ? MATES : SHIFT, g.id + o.id + Math.floor(w.tick / 60)).map((s) => s.replace('{gun}', it(g))));
/** What he says to "Evening." and the rest of them. */
export const greeted = (w: World, g: Guard, v: number) => aside(w, 'calm', [g.id, 0.85, ['Evening.', 'Don\u2019t.', 'What\u2019ve I done?', 'Which one?', 'It\u2019s a clip-on.'][v]]);
