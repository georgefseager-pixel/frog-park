# Puzzles

43 main puzzles + 5 bonus. Each is themed to where it's found and who hands it over. Classic puzzle *forms*
(river crossings, weighings, matchsticks, sliding blocks) are centuries old and free to use; every puzzle's
story, wording and art here is our own.

**Rules for every puzzle**
- One unambiguous answer (or the engine accepts every valid answer, e.g. matchsticks).
- No outside knowledge, no colour-only information, nothing that depends on English wordplay except the two
  marked riddles.
- Every puzzle with a state space (sliding blocks, river crossings, pipes, lights, paths, jugs, knight's leaps)
  is checked by a solver script before it ships (`tools/puzzles/verify.ts`): solvable, answer unique where
  required, minimum move count recorded.
- Hints: **Hint 1** points at the right way to think. **Hint 2** narrows it down. **Hint 3** gives most of the
  method. **Super Hint** practically gives the answer.

## Templates (what the engine needs to support)

| Code | Template | Used by |
|---|---|---|
| `choice` | Multiple choice (text or picture options) | 007, 012, 019, 023, 029, 037 |
| `number` | Number entry on a keypad (integer, decimal, or time) | 001, 003, 004, 009, 015, 016, 017, 025, 028, 030, 032, 033, 040, 041 |
| `text` | Short text entry with a list of accepted answers | 022, 027, 043 |
| `select` | Tap to select one or more things in a picture | 013, 014, 042 |
| `arrange` | Drag tokens into slots (seating, ordering, magic squares) | 008, 020, 034 |
| `sliding` | Sliding-block grid (blocks of any size, a target exit) | 011, 024 |
| `stack` | Tower of Hanoi (teacups and saucers) | 002 |
| `toggle` | Lights/levers that flip themselves and neighbours | 006, 036 |
| `matchstick` | Seven-segment matchstick equations; move N sticks; any valid equation accepted | 005 |
| `crossing` | River-crossing state machine (who's in the boat, banks, rules) | 038 |
| `jugs` | Pouring between containers | 039 |
| `pipes` | Rotate tiles to connect a path | 026 |
| `path` | Draw a route through nodes/edges (Euler paths, knight's leaps, polylines) | 010, 018, 035 |
| `spotdiff` | Find N differences between two pictures | 021 |

## The catalogue

**R** = required for the story. **◎** = Ribbits.

### Case 1: The Case of the Cold Teacup

| No. | Title | From / where | Type | ◎ | R |
|---|---|---|---|---|---|
| 001 | The Tie Drawer | Tiggle, lodgings | number | 10 | R |
| 002 | Teacups in a Tower | Mrs. Crumpet, tea room | stack | 20 | R |
| 003 | The Crumpet Cut | Mrs. Crumpet, tea room | number | 20 | |
| 004 | Pip's Papers | Pip, Lockbox | number | 30 | R |
| 005 | Basset's Bad Sum | Inspector Basset, Lockbox | matchstick | 25 | |
| 006 | The Lamplighter's Levers | Gerald, Buttonhole Lane | toggle | 20 | |
| 007 | The Counterfeit Medal | Inspector Basset, Scotland Yarn | choice | 30 | |
| 008 | A Seat at the Table | Mrs. Crumpet, lodgings (evening) | arrange | 20 | |

**001 The Tie Drawer.** "Brother keeps five red ties and five navy ties in one drawer, all jumbled up, right at the
back of the wardrobe where it's darker than the inside of a teapot! How many ties must I pull out to be *sure*
I've got two the same colour?"
- **Answer:** 3. (Two could differ; the third must match one of them.)
- Hints: 1) Think about the unluckiest way your grabs could go. 2) The first two might be different colours. 3)
  There are only two colours, so what must the third one be? · Super: two ties can be one of each colour; a third
  *must* match one.

