// Puzzle definitions. Templates live in src/puzzles/. Each def carries a `solution` in its template's
// answer format, which the verifier (tools/puzzles/verify.ts) and the playthrough bot use.

export interface PuzzleDef {
  id: string;
  title: string;
  giver: string;          // character id shown on the intro card
  template: 'number' | 'text' | 'choice' | 'select' | 'arrange' | 'stack' | 'toggle' | 'matchstick' | 'sliding' | 'crossing' | 'jugs' | 'pipes' | 'path' | 'spotdiff';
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

  // ---------- Case 2 ----------
  P({
    id: '009', title: 'The Museum Steps', giver: 'tiggle', template: 'number', ribbits: 30, required: false,
    text: "Ten steps up to the museum doors! I can climb one step or two steps at a time.\n\nIn how many different ways can I get to the top?",
    params: { answer: 89 }, solution: 89,
    hints: ['Try it with just 1, 2 or 3 steps first, and count the ways.', 'Your last move onto any step was either a one-step or a two-step.', 'So the ways to reach a step = the ways to reach the step below + the ways to reach the step two below.', '1, 2, 3, 5, 8, 13, 21, 34, 55, 89. The answer is 89.'],
    explain: 'Each step can be reached from one or two steps below, so the counts go 1, 2, 3, 5, 8, 13, 21, 34, 55… and 89 for ten steps.',
  }),
  P({
    id: '010', title: "The Constables' Round", giver: 'basset', template: 'path', ribbits: 40, required: false,
    text: "My constable must walk through every doorway in this wing of the museum exactly once. Not twice, mind. Once.\n\nTap the rooms in order to draw his route.",
    params: { kind: 'euler',
      nodes: [{ id: 'M', x: 55, y: 50, label: 'Maps' }, { id: 'G', x: 150, y: 70, label: 'Hall' }, { id: 'F', x: 245, y: 50, label: 'Fossils' }, { id: 'C', x: 150, y: 165, label: 'Gallery' }, { id: 'O', x: 55, y: 215, label: 'Office' }, { id: 'K', x: 245, y: 210, label: 'Cloaks' }],
      edges: [['M', 'G'], ['G', 'C'], ['G', 'F'], ['C', 'F'], ['C', 'O'], ['O', 'K'], ['K', 'G'], ['M', 'F']] },
    solution: ['C', 'O', 'K', 'G', 'M', 'F', 'C', 'G', 'F'],
    hints: ['Count the doorways leading out of each room.', 'A room with an odd number of doorways must be where the round starts or ends.', 'Only the Gallery and the Fossil Room have an odd number. Start in one of them.', 'Gallery → Office → Cloaks → Hall → Maps → Fossils → Gallery → Hall → Fossils.'],
    explain: 'Every time you pass through a room you use two of its doorways. So only the start and end rooms can have an odd number: here, the Gallery and the Fossil Room.',
  }),
  P({
    id: '011', title: 'The Display Drawer', giver: 'quill', template: 'sliding', ribbits: 50, required: true,
    text: "The base of the smashed case has a puzzle drawer. Slide the blocks about until the red jewel tray reaches the opening at the bottom.",
    params: { w: 4, h: 5, pieces: [{"id": "T", "x": 1, "y": 0, "w": 2, "h": 2, "target": true}, {"id": "v1", "x": 0, "y": 0, "w": 1, "h": 2}, {"id": "v2", "x": 1, "y": 3, "w": 1, "h": 2}, {"id": "h1", "x": 1, "y": 2, "w": 2, "h": 1}, {"id": "h2", "x": 2, "y": 4, "w": 2, "h": 1}, {"id": "s1", "x": 2, "y": 3, "w": 1, "h": 1}, {"id": "s2", "x": 3, "y": 1, "w": 1, "h": 1}, {"id": "s3", "x": 3, "y": 3, "w": 1, "h": 1}], goal: { id: 'T', x: 1, y: 3 } },
    solution: [["v2",-1,0],["v2",0,-1],["h2",-1,0],["h2",-1,0],["s1",0,1],["h1",0,1],["T",0,1],["s2",0,-1],["s2",-1,0],["s3",0,-1],["s3",0,-1],["s3",0,-1],["T",1,0],["v1",1,0],["v2",0,-1],["v2",0,-1],["h1",-1,0],["T",0,1],["h1",0,-1],["h2",0,-1],["s1",-1,0],["T",0,1],["h1",1,0],["h1",1,0],["h2",0,-1],["s1",-1,0],["T",-1,0]],
    hints: ['The tray is wide. It needs a two-block gap below it to move down.', 'Clear the horizontal block from under the tray first.', 'Shuffle the small blocks into the corners to make room.', 'Follow the moves step by step: the Super Hint replays the shortest solution.'],
    explain: 'Twenty-seven moves is the shortest way. Inside the drawer: shards of red glass and tiny lead pellets. Not ruby at all!',
  }),
  P({
    id: '012', title: "Marvello's Cups", giver: 'marvello', template: 'choice', ribbits: 20, required: false,
    text: "A marble under the MIDDLE cup. I swap the left and middle cups. Then the middle and right. Then the left and right. Ta-daa! Where is the marble?",
    params: { options: ['Under the left cup', 'Under the middle cup', 'Under the right cup'], answer: 2 }, solution: 2,
    hints: ['Ignore the empty cups. Follow only the marble.', 'After the first swap, the marble is on the left.', "The second swap doesn't touch the left cup at all.", 'The last swap carries it from left to right. The right cup!'],
    explain: 'Middle → left (first swap) → still left (second swap) → right (third swap).',
  }),
  P({
    id: '013', title: 'Four Cards', giver: 'marvello', template: 'select', ribbits: 40, required: false,
    text: "Each card has a letter on one side and a number on the other. I claim: \"If a card has a vowel on one side, it has an even number on the other.\"\n\nWhich cards must you turn over to test my claim? Tap all you need.",
    params: { items: [{ id: 'E', label: 'E' }, { id: 'K', label: 'K' }, { id: '4', label: '4' }, { id: '7', label: '7' }], answer: ['E', '7'] }, solution: ['E', '7'],
    hints: ['Which cards could possibly BREAK the claim?', "An even number with a consonant behind it doesn't break anything. The claim says nothing about consonants.", 'An odd number with a vowel behind it WOULD break the claim.', 'Turn the vowel and the odd number: E and 7.'],
    explain: 'Only E (it must have an even number behind it) and 7 (it must not have a vowel behind it) can break the rule. K and 4 can never prove Marvello wrong.',
  }),
  P({
    id: '014', title: "Lady Loftwick's Hatboxes", giver: 'loftwick', template: 'select', ribbits: 30, required: false,
    text: "Three hatboxes, labelled \"Bonnets\", \"Bows\" and \"Bonnets & Bows\". My maid has labelled EVERY one of them wrongly.\n\nYou may peek at one item from one box. Which box should you peek into to fix all three labels?",
    params: { items: [{ id: 'bonnets', label: 'Bonnets' }, { id: 'bows', label: 'Bows' }, { id: 'both', label: 'Bonnets & Bows' }], answer: ['both'] }, solution: ['both'],
    hints: ['The mixed label is wrong too. So what must that box really hold?', 'The "Bonnets & Bows" box holds only one kind of thing.', 'One peek tells you which kind. Then the other two labels can only go one way.', 'Peek into the box labelled "Bonnets & Bows".'],
    explain: 'The "Bonnets & Bows" box must hold only one kind. Peek: say it\'s a bonnet. Then the box labelled "Bows" can\'t be bows, and can\'t be bonnets (taken), so it\'s the mixed box, and the last box is bows.',
  }),
  P({
    id: '015', title: "Quill's Catalogue", giver: 'quill', template: 'number', ribbits: 30, required: false,
    text: "Exhibits are catalogued 1, 1, 2, 6, 24, … What is the next catalogue number? Precisely.",
    params: { answer: 120 }, solution: 120,
    hints: ['Look at how each number relates to the one before it.', "It isn't adding.", '1 × 2 = 2, 2 × 3 = 6, 6 × 4 = 24…', '24 × 5 = 120.'],
    explain: 'Each number is the one before multiplied by the next counting number: ×1, ×2, ×3, ×4, ×5.',
  }),
  P({
    id: '016', title: "The Whale's Ribs", giver: 'tiggle', template: 'number', ribbits: 30, required: false, picture: 'pz_triangles',
    text: "The whale skeleton's ribs make a big triangle with two extra lines from the top down to the bottom, and one line straight across the middle.\n\nHow many triangles can you find?",
    params: { answer: 12 }, solution: 12,
    hints: ['Every triangle in this picture uses the top corner.', 'Each triangle needs two lines from the top, and one line going across.', 'There are 4 lines from the top (counting the sides) and 2 lines across.', 'Pairs of top lines: 6. Times 2 lines across: 12.'],
    explain: 'Choose any two of the four lines from the top (6 ways) and either the bottom or the middle line (2 ways): 12 triangles.',
  }),
  P({
    id: '017', title: "The Professor's Clock", giver: 'tortle', template: 'number', ribbits: 30, required: false,
    text: "My office clock loses five minutes every hour. I set it right at noon. It now shows half past five.\n\nWhat is the REAL time?",
    params: { answer: '6:00', time: true, accept: ['6', '600', '18:00', '1800'] }, solution: '6:00',
    hints: ['How many minutes does the clock show for each real hour?', '55 minutes.', 'Half past five on the clock is 330 clock-minutes. How many lots of 55 is that?', 'Six real hours have passed since noon: it is 6:00.'],
    explain: 'The clock shows 55 minutes for every real 60. It has shown 330 minutes, which is 6 × 55, so six real hours have passed: six o\'clock.',
  }),
  P({
    id: '018', title: "The Phantom's Leap", giver: 'tiggle', template: 'path', ribbits: 50, required: true,
    text: "Jack's spring boots can only leap in an L-shape: two squares one way, then one square the other, like a knight in chess. Chimneys block some squares.\n\nFrom the gallery skylight, find the route to the office skylight in the FEWEST leaps.",
    params: { kind: 'knight', w: 6, h: 5, start: '0,4', end: '5,0', par: 3, nodes: [{"id": "0,0", "x": 0, "y": 0}, {"id": "1,0", "x": 1, "y": 0}, {"id": "2,0", "x": 2, "y": 0}, {"id": "3,0", "x": 3, "y": 0}, {"id": "4,0", "x": 4, "y": 0}, {"id": "5,0", "x": 5, "y": 0, "label": "office"}, {"id": "0,1", "x": 0, "y": 1}, {"id": "1,1", "x": 1, "y": 1}, {"id": "2,1", "x": 2, "y": 1, "blocked": true}, {"id": "3,1", "x": 3, "y": 1}, {"id": "4,1", "x": 4, "y": 1, "blocked": true}, {"id": "5,1", "x": 5, "y": 1}, {"id": "0,2", "x": 0, "y": 2}, {"id": "1,2", "x": 1, "y": 2}, {"id": "2,2", "x": 2, "y": 2}, {"id": "3,2", "x": 3, "y": 2}, {"id": "4,2", "x": 4, "y": 2}, {"id": "5,2", "x": 5, "y": 2}, {"id": "0,3", "x": 0, "y": 3}, {"id": "1,3", "x": 1, "y": 3, "blocked": true}, {"id": "2,3", "x": 2, "y": 3}, {"id": "3,3", "x": 3, "y": 3, "blocked": true}, {"id": "4,3", "x": 4, "y": 3}, {"id": "5,3", "x": 5, "y": 3}, {"id": "0,4", "x": 0, "y": 4, "label": "gallery"}, {"id": "1,4", "x": 1, "y": 4}, {"id": "2,4", "x": 2, "y": 4, "blocked": true}, {"id": "3,4", "x": 3, "y": 4}, {"id": "4,4", "x": 4, "y": 4}, {"id": "5,4", "x": 5, "y": 4}] },
    solution: ['0,4', '1,2', '3,1', '5,0'],
    hints: ['Each leap is two squares one way and one square the other.', 'It can be done in just three leaps.', 'From the gallery skylight, leap up and to the right first.', 'Gallery → (1,2) → (3,1) → office.'],
    explain: 'Three leaps, and the middle one lands right on the Grand Hall skylight, exactly where the guests saw the silhouette against the moon!',
  }),
  P({
    id: '019', title: 'The Valve Room', giver: 'friggle', template: 'choice', ribbits: 40, required: true,
    text: "Three gas valves in this locked room. Three lamps in the gallery, out of sight. You may walk to the gallery only once.\n\nHow do you work out which valve feeds which lamp?",
    params: { options: ['Open all three valves, then go and look.', 'Open valve 1 for a while, close it, open valve 2, then go and look.', 'Open valve 1 and listen at the door.', "It can't be done."], answer: 1 }, solution: 1,
    hints: ['Your eyes are not the only thing that can tell you about a lamp.', 'A lamp that has been burning stays warm after it goes out.', 'Make one lamp lit, one warm and one cold.', 'B: the lit lamp is valve 2, the warm dark one is valve 1, the cold one is valve 3.'],
    explain: 'Lit = valve 2. Dark but warm = valve 1. Cold = valve 3. And whoever shut the gas off last night knew exactly which valve to turn.',
  }),
  P({
    id: '020', title: 'Exhibit Numbers', giver: 'tortle', template: 'arrange', ribbits: 40, required: false,
    text: "Nine plaques, numbered 1 to 9. Arrange them in the 3 × 3 frame so that every row, every column and both diagonals add up to 15.",
    params: { kind: 'magic3', tokens: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ({ id: String(n), label: String(n) })) },
    solution: ['2', '7', '6', '9', '5', '1', '4', '3', '8'],
    hints: ['Which number belongs in the very centre?', '5 goes in the middle: it sits in four different lines.', 'The even numbers go in the corners.', '2 7 6 / 9 5 1 / 4 3 8.'],
    explain: '5 in the centre, even numbers in the corners, odd numbers on the edges. Every line adds to 15.',
  }),
  P({
    id: '022', title: "The Raven's Riddle", giver: 'quill', template: 'text', ribbits: 20, required: false,
    text: "I have a neck but no head. I have two arms but no hands. What am I? Precisely.",
    params: { accept: ['shirt', 'a shirt', 'the shirt', 'blouse', 'jumper', 'sweater', 'coat', 'jacket', 'dress', 'waistcoat', 'cardigan', 'top'] }, solution: 'shirt',
    hints: ['You might be wearing one right now.', 'It has sleeves.', 'A collar is a kind of neck.', 'Something you wear on your top half: a shirt.'],
    explain: 'A shirt! A neck (the collar) and two arms (the sleeves), and no head or hands at all.',
  }),
].map(d => [d.id, d]));
