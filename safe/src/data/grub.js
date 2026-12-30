// Grub remembers every time round, and that's worth something. What a run was worth is EXP, it's kept for good, and you spend it in her shop (ui/stall.js). What she says in there is in data/stall.js.
import { MOTHS, SQUAD } from './units.js';
// Each thing for sale can be bought more than once, and every step of it costs more than the last. A run is worth 90 or so if it ends at the nest and 350 for killing the Moth.
// text: one line on a small phone, so 46 letters or so.
// The first step of the first one costs less than anybody's first run is worth, so there's always something to buy. All of it together is 10,920, which is about 40 runs.
export const STORE = [
  { id: 'gift', name: 'Something kept', icon: 'armour', art: 'crate', levels: [
    { cost: 80, text: 'Choose a piece of equipment to start with.' }, { cost: 300, text: 'Choose two pieces of equipment to start with.' }, { cost: 700, text: 'Some of them can be things out of the nest.' }] },
  // what turns up in the workshop: ODDS in data/kit.js
  { id: 'craft', name: 'Better ideas', icon: 'spanner', art: 'tools', levels: [
    { cost: 120, text: 'Better plans turn up in the workshop.' }, { cost: 400, text: 'Prototypes turn up in the workshop a lot.' }, { cost: 900, text: 'The workshop can build things from the nest.' }] },
  { id: 'undo', name: 'Not like that', icon: 'turn', art: 'back', levels: [
    { cost: 150, text: 'Take back your last turn, once in a run.' }, { cost: 500, text: 'Take back a turn twice in a run.' }, { cost: 1000, text: 'Take back a turn three times in a run.' }] },
  { id: 'want', name: 'Somebody you know', icon: 'people', art: 'pass', levels: [
    { cost: 200, text: "Choose one who's there on the first day." }, { cost: 500, text: 'Choose two who are there on the first day.' }] },
  { id: 'hands', name: 'Their hands remember', icon: 'star', art: 'fist', levels: [
    { cost: 350, text: 'They all start out Steady, with better aim.' }, { cost: 900, text: 'They all start out Seasoned, with more health.' }] },
  { id: 'more', name: 'Room for one more', icon: 'more', art: 'helmet', levels: [
    { cost: 500, text: 'Five of them on the first day, not four.' }, { cost: 1200, text: 'Six of them on the first day.' }] },
  { id: 'keep', name: 'What you learned', icon: 'flask', art: 'flask', levels: [
    { cost: 200, text: 'Keep one thing the Lab found out last run.' }, { cost: 600, text: 'Keep two things the Lab found out last run.' }, { cost: 1400, text: 'Keep three things the Lab found out last run.' }] },
  { id: 'close', name: 'Something familiar', icon: 'talk', art: 'talk', levels: [
    { cost: 400, text: 'Old friends start with a bond.' }] },
  // only for looks, so it's cheap. One for each of them, and Grub picks who (buy(), below)
  { id: 'dress', name: 'Dress Down', icon: 'shirt', art: 'shirt', levels: [30, 40, 50, 60, 70, 80, 90, 100].map((cost, k) => ({ cost, text: k === 7 ? 'Everybody can fight in their own clothes.' : `${k ? 'Somebody else' : 'One of them'} can fight in their own clothes.` })) },
];
// Never call one of them five, six, seven or eight: old saves had people called that, and main.js puts it right when it reads one
// B is the story: B.xp is everything she's ever been given, B.spent what's gone over the counter, and B.bought how many steps of each
const thing = id => STORE.find(t => t.id === id);
export const had = (B, id) => B.bought?.[id] || 0;
export const price = (B, id) => thing(id).levels[had(B, id)]?.cost ?? null;   // nothing, once they've had all of it
// what there is to spend. The last run's isn't in it until it's been added up in front of you
export const purse = B => B.xp - (B.spent || 0) - (B.owed && !B.owed.shown ? B.owed.to - B.owed.from : 0);
export const cheapest = B => Math.min(...STORE.map(t => price(B, t.id) ?? Infinity));
export function buy(B, id) { const c = price(B, id); if (c === null || purse(B) < c) return false; B.bought = { ...B.bought, [id]: had(B, id) + 1 }; B.spent = (B.spent || 0) + c; if (id === 'dress') dress(B); return true; }
// clothes: who's been dressed down, in the order it happened. off: which of them are wearing it, which is everybody until you say so (the line-up, main.js)
export function dress(B) { const l = Object.keys(SQUAD).filter(k => !B.clothes?.includes(k)), k = l[Math.floor(Math.random() * l.length)]; if (!k) return; B.clothes = [...B.clothes || [], k]; B.off = [...B.off || [], k]; }
// how a new run starts, with all that
export const helps = (bought = {}) => { const n = id => bought[id] || 0; return { gifts: Math.min(2, n('gift')), rare: n('gift') > 2, undos: n('undo'), craft: n('craft'), keep: n('keep'), want: n('want'), fights: n('hands') * 2, more: n('more'), close: n('close') > 0 }; };
// Up to build 43 she got one of these by herself every so often. Whoever was already playing keeps everything they'd been given, and whatever was over goes in the purse
const WERE = [0, 100, 300, 600, 1000, 1500, 2100, 2800, 3600], GAVE = [null, ['gift', 1], ['undo', 1], ['want', 1], ['hands', 1], ['more', 1], ['close', 1], ['undo', 2], ['gift', 3]];
export function stock(B) { if (B.bought) return; const n = WERE.filter(a => (B.owed?.from ?? B.xp) >= a).length; B.bought = {}; for (const [id, lv] of GAVE.slice(1, n)) B.bought[id] = lv; B.spent = WERE[n - 1]; }
// Spend enough and she grows. at: how much has gone over the counter. size: how big she is next to the first one. Only a little at a time, because her bubble has to stay clear of people's heads and words.
// before: what she says as it starts. lines: what you say to each other straight afterwards. Another shape needs another six pictures (tools/pictures.py) and a line here.
export const FORMS = [
  { at: 0, size: 1 },
  { at: 500, size: 1.08, before: ['Something\'s happening.', 'upset'], name: "Grub's bigger", text: "There's something on her back.", lines: [
    ['you', "You're bigger.", 'happy'], ['grub', 'Am I? I thought the bubble had shrunk.', 'neutral'], ['you', "There's something on your back.", 'neutral'], ['grub', 'I know. It itches.', 'upset']] },
  { at: 2000, size: 1.15, before: ["It's my back. They're opening.", 'upset'], name: 'Bigger again', text: 'They were wings.', lines: [
    ['you', 'Grub. Those are wings.', 'happy'], ['grub', "They don't do anything. I've been trying.", 'upset'], ['you', 'They will.', 'happy'], ['grub', 'What if I end up looking like my mother?', 'upset'], ['you', 'You look like Grub.', 'happy'], ['grub', '...Good.', 'happy']] },
];
export const formOf = spent => FORMS.filter(f => spent >= f.at).length - 1;
// and up to build 30 they came much too quickly, so those are put right first
const WAS = [0, 40, 110, 190, 290, 420, 540, 680, 840];
export const regrow = xp => { const n = WAS.filter(a => xp >= a).length, a = WAS[n - 1], b = WAS[n], A = WERE[n - 1], B = WERE[n]; return b ? Math.min(B - 1, Math.round(A + (xp - a) / (b - a) * (B - A))) : A + xp - a; };
export function bigger(B) { if (B.grown) return; B.grown = 1; const o = B.owed, id = { 'Nights held': 'night', 'Ants killed': 'kill', 'People saved': 'saved', 'The nest destroyed': 'nest', 'The Moth killed': 'moth' }; if (!o) { B.xp = regrow(B.xp); return; } const n = o.to - o.from; o.from = regrow(o.from); B.xp = o.to = o.from + n; o.rows = o.rows.map(r => [r[0], r[1], r[2], id[r[0]]]); }
export const EARN = { night: 10, kill: 1, saved: 3, nest: 40, moth: 80 };
const BEATEN = { nest: 'The nest destroyed', moth: 'The Moth killed' };
// what a finished run is worth to her: [what, how many, worth, which, a bit more about it]
const many = (n, k) => `${n} ${MOTHS[k].name}${n === 1 ? '' : /s$|ch$/.test(MOTHS[k].name) ? 'es' : 's'}`;
export function worth(L) {
  const nights = L.won ? L.night : L.night - 1, most = Object.entries(L.slain || {}).filter(([k, n]) => n && k !== 'great' && MOTHS[k]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => many(n, k)).join(', ');
  return [['Nights held', nights, nights * EARN.night, 'night'], ['Ants killed', L.kills, L.kills * EARN.kill, 'kill', most], ['People saved', L.saved, L.saved * EARN.saved, 'saved'], ...(L.bosses || []).map(b => [BEATEN[b], '', EARN[b], b])];
}
// two runs she hasn't been shown yet, as one
export const together = (a, b) => { const out = b.map(r => [...r]); for (const r of a) { const q = out.find(q => q[3] === r[3]); if (!q) out.push(r); else { if (q[1] !== '') q[1] += r[1]; q[2] += r[2]; q[4] = undefined; } } return out; };
export const total = L => worth(L).reduce((n, r) => n + r[2], 0);
