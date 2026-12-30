// Everything that can go wrong, and what you can do about it. Each returns { title, text, options }.
// An option is { label, cost, risk, act }: `risk` is the chance of someone getting hurt, shown before you choose.
import { GOODS, LABEL } from './stock.js';
import { armed, back, camp, fight, heat, hold, hurt, list, lose, near, pick, place, R, sneak, take, skip, spend, mins } from './sim.js';

const S = (g, a) => a[Math.floor(R(g) * a.length)];
// Text is chosen once, when the trouble starts, and kept with it
export const START = {
  block: (g, r, c) => ({ way: 12 + Math.floor(R(g) * 16), text: S(g, [`Cars nose to tail across ${c.st}, doors open, and something moving between them.`, `A bus is on its side across ${c.st}. The gap round it is a foot wide and dark.`, `Somebody barricaded ${c.st}, and somebody else lost the argument. It’s not empty.`, `Scaffolding is down right across ${c.st}. There’s a way through. There’s a hand in it.`]) }),
  crowd: (g, r, c) => ({ wait: 25 + Math.floor(R(g) * 35), text: S(g, [`About thirty of them on ${c.st}, all facing the other way. For now.`, `${c.st} is full from kerb to kerb. They’re just standing there, like a queue.`, `A slow crowd is crossing ${c.st}. It has been crossing for some time.`, `They’ve filled the junction on ${c.st}. One of them is wearing a sash that says “Birthday Girl”.`]) }),
  van: (g, r, c) => { const what = S(g, ['food', 'water', 'medicine', 'materials', 'fuel', 'food', 'water']); return { what, n: 3 + Math.floor(R(g) * 6), text: S(g, [`A delivery van on ${c.st}, back doors swinging. Nobody’s been through it.`, `Somebody’s car on ${c.st}, packed for a long trip. They got as far as the lights.`, `A holdall on the pavement on ${c.st}, still zipped.`, `A flatbed on ${c.st} with its load under a tarpaulin. The tarpaulin isn’t moving, which is something.`]) }; },
  fall: (g, r, c) => { const p = S(g, r.who); return { who: p, text: S(g, [`${name(g, p)} has gone over on an ankle on ${c.st}.`, `${name(g, p)} caught an arm on some railings on ${c.st}. It’s a mess.`, `${name(g, p)} went through a cellar hatch on ${c.st}, up to the hip. Swearing, so probably fine.`]) }; },
  shout: (g, r, c) => ({ text: S(g, [`Someone’s shouting from a top-floor window on ${c.st}. Everything below the window is listening too.`, `There’s a bedsheet hanging on ${c.st} that says ALIVE. There’s a small crowd round the door who can’t read.`]) }),
  chased: (g, r, c) => ({ text: S(g, [`They’ve been heard. Six or seven behind them on ${c.st}. Not quick, but not stopping.`, `A car alarm on ${c.st}. Every head in the street comes round.`, `One followed them round the corner on ${c.st}. Then the rest of its friends did.`]) }),
  people: (g, r, c) => ({ text: S(g, [`Two people with a pushchair full of tins on ${c.st}. Nobody’s waving.`, `Three strangers on ${c.st}, one of them limping. They’ve seen the bags.`]) }),
  dusk: (g, r, c) => ({ text: S(g, [`The light’s going, and they’re still ${mins(c.left)} from home.`, `Getting dark on ${c.st}. Another ${mins(c.left)} to go.`]) }),
  locked: (g, r, c) => ({ text: S(g, [`The shutters are down at ${c.at}, and whoever locked them meant it.`, `The doors at ${c.at} are chained from the inside.`, `${c.at} is locked up tight. There’s a sign: “Back in 5 mins”.`]) }),
  inside: (g, r, c) => ({ text: S(g, [`Something’s moving about inside ${c.at}. More than one something.`, `The door of ${c.at} is open. So is the one behind it. Someone’s dragging their feet back there.`, `There are staff in ${c.at}. Still in uniform.`, `${c.at} is dark, and it smells. A tin rolls across the floor by itself.`]) }),
  dog: (g, r, c) => ({ text: `There’s a dog in the doorway of ${c.at}. All ribs. It looks at them, then at the bags.` }),
  door: g => ({ text: g.watched ? S(g, [`Whoever’s on watch hears it first. A lot of feet, coming up the street.`, `Movement at the front. The watch counts nine, then stops counting.`]) : S(g, ['Everyone wakes at once. Something’s leaning on the door.', 'Glass goes downstairs. Nobody was watching.', 'A noise at the back. Then the same noise at the front.']) }),
  swap: (g, r, c) => ({ ...c, text: S(g, ['A woman with a handcart has stopped at the end of the street. She holds up a hand, then a tin.', 'A man on a milk float. Electric. Silent. He’s doing very well out of this.', 'A knock. An actual, polite knock.']) })
};
const name = (g, id) => g.people.find(p => p.id === id).name;