**002 Teacups in a Tower.** Three nested teacups (small, medium, large) sit stacked on the left saucer. Move the
whole stack to the right saucer. Move one cup at a time; never put a bigger cup on a smaller one.
- **Answer:** any valid sequence (minimum 7 moves; finishing in 7 earns a "Perfectly Polite" stamp).
- Hints: 1) The large cup must move exactly once, to the right saucer, onto nothing. 2) So first, the two smaller
  cups need to be out of the way, on the middle saucer. 3) Small→right, medium→middle, small→middle. · Super: S→R,
  M→Mid, S→Mid, L→R, S→L, M→R, S→R.

**003 The Crumpet Cut.** "With three straight cuts of my knife, and no moving the pieces between cuts, what's the
most pieces I can cut one round crumpet into?"
- **Answer:** 7.
- Hints: 1) Don't cut every line through the middle. 2) Each new cut should cross every earlier cut. 3) Two cuts
  that cross make 4 pieces; a third that crosses both, away from where they meet, adds 3 more. · Super: 4 + 3 = 7.

**004 Pip's Papers.** "First customer bought 'alf my papers and 'alf a paper more. Second bought 'alf what was
left and 'alf a paper more. Third bought 'alf what was left and 'alf a paper more. Then I 'ad none, and I never
tore a single paper! How many did I start with?"
- **Answer:** 7. (7 → sells 4 → 3 → sells 2 → 1 → sells 1 → 0.)
- Hints: 1) Work backwards from the end. 2) Before the third customer, Pip had a number where "half plus half" is
  all of it. 3) That's 1. Before the second customer: x/2 + 1/2 left 1, so x = 3. · Super: 1, then 3, then 7.

**005 Basset's Bad Sum.** Matchsticks on Basset's desk spell `6 + 4 = 4`. Move **one** matchstick to make a true
equation.
- **Answers (both accepted):** `0 + 4 = 4` (move the middle stick of the 6 to its top-right) or `8 − 4 = 4` (take the
  upright stick from the + and add it to the 6). The engine accepts any valid equation reached in one move.
- Hints: 1) You can change a digit *or* the sign. 2) A 6 is one stick away from two other digits. 3) Turning + into
  − frees a stick. · Super: make the 6 into an 8, using the stick from the +.

**006 The Lamplighter's Levers.** Five gas lamps in a row, all out. Each lever flips its own lamp *and* its
neighbours (on↔off). Light all five.
- **Answer:** pull levers 1 and 4 (or 2 and 5). Verified by the toggle solver.
- Hints: 1) Lever 1 only touches two lamps. 2) Try to light each lamp exactly once. 3) Lever 1 lights lamps 1–2;
  which single lever lights 3, 4 and 5? · Super: levers 1 and 4.

**007 The Counterfeit Medal.** "Eight medals look identical, but one fake is lighter. With a balance scale, what's
the fewest weighings that *guarantees* finding it?" Options: 1 / 2 / 3 / 4.
- **Answer:** 2. (Weigh 3 vs 3. Balanced → it's one of the other 2: weigh them. Unbalanced → take the lighter 3, weigh
  1 vs 1.)
- Hints: 1) You don't have to weigh all eight at once. 2) Split them into three groups. 3) 3, 3 and 2. · Super: 3
  vs 3, then one more weighing finishes it either way.

**008 A Seat at the Table.** A square tea table, one seat on each side. Seat the Colonel, Montague, Pip and
Inspector Basset. *The Colonel won't sit next to Montague* (they've quarrelled). Who sits opposite Pip?
- **Answer:** Inspector Basset. (The Colonel and Montague must sit opposite each other, so Pip and Basset are
  opposite each other too.) Drag the four into seats; any arrangement satisfying the rule is accepted, then the
  question is answered automatically from it.
- Hints: 1) At a square table, each seat has two neighbours and one opposite. 2) Where can Montague go if he can't
  sit beside the Colonel? 3) Opposite him. · Super: Colonel and Montague face each other, so Pip faces Basset.

