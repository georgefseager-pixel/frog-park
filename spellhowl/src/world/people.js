/* Overworld people: hand-authored 16x20 pixel grids for a hooded figure in three views (down, up,
 * side; left is the mirrored side), with stepping feet, recoloured per character through a
 * letter -> palette map. Wren is the crimson cloak; villagers swap cloak, hair and tunic ramps.
 *
 * Letters: o outline · A cloak shadow · B cloak · C cloak light · h hair · H hair light
 *          S skin · s skin shadow · e eye · F fur collar · f fur shadow · T tunic · t tunic shadow
 *          b boot · x accessory (beard / scarf, optional) */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});
  const P = SH.pal;

  const BODY = {
    down: [
      '......oooo......',
      '....ooBBCCoo....',
      '...oBBBCCCCBo...',
      '..oBBBBBCCCBBo..',
      '..oABBBBBBBBBo..',
      '.oAABoooooooBAo.',
      '.oAAohhHHhhhoAo.',
      '.oAohSSSSSShoAo.',
      '.oAoSeSSSSeSoAo.',
      '.oAAoSSssSSoAAo.',
      '..oAAoFFFFoAAo..',
      '.oAAofFFFFfoAAo.',
      '.oABoTTTTTToBAo.',
      '.oABoTTttTToBAo.',
      '.oAABoTTTToBAAo.',
      '..oAABBBBBBAAo..',
      '..oAAAAAAAAAAo..',
    ],
    up: [
      '......oooo......',
      '....ooBBCCoo....',
      '...oBBBCCCCBo...',
      '..oBBBBBCCCBBo..',
      '..oABBBBBBBBBo..',
      '.oAABBBBBBBBBAo.',
      '.oAABBBBBBBBBAo.',
      '.oAAABBBBBBBAAo.',
      '.oAAAABBBBBAAAo.',
      '.oAAAAAAAAAAAAo.',
      '..oAAfFFFFfAAo..',
      '.oAAABBBBBBBAAo.',
      '.oAABBBCCBBBBAo.',
      '.oAABBBCCBBBBAo.',
      '.oAAABBBBBBBAAo.',
      '..oAABBBBBBAAo..',
      '..oAAAAAAAAAAo..',
    ],
    side: [
      '.....oooo.......',
      '...ooBBCCo......',
      '..oBBBCCCCo.....',
      '.oABBBBBCCBo....',
      '.oABBBBBBBBo....',
      'oAABBBBoooooo...',
      'oAABBBohhHSSo...',
      'oAABBohSSSSSSo..',
      'oAABBoSSSSSeSo..',
      'oAAABoSSSSSSo...',
      '.oAAAoFFFFFo....',
      '.oAAofFFFFFfo...',
      '.oAAoTTTTTTo....',
      '.oAAoTTTttTo....',
      '.oAAAoTTTTo.....',
      '.oAAABBBBBo.....',
      '..oAAAAAAAo.....',
    ],
  };
  // feet: 3 rows under the body; step frames lift one foot (and the body bobs up a pixel)
  const FEET = {
    down:  { stand: ['....obbo.obbo...', '....oooo.oooo...', '................'], stepA: ['....obbo..ooo...', '....oooo........', '................'], stepB: ['....ooo..obbo...', '.........oooo...', '................'] },
    up:    { stand: ['....obbo.obbo...', '....oooo.oooo...', '................'], stepA: ['....obbo..ooo...', '....oooo........', '................'], stepB: ['....ooo..obbo...', '.........oooo...', '................'] },
    side:  { stand: ['...obbo.obbo....', '...oooo.oooo....', '................'], stepA: ['..obbo...obbo...', '..oooo...oooo...', '................'], stepB: ['....obboobo.....', '....oooooo......', '................'] },
  };

  /* character looks: ramp choices per letter */
  const LOOKS = {
    wren:    { A: 'crim0', B: 'crim1', C: 'ember', h: 'snow2', H: 'snow1', F: 'fur5', f: 'fur4', T: 'night4', t: 'night3', b: 'skin0' },
    elder:   { A: 'vio0', B: 'vio1', C: 'vio2', h: 'snow1', H: 'white', F: 'fur5', f: 'fur4', T: 'night3', t: 'night2', b: 'fur1' },
    keeper:  { A: 'skin0', B: 'skin1', C: 'amber', h: 'fur2', H: 'fur3', F: 'pale', f: 'gold', T: 'crim0', t: 'wine', b: 'fur0' },
    guard:   { A: 'night2', B: 'slate', C: 'dusk', h: 'fur1', H: 'fur2', F: 'fur3', f: 'fur2', T: 'night4', t: 'night3', b: 'ink' },
    hunter:  { A: 'teal0', B: 'teal1', C: 'teal2', h: 'amber', H: 'gold', F: 'fur5', f: 'fur4', T: 'fur2', t: 'fur1', b: 'fur0' },
    child:   { A: 'crim0', B: 'amber', C: 'gold', h: 'skin0', H: 'skin1', F: 'snow1', f: 'snow2', T: 'teal1', t: 'teal0', b: 'skin0' },
    scribe:  { A: 'night3', B: 'night4', C: 'slate', h: 'fur1', H: 'fur2', F: 'fur5', f: 'fur4', T: 'wine', t: 'crim0', b: 'fur0' },
    widow:   { A: 'ink', B: 'night2', C: 'night3', h: 'frost', H: 'snow2', F: 'fur3', f: 'fur2', T: 'vio0', t: 'ink', b: 'ink' },
  };
  const FIXED = { o: 'fur0', S: 'skin2', s: 'skin1', e: 'ink' };

  function frame(view, feet, look, bob) {
    const rows = [...BODY[view], ...FEET[view][feet]];
    const W = 16, H = 20 + 1;
    const px = new Uint8Array(W * H);
    rows.forEach((r, y) => {
      if (r.length !== W) throw new Error(`people ${view} row ${y} width ${r.length}`);
      const yy = y + (bob ? 0 : 1);   // step frames sit one pixel higher: a walking bob
      for (let x = 0; x < W; x++) {
        const ch = r[x];
        if (ch === '.') continue;
        const name = FIXED[ch] || look[ch];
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
