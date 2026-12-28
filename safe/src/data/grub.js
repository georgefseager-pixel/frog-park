// Grub remembers every time round, and it makes her stronger. This is what's kept between runs.
// at: how much she has to have grown. The first is what she could always do.
export const GROWTH = [
  { at: 0, id: 'back', name: 'Back to the first day', icon: 'turn', text: 'When it all goes wrong, she can put you back to where it started.' },
  { at: 40, id: 'gift', name: 'Something kept', icon: 'plus', text: 'She can hold on to one piece of equipment. Choose it at the start of each run.' },
  { at: 120, id: 'undo', name: 'Not like that', icon: 'turn', text: 'Once in a run, she can take back your last turn.' },
  { at: 230, id: 'want', name: 'Somebody you know', icon: 'people', text: "Choose one of the four who'll be there on the first day." },
  { at: 370, id: 'hands', name: "Their hands remember", icon: 'armour', text: "They don't remember any of it. But they all start out Steady, with better aim." },
  { at: 460, id: 'close', name: 'Something familiar', icon: 'talk', text: "Anybody who got to know you in an earlier run starts out already talking to you. They can't say why." },
  { at: 550, id: 'undo2', name: 'Not like that either', icon: 'turn', text: 'She can take back a turn twice in a run.' },
  { at: 770, id: 'gift2', name: 'Both arms full', icon: 'plus', text: 'She can hold on to two pieces of equipment.' },
  { at: 1020, id: 'grown', name: 'Nearly the size of a Queen', icon: 'eye', text: "She's strong enough to go and find her mother. That part of the story isn't here yet." },
];
export const EARN = { night: 10, kill: 1, saved: 3, held: 60 };
// what a finished run is worth to her
export function worth(L) { const nights = L.won ? L.night : L.night - 1; return [['Nights held', nights, nights * EARN.night], ['Ants killed', L.kills, L.kills * EARN.kill], ['People saved', L.saved, L.saved * EARN.saved], ...(L.won ? [['The city made it to morning', '', EARN.held]] : [])]; }
export const levelOf = xp => GROWTH.filter(g => xp >= g.at).length;
const has = (xp, id) => xp >= GROWTH.find(g => g.id === id).at;
// how a new run starts, for somebody this size
export const helps = xp => ({ gifts: has(xp, 'gift2') ? 2 : has(xp, 'gift') ? 1 : 0, undos: has(xp, 'undo2') ? 2 : has(xp, 'undo') ? 1 : 0, want: has(xp, 'want'), fights: has(xp, 'hands') ? 2 : 0, close: has(xp, 'close') });