### Case 2: The Case of the Spring-Heeled Phantom

| No. | Title | From / where | Type | ◎ | R |
|---|---|---|---|---|---|
| 009 | The Museum Steps | Tiggle, museum steps | number | 30 | |
| 010 | The Constables' Round | Inspector Basset, Grand Hall | path | 40 | |
| 011 | The Display Drawer | The smashed case, gallery | sliding | 50 | R |
| 012 | Marvello's Cups | Marvello, Grand Hall | choice | 20 | |
| 013 | Four Cards | Marvello, Lockbox | select | 40 | |
| 014 | Lady Loftwick's Hatboxes | Lady Loftwick, Grand Hall | select | 30 | |
| 015 | Quill's Catalogue | Quill, Grand Hall | number | 30 | |
| 016 | The Whale's Ribs | Whale skeleton, gallery | number | 30 | |
| 017 | The Professor's Clock | Curator's office | number | 30 | |
| 018 | The Phantom's Leap | The roof | path | 50 | R |
| 019 | The Valve Room | Gas valve room door, Grand Hall | choice | 40 | R |
| 020 | Exhibit Numbers | Gallery display plaques | arrange | 40 | |
| 021 | Portrait of a Poodle | Lady Loftwick, Day 2 | spotdiff | 30 | |
| 022 | The Raven's Riddle | Quill, Day 2 | text | 20 | |

**009 The Museum Steps.** Ten steps up to the museum doors. Tiggle climbs one or two steps at a time. In how many
different ways can he get to the top?
- **Answer:** 89. (Ways to step n = ways(n−1) + ways(n−2): 1, 2, 3, 5, 8, 13, 21, 34, 55, 89.)
- Hints: 1) Try 1, 2, 3 steps first and count. 2) The last move onto any step was a 1-step or a 2-step. 3) So
  ways(n) = ways(n−1) + ways(n−2). · Super: 1, 2, 3, 5, 8… keep going to the tenth.

**010 The Constables' Round.** A floor plan of the museum's six rooms and their doorways. Basset wants his constable
to walk through **every doorway exactly once**. Draw the route. (Designed with exactly two rooms that have an odd number of
doors, so the route must start in one and end in the other; the solver confirms an Euler path exists.)
- **Answer:** any route that uses every doorway exactly once.
- Hints: 1) Count the doorways in each room. 2) A room with an odd number of doors must be where you start or
  finish. 3) Start in the Map Room. · Super: Map Room → … (full route shown, generated by the solver).

**011 The Display Drawer.** The base of the smashed case has a sliding-block drawer; the 2×2 jewel tray must slide
out of the gap at the bottom. (Layout finalised with the sliding solver: target 20–30 minimum moves.)
- **Answer:** any sequence that frees the tray. Inside: the counterfeit's broken base and some lead shot.
- Hints: generated from the solver's solution (key moves for 1–3, the first ten moves for the Super Hint).

**012 Marvello's Cups.** "A marble under the *middle* cup. I swap left and middle. Then middle and right. Then left
and right. Where is the marble?" Options: Left / Middle / Right.
- **Answer:** Right. (Middle → left → left → right.)
- Hints: 1) Follow only the marble. 2) After swap one, it's on the left. 3) Swap two doesn't touch the left cup. ·
  Super: the last swap carries it from left to right.

**013 Four Cards.** Each card has a letter on one side and a number on the other. Marvello claims: *"If a card has a
vowel on one side, it has an even number on the other."* Showing: **E**, **K**, **4**, **7**. Which cards must you
turn over to test his claim? (Tap all that apply.)
- **Answer:** E and 7.
- Hints: 1) Which cards could *break* the rule? 2) An even number with a consonant behind it breaks nothing. 3) An
  odd number with a vowel behind it *would*. · Super: the vowel, and the odd number.

