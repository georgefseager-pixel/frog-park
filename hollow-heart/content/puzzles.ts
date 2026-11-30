// Puzzle definitions. Templates live in src/puzzles/. Each def carries a `solution` in its template's
// answer format, which the verifier (tools/puzzles/verify.ts) and the playthrough bot use.

export interface PuzzleDef {
  id: string;
  title: string;
  giver: string;          // character id shown on the intro card
  template: 'number' | 'text' | 'choice' | 'select' | 'arrange' | 'stack' | 'toggle' | 'matchstick' | 'sliding' | 'crossing' | 'jugs' | 'pipes' | 'path' | 'spotdiff' | 'cipher';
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
    id: '021', title: 'Portrait of a Poodle', giver: 'loftwick', template: 'spotdiff', ribbits: 30, required: false,
    text: "My portrait, darling. And the \"improved\" copy I had painted for the Grand Hall. The painter took FIVE liberties. Find them all.",
    params: { a: 'assets/puzzles/021a.png', b: 'assets/puzzles/021b.png', w: 160, h: 128, diffs: [[74, 19, 23, 16], [108, 26, 32, 30], [93, 47, 9, 9], [35, 56, 16, 36], [6, 6, 20, 36]] },
    solution: [0, 1, 2, 3, 4],
    hints: ['Start with the brightest colours. Is every bow the same?', 'Compare the lamp on the desk.', "Look at Lady Loftwick's cheeks, and what she's holding.", 'The bow on her head, the lamp, a cheek, the lorgnette, and the bust on the shelf.'],
    explain: 'A blue bow, a red lamp, one cheek without its blush, no lorgnette, and the bust looking the other way.',
  }),
  P({
    id: '022', title: "The Raven's Riddle", giver: 'quill', template: 'text', ribbits: 20, required: false,
    text: "I have a neck but no head. I have two arms but no hands. What am I? Precisely.",
    params: { accept: ['shirt', 'a shirt', 'the shirt', 'blouse', 'jumper', 'sweater', 'coat', 'jacket', 'dress', 'waistcoat', 'cardigan', 'top'] }, solution: 'shirt',
    hints: ['You might be wearing one right now.', 'It has sleeves.', 'A collar is a kind of neck.', 'Something you wear on your top half: a shirt.'],
    explain: 'A shirt! A neck (the collar) and two arms (the sleeves), and no head or hands at all.',
  }),

  // ---------- Case 3 ----------
  P({
    id: '023', title: 'Gear Trouble', giver: 'tiggle', template: 'choice', ribbits: 30, required: false,
    text: "Five gears in a row on the loom, each one touching the next. The first gear turns clockwise.\n\nWhich way does the fifth gear turn?",
    params: { options: ['Clockwise', 'Anticlockwise', 'It jams'], answer: 0 }, solution: 0,
    hints: ['Touching gears always turn in opposite directions.', 'Gear 1 clockwise, gear 2 anticlockwise…', 'Odd-numbered gears all turn the same way as gear 1.', 'Gear 5 is odd: clockwise.'],
    explain: 'Each gear reverses the one before it: clockwise, anticlockwise, clockwise, anticlockwise, clockwise.',
  }),
  P({
    id: '024', title: 'The Factory Clock', giver: 'friggle', template: 'sliding', ribbits: 50, required: true,
    text: "The great factory clock's face is made of sliding tiles, and somebody has jumbled them. Put the numbers 1 to 8 back in order, reading left to right, with the gap in the bottom-right corner.",
    params: { w: 3, h: 3, goal: 'home', home: {"t1": [0, 0], "t2": [1, 0], "t3": [2, 0], "t4": [0, 1], "t5": [1, 1], "t6": [2, 1], "t7": [0, 2], "t8": [1, 2]}, pieces: [{"id": "t1", "x": 2, "y": 0, "w": 1, "h": 1, "label": "1"}, {"id": "t2", "x": 0, "y": 1, "w": 1, "h": 1, "label": "2"}, {"id": "t3", "x": 2, "y": 2, "w": 1, "h": 1, "label": "3"}, {"id": "t4", "x": 1, "y": 0, "w": 1, "h": 1, "label": "4"}, {"id": "t5", "x": 0, "y": 0, "w": 1, "h": 1, "label": "5"}, {"id": "t6", "x": 1, "y": 2, "w": 1, "h": 1, "label": "6"}, {"id": "t7", "x": 1, "y": 1, "w": 1, "h": 1, "label": "7"}, {"id": "t8", "x": 0, "y": 2, "w": 1, "h": 1, "label": "8"}] },
    solution: [["t1",0,1],["t4",1,0],["t5",1,0],["t2",0,-1],["t7",-1,0],["t1",-1,0],["t3",0,-1],["t6",1,0],["t8",1,0],["t7",0,1],["t1",-1,0],["t5",0,1],["t4",-1,0],["t3",0,-1],["t5",1,0],["t4",0,1],["t2",1,0],["t1",0,-1],["t4",-1,0],["t5",-1,0],["t6",0,-1]],
    hints: ['Get the top row (1, 2, 3) right first, and then leave it alone.', 'Next, the left column: 4 and 7.', 'The last four tiles can be cycled round the gap until they fall into place.', 'Follow the Super Hint moves one at a time: twenty-one moves.'],
    explain: 'Top row first, then the left column, then cycle the last little square. Behind the clock face: the factory order book.',
  }),
  P({
    id: '025', title: "Nell's Ballot", giver: 'nell', template: 'number', ribbits: 30, required: false,
    text: "Thirty workers. Eighteen voted to strike. Fifteen voted for a pay rise. Five voted for neither.\n\nHow many voted for BOTH?",
    params: { answer: 8 }, solution: 8,
    hints: ['Start with the five who voted for neither.', 'So 25 workers voted for at least one thing.', '18 + 15 = 33. That counts the "both" voters twice.', '33 − 25 = 8.'],
    explain: '25 voted for something. 18 + 15 = 33 counts the both-voters twice, so 33 − 25 = 8 voted for both.',
  }),
  P({
    id: '026', title: 'The Boiler Room Pipes', giver: 'tiggle', template: 'pipes', ribbits: 40, required: false,
    text: "The pipes from the boiler to the factory whistle have been twisted every which way. Turn the tiles to make one unbroken pipe from the boiler (top left) to the whistle (bottom right).",
    params: {"w": 5, "h": 5, "tiles": [10, 3, 3, 5, 6, 9, 10, 10, 6, 9, 6, 12, 5, 5, 10, 5, 11, 6, 3, 5, 6, 10, 12, 9, 3], "start": [0, 0, 8], "end": [4, 4, 2]}, solution: [0, 2, 0, 3, 0, 0, 1, 1, 0, 3, 0, 1, 0, 0, 3, 0, 1, 0, 3, 0, 3, 2, 1, 3, 0],
    hints: ['Start at the boiler and work forwards one tile at a time.', 'A straight pipe only has two useful positions; a bend has four.', 'The route snakes down the left side before crossing the middle.', 'From the boiler: right, down twice, left, down twice, right twice, up, right, up twice, right, down three times to the whistle.'],
    explain: 'One long snaking pipe. Hiss… WHEEEE! The whistle blows, and every worker in the Lint looks round.',
  }),
  P({
    id: '027', title: "Tock's Code", giver: 'tock', template: 'text', ribbits: 30, required: false,
    text: "CLICK. WHIRR. Tock says: \"20. 9. 3. 11.\"\n\nWhat word is it saying?",
    params: { accept: ['tick'] }, solution: 'tick',
    hints: ['Each number stands for a letter.', 'Use the simplest code there is.', 'A is 1, B is 2, C is 3…', 'T (20), I (9), C (3), K (11): TICK.'],
    explain: 'A=1, B=2… so 20-9-3-11 spells TICK. Tock appears to be making a joke. Possibly its first.',
  }),
  P({
    id: '028', title: 'Springs and Weights', giver: 'cogwell', template: 'number', ribbits: 30, required: false,
    text: "Hang 150 grams on this spring and it is 16 cm long. Hang 300 grams on it and it is 22 cm long.\n\nHow long is the spring with nothing hanging on it? (In cm.)",
    params: { answer: 10, unit: 'cm' }, solution: 10,
    hints: ['How much longer does it get for the extra 150 grams?', '6 cm longer.', 'So the first 150 grams stretched it by 6 cm too.', '16 − 6 = 10 cm.'],
    explain: 'Every 150 g stretches it 6 cm. Take the first 150 g away: 16 − 6 = 10 cm.',
  }),
  P({
    id: '029', title: 'Who Works Nights?', giver: 'nell', template: 'choice', ribbits: 40, required: false,
    text: "Three workers: Nell, Bolt and Fuse. Three shifts: morning, afternoon, night. Three machines: loom, press and kiln.\n\n• Nell doesn't work mornings.\n• The loom runs in the afternoon.\n• Bolt works the press.\n• Fuse works mornings.\n\nWho works nights, and on which machine?",
    params: { options: ['Nell, on the loom', 'Nell, on the kiln', 'Bolt, on the press', 'Fuse, on the kiln'], answer: 2 }, solution: 2,
    hints: ['Fuse has the morning. So Nell and Bolt share afternoon and night.', 'The afternoon machine is the loom.', "Bolt works the press, so he can't be on the afternoon loom.", 'Bolt works nights, on the press.'],
    explain: 'Fuse: morning, kiln. Nell: afternoon, loom. Bolt: night, press.',
  }),
  P({
    id: '030', title: 'The Clockwork Climber', giver: 'tiggle', template: 'number', ribbits: 30, required: false,
    text: "A wind-up toy is climbing a 10-foot chimney. Each winding, it climbs 3 feet, then slips back 2 feet while it's being wound up again.\n\nHow many windings does it need to reach the top?",
    params: { answer: 8 }, solution: 8,
    hints: ['It gains 1 foot per winding overall… but not on the last one.', 'On its final climb it reaches the top before it can slip.', 'After 7 windings it is 7 feet up.', 'The 8th climb takes it from 7 feet to 10. Eight windings.'],
    explain: 'After 7 windings it stands at 7 feet. The 8th winding lifts it 3 feet to the top, and it never slips back.',
  }),
  P({
    id: '031', title: "Cogwell's Safe", giver: 'friggle', template: 'number', ribbits: 50, required: true,
    text: "Mr. Cogwell never could remember his safe combination, so he left himself clues.\n\n682: one digit is right and in the right place.\n614: one digit is right but in the wrong place.\n206: two digits are right but both in the wrong place.\n738: nothing is right.\n780: one digit is right but in the wrong place.\n\nWhat is the combination?",
    params: { answer: '042' }, solution: '042',
    hints: ['Start with the clue that rules things out.', '7, 3 and 8 are not in the code at all.', 'From 780: 0 is in the code, but not in the last place. From 206: 0 is not in the middle either.', '0 first, 4 second, 2 third: 042.'],
    explain: '738 rules out 7, 3 and 8. So 780 means 0 is in, not last; 206 puts 0 first and 2 last. 614 gives 4, not third: so 0-4-2. Cogwell\'s Stitching Day: the fourth of February.',
  }),
  P({
    id: '032', title: 'Through the Lint', giver: 'pip', template: 'number', ribbits: 40, required: false,
    text: "The Lint's streets make a grid, four blocks across and three blocks up. Walking only north or east, how many different shortest routes are there from the factory gate (bottom left) to the tea room (top right)?",
    params: { answer: 35 }, solution: 35,
    hints: ['Every shortest route has exactly 7 steps.', 'Four of them go east and three go north.', 'A route is just a choice of which 3 of the 7 steps go north.', 'Choose 3 from 7: 35 routes.'],
    explain: 'Any shortest route is 4 east steps and 3 north steps in some order: 7 × 6 × 5 ÷ (3 × 2 × 1) = 35.',
  }),
  P({
    id: '033', title: 'The Silver Chain', giver: 'nell', template: 'number', ribbits: 40, required: true,
    text: "A lodger has a chain of seven silver links to pay her rent, one link a day for seven days. The landlady will give change in links.\n\nWhat is the fewest number of links she needs to cut?",
    params: { answer: 1 }, solution: 1,
    hints: ['Pieces can be swapped back as change.', 'You want pieces that add up to every number from 1 to 7.', '1, 2 and 4 make every number up to 7.', 'Cut just the third link: pieces of 2, 1 and 4.'],
    explain: 'Cut the third link: you get a 2-piece, the single cut link, and a 4-piece. 1, 2 and 4 make every total from 1 to 7.',
  }),
  P({
    id: '034', title: "The Cylinder's Story", giver: 'tock', template: 'arrange', ribbits: 50, required: true,
    text: "Six sound snippets, copied from Tock's cylinder. Clues: the factory whistle ends the day shift; Big Bean's chimes are heard on the hour; the shout came just before the crash; the threat came last.\n\nOne snippet isn't from this cylinder at all. Put the five that are into their true order.",
    params: { kind: 'order', slots: 5, tokens: [{ id: 'typewriter', label: 'Clackety typing' }, { id: 'threat', label: '"You\'ll pay!"' }, { id: 'chimes', label: 'BONG ×6' }, { id: 'crash', label: 'CRASH' }, { id: 'shout', label: '"Nell! What—"' }, { id: 'whistle', label: 'WHEEE!' }], answer: ['chimes', 'whistle', 'shout', 'crash', 'threat'] },
    solution: ['chimes', 'whistle', 'shout', 'crash', 'threat'],
    hints: ['Big Bean chimes on the hour, before anything else happens in it.', 'The whistle blows as the shift ends, right after the chimes.', 'Shout, then crash, then the threat.', 'Chimes, whistle, shout, crash, threat. The typing is from somewhere else.'],
    explain: 'Six chimes, then the whistle. This was recorded at SIX o\'clock, at the end of the day shift, not at ten at night!',
  }),
  P({
    id: '038', title: 'Wolf, Lamb and Cabbage', giver: 'pip', template: 'crossing', ribbits: 40, required: false,
    text: "Pip's little ferry takes Tiggle and ONE passenger at a time across the Seams: a toy wolf, a toy lamb, and a cabbage.\n\nLeft alone together, the wolf will eat the lamb, and the lamb will eat the cabbage. Get everything across.",
    params: { items: [{ id: 'wolf', label: 'Wolf' }, { id: 'lamb', label: 'Lamb' }, { id: 'cabbage', label: 'Cabbage' }], capacity: 1, forbidden: [['wolf', 'lamb'], ['lamb', 'cabbage']], ferryman: 'Tiggle' },
    solution: [['lamb'], [], ['wolf'], ['lamb'], ['cabbage'], [], ['lamb']],
    hints: ['The lamb is the trouble-maker: it can be left with nothing.', 'Take the lamb across first.', 'You may bring a passenger BACK.', 'Lamb over; back; wolf over; lamb back; cabbage over; back; lamb over.'],
    explain: 'Seven crossings. The trick is bringing the lamb back again. Pip: "Imagine a wolf pretending to be a lamb. Nobody\'d let it on the boat!"',
  }),

  // ---------- Case 4 ----------
  P({
    id: '035', title: "Brother's Pincushion", giver: 'tiggle', template: 'path', ribbits: 50, required: true,
    text: "Nine pins on Brother's pincushion, in three neat rows. Thread one piece of cotton through all nine pins using just FOUR straight lines, without lifting the needle.\n\nThe lines are allowed to go past the edge of the cushion. Tap the points in order.",
    params: { kind: 'polyline', maxSegments: 4, w: 4, h: 4, nodes: [{"id": "0,0", "x": 0, "y": 0, "dot": true}, {"id": "1,0", "x": 1, "y": 0, "dot": true}, {"id": "2,0", "x": 2, "y": 0, "dot": true}, {"id": "3,0", "x": 3, "y": 0}, {"id": "0,1", "x": 0, "y": 1, "dot": true}, {"id": "1,1", "x": 1, "y": 1, "dot": true}, {"id": "2,1", "x": 2, "y": 1, "dot": true}, {"id": "3,1", "x": 3, "y": 1}, {"id": "0,2", "x": 0, "y": 2, "dot": true}, {"id": "1,2", "x": 1, "y": 2, "dot": true}, {"id": "2,2", "x": 2, "y": 2, "dot": true}, {"id": "3,2", "x": 3, "y": 2}, {"id": "0,3", "x": 0, "y": 3}, {"id": "1,3", "x": 1, "y": 3}, {"id": "2,3", "x": 2, "y": 3}, {"id": "3,3", "x": 3, "y": 3}] },
    solution: ['0,0', '3,0', '0,3', '0,0', '2,2'],
    hints: ['Four lines through nine pins is impossible if you stay inside the square.', 'The cotton is allowed to go past the edge of the cushion.', 'Run the first line along the top row and keep going one space further.', 'Top row out past the edge, diagonal back down to below the bottom-left pin, straight up the left side, then diagonal across the middle.'],
    explain: 'The trick is going outside the lines. Tiggle: "I\'ve been trying to stay inside Brother\'s lines. Maybe I don\'t have to."',
  }),
  P({
    id: '036', title: 'The Gas Lamps of Pudding Lane', giver: 'gerald', template: 'toggle', ribbits: 50, required: false,
    text: "Ah — nine lamps in a square. Tap a lamp and it flips, along with the lamps above, below, left and right of it.\n\nAh — can you light all nine?",
    params: { w: 3, h: 3, start: [0, 1, 1, 1, 0, 1, 1, 1, 0], pattern: 'cross' }, solution: [0, 4, 8],
    hints: ['The middle lamp flips five lamps at once.', 'Corner lamps flip three.', 'It takes exactly three taps.', 'Tap the top-left corner, the centre, and the bottom-right corner.'],
    explain: 'Three taps along the diagonal: top-left, centre, bottom-right. Every lamp ends up lit.',
  }),
  P({
    id: '037', title: "Agatha's Sampler", giver: 'tiggle', template: 'choice', ribbits: 40, required: true,
    text: "A half-burned stitch sampler hangs on the Workshop wall. The stitches go:\n\n✕ ○ ✕ ○ ○ ✕ ○ ○ ○ ✕ ○ ○ ○ ○ ✕ …\n\nHow many ○ stitches come before the next ✕?",
    params: { options: ['4', '5', '6', '7'], answer: 1 }, solution: 1,
    hints: ['Count the ○ stitches between each pair of ✕.', '1, then 2, then 3, then 4…', 'Each group has one more than the last.', 'Next comes 5.'],
    explain: 'One more ○ each time: 1, 2, 3, 4, 5. Tiggle looks at his heart patch. Its stitches go in exactly the same rhythm.',
  }),
  P({
    id: '039', title: 'A Proper Cup of Tea', giver: 'pip', template: 'jugs', ribbits: 40, required: false,
    text: "Mrs. Crumpet's big teapot needs EXACTLY four cups of water, or it's not proper tea. But I've only got a 3-cup jug and a 5-cup jug, and no markings on either.",
    params: { caps: [3, 5], target: 4 }, solution: [['fill', 1], ['pour', 1, 0], ['empty', 0], ['pour', 1, 0], ['fill', 1], ['pour', 1, 0]],
    hints: ['Fill the big jug first.', 'Pour from the big jug into the small one until it is full. What is left?', 'Empty the small jug and pour the 2 cups into it. Then fill the big jug again.', 'Top up the small jug from the big one: exactly 4 cups are left in the big jug.'],
    explain: 'Fill 5, pour 3 away into the small jug (2 left), empty the small jug, move the 2 across, fill the big jug, top up the small one: 4 cups left. Proper tea.',
  }),
  P({
    id: '040', title: 'Stitch Count', giver: 'tiggle', template: 'number', ribbits: 30, required: false,
    text: "The bandstand floor is tiled in a 4 × 4 grid.\n\nHow many squares of ANY size can you find in it?",
    params: { answer: 30 }, solution: 30,
    hints: ['Don\'t only count the little squares.', 'There are 16 small squares.', 'Then count the 2 × 2 squares, the 3 × 3 squares, and the big one.', '16 + 9 + 4 + 1 = 30.'],
    explain: '16 small, 9 two-by-two, 4 three-by-three, and 1 big square: 30.',
  }),
  P({
    id: '041', title: "Big Bean's Chimes", giver: 'percival', template: 'number', ribbits: 30, required: false,
    text: "Big Bean takes six seconds to strike six o'clock.\n\nHow many seconds does it take to strike twelve? A Pricklesworth expects precision, Master Taggle.",
    params: { answer: 13.2, decimal: true, unit: 'seconds' }, solution: 13.2,
    hints: ['The time is in the gaps BETWEEN chimes.', 'Six chimes have five gaps.', 'So each gap is 6 ÷ 5 = 1.2 seconds.', 'Twelve chimes have eleven gaps: 11 × 1.2 = 13.2.'],
    explain: 'Six chimes, five gaps of 1.2 s. Twelve chimes, eleven gaps: 13.2 seconds. Sir Percival looks almost impressed.',
  }),
  P({
    id: '042', title: 'Three Prisoners', giver: 'tiggle', template: 'select', ribbits: 50, required: false,
    text: "Three prisoners in the Lockbox. Each one always tells the truth, or always lies.\n\nA says: \"B is a liar.\"\nB says: \"C is a liar.\"\nC says: \"A and B are both liars.\"\n\nTap every prisoner who tells the truth.",
    params: { items: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }, { id: 'C', label: 'C' }], answer: ['B'] }, solution: ['B'],
    hints: ['Suppose C is telling the truth, and see what follows.', 'Then A and B are both liars. But A lying means B tells the truth. That breaks it.', 'So C is a liar. That makes B (who says C lies) truthful.', 'Only B tells the truth.'],
    explain: 'If C told the truth, A and B would both lie, but A lying makes B truthful. So C lies, B tells the truth, and A (who calls B a liar) lies.',
  }),
  P({
    id: '043', title: 'The Thimble Cipher', giver: 'tiggle', template: 'cipher', ribbits: 60, required: true,
    text: "The line in Mrs. Crumpet's recipe book, in Agatha's hand. Mrs. Crumpet's thimble had a tiny 3 on it.\n\nTurn the thimble wheel to decode the message, then write out what it says.",
    params: { cipher: 'D KHDUW NHSW ZDUP QHYHU VOHHSV IRUHYHU', accept: ['a heart kept warm never sleeps forever'] }, solution: 'a heart kept warm never sleeps forever',
    hints: ['What could the number 3 have to do with letters?', 'Try moving every letter along the alphabet.', 'Move each letter three places BACK: D becomes A.', 'D is A, K is H, H is E… "A HEART KEPT WARM…"'],
    explain: 'Shift every letter back three: "A HEART KEPT WARM NEVER SLEEPS FOREVER." The Stilled can be saved!',
  }),
].map(d => [d.id, d]));
