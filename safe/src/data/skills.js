// What people get to choose as they come up through the ranks. The rows marked `choice` in RANKS (data/kit.js) each offer two, and whoever it is only ever gets one of them.
// SKILLS[who] has one pair for each of those rows, in order. id: what the rules in sim/fight.js ask for. text: on the page where you choose, and in their file.
// set, add: changes to one of their powers, over the top of data/powers.js. note: a sentence more on the end of what a power says it does. uses: more goes with it in a fight. power: a new one, and how many goes.
// Anything that isn't a number is a few words in sim/fight.js: search for the id. Nothing in here should be a second helping of something in data/kit.js or BETTER in data/house.js.
export const SKILLS = {
  rabbit: [[
    { id: 'flatout', name: 'Flat out', icon: 'bolt', text: 'Bolt takes her half as far again.', set: { bolt: { far: 1.5 } } },
    { id: 'boots', name: 'Heavy boots', icon: 'thump', text: 'Thump reaches a tile further all round.', set: { thump: { wide: 1 } } },
  ], [
    { id: 'rush', name: 'Running start', icon: 'fire', text: 'Her first shot after a Bolt does 2 more damage.', note: { bolt: 'Her next shot this turn does 2 more damage.' } },
    { id: 'clear', name: 'Stand back', icon: 'thump', text: 'Thump throws everything it hits 2 tiles away from her.', note: { thump: 'Throws them 2 tiles back.' } },
  ], [
    { id: 'rage', name: 'Still seeing red', icon: 'skull', text: 'Every kill gives her an action back, not just the first one each turn.' },
    { id: 'again', name: 'Not finished', icon: 'turn', text: 'Whenever she kills something, Bolt and Thump are ready again.' },
  ]],
  frog: [[
    { id: 'spring', name: 'Long jump', icon: 'leap', text: 'Leap goes 3 tiles further.', set: { leap: { range: 10 } } },
    { id: 'pressure', name: 'No pressure', icon: 'after', text: 'Whoever he uses After you on has 20 more aim for the rest of the turn.', note: { after: 'They have 20 more aim until the end of it.' } },
  ], [
    { id: 'second', name: 'Second shot', icon: 'reload', text: 'If he misses, he gets the action back. Once a turn.' },
    { id: 'first', name: 'First impressions', icon: 'fire', text: "2 more damage to anything that hasn't been hurt yet." },
  ], [
    { id: 'through', name: 'Straight through', icon: 'next', text: 'What he hits, he goes through. The next Ant in line behind it is hit just as hard.' },
    { id: 'hop', name: 'Never still', icon: 'leap', text: 'Leap costs no action.', set: { leap: { cost: 0 } }, note: { leap: 'Costs no action.' } },
  ]],
  lizard: [[
    { id: 'wall', name: 'Bigger wall', icon: 'barrier', text: 'Barrier is 5 tiles wide.', set: { barrier: { tiles: 5 } } },
    { id: 'room', name: 'Room for everyone', icon: 'curl', text: 'Curling up looks after anybody within 2 tiles, not just right beside him.', set: { curl: { reach: 2 } } },
  ], [
    { id: 'stop', name: 'Stop there', icon: 'eye', text: 'Anything he hits on Overwatch stops where it is, and loses the rest of its turn.' },
    { id: 'bait', name: 'Over here', icon: 'curl', text: "While he's curled up, Ants go for him before anybody else.", note: { curl: 'Ants go for him first.' } },
  ], [
    { id: 'planted', name: 'Dug in', icon: 'fire', text: "If he hasn't moved this turn, shooting doesn't end it. He can shoot twice." },
    { id: 'notyet', name: 'Not today', icon: 'shield', text: 'The first time in a fight that anybody within 5 tiles of him would go down, they stay up with 1 health.' },
  ]],
  doctor: [[
    { id: 'bag', name: 'Deep pockets', icon: 'patch', text: 'One more Patch up in every fight.', uses: { patch: 1 } },
    { id: 'leads', name: 'Longer leads', icon: 'arc', text: 'Patch up and Arc both reach 3 tiles further.', set: { patch: { range: 8 }, arc: { range: 12 } } },
  ], [
    { id: 'upyouget', name: 'Up you get', icon: 'after', text: 'Anybody she gets back on their feet has twice the health, and can act straight away.', note: { patch: 'They can act straight away.' } },
    { id: 'standclear', name: 'Stand clear', icon: 'arc', text: 'If Arc kills something, she can use it again next turn.', note: { arc: 'Ready again next turn if it kills something.' } },
  ], [
    { id: 'ward', name: 'The whole ward', icon: 'heart', text: 'Patch up does everybody within 3 tiles of whoever she uses it on.', note: { patch: 'Does everybody within 3 tiles of them as well.' } },
    { id: 'fullpower', name: 'Full power', icon: 'arc', text: 'Arc keeps on jumping until there is nothing left to jump to.', set: { arc: { jumps: 99 } } },
  ]],
  wasp: [[
    { id: 'nowhere', name: 'Out of nowhere', icon: 'slip', text: "Always a critical hit if she shoots while she can't be seen.", note: { slip: 'If she hits something first, it is a critical.' } },
    { id: 'soft', name: 'Soft spot', icon: 'mark', text: 'Armour and shells are no help to anything she has Marked.', note: { mark: "Armour and shells don't help it." } },
  ], [
    { id: 'pair', name: 'And that one', icon: 'mark', text: 'Mark also gets the closest other Ant within 6 tiles of it.', note: { mark: 'Marks the closest other Ant too.' } },
    { id: 'gone', name: 'Gone again', icon: 'slip', text: 'Whenever she kills something, Slip is ready again.' },
  ], [
    { id: 'flit', name: 'In and out', icon: 'bolt', text: "Shooting costs her no action and doesn't end her turn. One shot a turn." },
    { id: 'mind', name: 'Would you mind', icon: 'people', text: 'When she Marks something, whoever else is closest to it shoots it straight away, for nothing.', note: { mark: 'Whoever else is closest shoots it straight away.' } },
  ]],
  shark: [[
    { id: 'rundown', name: 'Run it down', icon: 'lunge', text: 'Lunge goes half as far again.', set: { lunge: { far: 1.5 } } },
    { id: 'hide', name: 'Thick skin', icon: 'guard', text: "While he's on Guard, every hit does 2 less to him.", note: { guard: 'Every hit does 2 less to him.' } },
  ], [
    { id: 'blood', name: 'Blood in the water', icon: 'drop', text: "2 more damage to anything that's already hurt. Lunge as well." },
    { id: 'hungry', name: 'Big appetite', icon: 'heart', text: 'Everything he kills heals him by 3, however far away it is.' },
  ], [
    { id: 'frenzy', name: 'Frenzy', icon: 'lunge', text: 'If Lunge kills something, he can Lunge again straight away. Once a turn.', note: { lunge: 'If that kills it, he can do it once more.' } },
    { id: 'circling', name: 'Circling', icon: 'guard', text: 'On Guard, he gets to anything that comes within 2 tiles, and he can be on Guard every turn.', set: { guard: { reach: 2 } }, add: { guard: { cd: -1 } } },
  ]],
  alien: [[
    { id: 'slowburn', name: 'Slow burn', icon: 'flare', text: 'One more Flare in every fight, and they last 2 turns longer.', set: { flare: { turns: 4 } }, uses: { flare: 1 } },
    { id: 'clearline', name: 'Clear line', icon: 'swap', text: 'Swap works on anybody she can see, however far away they are.', set: { swap: { range: 30 } } },
  ], [
    { id: 'dazzle', name: 'Too bright', icon: 'flare', text: 'Any Ant within 3 tiles of where a Flare goes up is staggered.', note: { flare: 'Staggers any Ant within 3 tiles.' } },
    { id: 'static', name: 'Static', icon: 'swap', text: 'Swapping with an Ant staggers it. Swapping with one of ours gives them an action.', note: { swap: 'Staggers an Ant, or gives one of ours an action.' } },
  ], [
    { id: 'channels', name: 'All channels', icon: 'radio', text: 'Once in every fight, everybody else gets another action, even if their turn is over.', power: ['channels', 1] },
    { id: 'blink', name: 'Two places at once', icon: 'swap', text: "Swap costs no action, and it's ready a turn sooner.", set: { swap: { cost: 0 } }, add: { swap: { cd: -1 } }, note: { swap: 'Costs no action.' } },
  ]],
  ghost: [[
    { id: 'goodarm', name: 'Good arm', icon: 'mine', text: 'One more Mine in every fight, and he can throw them 4 tiles further.', set: { mine: { range: 10 } }, uses: { mine: 1 } },
    { id: 'settled', name: 'Steady hands', icon: 'salvo', text: 'Salvo is as accurate as any other shot.', set: { salvo: { aim: 0 } } },
  ], [
    { id: 'bang', name: 'Bigger bang', icon: 'frag', text: 'His Mines catch everything within 2 tiles, not just what is right beside them.', set: { mine: { blast: 2 } } },
    { id: 'crack', name: 'Crack it open', icon: 'armour', text: 'Anything he shoots loses its armour, or its shell, for the rest of the fight.' },
  ], [
    { id: 'twice', name: 'Fool me twice', icon: 'mine', text: 'Every Mine goes off twice.', note: { mine: 'Goes off twice.' } },
    { id: 'boo', name: "Now you don't", icon: 'slip', text: "After a Salvo, nothing can see him until his next turn.", note: { salvo: "Then nothing can see him until his next turn." } },
  ]],
};
export const skillOf = id => ALL[id];
const ALL = Object.fromEntries(Object.values(SKILLS).flat(2).map(s => [s.id, s]));