**014 Lady Loftwick's Hatboxes.** Three hatboxes, labelled "Bonnets," "Bows" and "Bonnets & Bows." Every label is
wrong. You may peek at one item from one box. Which box should you peek into to fix all three labels?
- **Answer:** the box labelled "Bonnets & Bows."
- Hints: 1) The mixed label is wrong too, so that box holds only one kind. 2) One peek tells you what it holds.
  3) Then the other two labels can only go one way. · Super: peek into "Bonnets & Bows."

**015 Quill's Catalogue.** "Exhibits 1, 1, 2, 6, 24, … The next catalogue number, precisely?"
- **Answer:** 120. (×1, ×2, ×3, ×4, ×5.)
- Hints: 1) Look at how each number relates to the one before. 2) It's not adding. 3) 1×2 = 2, 2×3 = 6… ·
  Super: 24 × 5.

**016 The Whale's Ribs.** A triangle with two extra lines from its top corner down to its base (so four lines from
the top, counting the two sides) and one line straight across the middle. How many triangles?
- **Answer:** 12. (Any two of the four top-lines plus either the base or the crossbar: 6 × 2.)
- Hints: 1) Every triangle uses the top corner. 2) It needs two lines from the top and one across. 3) Count pairs of
  top-lines (6), then times the across-lines (2). · Super: 6 × 2.

**017 The Professor's Clock.** "My office clock loses five minutes every hour. I set it right at noon. It now shows
half past five. What's the *real* time?"
- **Answer:** 6:00. (It shows 55 minutes for every 60; it shows 330 minutes, so 360 have passed.)
- Hints: 1) How much does the clock show for each real hour? 2) 55 minutes. 3) How many lots of 55 minutes is
  5½ hours? · Super: six real hours have passed.

**018 The Phantom's Leap.** A grid of rooftops, chimneys blocking some squares. Jack's spring boots only leap in an
L-shape (two squares one way, one the other). Starting from the gallery skylight, find the route to the curator's
office skylight in the fewest leaps. (Grid designed so the minimum is 4 leaps; verified by BFS.)
- **Answer:** any 4-leap route. Story result: the only way to the office is across the Grand Hall skylight, exactly
  where the guests saw the silhouette.
- Hints: from the solver.

**019 The Valve Room.** Three gas valves in a locked room; three lamps in the gallery out of sight. You may go into
the gallery only once. How do you work out which valve feeds which lamp? Options:
  a) Open all three and look. b) Open valve 1 for a while, close it, open valve 2, then go and look. c) Open valve 1
  and listen. d) It can't be done.
- **Answer:** b. (Lit lamp = valve 2; unlit but warm = valve 1; cold = valve 3.)
- Hints: 1) Your eyes aren't the only sense you can use. 2) A lamp that's been lit stays warm. 3) Make one lamp lit,
  one warm and one cold. · Super: b.

**020 Exhibit Numbers.** Nine plaques, numbered 1–9, go in a 3×3 grid so that every row, column and diagonal adds up
to 15.
- **Answer:** any magic square (all 8 rotations/reflections accepted), e.g. `2 7 6 / 9 5 1 / 4 3 8`.
- Hints: 1) Which number belongs in the very centre? 2) 5. 3) Even numbers go in the corners. · Super: 2 7 6 / 9 5 1 /
  4 3 8.

**021 Portrait of a Poodle.** Lady Loftwick's portrait, and the "improved" copy she had painted. Find the 5
differences. (Made from one generated image; the differences are edited in locally, so their positions are exact.)
- **Answer:** tap all five.

**022 The Raven's Riddle.** "I have a neck but no head, two arms but no hands. What am I?" *(wordplay riddle)*
- **Answers accepted:** shirt, a shirt, the shirt, blouse, jumper, sweater, coat, jacket, dress.
- Hints: 1) You might be wearing one. 2) It has sleeves. 3) A collar is a kind of neck. · Super: something you wear on
  your top half.

