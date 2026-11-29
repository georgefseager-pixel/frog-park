/* The critters: glossy, bouncy slimes built from one rig (src/sprites/rig.js). Each faces left,
 * toward Wren. Squash and stretch come from scaling the body bone about its base, so they stay
 * planted while they jiggle, crouch and spring.
 *
 *   jelly : a bubblegum slime with bunny ears              (first foe)
 *   moss  : a mint slime with a leafy sprout and a flower   (second foe)
 *   king  : a big honey slime with a crown and a moustache  (boss)
 */
(function (G) {
  'use strict';
  const SH = G.SH;
  const S = SH.shape, R = SH.pal.RAMPS;

  /* shared slime anatomy -------------------------------------------------------------- */
  function slime(o) {
    const { W, H, cx, cy, rx, ry, ramp, ground } = o;
    const top = cy - ry;
    const bones = {
      root: { pivot: [cx, ground] },
      body: { parent: 'root', pivot: [cx, ground] },
      face: { parent: 'body', pivot: [cx, cy] },
      topL: { parent: 'body', pivot: [cx - rx * 0.3, top + 4] },
      topR: { parent: 'body', pivot: [cx + rx * 0.3, top + 4] },
      top: { parent: 'body', pivot: [cx, top + 2] },
    };
    // the body: a dome that spreads a little where it meets the ground
    const body = S.union(4, S.inter(S.ellipse(cx, cy, rx, ry), S.poly([[0, 0], [W, 0], [W, ground], [0, ground]])), S.ellipse(cx, ground - 2.5, rx * 1.02, 3));
    const eyeL = [cx - rx * 0.46, cy - ry * 0.02], eyeR = [cx - rx * 0.02, cy - ry * 0.02];
    const er = o.eyeR || [3.2, 4.4];
    const parts = [
      ...(o.behind || []),
      { name: 'body', bone: 'body', ramp, shape: body, gel: Object.assign({ form: [cx - 1, cy + 1, rx * 1.04, ry * 1.08] }, o.gel || {}) },
      ...(o.onBody || []),
      // a few bubbles suspended inside: the body reads as translucent
      ...[[0.5, 0.42, 1.8], [0.68, 0.1, 1.2], [0.3, 0.62, 1.1]].map(([u, v, r], k) => (
        { name: 'bubble' + k, bone: 'body', ramp, flat: ramp[4], noOutline: true, shape: S.sub(S.circle(cx + rx * u, cy + ry * v, r + 0.4), S.circle(cx + rx * u + 0.6, cy + ry * v + 0.6, r - 0.5)) })),
      // big round eyes, blush and a shine
      { name: 'eyeL', bone: 'face', ramp: R.eye, flat: 'ink', noOutline: true, show: true, shape: S.ellipse(eyeL[0], eyeL[1], er[0], er[1]) },
      { name: 'eyeR', bone: 'face', ramp: R.eye, flat: 'ink', noOutline: true, show: true, shape: S.ellipse(eyeR[0], eyeR[1], er[0], er[1]) },
      { name: 'mouthOpen', bone: 'face', ramp: R.mouth, R: 2, show: true, noLine: true, outline: 'ink',
        shape: S.ellipse(cx - rx * 0.24, cy + ry * 0.3, rx * 0.16, ry * 0.15) },
      { name: 'blushL', bone: 'face', ramp: R.petal, flat: o.blush || 'pink', noOutline: true, shape: S.ellipse(eyeL[0] - 2, eyeL[1] + er[1] + 2.5, 2.6, 1.3) },
      { name: 'blushR', bone: 'face', ramp: R.petal, flat: o.blush || 'pink', noOutline: true, shape: S.ellipse(eyeR[0] + 2.5, eyeR[1] + er[1] + 2.5, 2.6, 1.3) },
      // glossy speculars: a soft halo, a bright curved streak and a small dot
      { name: 'halo', bone: 'body', ramp, flat: ramp[4], noOutline: true, shape: S.ellipse(cx - rx * 0.44, cy - ry * 0.5, rx * 0.3, ry * 0.2, -30) },
      { name: 'shine', bone: 'body', ramp, flat: 'white', noOutline: true, shape: S.sub(S.ellipse(cx - rx * 0.44, cy - ry * 0.5, rx * 0.22, ry * 0.13, -30), S.ellipse(cx - rx * 0.38, cy - ry * 0.42, rx * 0.2, ry * 0.1, -30)) },
      { name: 'shine2', bone: 'body', ramp, flat: 'white', noOutline: true, shape: S.circle(cx - rx * 0.12, cy - ry * 0.74, 1.4) },
      { name: 'shine3', bone: 'body', ramp, flat: ramp[4], noOutline: true, shape: S.circle(cx + rx * 0.62, cy + ry * 0.34, 1.1) },
      ...(o.front || []),
    ];
    // anime eyes: two highlights and a tinted lower iris (iris colour per critter)
    const iris = o.iris || 'grape';
    const eyeDecal = () => (p) => {
      const e = p._eye;
      if (e === 'shut') return [[-3, 0, 'ink'], [-2, 1, 'ink'], [-1, 1, 'ink'], [0, 1, 'ink'], [1, 1, 'ink'], [2, 0, 'ink']];
      if (e === 'dizzy') return [[-1, -2, 'white'], [0, -2, 'white'], [1, -1, 'white'], [1, 0, 'white'], [0, 1, 'white'], [-1, 0, 'white'], [0, 0, 'white'], [-2, 1, 'white'], [-1, 2, 'white']];
      const hl = [[-2, -3, 'white'], [-1, -3, 'white'], [-2, -2, 'white'], [-1, -2, 'white'], [1, 1, 'white'], [-1, 2, iris], [0, 2, iris], [0, 3, iris], [-1, 3, iris], [1, 2, iris]];
      if (e === 'angry') return [...hl, [-3, -6, 'ink'], [-2, -6, 'ink'], [-1, -6, 'ink'], [0, -7, 'ink'], [1, -7, 'ink'], [2, -8, 'ink']];
      return hl;
    };
    const decals = [
      { name: 'eyeLd', bone: 'face', at: eyeL, pixels: eyeDecal() },
      { name: 'eyeRd', bone: 'face', at: eyeR, pixels: eyeDecal() },
      { name: 'smile', bone: 'face', at: [cx - rx * 0.24, cy + ry * 0.22], when: (p) => !(p._show || []).includes('mouthOpen'),
        pixels: (p) => (p._eye === 'shut' || p._eye === 'dizzy' ? [[-1, 1, 'ink'], [0, 0, 'ink'], [1, 1, 'ink']] : [[-2, 0, 'ink'], [-1, 1, 'ink'], [0, 0, 'ink'], [1, 1, 'ink'], [2, 0, 'ink']]) },
      { name: 'fang', bone: 'face', at: [cx - rx * 0.3, cy + ry * 0.2], when: (p) => (p._show || []).includes('mouthOpen'), pixels: [[0, 0, 'white'], [0, 1, 'white']] },
      ...(o.decals || []),
    ];
    const anchors = {
      mouth: { bone: 'face', at: [cx - rx * 0.24, cy + ry * 0.3] },
      head: { bone: 'body', at: [cx - 4, top - (o.topH || 6)] },
      chest: { bone: 'body', at: [cx - 2, cy + 2] },
    };
    // the rig renders eye parts only when listed in _show (so 'shut' / 'dizzy' can hide them)
    const show = (p, extra = []) => Object.assign({ _show: ['eyeL', 'eyeR', ...extra] }, p);
    const sq = (sx, sy, more = {}) => Object.assign({ body: { sx, sy } }, more);
    const P = {
      idle0: show(sq(1, 1, { topL: { r: 0 }, topR: { r: 0 }, top: { r: 0 } })),
      idle1: show(sq(1.03, 0.97, { topL: { r: -4 }, topR: { r: 4 }, top: { r: -3 } })),
      idle2: show(sq(1.06, 0.94, { topL: { r: -8 }, topR: { r: 7 }, top: { r: -6 } })),
      idle3: show(sq(1.03, 0.97, { topL: { r: -4 }, topR: { r: 3 }, top: { r: -2 } })),
      windup0: show(sq(1.14, 0.84, { root: { x: 2 }, topL: { r: 14 }, topR: { r: 18 }, top: { r: 10 }, _eye: 'angry' }), ['mouthOpen']),
      windup1: show(sq(1.24, 0.74, { root: { x: 4 }, topL: { r: 22 }, topR: { r: 26 }, top: { r: 16 }, _eye: 'angry' }), ['mouthOpen']),
      lunge: show(sq(1.22, 0.84, { root: { x: -10, y: -14 }, body: { sx: 1.22, sy: 0.84, r: -8 }, topL: { r: 30 }, topR: { r: 34 }, top: { r: 22 }, _eye: 'angry' }), ['mouthOpen']),
      recoil: sq(0.86, 1.12, { root: { x: 4 }, topL: { r: -20 }, topR: { r: -14 }, top: { r: -14 }, _eye: 'shut', _show: ['mouthOpen'] }),
      stagger0: sq(1.08, 0.92, { body: { sx: 1.08, sy: 0.92, r: 3 }, topL: { r: 24 }, topR: { r: 30 }, top: { r: 18 }, _eye: 'dizzy', _show: ['eyeL', 'eyeR'] }),
      stagger1: sq(0.95, 1.05, { body: { sx: 0.95, sy: 1.05, r: -3 }, topL: { r: 16 }, topR: { r: 22 }, top: { r: 12 }, _eye: 'dizzy', _show: ['eyeL', 'eyeR'] }),
    };
    return { def: { w: W, h: H, bones, parts, decals, anchors, bounce: null, bands: [-0.15, 0.18, 0.5, 0.82] }, POSES: P };
  }

  function make(id, o, smearCols, extra) {
    const { def, POSES } = slime(o);
    const ORDER = ['idle0', 'idle1', 'idle2', 'idle3', 'windup0', 'windup1', 'lunge', 'lungeSmear', 'recoil', 'stagger0', 'stagger1'];
    SH.sprites = SH.sprites || {};
    SH.sprites[id] = Object.assign({
      def, POSES, ORDER, facing: -1, groundY: o.ground, shadowW: Math.round(o.rx * 0.95),
      build() {
        const frames = {};
        for (const k in POSES) frames[k] = SH.rig.render(def, POSES[k]);
        frames.lungeSmear = SH.rig.smear(frames.lunge, +1, 14, smearCols);
        return frames;
      },
      anim: { idle: ['idle0', 'idle1', 'idle2', 'idle3'], windup: ['windup0', 'windup1'], lunge: ['lungeSmear', 'lunge'], recoil: ['recoil'], stagger: ['stagger0', 'stagger1'] },
    }, extra || {});
  }

  /* jelly: bubblegum slime with bunny ears ------------------------------------------- */
  {
    const cx = 50, cy = 56, rx = 24, ry = 20, top = cy - ry;
    const ear = (bone, x, dx, tone) => [
      { name: bone + 'ear', bone, ramp: R.jelly, tone, gel: { form: [x + dx * 3.5, top - 7, 7, 14], glow: [0.1, 0.3], sss: 0.25, contact: false },
        shape: S.chain([[x, top + 4, 4.2], [x + dx * 2.5, top - 5, 5.2], [x + dx * 4.5, top - 14, 5], [x + dx * 5, top - 18, 3.6]], 2.5) },
      { name: bone + 'in', bone, ramp: R.petal, R: 2, tone: tone - 1, rim: false, noOutline: true,
        shape: S.chain([[x + dx * 1.6, top - 1, 1.6], [x + dx * 3, top - 7, 2.6], [x + dx * 4.4, top - 14, 2.2]], 1.2) },
    ];
    make('jelly', { W: 96, H: 82, cx, cy, rx, ry, ground: 78, ramp: R.jelly, topH: 22, iris: 'berry',
      behind: ear('topR', cx + 7, 1, -1),
      front: ear('topL', cx - 8, -1, 0),
      decals: [{ name: 'heart', bone: 'body', at: [cx + 9, cy + 9], pixels: [[0, 0, 'blush'], [2, 0, 'blush'], [-1, 1, 'blush'], [0, 1, 'white'], [1, 1, 'blush'], [2, 1, 'blush'], [3, 1, 'blush'], [0, 2, 'blush'], [1, 2, 'blush'], [2, 2, 'blush'], [1, 3, 'blush']] }],
    }, ['blush', 'pink', 'rose', 'berry']);
  }

  /* moss: mint slime with a leafy sprout and a little flower ----------------------------- */
  {
    const cx = 50, cy = 58, rx = 23, ry = 19, top = cy - ry;
    const leaf = (x0, y0, x1, y1, r) => S.cap(x0, y0, x1, y1, r, 0.6);
    make('moss', { W: 96, H: 84, cx, cy, rx, ry, ground: 79, ramp: R.moss, topH: 20, blush: 'blush', iris: 'teal',
      onBody: [
        // a soft moss cap draped over the crown
        { name: 'mossCap', bone: 'body', ramp: R.leafy, R: 5, form: [cx - 4, top + 4, 18, 8, 0.6], fringe: { period: 3, len: 2 },
          shape: S.tufts(S.inter(S.ellipse(cx, cy, rx + 0.5, ry + 0.5), S.ellipse(cx - 2, top + 1, rx * 0.95, 9)), { cx, cy: top + 3, from: 10, to: 170, n: 7, amp: 2, sweep: 0 }) },
      ],
      front: [
        { name: 'stem', bone: 'top', ramp: R.leafy, R: 1.5, shape: S.cap(cx + 1, top + 2, cx + 3, top - 9, 1.6, 1.2) },
        { name: 'leafL', bone: 'top', ramp: R.leafy, R: 3, cast: 'shadow', form: [cx - 4, top - 10, 6, 4, 0.5], shape: leaf(cx + 2, top - 7, cx - 8, top - 12, 3.6) },
        { name: 'leafR', bone: 'top', ramp: R.leafy, R: 3, cast: 'shadow', tone: 1, form: [cx + 8, top - 13, 6, 4, 0.5], shape: leaf(cx + 3, top - 9, cx + 13, top - 15, 3.4) },
        { name: 'petals', bone: 'topL', ramp: R.petal, R: 2.5, form: [cx - 12, top + 1, 4, 4, 0.5],
          shape: S.union(1, S.circle(cx - 12, top - 1, 2.2), S.circle(cx - 9.5, top + 1.5, 2.2), S.circle(cx - 12, top + 4, 2.2), S.circle(cx - 14.5, top + 1.5, 2.2)) },
        { name: 'pistil', bone: 'topL', ramp: R.star, flat: 'lemon', noOutline: true, shape: S.circle(cx - 12, top + 1.5, 1.3) },
      ],
      decals: [{ name: 'freckles', bone: 'face', at: [cx - rx * 0.3, cy + ry * 0.05], pixels: [[-4, 0, 'teal'], [-2, 1, 'teal'], [7, 0, 'teal'], [9, 1, 'teal']] }],
    }, ['mint', 'seafoam', 'aqua', 'teal']);
  }

  /* king: big honey slime with a crown and a splendid moustache --------------------------- */
  {
    const cx = 66, cy = 76, rx = 40, ry = 32, top = cy - ry;
    make('king', { W: 132, H: 116, cx, cy, rx, ry, ground: 110, ramp: R.honey, topH: 20, eyeR: [4.2, 5.6], blush: 'orange', iris: 'rust',
      front: [
        { name: 'crown', bone: 'top', ramp: R.crown, R: 4, cast: 'shadow', form: [cx - 2, top - 4, 14, 8, 0.6],
          shape: S.poly([[cx - 15, top + 6], [cx + 13, top + 6], [cx + 15, top - 8], [cx + 8, top - 1], [cx + 1, top - 13], [cx - 6, top - 1], [cx - 13, top - 9]], 0.8) },
        { name: 'crownBand', bone: 'top', ramp: R.crown, R: 2, tone: -1, rim: false, shape: S.poly([[cx - 15, top + 2], [cx + 13, top + 2], [cx + 13, top + 6], [cx - 15, top + 6]], 0.4) },
        { name: 'gem', bone: 'top', ramp: R.jelly, R: 2, form: [cx, top - 1, 3, 3, 0.6], shape: S.circle(cx - 1, top + 0.5, 2.6) },
        // a thin, twirled moustache (curling up at both ends)
        { name: 'stache', bone: 'face', ramp: R.wood, R: 1.5, tone: -2, rim: false,
          shape: S.union(0.8,
            S.chain([[cx - rx * 0.24, cy + ry * 0.17, 1.9], [cx - rx * 0.24 - 6, cy + ry * 0.17 + 1.5, 1.6], [cx - rx * 0.24 - 10, cy + ry * 0.17 - 0.5, 1.1], [cx - rx * 0.24 - 10.5, cy + ry * 0.17 - 3, 0.7]], 0.8),
            S.chain([[cx - rx * 0.24, cy + ry * 0.17, 1.9], [cx - rx * 0.24 + 6, cy + ry * 0.17 + 1.5, 1.6], [cx - rx * 0.24 + 10, cy + ry * 0.17 - 0.5, 1.1], [cx - rx * 0.24 + 10.5, cy + ry * 0.17 - 3, 0.7]], 0.8)) },
      ],
      decals: [
        { name: 'gemShine', bone: 'top', at: [cx - 2, top - 0.5], pixels: [[0, 0, 'white']] },
        { name: 'crownDots', bone: 'top', at: [cx - 11, top + 4], pixels: [[0, 0, 'rose'], [7, 0, 'seafoam'], [14, 0, 'lavender'], [21, 0, 'rose']] },
      ],
    }, ['butter', 'lemon', 'honey', 'orange'], { shadowW: 36 });
  }
})(typeof window !== 'undefined' ? window : globalThis);
