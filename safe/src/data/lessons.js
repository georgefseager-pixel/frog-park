// The first day: three calls that teach the game, and one that can't be won. Streets are the ordinary ones with the Ants put in by hand.
// A step: who has to do it, what (do) and where (at) or to what (on). by and text: who's talking, and what they say. how: what to tap.
// before(F): anything that changes first, and what happened is acted out. sure: the squad can't miss until the next step. free: play on until it's won.
import { STREET } from './street.js'; import { makeLevel } from '../sim/mapgen.js'; import { doom, struck, aim, zone } from '../sim/stand.js';

const bare = (L, o) => ({ ...L, props: L.props.filter(p => p.kind !== 'silk'), nests: [], pods: [], civilians: [], civilianCount: 0, awake: true, soft: true, setup: F => { F.s.held = true; }, ...o });
const road = (seed, kind, district) => makeLevel({ seed, kind, district, night: 1, threat: 1, dark: 0 });
const come = (F, list, hp) => { const pod = 300 + F.s.next; for (const [k, x, z] of list) { const p = F.free(x, z), m = F.arrive(k, p, { pod, hatched: false }); if (hp) m.hp = m.max = Math.min(m.hp, hp); } };

const fresh = F => { F.s.held = false; for (const u of F.up) u.ap = 2; };   // over to you, with a whole turn to spend