### Case 3: The Case of the Clockwork Witness

| No. | Title | From / where | Type | ◎ | R |
|---|---|---|---|---|---|
| 023 | Gear Trouble | The loom's gearbox, factory floor | choice | 30 | |
| 024 | The Factory Clock | The factory clock face | sliding | 50 | R |
| 025 | Nell's Ballot | Nell's picket, factory gate | number | 30 | |
| 026 | The Boiler Room Pipes | Boiler, factory floor | pipes | 40 | |
| 027 | Tock's Code | Tock, factory floor | text | 30 | |
| 028 | Springs and Weights | Cogwell's office, spring tester | number | 30 | |
| 029 | Who Works Nights? | Union hall | choice | 40 | |
| 030 | The Clockwork Climber | A toy on the factory line | number | 30 | |
| 031 | Cogwell's Safe | Cogwell's office | number | 50 | R |
| 032 | Through the Lint | Pip, the docks | number | 40 | |
| 033 | The Silver Chain | Nell, Lockbox | number | 40 | R |
| 034 | The Cylinder's Story | Tock's cylinder, Lockbox | arrange | 50 | R |
| 038 | Wolf, Lamb and Cabbage | Pip, the docks | crossing | 40 | |

*(No. 038 sits in Case 3 for the story's wink; numbers are assigned by puzzle, not by order found.)*

**023 Gear Trouble.** Five gears in a row, each touching the next. The first turns clockwise. Which way does the
fifth turn? Options: Clockwise / Anticlockwise / It jams.
- **Answer:** Clockwise. (Directions alternate: CW, ACW, CW, ACW, CW.)

**024 The Factory Clock.** An 8-tile sliding puzzle (3×3) of the clock face with Cogwell's portrait. Restore the
picture. Starting layout chosen from solvable permutations with a 16–22 move optimum (verified).
- **Answer:** any sequence that solves it. Behind the clock: the factory's order book.

**025 Nell's Ballot.** "Thirty workers. Eighteen voted to strike, fifteen voted for a pay rise, five voted for
neither. How many voted for *both*?"
- **Answer:** 8. (30 − 5 = 25 voted for something; 18 + 15 − 25 = 8.)

**026 The Boiler Room Pipes.** A 5×5 grid of pipe tiles; rotate them to connect the boiler to the whistle.
(Layout and uniqueness verified by the pipe solver.)
- **Answer:** the connected configuration.

**027 Tock's Code.** Tock says: "CLICK. 20. 9. 3. 11." What word?
- **Answer:** TICK. (A=1, B=2…)
- Hints: 1) Numbers for letters. 2) The simplest way. 3) A is 1. · Super: T is the 20th letter.

**028 Springs and Weights.** "Hang 150 g on this spring and it's 16 cm long. Hang 300 g and it's 22 cm. How long is
it with nothing on it?"
- **Answer:** 10 (cm). (150 g more adds 6 cm, so 150 g adds 6 cm; 16 − 6 = 10.)

**029 Who Works Nights?** Three workers (Nell, Bolt, Fuse), three shifts (morning, afternoon, night), three
machines (loom, press, kiln). Clues: Nell doesn't work mornings. The loom runs in the afternoon. Bolt works the
press. Fuse works mornings. Who works nights, and on what? Options: Nell/loom, Nell/kiln, Bolt/press, Fuse/kiln.
- **Answer:** Bolt, on the press. (Fuse: morning. The loom is the afternoon machine and Bolt works the press, so Bolt
  isn't afternoon: Bolt is night. Nell is afternoon, on the loom. Fuse is on the kiln.)

**030 The Clockwork Climber.** A wind-up toy climbs a 10-foot chimney. Each winding it climbs 3 feet, then slips back
2 feet while being wound again. How many windings to reach the top?
- **Answer:** 8. (After 7 windings it's at 7 feet; the 8th climb reaches 10 before it can slip.)

**031 Cogwell's Safe.** A three-digit combination. Cogwell's notes (he never could remember it):
- `6 8 2`: one digit is right and in the right place.
- `6 1 4`: one digit is right but in the wrong place.
- `2 0 6`: two digits are right but both in the wrong place.
- `7 3 8`: nothing is right.
- `7 8 0`: one digit is right but in the wrong place.
- **Answer:** 042.
- Hints: 1) Start with the clue that rules things out. 2) 7, 3 and 8 are out. 3) From `7 8 0`, 0 is in, but not
  third. · Super: 0 first, 4 second, 2 third.

