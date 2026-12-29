// Grub remembers every time round, and it makes her stronger. This is what's kept between runs.
// at: how much she has to have grown. The first is what she could always do. Every one of them is something to get you further next time.
export const GROWTH = [
  { at: 0, id: 'back', name: 'Back to the first day', icon: 'turn', text: 'When it all goes wrong, she can put you back to where it started.' },
  { at: 40, id: 'gift', name: 'Something kept', icon: 'plus', text: 'She can hold on to one piece of equipment. Choose it at the start of each run.' },
  { at: 110, id: 'undo', name: 'Not like that', icon: 'turn', text: 'Once in a run, she can take back your last turn.' },
  { at: 190, id: 'want', name: 'Somebody you know', icon: 'people', text: "Choose somebody who'll be there on the first day." },
  { at: 290, id: 'hands', name: "Their hands remember", icon: 'armour', text: "They don't remember any of it. But they all start out Steady, with better aim." },
  { at: 420, id: 'five', name: 'Room for one more', icon: 'people', text: "Five of them are there on the first day, not four." },
  { at: 540, id: 'close', name: 'Something familiar', icon: 'talk', text: "Anybody who got to know you in an earlier run starts out already talking to you. They can't say why." },
  { at: 680, id: 'undo2', name: 'Not like that either', icon: 'turn', text: 'She can take back a turn twice in a run.' },
  { at: 840, id: 'gift2', name: 'Both arms full', icon: 'plus', text: 'She can hold on to two pieces of equipment, and one of them can be out of the nest.' },
];
export const EARN = { night: 10, kill: 1, saved: 3, nest: 40, moth: 80 };
const BEATEN = { nest: 'The nest destroyed', moth: 'The Moth killed' };
// what a finished run is worth to her
export function worth(L) { const nights = L.won ? L.night : L.night - 1; return [['Nights held', nights, nights * EARN.night], ['Ants killed', L.kills, L.kills * EARN.kill], ['People saved', L.saved, L.saved * EARN.saved], ...(L.bosses || []).map(b => [BEATEN[b], '', EARN[b]])]; }
export const levelOf = xp => GROWTH.filter(g => xp >= g.at).length;
const has = (xp, id) => xp >= GROWTH.find(g => g.id === id).at;
// how a new run starts, for somebody this size
export const helps = xp => ({ gifts: has(xp, 'gift2') ? 2 : has(xp, 'gift') ? 1 : 0, undos: has(xp, 'undo2') ? 2 : has(xp, 'undo') ? 1 : 0, want: has(xp, 'want'), fights: has(xp, 'hands') ? 2 : 0, more: has(xp, 'five') ? 1 : 0, close: has(xp, 'close') });
