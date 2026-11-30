// Puzzle definitions. Templates live in src/puzzles/. Each def carries a `solution` in its template's
// answer format, which the verifier (tools/puzzles/verify.ts) and the playthrough bot use.

export interface PuzzleDef {
  id: string;
  title: string;
  giver: string;          // character id shown on the intro card
  template: 'number' | 'text' | 'choice' | 'select' | 'arrange' | 'stack' | 'toggle' | 'matchstick' | 'sliding' | 'crossing' | 'jugs' | 'pipes' | 'path';
  ribbits: number;
  required: boolean;
  text: string;           // the question
  params: any;
  solution: any;
  hints: [string, string, string, string]; // 1, 2, 3, Super
  explain: string;        // shown on the Correct! card
  picture?: string;       // optional illustration id
}

const P = (d: PuzzleDef) => d;

export const PUZZLES: Record<string, PuzzleDef> = Object.fromEntries([
  P({
    id: '001', title: 'The Tie Drawer', giver: 'tiggle', template: 'number', ribbits: 10, required: true,
    text: "Brother keeps five red ties and five navy ties in one drawer, all jumbled up, right at the back of the wardrobe where it's darker than the inside of a teapot.\n\nHow many ties must I pull out to be SURE I've got two the same colour?",
    params: { answer: 3 }, solution: 3,
    hints: [
      'Think about the unluckiest way your grabs could go.',
      'The first two ties you pull out might be different colours. One red, one navy.',
      'There are only two colours. Whatever colour the next tie is, it must match one you already hold.',
      'Two ties can be one of each colour. The third MUST match one of them. The answer is 3.',
    ],
    explain: 'Even with the worst luck, the first two could be one red and one navy. But there are only two colours, so the third tie has to match one of them. Three ties guarantee a pair!',
  }),
  P({
    id: '002', title: 'Teacups in a Tower', giver: 'crumpet', template: 'stack', ribbits: 20, required: true,
    text: "Oh, dearie, I've stacked my three best teacups on the wrong saucer.\n\nMove the whole stack to the saucer on the right. One cup at a time, and never put a bigger cup on top of a smaller one. They're bone china!",
    params: { cups: 3, from: 0, to: 2, par: 7 },
    solution: [[0, 2], [0, 1], [2, 1], [0, 2], [1, 0], [1, 2], [0, 2]],
    hints: [
      'The big cup has to move exactly once: straight onto the empty right-hand saucer.',
      'So before that, the two smaller cups must be out of the way, stacked on the middle saucer.',
      'To get the two small cups onto the middle saucer: small cup to the right, medium cup to the middle, small cup onto the medium.',
      'Small→right, medium→middle, small→middle, big→right, small→left, medium→right, small→right.',
    ],
    explain: 'Seven moves is the fewest possible. Shift the small and medium cups to the middle, move the big cup across, then bring the other two over on top.',
  }),
  P({
    id: '003', title: 'The Crumpet Cut', giver: 'crumpet', template: 'number', ribbits: 20, required: false,
    text: "With three straight cuts of my knife, and no moving the pieces about between cuts, what's the most pieces I can cut one round crumpet into?",
    params: { answer: 7 }, solution: 7, picture: 'pz_crumpet',
    hints: [
      "Don't cut every line through the middle. That's the obvious way, and it isn't the best.",
      'Each new cut should cross every cut you have already made.',
      'Two crossing cuts make 4 pieces. A third cut that crosses both, away from where they meet, passes through three pieces and splits each one.',
      '4 pieces after two cuts, plus 3 more from the third cut. The answer is 7.',
    ],
    explain: 'Each cut adds one more piece than the number of cuts it crosses. 1 → 2 pieces, then 4, then 7.',
  }),
  P({
    id: '004', title: "Pip's Papers", giver: 'pip', template: 'number', ribbits: 30, required: true,
    text: "My first customer bought 'alf my papers and 'alf a paper more. The second bought 'alf what was left and 'alf a paper more. The third bought 'alf what was left and 'alf a paper more.\n\nThen I 'ad none left, and I never tore a single paper! 'Ow many did I start with?",
    params: { answer: 7 }, solution: 7,
    hints: [
      'Work backwards from the end, when Pip had none.',
      'Before the third customer, Pip had some number where "half of it plus a half" is the whole lot.',
      "That's 1 paper. Now: before the second customer, half the papers plus half a paper left him with 1.",
      'Working back: 1, then 3, then 7. The answer is 7.',
    ],
    explain: '7 papers: the first customer buys 4 (3½ + ½), leaving 3. The second buys 2, leaving 1. The third buys 1. None torn!',
  }),
  P({
    id: '005', title: "Basset's Bad Sum", giver: 'basset', template: 'matchstick', ribbits: 25, required: false,
    text: 'The Inspector\'s matchsticks spell out a sum that isn\'t true.\n\nMove ONE matchstick to make it correct. Tap a stick to pick it up, then tap where it should go.',
    params: { equation: '6+4=4', moves: 1 }, solution: '0+4=4',
    hints: [
      'You can change a number, or the sign.',
      'A 6 is just one stick away from two other digits.',
      'Turning the + into a − frees up a stick. Or a stick inside the 6 could move within it.',
      'Move the middle stick of the 6 up to its top right to make 0 + 4 = 4. (Or take the upright from the + and add it to the 6: 8 − 4 = 4.)',
    ],
    explain: 'Either 0 + 4 = 4, or 8 − 4 = 4. Both work, and Inspector Basset is very impressed. By his nose.',
  }),
  P({
    id: '006', title: "The Lamplighter's Levers", giver: 'gerald', template: 'toggle', ribbits: 20, required: false,
    text: "Ah — five lamps in a row, all out. Each lever flips its own lamp AND the lamps right next to it, on to off or off to on.\n\nAh — can you light all five?",
    params: { w: 5, h: 1, start: [0, 0, 0, 0, 0], pattern: 'line' }, solution: [0, 3],
    hints: [
      'The lever at each end only touches two lamps.',
      'Try to flip every lamp exactly once.',
      'Lever 1 lights lamps 1 and 2. Which single lever would light lamps 3, 4 and 5?',
      'Pull lever 1 and lever 4.',
    ],
    explain: 'Lever 1 lights lamps 1–2; lever 4 lights lamps 3–5. Every lamp flips exactly once. (Levers 2 and 5 work too.)',
  }),
  P({
    id: '007', title: 'The Counterfeit Medal', giver: 'basset', template: 'choice', ribbits: 30, required: false,
    text: "Eight medals that look exactly alike. One is a fake, and it's lighter than the rest.\n\nWith a balance scale, what's the fewest weighings that GUARANTEES you find the fake?",
    params: { options: ['1 weighing', '2 weighings', '3 weighings', '4 weighings'], answer: 1 }, solution: 1,
    hints: [
      "You don't have to put all eight on the scale at once.",
      'Split the medals into three groups.',
      'Try groups of 3, 3 and 2. Weigh the two threes against each other.',
      "3 against 3. If they balance, the fake is in the 2 left over: weigh them. If not, take the lighter 3 and weigh 1 against 1. Two weighings.",
    ],
    explain: 'Weigh 3 against 3. Balanced? The fake is one of the other two: one more weighing. Unbalanced? Take the lighter three and weigh one against one. Two weighings, every time.',
  }),
  P({
    id: '008', title: 'A Seat at the Table', giver: 'crumpet', template: 'arrange', ribbits: 20, required: false,
    text: "I've a square tea table, one seat on each side, for the Colonel, Montague, Pip and the Inspector.\n\nThe Colonel won't sit NEXT to Montague. They've quarrelled. Seat everyone. Then: who must be sitting opposite Pip?",
    params: {
      kind: 'table4',
      tokens: [{ id: 'colonel', label: 'Colonel' }, { id: 'montague', label: 'Montague' }, { id: 'pip', label: 'Pip' }, { id: 'basset', label: 'Basset' }],
      // seats: 0 top, 1 right, 2 bottom, 3 left. Opposite pairs: 0-2, 1-3.
    },
    solution: ['colonel', 'pip', 'montague', 'basset'],
    hints: [
      'At a square table, each seat has two neighbours and one seat opposite.',
      "If Montague can't sit beside the Colonel, where's the only place left for him?",
      'Montague sits opposite the Colonel. So the other two must sit opposite each other.',
      'Colonel and Montague face each other, so Pip faces Inspector Basset.',
    ],
    explain: 'The only seat not beside the Colonel is the one opposite him, so Montague takes it. That leaves Pip and the Inspector facing each other.',
  }),
].map(d => [d.id, d]));