**032 Through the Lint.** Streets in a 4×3 grid of blocks. Only walking north or east, how many shortest routes go
from the factory gate (bottom-left) to the tea room (top-right)?
- **Answer:** 35. (7 moves, 3 of them north: choose 3 of 7.)

**033 The Silver Chain.** "I've a chain of seven silver links to pay my lodgings, one link a day for seven days.
The landlady gives change in links. What's the fewest links I need to cut?"
- **Answer:** 1. (Cut the third link: pieces of 1, 2 and 4 make every number from 1 to 7.)
- Story: solving it, Nell remembers Pinch's locket: "She paid for everything in links off that chain of hers, and
  kept the locket shut." (Leads to Pinch's desk drawer key → `letter_w`.)

**034 The Cylinder's Story.** Six sound snippets cut from Tock's cylinder (whistle, six chimes, the shout, the
crash, the threat, a typewriter's clatter). Using the clues (*the whistle ends the day shift; Big Bean's chimes
are counted on the hour; the typewriter was heard after the shift*), drag them into the true order and say what
time the recording was made.
- **Answer:** chimes ×6 → whistle → shout → crash → threat; recorded at **6 o'clock**. (The typewriter clatter
  isn't on the cylinder at all: a red herring snippet from a second, blank cylinder.)
- Story result: `cylinder` updated; the Tock testimony becomes breakable.

**038 Wolf, Lamb and Cabbage.** Pip's ferry across the Seams carries Tiggle and one passenger at a time: a toy wolf,
a toy lamb, a cabbage. Left alone, the wolf eats the lamb, and the lamb eats the cabbage. Get everything across.
- **Answer:** any valid sequence (minimum 7 crossings: lamb over; back; wolf over; lamb back; cabbage over; back;
  lamb over).
- After solving, Tiggle: "Imagine a wolf pretending to be a lamb. Nobody would ever let it on the boat!"
  Pip: "'Course they wouldn't. Daft idea."

### Case 4: The Case of the Hollow Heart

| No. | Title | From / where | Type | ◎ | R |
|---|---|---|---|---|---|
| 035 | Brother's Tie Pin | Lodgings, Tiggle alone | path | 50 | R |
| 036 | The Gas Lamps of Pudding Lane | Gerald, Buttonhole Lane | toggle | 50 | |
| 037 | Agatha's Sampler | Workshop ruins | choice | 40 | R |
| 039 | A Proper Cup of Tea | Pip, the cold tea room | jugs | 40 | |
| 040 | Stitch Count | Tiggle, Thimble Gardens | number | 30 | |
| 041 | Big Bean's Chimes | Sir Percival, court lobby | number | 30 | |
| 042 | Three Prisoners | Lockbox | select | 50 | |
| 043 | The Thimble Cipher | Recipe book, cold tea room | text | 60 | R |

**035 Brother's Tie Pin.** Nine pins in a 3×3 grid on Friggle's pincushion. Tiggle wants to thread one piece of
cotton through all nine using **four straight lines without lifting** (lines may go beyond the cushion).
- **Answer:** any 4-segment polyline through all 9 points (the classic solution extends past the grid). The engine
  checks point coverage geometrically.