export const CALLS = {
  call1: {
    name: 'The first call', won: 'Street clear', who: ['rabbit', 'frog'],
    level: () => bare(STREET, { id: 'call1', mission: 'clutch', start: [[9, 26], [8, 26]], pods: [{ at: [[[9, 11], [10, 9]]], who: ['grub', 'grub'] }] }),
    steps: [
      { by: 'you', text: "Rae. Get behind that barrier.", who: 'rabbit', do: 'move', at: [[9, 23]], how: 'Tap the marked tile. Tap it again to go.' },
      { by: 'you', text: 'Freddie, the other one. Keep something solid between you and them.', who: 'frog', do: 'move', at: [[11, 23]], how: 'Shields show which sides are covered.' },
      { by: 'rabbit', text: "Nothing here. Told you.", do: 'end', how: 'Nobody has to use both actions. Tap End turn.' },
      { by: 'you', text: "Those are Nippers. Cover won't stop a bite. Rae, the close one.", who: 'rabbit', do: 'fire', on: 'grub', sure: true, how: 'Tap the Ant to take aim, then tap Fire.' },
      { by: 'rabbit', text: 'Next!', who: 'rabbit', do: 'fire', on: 'grub', sure: true, how: 'Her first kill each turn gives her an action back. Use it.' },
      { by: 'you', text: "There's a Duster behind that car. Freddie, get up high.", who: 'frog', do: 'leap', at: [[11, 25], [12, 25], [11, 26], [12, 26]], how: 'Tap Leap, then the roof of the van. Tap it again to go.', before: F => come(F, [['duster', 8, 17]]) },
      { by: 'frog', text: 'Much better view.', who: 'frog', do: 'fire', on: 'duster', sure: true, how: 'He hits harder from high ground, and more often.' },
      { by: 'you', text: "More of them. You know what to do. Do it your way.", free: true, how: 'Tap their pictures to choose who goes. Blue tiles cost 1 action, amber tiles cost both.', before: F => { come(F, [['grub', 8, 8], ['grub', 12, 8], ['duster', 10, 8]]); fresh(F); } },
    ],
  },
  call2: {
    name: 'The second call', won: 'Street clear', who: ['wasp', 'shark', 'alien', 'ghost'],
    level: () => bare(road(11, 'clutch', 'docks'), { id: 'call2', start: [[8, 25], [9, 24], [7, 26], [9, 26]], pods: [{ at: [[[8, 20]]], who: ['atlas'] }], setup: F => { F.s.held = true; F.moths[0].hp = 8; } }),
    steps: [
      { by: 'you', text: "That's an Atlas. It's armoured. Beatrix, show them where to hit it.", who: 'wasp', do: 'mark', on: 'atlas', how: 'Tap Mark. Everybody hits a marked Ant more often, and harder.' },
      { by: 'wasp', text: "There you are, Doug. Just under the arm.", who: 'shark', do: 'lunge', on: 'atlas', sure: true, how: 'Tap Lunge. He runs in and cuts it, and he never misses.' },
      { by: 'you', text: 'Robin, finish it.', who: 'alien', do: 'fire', on: 'atlas', sure: true, how: 'Tap Fire. The number is your chance to hit.' },
      { by: 'alien', text: 'Two more, end of the street. Ten seconds.', who: 'ghost', do: 'overwatch', how: 'Tap Overwatch. Jensen will shoot the first thing that moves.', before: F => { for (const [x, z] of [[8, 9], [9, 10]]) F.add({ side: 'moth', kind: 'grub', x, z, pod: 400, awake: true }); } },
      { by: 'ghost', text: 'Nobody move. Except them.', do: 'end', sure: true, how: 'Now end the turn, and let them come.' },
      { by: 'shark', text: 'This one likes me.', who: 'shark', do: 'fire', on: 'grub', sure: true, how: 'Killing something right beside him gives Doug back some health.' },
      { by: 'you', text: "Another Duster, tucked in behind that skip. Beatrix, go round it.", who: 'wasp', do: 'move', at: [[8, 20], [7, 20]], how: "Shots from the side ignore an Ant's cover.", before: F => { come(F, [['duster', 6, 21]], 3); for (const u of F.up) if (u.kind === 'wasp') u.ap = 2; } },
      { by: 'wasp', text: "Excuse me.", who: 'wasp', do: 'fire', on: 'duster', sure: true, how: "No cover from here, and a much better chance of a critical." },
      { by: 'ghost', text: 'Can I do all of them at once?', free: true, how: "Jensen's Salvo is one shot at every Ant in sight. The rest is up to you.", before: F => { come(F, [['grub', 7, 13], ['grub', 9, 14], ['duster', 11, 14]]); fresh(F); } },
    ],
  },
  call3: {
    name: 'The third call', won: 'Everybody out', who: ['lizard', 'doctor', 'frog', 'rabbit'],
    level: () => bare(road(21, 'clutch', 'lanes'), { id: 'call3', mission: 'rescue', terms: { need: 1, count: 1, every: 0 }, start: [[9, 23], [8, 23], [10, 22], [9, 19]], pods: [{ at: [[[7, 14], [11, 14]]], who: ['grub', 'grub'] }], setup: F => { const r = F.squad.find(u => u.kind === 'rabbit'); Object.assign(r, { state: 'down', hp: 0, ap: 0, bleed: 3 }); F.add({ side: 'civ', kind: 'civ', x: 14, z: 16, hp: 2, max: 2, look: 1 }); } }),
    steps: [
      { by: 'doctor', text: "Rae's down! I can reach her from here.", who: 'doctor', do: 'patch', on: 'rabbit', how: "Tap Patch up. Somebody who's down has 3 turns before it's too late." },
      { by: 'you', text: 'Gregor, stand with her.', who: 'lizard', do: 'move', at: [[9, 20], [8, 20], [10, 20]], how: 'Get him right beside Rae.' },
      { by: 'lizard', text: 'Um. Behind me, please.', who: 'lizard', do: 'curl', how: "Tap Curl up. It shields him, and anybody right beside him." },
      { by: 'you', text: "Freddie. She could do with a hand.", who: 'frog', do: 'after', on: 'rabbit', how: 'Tap After you, and choose Rae. It gives her an action.' },
      { by: 'rabbit', text: "...Cheers.", who: 'rabbit', do: 'fire', on: 'grub', sure: true, how: 'Every one of them has something that helps somebody else.' },
      { by: 'you', text: 'Let the other one come to Gregor.', do: 'end', how: 'End the turn.' },
      { by: 'doctor', text: 'Ooh, they\'ve bunched up. Stand clear!', who: 'doctor', do: 'arc', on: 'grub', how: 'Tap Arc. It jumps from one to the next, and never misses.', before: F => { for (const m of F.moths) m.hp = Math.min(m.hp, 2); const t = F.moths[0], [x, z] = t ? [t.x, t.z] : [9, 16]; come(F, [['grub', x - 1, z - 1], ['grub', x + 1, z - 1]], 2); } },
      { by: 'rabbit', text: "There's somebody by the shop. I've got them.", who: 'rabbit', do: 'bolt', at: [[13, 16], [13, 17]], how: 'Tap Bolt, then a marked tile. Standing next to people sends them running for the van.' },
      { by: 'you', text: "Good. That's everybody. Now bring yourselves home.", free: true, how: 'Get all four of them to the green end of the street.', before: F => { come(F, [['grub', 7, 4], ['grub', 12, 4]]); fresh(F); } },
    ],
  },
  stand: {
    name: 'All eight', who: ['rabbit', 'frog', 'wasp', 'shark', 'alien', 'ghost', 'lizard', 'doctor'], doomed: true,
    level: () => { const L = road(31, 'last', 'bellwether'); return { ...L, id: 'stand', props: L.props.filter(p => p.kind !== 'silk'), nests: [[9, 8]], pods: [{ at: [[[7, 10], [11, 10], [9, 11]]], who: ['grub', 'grub', 'grub'] }, { at: [[[6, 7], [13, 8]]], who: ['duster', 'duster'] }], civilians: [], civilianCount: 0, awake: true, doom, struck, aim, zone, start: [[8, 13], [12, 14], [10, 13], [9, 14], [11, 13], [6, 14], [7, 13], [10, 15]], setup: F => { F.s.sure = F.s.held = true; for (const m of F.clutches) { m.awake = false; m.hp = m.max = 14; } } }; },
    steps: [{ by: 'you', text: "All eight of you, on one street. There's the nest. Take it down and this is over.", free: true, how: 'Tap the nest and fire. Everybody can reach it.', turns: {
      2: ['you', 'Back to the van! All of you! NOW!', 'Get everybody into the green end of the street.', 'upset'],
      3: ['you', "Stay alive. I'm two minutes away. Just stay ALIVE!", 'Hold out for 2 turns. It can be hurt, so keep shooting.', 'upset'],
      4: ['you', "I'm nearly there! Don't you DARE give up on me!", 'Hold out for 1 more turn.', 'upset'] } }],
  },
};