export const TROUBLE = {
  block: (g, r, c) => [
    { label: 'Go round', cost: `${c.way} minutes`, risk: sneak(g, r, .07), act: o => { skip(r, c.way); return o ? hurt(g, r, 'taking the long way round') : 'The long way, then.'; } },
    { label: 'Push through', risk: sneak(g, r, .32), act: o => o ? hurt(g, r, 'in a blocked road') : 'Through, and nobody looked round.' },
    turnBack(g, r)
  ],
  crowd: (g, r, c) => [
    { label: 'Wait it out', cost: `About ${c.wait} minutes`, risk: sneak(g, r, .1), act: o => { skip(r, c.wait); return o ? hurt(g, r, 'waiting for a crowd to pass') : 'They drifted off, in the end.'; } },
    { label: 'Slip past', risk: sneak(g, r, .28), act: o => o ? hurt(g, r, 'slipping past a crowd') : 'Past them. Not one head turned.' },
    { label: 'Run for it', risk: sneak(g, r, .42), cost: 'Loud', act: o => { heat(g, ...near(r), .2); r.d += 150; return o ? hurt(g, r, 'running from a crowd') : 'They ran, and it worked. It won’t always.'; } },
    turnBack(g, r)
  ],
  van: (g, r, c) => [
    { label: 'Go through it', cost: '15 minutes', risk: sneak(g, r, .16), act: o => { skip(r, 15); const n = take(r, c.what, c.n), t = n ? `${n} ${LABEL[c.what].toLowerCase()}, just sitting there.` : 'No room left to carry any of it.'; return o ? `${t} ${hurt(g, r, 'going through a car')}` : t; } },
    { label: 'Leave it', act: () => '' }
  ],
  fall: (g, r, c) => [
    ...((r.bag.medicine || 0) >= 1 ? [{ label: 'Patch it up', cost: '1 medicine', act: () => { r.bag.medicine--; return 'Strapped up and walking.'; } }] : []),
    { label: 'Rest a while', cost: '35 minutes', risk: sneak(g, r, .06), act: o => { skip(r, 35); return o ? hurt(g, r, 'stopping to rest') : 'Better for a sit down.'; } },
    { label: 'Keep walking', cost: 'It’ll get worse', act: () => { lose(g, c.who, 9, 'a bad fall'); return `${name(g, c.who)} isn’t complaining. That’s the worrying part.`; } }
  ],
  shout: (g, r) => [
    { label: 'Get them out', risk: fight(g, r, .38), cost: '25 minutes', act: o => { skip(r, 25); const f = take(r, 'food', 6), m = take(r, 'medicine', 2), t = f + m ? 'They won’t come along, but they throw down a bag by way of thanks.' : 'They won’t come along. They offer a bag. There’s no room for it.'; return o ? `${hurt(g, r, 'helping a stranger')} ${t}` : t; } },
    { label: 'Slip by while it’s noisy', act: () => 'It was the sensible thing. Nobody talks for a while.' }
  ],
  chased: (g, r) => [
    { label: 'Stand and fight', risk: fight(g, r, .36), act: o => o ? hurt(g, r, 'fighting in the street') : 'Quick and ugly. All theirs.' },
    { label: 'Lose them in the side streets', cost: '20 minutes', risk: sneak(g, r, .2), act: o => { skip(r, 20); return o ? hurt(g, r, 'being chased') : 'Left, left, right, over a wall. Gone.'; } },
    ...(list(r.bag).length ? [{ label: 'Drop the bags and go', cost: 'Lose what they’re carrying', act: () => { r.bag = {}; return 'Empty-handed, but home’s still an option.'; } }] : []),
    ...shoot(g, r)
  ],
  people: (g, r) => [
    { label: 'Let them pass', act: () => 'Everyone keeps to their own side of the road.' },
    { label: 'Share some food', cost: '2 food', off: (r.bag.food || 0) < 2, act: () => { r.bag.food -= 2; const n = take(r, 'medicine', 2) || take(r, 'fuel', 2); return n ? 'They look surprised. Then they give something back.' : 'They look surprised. They say thank you. It’s been a while.'; } },
    { label: 'Take theirs', risk: fight(g, r, .3), act: o => { const n = take(r, 'food', 7); g.shame = (g.shame || 0) + 1; return o ? hurt(g, r, 'robbing strangers') : n ? `${n} food. They didn’t put up a fight. It’d be easier if they had.` : 'There was no room to carry it. They left it in the road.'; } }
  ],
  dusk: (g, r, c) => [
    { label: 'Keep going in the dark', risk: sneak(g, r, .16), act: o => o ? hurt(g, r, 'walking home in the dark') : 'Slowly, and by the wall.' },
    { label: 'Hole up until morning', cost: 'Back tomorrow', risk: sneak(g, r, .09), act: o => { camp(r); return o ? hurt(g, r, 'sleeping rough') : 'A flat with a door that still shuts. It’ll do.'; } }
  ],
  locked: (g, r, c) => [
    ...(r.kit.crowbar ? [{ label: 'Use the crowbar', cost: '5 minutes', act: () => { skip(r, 5); place(g, r).locked = false; return 'Pops like a tin.'; } }] : []),
    { label: 'Break it down', cost: '10 minutes, and loud', risk: sneak(g, r, .2), act: o => { skip(r, 10); place(g, r).locked = false; heat(g, ...near(r), .18); return o ? hurt(g, r, 'breaking in') : 'It gave in before the neighbours did.'; } },
    { label: 'Find another way in', cost: '30 minutes', risk: sneak(g, r, .11), act: o => { skip(r, 30); place(g, r).locked = false; return o ? hurt(g, r, 'climbing in') : 'A toilet window. It’s always a toilet window.'; } },
    leave(g, r)
  ],
  inside: (g, r) => [
    { label: 'Clear it out', cost: '15 minutes', risk: fight(g, r, .36), act: o => { skip(r, 15); place(g, r).nest = false; return o ? hurt(g, r, 'clearing a building') : 'Quiet again. Properly, this time.'; } },
    { label: 'Grab what’s by the door', risk: sneak(g, r, .17), act: o => { r.grab = true; return o ? hurt(g, r, 'grabbing what they could') : 'In, out, and mostly tins.'; } },
    ...shoot(g, r, () => { place(g, r).nest = false; }), leave(g, r)
  ],
  dog: (g, r) => [
    { label: 'Bring it along', cost: 'Eats 1 food a day', act: () => { g.kit.dog = 1; return 'It falls in beside them as if it was always the plan.'; } },
    { label: 'Leave it be', act: () => 'It watches them go in. It’s still there when they come out.' }
  ],
  door: g => { const w = g.watched ? 1 : 1.6, wall = 1 - Math.min(.7, g.base.strength * .07 + g.boards * .022); return [
    { label: 'Keep still and hope', risk: hold(g, .5 * w * wall), act: o => o ? broke(g) : 'It took an hour. Then they went to bother someone else.' },
    ...(g.stock.materials >= 3 ? [{ label: 'Brace the door', cost: '3 materials', risk: hold(g, .24 * w * wall), act: o => { spend(g, 'materials', 3); return o ? broke(g) : 'The door held. So did everyone leaning on it.'; } }] : []),
    { label: 'Go out and see them off', risk: hold(g, .34 * w, true), act: o => o ? hurt(g, null, 'defending the door') : 'Seen off. Someone’s going to have to wash that wall.' },
    ...(g.stock.ammo >= 2 ? [{ label: 'Shoot', cost: '2 ammunition, and loud', risk: hold(g, .08 * w), act: o => { spend(g, 'ammo', 2); heat(g, g.base.x, g.base.y, .22); return o ? hurt(g, null, 'defending the door') : 'Very effective. Very loud.'; } }] : [])
  ]; },
  swap: (g, r, c) => [
    ...c.deals.map(([a, n, b, m]) => ({ label: `${n} ${LABEL[a].toLowerCase()} for ${m} ${LABEL[b].toLowerCase()}`, off: g.stock[a] < n, act: () => { spend(g, a, n); g.stock[b] += m; return 'Shaken on, elbows only.'; } })),
    { label: 'No, thanks', act: () => 'A nod, and on to the next street.' }
  ]
};
const turnBack = (g, r) => ({ label: 'Turn back', cost: 'Straight home', act: () => { back(g, r); return 'Not today.'; } });
const leave = (g, r) => ({ label: 'Leave it', act: () => { r.skip = true; return 'It’ll still be there tomorrow. So will they.'; } });
const shoot = (g, r, then) => armed(r) ? [{ label: 'Shoot', cost: '2 ammunition, and loud', risk: fight(g, r, .07), act: o => { r.ammo -= 2; then?.(); heat(g, ...near(r), .25); return o ? hurt(g, r, 'a gunfight, more or less') : 'That did it. The whole postcode heard.'; } }] : [];
function broke(g) {
  g.boards = Math.max(0, g.boards - 5); const t = hurt(g, null, 'when they got in'), k = pick(g, GOODS.filter(k => g.stock[k] >= 2)), n = k ? Math.ceil(g.stock[k] * .2) : 0; if (n) spend(g, k, n);
  return `They got in. ${t}${n ? ` ${n} ${LABEL[k].toLowerCase()} trampled or gone.` : ''}`;
}
