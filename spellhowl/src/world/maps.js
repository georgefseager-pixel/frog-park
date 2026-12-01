/* Overworld maps: the village (no name until you give it one), three interiors, and three wild areas
 * (Drizzle Dell, Mossy Glade, Honey Hill). Built with small drawing helpers so layouts stay
 * readable and editable.
 *
 * Tile codes:  . grass   * flowers   " tall grass (critters roam)   = path   # ledge   ~ pond   u puddle
 *              T tree   t bush   o rock   - | picket fence   L lantern   S sign   m mailbox
 *              g mushroom   Y stump   h beehive
 * Interiors:   X ceiling   W wall   w window   _ floor   k counter   B bed   K shelf   F stove
 *              R rug   b table   p potted plant   M exit mat
 * Buildings are objects with a footprint; their door tile warps inside. */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});

  function grid(w, h, fill) { return Array.from({ length: h }, () => Array(w).fill(fill)); }
  function rect(m, x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && i >= 0 && i < m[0].length) m[j][i] = c; }
  function put(m, list, c) { for (const [x, y] of list) if (m[y] && x >= 0 && x < m[0].length) m[y][x] = c; }
  function border(m, c, gaps = []) {
    const H = m.length, W = m[0].length;
    for (let x = 0; x < W; x++) { m[0][x] = c; m[H - 1][x] = c; }
    for (let y = 0; y < H; y++) { m[y][0] = c; m[y][W - 1] = c; }
    for (const [x, y] of gaps) m[y][x] = '.';
  }
  // organic blob of `c` (drifts, ice) inside a rectangle, deterministic
  function blob(m, cx, cy, rx, ry, c, seed = 1) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const a = Math.atan2(y - cy, x - cx);
      const wob = 1 + 0.22 * Math.sin(a * 3 + seed) + 0.12 * Math.sin(a * 5 + seed * 2);
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= wob * wob && m[y] && m[y][x] === '.') m[y][x] = c;
    }
  }
  function scatter(m, x0, y0, w, h, c, n, seed) {
    const H = SH.tiles.hash;
    for (let k = 0; k < n; k++) {
      const x = x0 + Math.floor(H(seed, k) * w), y = y0 + Math.floor(H(k, seed, 5) * h);
      if (m[y] && m[y][x] === '.') m[y][x] = c;
    }
  }
  const rows = (m) => m.map((r) => r.join(''));

  /* ============================ THE VILLAGE (named by the player at the end) ============================ */
  function town() {
    const W = 24, H = 22, m = grid(W, H, '.');
    // a grassy ledge to the north with one path up; round trees down the sides; along the south edge a
    // low hedge (tall trees there would hide the lane and the houses' doors), with open grass before it
    rect(m, 0, 0, W, 2, '#');
    for (let y = 0; y < H; y++) { m[y][0] = 'T'; m[y][W - 1] = 'T'; }
    for (let x = 0; x < W; x++) m[H - 1][x] = 't';
    // the village green (a ring path round a flower bed), the hill road, the east road and the south road
    rect(m, 7, 6, 9, 6, '='); rect(m, 9, 8, 5, 2, '*');
    rect(m, 11, 0, 1, 6, '=');
    rect(m, 16, 9, 8, 2, '=');
    rect(m, 11, 12, 2, H - 12, '=');
    // lanes to the doors
    rect(m, 3, 7, 1, 2, '='); rect(m, 3, 8, 4, 1, '=');        // home
    rect(m, 18, 7, 1, 2, '='); rect(m, 16, 8, 3, 1, '=');      // the Word Lab
    rect(m, 3, 17, 8, 1, '=');                                 // cottage
    rect(m, 13, 17, 4, 1, '=');                                // RAZZ's house (next to the south road)
    // lanterns on the green, signs, the mailbox
    put(m, [[7, 6], [15, 6], [7, 11], [15, 11]], 'L');
    put(m, [[9, 7]], 'S'); put(m, [[21, 8]], 'S'); put(m, [[14, 18]], 'S');
    put(m, [[4, 7]], 'm');
    // flower beds everywhere: by the doors, along the lanes, round the pond
    rect(m, 1, 9, 2, 2, '*'); rect(m, 4, 9, 3, 1, '*'); rect(m, 16, 7, 2, 1, '*'); rect(m, 19, 7, 3, 1, '*');
    rect(m, 20, 13, 3, 3, '*'); rect(m, 8, 13, 2, 3, '*'); rect(m, 2, 2, 3, 1, '*'); rect(m, 17, 11, 4, 1, '*');
    put(m, [[6, 3], [13, 2], [14, 5], [20, 12], [22, 15], [9, 18], [1, 18], [3, 19], [7, 20], [17, 19], [20, 20], [15, 20]], '*');
    // trees, bushes, rocks, the lily pond and a picket fence round the home garden
    put(m, [[8, 2], [9, 3], [14, 3], [15, 2], [22, 2], [6, 2]], 'T');   // none near the house roofs or the south lane
    put(m, [[6, 9], [13, 4], [15, 4], [20, 7], [10, 16], [21, 11]], 't');
    put(m, [[5, 13], [18, 11], [4, 18]], 'o');
    rect(m, 6, 14, 3, 2, '~');
    rect(m, 1, 7, 2, 1, '-'); rect(m, 5, 7, 2, 1, '-');
    return {
      id: 'town', name: 'THE VILLAGE', rows: rows(m), music: 'camp', theme: 'meadow', fx: 'petals', safe: true,   // (spellkin storage works here)
      buildings: [
        // footprints match the generated house art (art: SH.mapArt id); doors sit at the art's centre
        { x: 2, y: 3, w: 3, h: 4, roof: 'rose', door: 1, windows: [0, 2], icon: 'home', to: 'home', art: 'home' },
        { x: 16, y: 2, w: 5, h: 5, roof: 'sky', door: 2, windows: [0, 4], icon: 'book', to: 'lab', art: 'lab' },
        { x: 1, y: 13, w: 5, h: 4, roof: 'mint', door: 2, windows: [0, 4], icon: 'leaf', to: 'cottage', art: 'cottage' },
        // RAZZ's house: he sleeps in until you first head south after the bee queen, then bursts out
        { x: 14, y: 13, w: 5, h: 4, roof: 'lilac', door: 2, windows: [4], art: 'sleepy',
          latched: (S) => (S.flag('rivalMet') ? ['The door is shut. Someone has scrawled across it in fat black marker:', 'GONE NAMING STUFF. BACK NEVER. — RAZZ'] : ['The door is locked.', 'Someone inside is snoring very, very loudly.', 'A sign says: NAPPING. DO NOT KNOCK. (The sign has been signed. Twice.)']) },
      ],
      warps: [
        { x: 11, y: 0, to: 'hill', tx: 10, ty: 28, dir: 'up', gate: 'gateOpen' },
        { x: 23, y: 9, to: 'glade', tx: 1, ty: 11, dir: 'right' }, { x: 23, y: 10, to: 'glade', tx: 1, ty: 12, dir: 'right' },
        { x: 11, y: H - 1, to: 'meadow', tx: 12, ty: 1, dir: 'down', gate: 'southOpen', by: 'gardener' }, { x: 12, y: H - 1, to: 'meadow', tx: 13, ty: 1, dir: 'down', gate: 'southOpen', by: 'gardener' },
      ],
      signs: {
        '9,7': (S) => (S.town() ? [`${S.town()}`, 'A little village where every flower has a name.', '(Someone has added in crayon: "and every critter wants one")'] : ['The village sign.', 'There was a name on it once. The letters have all wandered off.']),
        '21,8': ['EAST · MOSSY GLADE', 'Shady trees and soft, springy moss.', 'Mind the grumpy mushrooms.'],
        '14,18': ['SOUTH · DRIZZLE DELL', 'A little rain cloud has got stuck over it.', 'Critters love the puddles. Mind your feet!'],
        '4,7': ['The inn\'s mailbox. There is a letter inside.', 'It is signed with a long, wobbly scribble. Whoever wrote it could not remember their own name.'],
      },
      npcs: [
        { id: 'guard', look: 'keeper', x: 11, y: 2, dir: 'down', name: 'THE BEEKEEPER', aside: [12, 2, 'left'], open: 'gateOpen',
          talk: (S) => S.gateOpen()
            ? ['The glade has gone all quiet. Was that you? Brilliant!', 'Up you go, then. Mind the honey, it is everywhere.', 'And if the big one is as big as they say... a word with three rules might just bind it.']
            : ['Bzz, careful! The bees on Honey Hill are all in a tizzy.', 'Our queen has gone all strange. She has stopped making honey and started gobbling up names!', 'The grumpy mushrooms in the glade to the east are her little helpers. Calm one down and I will let you up.'] },
        // minds the south road (Drizzle Dell) until the bee queen is beaten, then potters about the green
        { id: 'gardener', look: 'gardener', x: 12, y: 20, dir: 'up', wander: 2, name: 'THE GARDENER', aside: [13, 10, 'left'], open: 'southOpen',
          talk: (S) => S.southOpen()
            ? ['Ever since the rain came, Drizzle Dell is full of puddle frogs and teacup snails!', 'The snails are ever so slow, but when one finally bites, ouch! Watch it pull into its cup, then finish your word.', 'The frogs are the other way round. Little nips, but quick ones. Do not stop to think too long!', 'And the grumpy mushrooms love the wet. Some have stomped down there from the glade.']
            : S.southLines() },
        { id: 'child', look: 'kid', x: 8, y: 16, dir: 'down', wander: 1, name: 'THE BOY',
          talk: (S) => S.boundCount() ? ['You BOUND one?! And it follows you about?!', `${S.boundNames()[0]}? That is a silly name. I love it!`] : ['The critters out in the fields have no names at all. That is why they are so cross.', `${S.name('elder')} says if you bind one, you get to name it. With the word you bind it with!`, 'I would name mine PUDDING.'] },
      ],
    };
  }

  /* ============================ interiors ============================ */
  function room(W, H, exitX) {
    const m = grid(W, H, '_');
    rect(m, 0, 0, W, 1, 'X'); rect(m, 0, 1, W, 1, 'W');
    rect(m, 0, H - 1, W, 1, 'X'); for (let y = 0; y < H; y++) { m[y][0] = 'X'; m[y][W - 1] = 'X'; }
    m[H - 1][exitX] = 'M';
    return m;
  }
  function home() {
    const m = room(10, 9, 4);
    put(m, [[3, 1], [7, 1]], 'w'); m[1][1] = 'F';
    rect(m, 1, 3, 3, 1, 'k');
    m[2][7] = 'B'; m[3][7] = 'B'; m[2][8] = 'B'; m[3][8] = 'B';
    rect(m, 4, 5, 3, 2, 'R'); m[5][7] = 'b'; put(m, [[1, 6], [8, 6]], 'p');
    return {
      id: 'home', name: 'THE INN', rows: rows(m), interior: true, music: 'camp',
      warps: [{ x: 4, y: 8, to: 'town', tx: 3, ty: 7, dir: 'down' }],
      npcs: [{ id: 'gran', look: 'gran', x: 2, y: 2, dir: 'down', name: 'THE INNKEEPER', inn: true }],
      signs: { '1,1': ['The kettle is singing. It always is.'], '7,1': ['Sunshine, flowers, and a bee bumping into the glass.'] },
    };
  }
  function lab() {
    const m = room(12, 9, 6);
    for (let x = 1; x < 11; x++) m[1][x] = x === 6 ? 'w' : 'K';
    rect(m, 5, 2, 3, 6, 'R');
    put(m, [[10, 2]], 'K'); put(m, [[1, 7], [10, 7]], 'p');
    return {
      id: 'lab', name: 'THE WORD LAB', rows: rows(m), interior: true, music: 'camp',
      // a proper lab: a workbench of bubbling flasks, a chalkboard of formulas, a telescope
      buildings: [{ x: 1, y: 3, w: 3, h: 1, art: 'labbench' }, { x: 8, y: 2, w: 2, h: 1, art: 'chalkboard' }, { x: 9, y: 4, w: 2, h: 1, art: 'telescope' }],
      warps: [{ x: 6, y: 8, to: 'town', tx: 18, ty: 7, dir: 'down' }],
      npcs: [
        { id: 'elder', look: 'prof', x: 6, y: 3, dir: 'down', name: 'THE PROFESSOR', talk: (S) => S.elderLines() },
        { id: 'aide', look: 'aide', x: 9, y: 6, dir: 'left', wander: 1, name: 'THE ASSISTANT',
          talk: (S) => ['Something glows between the trees in the Mossy Glade. A moth with a lantern for a belly! When it flares up to bite, that is the moment to answer.', 'Every word you use in a battle is used up for good. No repeats!', 'And critters gobble words too. Watch what they mouth before they pounce.', `If ${S.boundCount() ? S.boundNames()[0] : 'a named friend'} has a name that fits the rules on screen, call it in. Friends help!`] },
      ],
      signs: { '3,1': ['Rows and rows of notebooks, all about the Erasure. Some of the pages have little bite marks.'],
        // (each prop answers from every tile of its footprint)
        ...Object.fromEntries([1, 2, 3].map((x) => [x + ',3', ['Flasks of every colour, all bubbling away. One is labelled in wobbly handwriting: DO NOT DRINK. PROBABLY.']])),
        ...Object.fromEntries([8, 9].map((x) => [x + ',2', ['The chalkboard is covered in sums. Underneath, in big letters: A NAME IS A PROMISE.']])),
        ...Object.fromEntries([9, 10].map((x) => [x + ',4', ['The telescope points up at Honey Hill. Something big and fuzzy is buzzing about up there.']])) },
    };
  }
  function cottage() {
    const m = room(8, 7, 3);
    m[1][2] = 'w'; m[1][5] = 'F'; m[3][5] = 'b'; m[2][1] = 'B'; m[3][1] = 'B'; m[5][6] = 'p';
    return {
      id: 'cottage', name: 'COTTAGE', rows: rows(m), interior: true, music: 'camp',
      warps: [{ x: 3, y: 6, to: 'town', tx: 3, ty: 17, dir: 'down' }],
      npcs: [{ id: 'mother', look: 'mum', x: 4, y: 4, dir: 'left', name: 'THE BAKER',
        talk: (S) => [`Oh, ${S.player()}! Off on an adventure?`, `${S.name('child')} keeps sneaking out to the pond. Kids!`, `If you get bumped about out there, go home to the inn. ${S.name('gran')}'s tea fixes everything.`] }],
    };
  }

  /* ============================ wild areas ============================ */
  function meadow() {
    // Drizzle Dell: a little rain cloud got stuck over it and never left. A branching route down
    // through dripping woods: two trails, west and east, joined by crossings. Long grass blocks one
    // side or the other on each stretch, so picking your way carefully avoids some of it, but not
    // all: the grass at the top, a stretch near the bottom where both sides are overgrown, and the
    // last bit to the flooded stream have to be waded through. (Critters notice you from 4 tiles
    // away, so walking past a patch is a gamble too.)
    // (Its id stays 'meadow', so old saves and warps still find it.) Opens once the bee queen is beaten.
    const W = 27, H = 48, m = grid(W, H, 'T');
    const H2 = SH.tiles.hash, XW = 5, XE = 21, YS = [5, 17, 29, 41];
    const open = (cx, cy, r) => {
      for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        if (x < 1 || y < 0 || x > W - 2 || y > H - 2) continue;
        if (Math.hypot(x - cx, y - cy) <= r) m[y][x] = '.';
      }
    };
    // the trails: in from the village, the two sides, the crossings, and out to the stream
    const segs = [[[13, 0], [13, YS[0]]], [[XW, YS[3]], [XW, YS[0]]], [[XE, YS[0]], [XE, YS[3]]], [[13, YS[3]], [13, 45]],
      ...YS.map((y) => [[XW, y], [XE, y]])];
    for (const [[x0, y0], [x1, y1]] of segs) {
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
      for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; open(x, y, 2.1 + 0.6 * H2(Math.round(x), Math.round(y), 3)); }
    }
    for (const y of YS) for (const x of [XW, XE]) open(x, y, 2.8);   // clearings where the trails meet
    for (const [[x0, y0], [x1, y1]] of segs) rect(m, Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) + 1, Math.abs(y1 - y0) + 1, '=');
    rect(m, 12, 0, 2, 4, '=');
    // the long grass. Unavoidable: where you come in, the west AND east of the third stretch, and the
    // way out. Avoidable: the west of the first stretch, the east of the second.
    const mid = (k) => (YS[k] + YS[k + 1]) / 2;
    [[13, 5.5, 4.8, 3.2], [XW, mid(0), 2.6, 1.7], [XE, mid(1), 2.6, 1.7], [XW, mid(2), 2.6, 1.9], [XE, mid(2), 2.6, 1.9], [13, 43.5, 3.6, 2.2]]
      .forEach(([x, y, rx, ry], i) => blob(m, x, y, rx, ry, '"', 30 + i));
    // ponds in the corners, and the flooded stream across the far end
    blob(m, 2.4, 18.4, 1.3, 1.2, '~', 40); blob(m, 24.6, 30.4, 1.3, 1.2, '~', 41);
    rect(m, 8, 46, 11, 2, '~');   // (water to the map's edge here: a row of trees would hide whoever stands on the bank)
    // puddles everywhere, and along the edges of the woods: bushes, mushrooms, rocks, flowers
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (m[y][x] !== '.') continue;
      const h = H2(x, y, 17), edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => m[y + dy][x + dx] === 'T');
      if (h < 0.11) m[y][x] = 'u';
      else if (edge && h > 0.86) m[y][x] = ['t', 'g', 'o', 't', 'g'][Math.floor(H2(y, x, 5) * 5)];
      else if (edge && h > 0.74) m[y][x] = '*';
    }
    put(m, [[XE, 9], [XW, 22], [9, 17], [17, 29], [XE, 36]], 'u');   // and a few right on the trail
    // the way on: a causeway over the stream, one tile wide, reached only past the fisherman's gaze
    // (he stands at 11,45 looking along row 45; the causeway starts at 13,45)
    for (let x = 9; x <= 17; x++) m[45][x] = 'T';
    m[45][11] = '.'; m[45][12] = '.'; m[45][13] = '='; m[45][14] = '.'; m[45][15] = 'S';
    m[46][13] = '='; m[47][13] = '=';
    m[3][15] = 'S';
    return {
      id: 'meadow', name: 'DRIZZLE DELL', rows: rows(m), music: 'battle', theme: 'rain', fx: 'rain',
      warps: [{ x: 12, y: 0, to: 'town', tx: 11, ty: 20, dir: 'up' }, { x: 13, y: 0, to: 'town', tx: 12, ty: 20, dir: 'up' },
        { x: 13, y: 47, to: 'crossing', tx: 2, ty: 1, dir: 'down' }],
      roamers: [{ enemy: 'frog', n: 3 }, { enemy: 'snail', n: 3 }, { enemy: 'moss', n: 2 }],
      npcs: [
        // the first of the Nameless: an old fisherman by the flooded stream, watching the trail
        { id: 'fisher', look: 'fisher', x: 11, y: 45, dir: 'right', name: 'NAMELESS',
          talk: (S) => [`${S.namelessName('fisher')} hums to himself as he fishes. The rain does not seem to bother him any more.`, 'Folk out past the stream gave their names away too. Some have been without for so long they have started to... change.', 'Mind the one with the grey umbrella.'],
          nameless: {
            sight: 4, team: ['frog', 'snail'], portrait: 'por_fisher', rules: [['field', 'water']], prompt: 'A WATER WORD · HE WAS A FISHERMAN',
            hello: (P) => ['...', 'Don\'t. Don\'t say it. Whatever you were about to call me.', 'I gave my name to the river years ago. Lighter that way. Nothing for the queen to eat. Nothing to lose.', 'And here you come, handing names out like sweets. Somebody ought to stop you.', 'Up you get, you two.'],
            shout: ['Up you get, you two!', 'Your turn, slowcoach.'],   // in the fight, as he sends out each one
            beaten: (P) => ['...both of them. Well.', 'Funny. All the while you were fighting, I kept almost hearing it. My name. Like a fish nibbling at the line.', 'Go on, then. If you are so set on it.'],
            after: (n, P) => [`${n}...`, 'Oh. Oh, there I am.', 'I remember the boat. I remember the river had a name too, and I used to say it every morning, like hello.', `Thank you, ${P}. Mind how you go. There are more of us out past the water, and they will not be as glad to see you.`],
          } },
      ],
      signs: {
        '15,3': ['DRIZZLE DELL', 'It has been raining here for days and days.', 'The trail splits up ahead. Something is splashing in the long grass. Something else is slurping.'],
        '15,45': ['SOUTH · OVER THE CAUSEWAY · THE CITY', 'The stream has burst its banks, but the old stone causeway still stands.', '(The rain seems to stop at the water.)'],
      },
    };
  }
  function crossing() {
    // The road from Drizzle Dell comes in at the top left, skirts down the west side of the city wall
    // and opens into a little square before the gate (which faces the camera, so you walk up into it).
    // Rooftops peek over the wall. The gate is shut: the city is for later.
    const W = 20, H = 16, m = grid(W, H, '.');
    border(m, 'T', [[2, 0]]);
    rect(m, 3, 1, 1, 8, 't');                                  // a hedge between the road and the city
    rect(m, 4, 1, 15, 7, 'X');                                 // inside the walls: out of bounds
    rect(m, 2, 0, 1, 12, '=');                                 // the road down
    rect(m, 2, 11, 16, 2, '=');                                // the square
    rect(m, 11, 9, 1, 2, '=');                                 // up to the gate
    put(m, [[7, 10], [15, 10], [5, 13], [17, 13]], 'L');
    rect(m, 13, 13, 3, 1, '*'); rect(m, 7, 13, 3, 1, '*'); put(m, [[1, 4], [1, 9], [18, 10], [4, 10], [17, 9]], '*');
    put(m, [[1, 2], [1, 7], [18, 14], [1, 14]], 't');
    m[10][5] = 'S';
    return {
      id: 'crossing', name: 'THE CITY GATE', rows: rows(m), music: 'camp', theme: 'meadow', fx: 'petals',
      buildings: [
        // rooftops beyond the wall (props: no doors)
        { x: 4, y: 4, w: 4, h: 3, art: 'home' }, { x: 13, y: 3, w: 5, h: 4, art: 'cottage' },
        // the wall and the gatehouse in its middle (the gate is the door)
        { x: 3, y: 8, w: 6, h: 1, art: 'citywall' }, { x: 14, y: 8, w: 6, h: 1, art: 'citywall' },
        { x: 9, y: 6, w: 5, h: 3, door: 2, art: 'citygate',
          latched: (S) => ['The great gate of the city is shut fast.', 'The board above the arch is blank. The city has lost its name too.', 'Someone has scrawled across the gate in fat black marker: RAZZ WAS HERE FIRST.', '(The way into the city is not open yet.)'] },
      ],
      warps: [{ x: 2, y: 0, to: 'meadow', tx: 13, ty: 46, dir: 'up' }],
      signs: {
        '5,10': ['THE CITY', 'Once the biggest town for miles. Now nobody can remember what it is called.', '(Under the wall, someone with a grey umbrella is watching you. When you look again, they are gone.)'],
      },
    };
  }
  function glade() {
    const W = 30, H = 24, m = grid(W, H, '.');
    border(m, 'T', [[0, 11], [0, 12]]);
    rect(m, 0, 11, 4, 2, '=');
    blob(m, 9, 6, 5, 3, '"', 7); blob(m, 20, 6, 6, 3.5, '"', 8); blob(m, 12, 17, 6, 3.5, '"', 9); blob(m, 23, 17, 4.5, 3.5, '"', 10);
    // a fairy ring of mushrooms
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2, x = Math.round(20 + Math.cos(a) * 3.2), y = Math.round(12 + Math.sin(a) * 2.2); if (m[y][x] === '.') m[y][x] = 'g'; }
    m[12][20] = '*';
    scatter(m, 2, 2, 26, 20, 'T', 26, 21); scatter(m, 2, 2, 26, 20, 'g', 10, 22); scatter(m, 2, 2, 26, 20, 'Y', 6, 23); scatter(m, 2, 2, 26, 20, '*', 16, 24);
    rect(m, 5, 2, 3, 2, '#'); rect(m, 24, 20, 3, 2, '#');
    m[10][3] = 'S';
    return {
      id: 'glade', name: 'MOSSY GLADE', rows: rows(m), music: 'battle', theme: 'glade', fx: 'fireflies', shade: 0.16,
      warps: [{ x: 0, y: 11, to: 'town', tx: 22, ty: 9, dir: 'left' }, { x: 0, y: 12, to: 'town', tx: 22, ty: 10, dir: 'left' }],
      roamers: [{ enemy: 'moss', n: 3 }, { enemy: 'jelly', n: 1 }, { enemy: 'moth', n: 2 }],
      signs: { '3,10': ['MOSSY GLADE', 'Soft underfoot. Things here grow very slowly,', 'and grumble very loudly.'] },
    };
  }
  function hill() {
    const W = 20, H = 30, m = grid(W, H, '#');
    // a winding path up through grassy terraces
    const path = [[10, 29], [10, 24], [5, 24], [5, 18], [14, 18], [14, 12], [6, 12], [6, 7], [10, 7], [10, 2]];
    for (let k = 0; k < path.length - 1; k++) {
      const [x0, y0] = path[k], [x1, y1] = path[k + 1];
      rect(m, Math.min(x0, x1) - 1, Math.min(y0, y1) - 1, Math.abs(x1 - x0) + 3, Math.abs(y1 - y0) + 3, '.');
    }
    rect(m, 6, 1, 9, 5, '.');   // the summit meadow
    blob(m, 5, 21, 2.5, 3, '"', 14); blob(m, 12, 15, 3, 2.5, '"', 15); blob(m, 8, 9, 3, 2, '"', 16);
    scatter(m, 1, 1, 18, 28, '*', 30, 33); scatter(m, 1, 1, 18, 28, 'h', 5, 31); scatter(m, 1, 1, 18, 28, 't', 6, 32);
    m[26][12] = 'S';
    return {
      id: 'hill', name: 'HONEY HILL', rows: rows(m), music: 'battle', theme: 'hill', fx: 'bees',
      warps: [{ x: 10, y: 29, to: 'town', tx: 11, ty: 1, dir: 'down' }],
      roamers: [{ enemy: 'jelly', n: 1 }, { enemy: 'moss', n: 2 }],
      boss: { enemy: 'king', x: 10, y: 3, flag: 'kingDown', talk: ['An enormous fluffy bumblebee hovers over the hilltop, crown askew.', 'She hiccups. A whole paragraph comes out.', 'She looks at you. She looks hungry. Not for honey.'] },
      signs: { '12,26': ['HONEY HILL', 'Sticky paths ahead. Buzzing, too.', '(Someone has scratched underneath: "it only eats what you leave unsaid")'] },
    };
  }

  const BUILDERS = { town, home, lab, cottage, meadow, crossing, glade, hill };
  const cache = {};
  SH.maps = { get: (id) => cache[id] || (cache[id] = BUILDERS[id]()), ids: Object.keys(BUILDERS) };
})(typeof window !== 'undefined' ? window : globalThis);
