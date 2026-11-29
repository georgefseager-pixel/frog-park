/* Overworld maps: Emberhold (the town), three interiors, and three snowstorm areas.
 * Built with small drawing helpers so layouts stay readable and editable.
 *
 * Tile codes:  . snow   = cobble   " drift (monsters roam)   # cliff   ~ ice
 *              T pine   t bush   o rock   - | fence   L brazier   S sign   g grave   Y dead tree
 * Interiors:   X ceiling   W wall   w window   _ floor   k counter   B bed   K shelf   F fireplace
 *              R rug   b table   p barrel   M exit mat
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

  /* ============================ EMBERHOLD (town) ============================ */
  function town() {
    const W = 24, H = 20, m = grid(W, H, '.');
    // the mountain wall to the north with a single gate; pines all round the rest
    rect(m, 0, 0, W, 2, '#');
    for (let y = 0; y < H; y++) { m[y][0] = 'T'; m[y][W - 1] = 'T'; }
    for (let x = 0; x < W; x++) m[H - 1][x] = 'T';
    // the square, the gate road, the east road and the south road
    rect(m, 7, 6, 9, 6, '=');
    rect(m, 11, 0, 1, 6, '=');
    rect(m, 16, 9, 8, 2, '=');
    rect(m, 11, 12, 2, 8, '=');
    // lanes to the doors
    rect(m, 3, 7, 1, 2, '='); rect(m, 3, 8, 4, 1, '=');        // inn
    rect(m, 18, 7, 1, 2, '='); rect(m, 16, 8, 3, 1, '=');      // hall
    rect(m, 3, 17, 8, 1, '=');                                 // cottage
    rect(m, 13, 17, 7, 1, '=');                                // latched house
    // square furniture: braziers, the town sign, a snowman
    put(m, [[7, 6], [15, 6], [7, 11], [15, 11]], 'L');
    put(m, [[9, 7]], 'S'); put(m, [[21, 8]], 'S'); put(m, [[14, 18]], 'S');
    put(m, [[9, 13]], 'm');
    put(m, [[7, 4], [7, 5]], 'p');
    // trees, bushes, rocks, the pond and a fence by the inn
    put(m, [[2, 2], [8, 2], [9, 3], [14, 3], [15, 2], [22, 2], [1, 10], [5, 11], [1, 12], [22, 12], [17, 12], [8, 18], [16, 18], [21, 18], [6, 2]], 'T');
    put(m, [[6, 9], [13, 4], [15, 4], [20, 7], [2, 9], [10, 16], [21, 11]], 't');
    put(m, [[5, 13], [18, 11], [4, 18]], 'o');
    rect(m, 5, 14, 3, 2, '~');
    rect(m, 1, 7, 2, 1, '-');
    return {
      id: 'town', name: 'EMBERHOLD', rows: rows(m), storm: 0, night: true, music: 'camp', theme: 'hushwood',
      buildings: [
        { x: 1, y: 3, w: 6, h: 4, roof: 'crim', wall: 'wood', door: 2, windows: [0, 4], icon: 'inn', to: 'inn' },
        { x: 16, y: 2, w: 6, h: 5, roof: 'vio', wall: 'stone', door: 2, windows: [0, 4], icon: 'book', to: 'hall' },
        { x: 1, y: 13, w: 5, h: 4, roof: 'teal', wall: 'wood', door: 2, windows: [0, 4], icon: 'home', to: 'cottage' },
        { x: 17, y: 13, w: 5, h: 4, roof: 'slate', wall: 'stone', door: 2, windows: [4], latched: true },
      ],
      warps: [
        { x: 11, y: 0, to: 'spire', tx: 10, ty: 28, dir: 'up', gate: true },
        { x: 23, y: 9, to: 'barrow', tx: 1, ty: 11, dir: 'right' }, { x: 23, y: 10, to: 'barrow', tx: 1, ty: 12, dir: 'right' },
        { x: 11, y: 19, to: 'drifts', tx: 14, ty: 1, dir: 'down' }, { x: 12, y: 19, to: 'drifts', tx: 15, ty: 1, dir: 'down' },
      ],
      signs: {
        '9,7': ['EMBERHOLD', 'The last hearth below the Spire.', 'Speak plainly, and keep your words close.'],
        '21,8': ['EAST · THE BARROW FIELDS', 'The dead keep their words.', 'The living should not lend them more.'],
        '14,18': ['SOUTH · THE HUSHWOOD DRIFTS', 'Wolves run in the deep snow.', 'Keep to the trodden ways.'],
        '9,13': ['A snowman with a crimson hat.', 'Someone has written PUDDING on its belly.'],
      },
      npcs: [
        { id: 'guard', look: 'guard', x: 11, y: 2, dir: 'down', name: 'GATE WARDEN',
          talk: (S) => S.gateOpen()
            ? ['The barrow-light is out. You did that?', 'Then go up, lexicaster. The Spire is open.', 'Whatever waits up there has eaten every word but yours.']
            : ['The Spire is sealed, and it stays sealed.', 'Something in the Barrow Fields answers to the thing on the peak.', 'Quiet the lantern-bearer to the east, and I will open the gate.'] },
        { id: 'hunter', look: 'hunter', x: 13, y: 9, dir: 'left', wander: 2, name: 'HUNTER',
          talk: () => ['The wolves out south hear a word before you say it.', 'Long words stagger them. Eight letters or more and they forget to bite.', 'And if one lunges mid-spell, finish the word. A parry hurts it more than you.'] },
        { id: 'child', look: 'child', x: 8, y: 15, dir: 'down', wander: 1, name: 'CHILD',
          talk: (S) => S.boundCount() ? ['Mama says you BOUND one! What did you name it?', `${S.boundNames()[0]}? That's a silly name. I love it.`] : ['Did you know monsters have no names?', 'Mama says if you bind one, you get to name it. With the word you bind it with!', 'I would name mine PUDDING.'] },
        { id: 'scribe', look: 'scribe', x: 19, y: 8, dir: 'down', name: 'SCRIBE',
          talk: () => ['Every word you spend in battle is spent for good.', 'And the beasts eat words too. Watch what they mouth before they lunge.', 'Bitten three times on the same rules? The newest rule cracks and falls away. Small mercies.'] },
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
  function inn() {
    const m = room(10, 9, 4);
    put(m, [[2, 1], [7, 1]], 'w'); m[1][5] = 'F';
    rect(m, 1, 3, 3, 1, 'k');
    m[2][7] = 'B'; m[3][7] = 'B'; m[2][8] = 'B'; m[3][8] = 'B';
    rect(m, 4, 5, 3, 2, 'R'); m[5][7] = 'b'; put(m, [[1, 6], [8, 6]], 'p');
    return {
      id: 'inn', name: 'THE EMBER INN', rows: rows(m), interior: true, music: 'camp',
      warps: [{ x: 4, y: 8, to: 'town', tx: 3, ty: 7, dir: 'down' }],
      npcs: [{ id: 'keeper', look: 'keeper', x: 2, y: 2, dir: 'down', name: 'INNKEEPER', inn: true }],
      signs: { '5,1': ['The fire is warm. For the first time in days, so are you.'] },
    };
  }
  function hall() {
    const m = room(12, 9, 6);
    for (let x = 1; x < 11; x++) m[1][x] = x === 6 ? 'w' : 'K';
    rect(m, 5, 2, 3, 6, 'R');
    put(m, [[2, 4], [9, 4]], 'b'); put(m, [[1, 2], [10, 2], [1, 7], [10, 7]], 'K');
    return {
      id: 'hall', name: 'LEXICON HALL', rows: rows(m), interior: true, music: 'camp',
      warps: [{ x: 6, y: 8, to: 'town', tx: 18, ty: 7, dir: 'down' }],
      npcs: [{ id: 'elder', look: 'elder', x: 6, y: 3, dir: 'down', name: 'ELDER ASH', talk: (S) => S.elderLines() }],
      signs: { '3,1': ['Rows of lexicons. Every word ever spoken on the mountain, and a few that never should have been.'] },
    };
  }
  function cottage() {
    const m = room(8, 7, 3);
    m[1][2] = 'w'; m[1][5] = 'F'; m[3][5] = 'b'; m[2][1] = 'B'; m[3][1] = 'B'; m[5][6] = 'p';
    return {
      id: 'cottage', name: 'COTTAGE', rows: rows(m), interior: true, music: 'camp',
      warps: [{ x: 3, y: 6, to: 'town', tx: 3, ty: 17, dir: 'down' }],
      npcs: [{ id: 'mother', look: 'widow', x: 4, y: 4, dir: 'left', name: 'MOTHER',
        talk: () => ['You are the lexicaster? Thank the hearth.', 'My little one keeps sneaking out to the pond. Kids.', 'If you are going into the drifts, rest at the inn first. A fresh start counts for a lot out there.'] }],
    };
  }

  /* ============================ snowstorm areas ============================ */
  function drifts() {
    const W = 30, H = 26, m = grid(W, H, '.');
    border(m, 'T', [[14, 0], [15, 0]]);
    rect(m, 14, 0, 2, 4, '=');
    blob(m, 7, 7, 5, 3.5, '"', 1); blob(m, 21, 8, 5.5, 3, '"', 2); blob(m, 9, 17, 6, 4, '"', 3); blob(m, 22, 19, 5, 4, '"', 4); blob(m, 15, 13, 3, 2, '"', 5);
    blob(m, 25, 13, 2.5, 2, '~', 6);
    scatter(m, 2, 2, 26, 22, 'T', 34, 11); scatter(m, 2, 2, 26, 22, 'o', 8, 12); scatter(m, 2, 2, 26, 22, 't', 10, 13);
    rect(m, 14, 0, 2, 3, '='); m[3][16] = 'S';
    return {
      id: 'drifts', name: 'HUSHWOOD DRIFTS', rows: rows(m), storm: 0.6, music: 'battle', theme: 'hushwood',
      warps: [{ x: 14, y: 0, to: 'town', tx: 11, ty: 18, dir: 'up' }, { x: 15, y: 0, to: 'town', tx: 12, ty: 18, dir: 'up' }],
      roamers: [{ enemy: 'wolf', n: 3 }],
      signs: { '16,3': ['HUSHWOOD DRIFTS', 'Deep snow ahead. Things move in it.'] },
    };
  }
  function barrow() {
    const W = 30, H = 24, m = grid(W, H, '.');
    border(m, 'T', [[0, 11], [0, 12]]);
    rect(m, 0, 11, 4, 2, '=');
    blob(m, 9, 6, 5, 3, '"', 7); blob(m, 20, 6, 6, 3.5, '"', 8); blob(m, 12, 17, 6, 3.5, '"', 9); blob(m, 23, 17, 4.5, 3.5, '"', 10);
    for (let k = 0; k < 6; k++) for (let j = 0; j < 3; j++) { const x = 15 + k * 2, y = 11 + j * 2; if (m[y][x] === '.') m[y][x] = 'g'; }
    scatter(m, 2, 2, 26, 20, 'Y', 18, 21); scatter(m, 2, 2, 26, 20, 'g', 12, 22); scatter(m, 2, 2, 26, 20, 'o', 6, 23);
    rect(m, 5, 2, 3, 2, '#'); rect(m, 24, 20, 3, 2, '#');
    m[10][3] = 'S';
    return {
      id: 'barrow', name: 'THE BARROW FIELDS', rows: rows(m), storm: 0.4, gloom: 0.35, music: 'battle', theme: 'barrow',
      warps: [{ x: 0, y: 11, to: 'town', tx: 22, ty: 9, dir: 'left' }, { x: 0, y: 12, to: 'town', tx: 22, ty: 10, dir: 'left' }],
      roamers: [{ enemy: 'wight', n: 3 }, { enemy: 'wolf', n: 1 }],
      signs: { '3,10': ['THE BARROW FIELDS', 'Here lie the speakers of the old tongue.', 'Their words did not die with them.'] },
    };
  }
  function spire() {
    const W = 20, H = 30, m = grid(W, H, '#');
    // a winding climb carved through the cliffs
    const path = [[10, 29], [10, 24], [5, 24], [5, 18], [14, 18], [14, 12], [6, 12], [6, 7], [10, 7], [10, 2]];
    for (let k = 0; k < path.length - 1; k++) {
      const [x0, y0] = path[k], [x1, y1] = path[k + 1];
      rect(m, Math.min(x0, x1) - 1, Math.min(y0, y1) - 1, Math.abs(x1 - x0) + 3, Math.abs(y1 - y0) + 3, '.');
    }
    rect(m, 6, 1, 9, 5, '.');   // the summit ledge
    blob(m, 5, 21, 2.5, 3, '"', 14); blob(m, 12, 15, 3, 2.5, '"', 15); blob(m, 8, 9, 3, 2, '"', 16);
    scatter(m, 1, 1, 18, 28, 'o', 10, 31); scatter(m, 1, 1, 18, 28, 't', 6, 32);
    m[26][12] = 'S';
    return {
      id: 'spire', name: 'SPIRE ASCENT', rows: rows(m), storm: 1, music: 'battle', theme: 'spire',
      warps: [{ x: 10, y: 29, to: 'town', tx: 11, ty: 1, dir: 'down' }],
      roamers: [{ enemy: 'wolf', n: 1 }, { enemy: 'wight', n: 2 }],
      boss: { enemy: 'wyrm', x: 10, y: 3, flag: 'wyrmDown', talk: ['The ice breathes.', 'Something vast uncoils on the ledge, and every word you know goes quiet in your mouth.', '...except one. Yours.'] },
      signs: { '12,26': ['SPIRE ASCENT', 'Turn back.', '(Someone has scratched underneath: "it only eats what you leave unsaid")'] },
    };
  }

  const BUILDERS = { town, inn, hall, cottage, drifts, barrow, spire };
  const cache = {};
  SH.maps = { get: (id) => cache[id] || (cache[id] = BUILDERS[id]()), ids: Object.keys(BUILDERS) };
})(typeof window !== 'undefined' ? window : globalThis);
