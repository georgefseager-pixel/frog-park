/* Overworld people: hand-authored chibi pixel grids (big round head, tiny body) in three views
 * (down, up, side; left is the mirrored side) with stepping feet, recoloured per character
 * through a letter -> palette map. Each look can add a headpiece overlay (Wren's wizard hat,
 * Gran's bun, a sun hat, a cap) drawn over the hair.
 *
 * Letters: o outline · h hair shadow · H hair · l hair light · S skin · s skin shadow · e eye
 *          w eye shine · r blush · m mouth · x scarf / collar · T tunic · t tunic shadow · U tunic light
 *          b boot · (headpieces) A dark · B mid · C light · y band / trim */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});
  const P = SH.pal;

  const BODY = {
    down: [
      '.....oooooo.....',
      '...ooHHHHHHoo...',
      '..oHHlHHHHHHHo..',
      '.oHHlHHHHHHHHHo.',
      '.oHHHHHHHHHHHHo.',
      '.ohHHHHHHHHHHho.',
      '.ohHSSHHHHSSHho.',
      '.ohSSSSSSSSSSho.',
      '.ohSweSSSSweSho.',
      '.ohSeeSSSSeeSho.',
      '.ohrSSSmmSSSrho.',
      '..ohSSSSSSSSho..',
      '...ooxxxxxxoo...',
      '..oSoTTUUTToSo..',
      '..oSoTTttTToSo..',
      '...ooTTTTTToo...',
    ],
    up: [
      '.....oooooo.....',
      '...ooHHHHHHoo...',
      '..oHHlHHHHHHHo..',
      '.oHHlHHHHHHHHHo.',
      '.oHHHHHHHHHHHHo.',
      '.ohHHHHHHHHHHho.',
      '.ohHHHHHHHHHHho.',
      '.ohHHHHHHHHHHho.',
      '.ohhHHHHHHHHhho.',
      '.ohhhHHHHHHhhho.',
      '.oohhhhhhhhhhoo.',
      '..oohhhhhhhhoo..',
      '...ooxxxxxxoo...',
      '..oSoTTTTTToSo..',
      '..oSoTTttTToSo..',
      '...ooTTTTTToo...',
    ],
    side: [
      '....oooooo......',
      '..ooHHHHHHoo....',
      '.oHHlHHHHHHHo...',
      'oHHlHHHHHHHHHo..',
      'oHHHHHHHHHHHHHo.',
      'ohHHHHHHHHHHHHo.',
      'ohHHHHHHHSSSSHo.',
      'ohHHHHhSSSSSSSo.',
      'ohHHHhSSSSSwSSo.',
      'ohhHHhSSSSSeSSo.',
      '.ohhhhSSSSSSrSo.',
      '..oohhSSSSSSmo..',
      '....ooxxxxxoo...',
      '....oTTSTTTo....',
      '....oTTStTTo....',
      '....ooTTTTTo....',
    ],
  };
  // feet: 2 rows under the body; step frames lift one foot (and the body bobs up a pixel)
  const FEET = {
    down: { stand: ['....obo..obo....', '....ooo..ooo....'], stepA: ['....obo..ooo....', '....ooo.........'], stepB: ['....ooo..obo....', '.........ooo....'] },
    up:   { stand: ['....obo..obo....', '....ooo..ooo....'], stepA: ['....obo..ooo....', '....ooo.........'], stepB: ['....ooo..obo....', '.........ooo....'] },
    side: { stand: ['.....obo.obo....', '.....ooo.ooo....'], stepA: ['....obo...obo...', '....ooo...ooo...'], stepB: ['......oboo......', '......oooo......'] },
  };

  /* headpieces: rows drawn from `top` (negative = above the head); '.' keeps what is under */
  const HATS = {
    wizard: {   // Wren: a floppy cone hat with a star band, tip flopped back
      top: -6,
      down: [
        '..........oo....',
        '.........oCBo...',
        '........oBBBo...',
        '.......oBBBo....',
        '......oCBBBo....',
        '.....oCBBBBBo...',
        '....oCBBBBBBBo..',
        '...oByyyyyyyyBo.',
        '.ooAAAAAAAAAAAoo',
        'oAAAAAAAAAAAAAAo',
        '.oooooooooooooo.',
      ],
      up: [
        '....oo..........',
        '...oBCo.........',
        '...oBBBo........',
        '....oBBBo.......',
        '....oBBBCo......',
        '...oBBBBBCo.....',
        '..oBBBBBBBCo....',
        '.oByyyyyyyyBo...',
        'ooAAAAAAAAAAAoo.',
        'oAAAAAAAAAAAAAAo',
        '.oooooooooooooo.',
      ],
      side: [
        'oo..............',
        'oBo.............',
        'oBBoo...........',
        '.oBBBoo.........',
        '..oBBBCo........',
        '...oBBBCo.......',
        '...oBBBBCo......',
        '..oyyyyyyyo.....',
        '.oAAAAAAAAAAoo..',
        'oAAAAAAAAAAAAAoo',
        '.ooooooooooooo..',
      ],
    },
    bun: {   // Gran: a round bun on top
      top: -3,
      down: ['......oooo......', '.....oHlHHo.....', '.....oHHHHo.....', '......oooo......'],
      up: ['......oooo......', '.....oHlHHo.....', '.....oHHHHo.....', '......oooo......'],
      side: ['...oooo.........', '..oHlHHo........', '..oHHHHo........', '...oooo.........'],
    },
    sunhat: {   // a wide straw hat with a ribbon
      top: -3,
      down: ['....oooooooo....', '...oCCBBBBBBo...', '...oyyyyyyyyo...', 'ooBBBBBBBBBBBBoo', 'oAAAAAAAAAAAAAAo', '.oooooooooooooo.'],
      up: ['....oooooooo....', '...oBBBBBBCCo...', '...oyyyyyyyyo...', 'ooBBBBBBBBBBBBoo', 'oAAAAAAAAAAAAAAo', '.oooooooooooooo.'],
      side: ['...ooooooo......', '..oCCBBBBBo.....', '..oyyyyyyyo.....', 'oBBBBBBBBBBBBoo.', 'oAAAAAAAAAAAAAAo', '.oooooooooooooo.'],
    },
    cap: {   // a kid's cap, peak forward
      top: -1,
      down: ['...oooooooooo...', '..oBBBCCBBBBBo..', '.oBBByyBBBBBBBo.', '.oAAAAAAAAAAAAo.', '..oooooooooooo..'],
      up: ['...oooooooooo...', '..oBBBBBBBBBBo..', '.oBBBBBBBBBBBBo.', '.oBBBBByyBBBBBo.', '.oooooooooooooo.'],
      side: ['...oooooooo.....', '..oBBBCCBBBo....', '.oBBByyBBBBBo...', '.oAAAAAAAAAAAoo.', '..oooooooooooooo'],
    },
    specs: {   // round spectacles over the eyes
      top: 8,
      down: ['...o..oooo..o...', '...oooo..oooo...'],
      up: [],
      side: ['..........o..o..', '..........oooo..'],
    },
  };

  /* character looks: ramp choices per letter */
  const LOOKS = {
    wren:      { h: 'cocoa', H: 'tan', l: 'sand', x: 'rose', T: 'sky', t: 'ocean', U: 'ice', b: 'grape', hat: 'wizard', A: 'grape', B: 'lilac', C: 'lavender', y: 'lemon' },
    gran:      { h: 'lilac', H: 'cloud', l: 'white', x: 'lemon', T: 'lavender', t: 'lilac', U: 'blush', b: 'cocoa', hat: 'bun', ink: true },
    prof:      { h: 'shade', H: 'cocoa', l: 'tan', x: 'white', T: 'white', t: 'cloud', U: 'white', b: 'cocoa', hat: 'specs' },
    aide:      { h: 'rust', H: 'orange', l: 'honey', x: 'aqua', T: 'white', t: 'cloud', U: 'white', b: 'grape' },
    keeper:    { h: 'cocoa', H: 'tan', l: 'sand', x: 'honey', T: 'lemon', t: 'honey', U: 'butter', b: 'cocoa', hat: 'sunhat', A: 'tan', B: 'sand', C: 'cream', y: 'rose' },
    kid:       { h: 'rust', H: 'orange', l: 'honey', x: 'white', T: 'grass', t: 'leaf', U: 'lime', b: 'cocoa', hat: 'cap', A: 'berry', B: 'cherry', C: 'pink', y: 'white' },
    gardener:  { h: 'forest', H: 'leaf', l: 'grass', x: 'lemon', T: 'rose', t: 'berry', U: 'pink', b: 'cocoa', hat: 'sunhat', A: 'leaf', B: 'grass', C: 'lime', y: 'pink' },
    mum:       { h: 'grape', H: 'lilac', l: 'lavender', x: 'white', T: 'aqua', t: 'teal', U: 'seafoam', b: 'cocoa' },
    sleepy:    { h: 'navy', H: 'ocean', l: 'sky', x: 'lavender', T: 'blush', t: 'pink', U: 'white', b: 'grape' },
  };
  const FIXED = { o: 'ink', S: 'skin2', s: 'skin1', e: 'ink', w: 'white', r: 'blush', m: 'skin0' };

  const W = 16;
  function rowsFor(view, feet, look) {
    const body = BODY[view].slice();
    const hat = look.hat && HATS[look.hat];
    const top = hat ? Math.min(0, hat.top) : 0;
    const rows = [];
    for (let i = top; i < 0; i++) rows.push('.'.repeat(W));
    rows.push(...body, ...FEET[view][feet]);
    if (hat) {
      const over = hat[view] || [];
      over.forEach((r, k) => {
        const y = hat.top - top + k;
        if (r.length !== W) throw new Error(`hat ${look.hat} ${view} row ${k} width ${r.length}`);
        rows[y] = [...rows[y]].map((c, x) => (r[x] === '.' ? c : r[x])).join('');
      });
    }
    return rows;
  }

  function frame(view, feet, look, bob) {
    const rows = rowsFor(view, feet, look);
    const H = rows.length + 1;
    const px = new Uint8Array(W * H);
    rows.forEach((r, y) => {
      if (r.length !== W) throw new Error(`people ${view} row ${y} width ${r.length}`);
      const yy = y + (bob ? 0 : 1);   // step frames sit one pixel higher: a walking bob
      for (let x = 0; x < W; x++) {
        const ch = r[x];
        if (ch === '.') continue;
        const name = look[ch] || FIXED[ch];
        if (!name) continue;
        px[yy * W + x] = P.IDX[name];
      }
    });
    return { w: W, h: H, px };
  }
  function mirror(f) {
    const out = new Uint8Array(f.px.length);
    for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) out[y * f.w + x] = f.px[y * f.w + (f.w - 1 - x)];
    return { w: f.w, h: f.h, px: out };
  }

  /* frames[dir] = [stand, stepA, stand, stepB]  (dir: down / up / left / right) */
  function build(lookName) {
    const look = LOOKS[lookName] || LOOKS.wren;
    const out = {};
    for (const view of ['down', 'up', 'side']) {
      const fr = [frame(view, 'stand', look, false), frame(view, 'stepA', look, true), frame(view, 'stand', look, false), frame(view, 'stepB', look, true)];
      if (view === 'side') { out.right = fr; out.left = fr.map(mirror); }
      else out[view] = fr;
    }
    return out;
  }

  SH.people = { build, LOOKS };
})(typeof window !== 'undefined' ? window : globalThis);