- Story: when he solves it, Tiggle realises "I've been trying to stay inside Brother's lines. Maybe I don't have to."

**036 The Gas Lamps of Pudding Lane.** A 3×3 grid of lamps, some lit. Tapping a lamp flips it and the lamps
above, below, left and right of it. Light them all. (Starting pattern chosen from solvable states; minimum 3–5 taps;
verified.)

**037 Agatha's Sampler.** A half-burned stitch sampler: a row of stitch symbols following a pattern
(e.g. ✕ ○ ○ ✕ ○ ○ ○ ✕ ○ ○ ○ ○ ✕ …). What comes next? Four options.
- **Answer:** generated with the pattern rule "one more ○ before each ✕"; the answer is the next symbol(s).
- Story: the pattern is the same rhythm as the stitches on Tiggle's patch.

**039 A Proper Cup of Tea.** Pip needs exactly 4 cups of water for the big teapot, but only has a 3-cup jug and a
5-cup jug.
- **Answer:** any valid sequence (e.g. fill 5, pour into 3 → 2 left; empty 3; pour the 2 into 3; fill 5; top up the 3
  → 4 left in the 5).

**040 Stitch Count.** "How many squares can you find in this 4×4 grid on the bandstand floor?"
- **Answer:** 30. (16 + 9 + 4 + 1.)

**041 Big Bean's Chimes.** "Big Bean takes 6 seconds to strike six o'clock. How long does it take to strike
twelve?" (Percival, trying to be friendly.)
- **Answer:** 13.2 seconds. (6 chimes have 5 gaps of 1.2 s; 12 chimes have 11 gaps.)

**042 Three Prisoners.** Three prisoners in the Lockbox. Each always tells the truth or always lies.
A: "B is a liar." B: "C is a liar." C: "A and B are both liars." Tap every prisoner who tells the truth.
- **Answer:** B only.
- Hints: 1) Suppose C is telling the truth and see what happens. 2) Then B is a liar, so C is truthful… and A is a
  liar, so B is truthful. Contradiction. 3) So C lies; then B (who says C lies) is truthful. · Super: B.

**043 The Thimble Cipher.** The recipe-book line: `D KHDUW NHSW ZDUP QHYHU VOHHSV IRUHYHU`. Tiggle remembers the
little **3** on Mrs. Crumpet's thimble. Interface: a rotating letter wheel (the "thimble") to choose a shift, plus a
text box.
- **Answer:** A HEART KEPT WARM NEVER SLEEPS FOREVER (case and spacing ignored).
- Hints: 1) What could the number 3 have to do with letters? 2) Try moving each letter in the alphabet. 3) Move
  each letter three places *back*: D→A. · Super: D is A, K is H, H is E…

### Bonus: Mrs. Crumpet's Teatime Teasers (post-game)

| No. | Title | Type | Answer |
|---|---|---|---|
| B1 | Sugar Lumps | number | "Sugar lumps in a square box, 4 along each side, but only the outside layer is pink. How many are pink?" A 4×4×4 cube: 64 − 8 inner = **56** |
| B2 | The Scone Queue | arrange | Five customers' order of arrival from four clues (designed + verified) |
| B3 | Doily Folding | choice | A doily folded twice and snipped: which pattern unfolds? |
| B4 | Kettle Logic | crossing | Three cooks, three apprentices; never more apprentices than cooks on either side (classic variant, solver-verified) |
| B5 | The Last Bun | number | "20 buns. We take turns eating 1, 2 or 3. Whoever eats the last bun has to do the washing up. You go first: how many should you take?" **3** (leave 17; then always make the pair of turns add to 4, so I'm left with the last one) |

## Ribbits total

Main puzzles: **1,505 ◎** (Case 1: 175 · Case 2: 480 · Case 3: 500 · Case 4: 350). **13 puzzles are required**
(540 ◎), so a player who skips every optional puzzle still unlocks the Gallery; everything else rewards exploring.
