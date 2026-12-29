// Grub remembers every time round, and it makes her stronger. This is what's kept between runs.
// at: how much she has to have grown. The first is what she could always do. Every one of them is something to get you further next time. A run is worth 90 or so if it ends at the nest and 350 for killing the Moth, so these come at about runs 1, 2, 4, 6, 9, 11, 15 and 18.
import { MOTHS } from './units.js';
export const GROWTH = [
  { at: 0, id: 'back', name: 'Back to the first day', icon: 'turn', text: 'When it all goes wrong, she can put you back to where it started.' },
  { at: 100, id: 'gift', name: 'Something kept', icon: 'plus', text: 'She can hold on to one piece of equipment. Choose it at the start of each run.' },
  { at: 300, id: 'undo', name: 'Not like that', icon: 'turn', text: 'Once in a run, she can take back your last turn.' },
  { at: 600, id: 'want', name: 'Somebody you know', icon: 'people', text: "Choose somebody who'll be there on the first day." },
  { at: 1000, id: 'hands', name: "Their hands remember", icon: 'armour', text: "They don't remember any of it. But they all start out Steady, with better aim." },
  { at: 1500, id: 'five', name: 'Room for one more', icon: 'people', text: "Five of them are there on the first day, not four." },
  { at: 2100, id: 'close', name: 'Something familiar', icon: 'talk', text: "Anybody who got to know you in an earlier run starts out already talking to you. They can't say why." },
  { at: 2800, id: 'undo2', name: 'Not like that either', icon: 'turn', text: 'She can take back a turn twice in a run.' },
  { at: 3600, id: 'gift2', name: 'Both arms full', icon: 'plus', text: 'She can hold on to two pieces of equipment, and one of them can be out of the nest.' },
];
// She doesn't only get stronger. At a few of those she changes shape as well. size: how big her bubble is next to the first one. Only a little at a time, because it has to stay clear of people's heads and words.
// lines: what you say to each other the next morning, once. Another shape needs another three pictures (tools/pictures.py) and a line here.
export const FORMS = [
  { at: 0, size: 1 },
  { at: 600, size: 1.08, name: "Grub's bigger", text: "There's something on her back.", lines: [
    ['you', "You're bigger.", 'happy'], ['grub', 'Am I? I thought the bubble had shrunk.', 'neutral'], ['you', "There's something on your back.", 'neutral'], ['grub', 'I know. It itches.', 'upset']] },
  { at: 2100, size: 1.15, name: 'Bigger again', text: 'They were wings.', lines: [
    ['you', 'Grub. Those are wings.', 'happy'], ['grub', "They don't do anything. I've been trying.", 'upset'], ['you', 'They will.', 'happy'], ['grub', 'What if I end up looking like my mother?', 'upset'], ['you', 'You look like Grub.', 'happy'], ['grub', '...Good.', 'happy']] },
];
export const formOf = xp => FORMS.filter(f => xp >= f.at).length - 1;
// up to build 30 they came much too quickly. Whoever was already growing by then keeps everything she could do, and is just as far on to the next
const WAS = [0, 40, 110, 190, 290, 420, 540, 680, 840];
export const regrow = xp => { const n = WAS.filter(a => xp >= a).length, a = WAS[n - 1], b = WAS[n], A = GROWTH[n - 1].at, B = GROWTH[n]?.at; return b ? Math.min(B - 1, Math.round(A + (xp - a) / (b - a) * (B - A))) : A + xp - a; };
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
export const levelOf = xp => GROWTH.filter(g => xp >= g.at).length;
const has = (xp, id) => xp >= GROWTH.find(g => g.id === id).at;
// how a new run starts, for somebody this size
export const helps = xp => ({ gifts: has(xp, 'gift2') ? 2 : has(xp, 'gift') ? 1 : 0, undos: has(xp, 'undo2') ? 2 : has(xp, 'undo') ? 1 : 0, want: has(xp, 'want'), fights: has(xp, 'hands') ? 2 : 0, more: has(xp, 'five') ? 1 : 0, close: has(xp, 'close') });
