/* RIMEFANG — frost wolf. Faces left (toward the hero). 120 x 84 frame, ground at y = 80.
 * Anatomy notes: deep chest reaching the elbow, tucked belly, higher withers than croup,
 * digitigrade hind leg (thigh forward to the stifle, gaskin back to a high hock, near-vertical
 * metatarsus), a heavy cream ruff, a saber-hung bushy tail. */
(function (G) {
  'use strict';
  const SH = G.SH;
  const S = SH.shape, R = SH.pal.RAMPS;

  const W = 128, H = 84;

  const bones = {
    root:  { pivot: [56, 80] },
    body:  { parent: 'root', pivot: [60, 42] },
    neck:  { parent: 'body', pivot: [40, 36] },
    head:  { parent: 'neck', pivot: [27, 35] },
    jaw:   { parent: 'head', pivot: [21, 40] },
    earF:  { parent: 'head', pivot: [25, 28] },
    earB:  { parent: 'head', pivot: [20, 28] },
    tail:  { parent: 'body', pivot: [83, 34] },
    tail2: { parent: 'tail', pivot: [97, 46] },
    // legs hang from the root so the torso can breathe over them
    ffU: { parent: 'root', pivot: [42, 46] }, ffL: { parent: 'ffU', pivot: [45, 57] }, ffP: { parent: 'ffL', pivot: [44, 71] },
    fbU: { parent: 'root', pivot: [36, 46] }, fbL: { parent: 'fbU', pivot: [37, 57] }, fbP: { parent: 'fbL', pivot: [36, 71] },
    hfU: { parent: 'root', pivot: [74, 42] }, hfL: { parent: 'hfU', pivot: [68, 57] }, hfP: { parent: 'hfL', pivot: [80, 67] },
    hbU: { parent: 'root', pivot: [79, 42] }, hbL: { parent: 'hbU', pivot: [74, 57] }, hbP: { parent: 'hbL', pivot: [86, 67] },
  };

  // body markings: pale throat/underside, darker saddle along the back
  const bodyMark = (x, y) => {
    let m = 0;
    if (y < 31 - (x - 60) * 0.04 && x > 46 && x < 80) m -= 1;          // saddle
    if (y > 47 + (x - 40) * 0.12 && x < 62) m += 1;                      // pale chest underside
    return m;
  };

  const BODY_FORM = [58, 41, 36, 17, 0.6];

  function frontLeg(pfx, dx, tone) {
    return [
      { name: pfx + 'U', bone: pfx + 'U', ramp: R.fur, R: 6, tone, rim: false, form: [44 + dx, 48, 8, 12, 0.6],
        shape: S.chain([[43 + dx, 46, 5.5], [45 + dx, 57, 3.9]], 2) },
      { name: pfx + 'L', bone: pfx + 'L', ramp: R.fur, R: 3.2, tone, form: [44 + dx, 64, 4, 10, 0.5],
        shape: S.chain([[45 + dx, 56, 3.7], [44 + dx, 64, 2.8], [44 + dx, 71, 2.4]], 1.5) },
      { name: pfx + 'P', bone: pfx + 'P', ramp: R.fur, R: 2.5, tone, cast: 'shadow',
        shape: S.union(1.5, S.cap(44 + dx, 70, 42 + dx, 76, 2.4, 2.5), S.ellipse(39.5 + dx, 77.6, 4.4, 2.3)) },
    ];
  }
  const HX = -5;
  function hindLeg(pfx, dx, tone) {
    dx += HX;
    return [
      // thigh: big muscle from the hip forward-down to the stifle
      { name: pfx + 'U', bone: pfx + 'U', ramp: R.fur, R: 12, tone, cast: pfx === 'hf' ? null : 'shadow', form: BODY_FORM, fringe: { period: 4, len: 2, phase: 2 },
        shape: S.tufts(S.chain([[80 + dx, 42, 9.5], [77 + dx, 50, 7.5], [73 + dx, 57, 4.4]], 3),
          { cx: 78 + dx, cy: 48, from: 70, to: 140, n: 3, amp: 1.4, sweep: 0.6 }) },
      // gaskin back to the hock, then metatarsus down
      { name: pfx + 'L', bone: pfx + 'L', ramp: R.fur, R: 3.5, tone, form: [79 + dx, 62, 7, 6, 0.4],
        shape: S.chain([[73 + dx, 56, 4.6], [80 + dx, 62, 3.4], [85 + dx, 67, 2.6]], 2) },
      { name: pfx + 'P', bone: pfx + 'P', ramp: R.fur, R: 2.6, tone, cast: 'shadow',
        shape: S.union(1.5, S.cap(85 + dx, 67, 83 + dx, 76, 2.6, 2.5), S.ellipse(80.5 + dx, 77.6, 4.4, 2.3)) },
    ];
  }

  const parts = [
    // far side (one tone darker)
    ...hindLeg('hb', 5, -2),
    ...frontLeg('fb', -6, -2),
    { name: 'earB', bone: 'earB', ramp: R.fur, R: 3, tone: -1,
      shape: S.poly([[16.5, 30], [23, 29], [19.5, 21.5]], 1.1) },
    // tail (behind rump)
    { name: 'tail', bone: 'tail', ramp: R.fur, R: 5.5, cast: 'shadow', form: [92, 46, 12, 14, 0.5], fringe: { period: 4, len: 2 },
      shape: S.tufts(S.move(S.chain([[87, 34, 4], [95, 37, 5.5], [102, 45, 6.5]], 2.5), HX, 0),
        { cx: 95 + HX, cy: 46, from: -90, to: 40, n: 4, amp: 2.2, sweep: 0.7 }) },
    { name: 'tail2', bone: 'tail2', ramp: R.fur, R: 5.5, cast: 'shadow', form: [95, 54, 10, 16, 0.5], fringe: { period: 4, len: 2, phase: 1 },
      shape: S.tufts(S.move(S.chain([[102, 45, 6.5], [105, 55, 5.6], [104, 63, 3.6], [101, 68, 1.2]], 2.5), HX, 0),
        { cx: 98 + HX, cy: 56, from: -40, to: 110, n: 5, amp: 2.4, sweep: 0.7 }),
      mark: (x, y) => (y > 62 ? -2 : y > 59 ? -1 : 0) },
    frontLeg('ff', 0, 0)[0],
    // torso: deep chest, barrel, rump
    { name: 'body', bone: 'body', ramp: R.fur, R: 10, mark: bodyMark, form: BODY_FORM, fringe: { period: 5, len: 3 },
      shape: S.tufts(S.union(5,
        S.ellipse(40, 41, 15, 14),
        S.cap(46, 39, 65, 40, 12.5, 10),
        S.circle(76, 39.5, 10.5),
      ), { cx: 62, cy: 46, from: 70, to: 120, n: 3, amp: 1.2, sweep: 0.5 }) },
    // near hind leg over the body
    ...hindLeg('hf', 0, 0),
    // neck with raised hackles
    { name: 'neck', bone: 'neck', ramp: R.fur, R: 9, cast: 'shadow', form: [38, 40, 18, 14, 0.5], fringe: { period: 4, len: 3, phase: 1 },
      shape: S.tufts(S.cap(27, 36, 42, 34, 8.5, 11.5),
        { cx: 36, cy: 40, from: -170, to: -55, n: 6, amp: 2.6, sweep: 0.9 }),
      mark: (x, y) => (y < 27 ? -1 : 0) },
    // pale ruff on the throat and chest
    { name: 'ruff', bone: 'neck', ramp: R.cream, R: 6, tone: 2, rimBand: 5, cast: 'shadow', form: [26, 38, 14, 16, 0.6], fringe: { period: 3, len: 2 },
      shape: S.tufts(S.chain([[23, 38, 4], [26, 43, 6], [30, 49, 6.2], [34, 53, 4]], 2.5),
        { cx: 33, cy: 40, from: 95, to: 200, n: 7, amp: 3, sweep: 0.9 }) },
    ...frontLeg('ff', 0, 0).slice(1),
    // mouth interior (only while the jaw is open)
    { name: 'mouth', bone: 'head', ramp: R.mouth, R: 3, show: true, noLine: true,
      shape: S.poly([[22, 38.5], [5, 40], [6, 46.5], [19, 45]], 0.5) },
    // head: skull + long tapering muzzle
    { name: 'head', bone: 'head', ramp: R.fur, R: 6, cast: 'shadow', form: [17, 37, 16, 9, 0.5],
      shape: S.tufts(S.union(3,
        S.ellipse(22, 34, 9, 7.5, -6),
        S.cap(16, 36, 5, 39.5, 6, 3.2),
      ), { cx: 24, cy: 36, from: 60, to: 140, n: 3, amp: 2.2, sweep: 0.8 }),
      mark: (x, y) => {
        if (y > 37.5 - (x - 10) * 0.05 && x < 26) return 1;   // pale cheek and lip line
        if (y < 31 && x > 12 && x < 23) return 0;
        return 0;
      } },
    // lower jaw
    { name: 'jaw', bone: 'jaw', ramp: R.cream, R: 3, tone: 1, cast: 'line', rim: false, maxBand: 3,
      shape: S.cap(21, 41, 6, 42.6, 3.4, 1.9) },
    { name: 'earF', bone: 'earF', ramp: R.fur, R: 3,
      shape: S.poly([[20.5, 30.5], [29, 30], [26.5, 20.5]], 1.1), mark: (x, y) => (y < 23.5 ? -1 : 0) },
    { name: 'earIn', bone: 'earF', ramp: R.mouth, R: 2, flat: 'fur1',
      shape: S.poly([[23, 29.5], [26.5, 29.5], [25.6, 24]], 0.3), noOutline: true },
  ];

  const eyeOpen = [[-2, 0, 'fur1'], [-1, -1, 'fur0'], [0, -1, 'fur0'], [1, -1, 'fur0'], [2, -2, 'fur0'], [3, -2, 'fur0'], [4, -2, 'fur1'],
    [-1, 0, 'ice0'], [0, 0, 'white'], [1, 0, 'ice1'], [2, 0, 'ice0'], [2, -1, 'fur0'], [3, -1, 'fur1'], [0, 1, 'fur1'], [1, 1, 'fur1']];
  const eyeShut = [[-1, 0, 'fur0'], [0, 0, 'fur0'], [1, 0, 'fur0'], [2, -1, 'fur0']];
  const decals = [
    { name: 'eye', bone: 'head', at: [16.5, 33.5], pixels: (p) => (p._eye === 'shut' ? eyeShut : eyeOpen) },
    { name: 'nose', bone: 'head', at: [3.5, 38], pixels: [[0, 0, 'ink'], [1, 0, 'ink'], [0, 1, 'ink'], [1, 1, 'fur0'], [0, -1, 'fur1'], [1, -1, 'fur3']] },
    { name: 'brow', bone: 'head', at: [14, 35.5], pixels: [[0, 0, 'fur1'], [-1, 1, 'fur1']], when: (p) => p._snarl },
    // snarl wrinkles along the muzzle top
    { name: 'wrinkle', bone: 'head', at: [9, 36], pixels: [[0, 0, 'fur1'], [2, -1, 'fur1'], [4, -1, 'fur1']], when: (p) => p._snarl },
    // fangs: upper on the head, lower on the jaw
    { name: 'fangU', bone: 'head', at: [7, 40.5], when: (p) => p._show && p._show.includes('mouth'),
      pixels: [[0, 0, 'snow1'], [0, 1, 'snow1'], [0, 2, 'frost'], [5, 0, 'snow2'], [5, 1, 'frost'], [2, 0, 'snow2'], [8, 0, 'snow2']] },
    { name: 'fangL', bone: 'jaw', at: [8, 40], when: (p) => p._show && p._show.includes('mouth'),
      pixels: [[0, 0, 'snow1'], [0, -1, 'frost'], [4, 0, 'snow2'], [7, 0, 'snow2']] },
    { name: 'tongue', bone: 'jaw', at: [11, 40.5], when: (p) => p._show && p._show.includes('mouth'),
      pixels: [[0, 0, 'crim1'], [1, 0, 'crim1'], [2, 0, 'crim0'], [3, 0, 'crim0'], [-1, 0, 'ember']] },
    // fur clump strokes (hand placed): shoulder blade, ribs, thigh, cheek
    { name: 'strokeShoulder', bone: 'body', at: [44, 31], pixels: [[0, 0, 'fur1'], [1, 1, 'fur1'], [1, 2, 'fur1'], [2, 3, 'fur1'], [2, 4, 'fur2'], [-3, 2, 'fur2'], [-2, 3, 'fur1'], [-2, 4, 'fur1']] },
    { name: 'strokeRibs', bone: 'body', at: [56, 38], pixels: [[0, 0, 'fur2'], [1, 1, 'fur1'], [1, 2, 'fur1'], [5, 1, 'fur2'], [6, 2, 'fur1'], [6, 3, 'fur1'], [10, 0, 'fur2'], [11, 1, 'fur1']] },
    { name: 'strokeThigh', bone: 'hfU', at: [67, 44], pixels: [[0, 0, 'fur1'], [-1, 1, 'fur1'], [-1, 2, 'fur1'], [-2, 3, 'fur1'], [-2, 4, 'fur2'], [3, 3, 'fur2'], [3, 4, 'fur1']] },
    { name: 'cheek', bone: 'head', at: [21, 36], pixels: [[0, 0, 'fur2'], [1, 1, 'fur2'], [-1, 1, 'fur3'], [2, 2, 'fur3']] },
    // toe lines on the near paws
    { name: 'toesF', bone: 'ffP', at: [38, 77], pixels: [[0, 0, 'fur0'], [2, 0, 'fur0']] },
    { name: 'toesH', bone: 'hfP', at: [74, 77], pixels: [[0, 0, 'fur0'], [2, 0, 'fur0']] },
    // claws
    ...['ffP', 'fbP', 'hfP', 'hbP'].map((b) => {
      const dx = { ffP: 0, fbP: -6, hfP: 36, hbP: 41 }[b];
      return { name: 'claw' + b, bone: b, at: [35.5 + dx, 78.5], pixels: [[0, 0, 'fur5'], [2, 0, 'fur4'], [-1, 0, 'fur0']] };
    }),
  ];

  const anchors = {
    mouth: { bone: 'head', at: [6, 40] },
    head: { bone: 'head', at: [18, 30] },
    chest: { bone: 'body', at: [44, 42] },
    tailTip: { bone: 'tail2', at: [97, 66] },
  };

  const def = { w: W, h: H, bones, parts, decals, anchors, tone: -1, bounce: 'night4', bands: [0.0, 0.32, 0.62, 0.88] };

  /* ---------------- poses ---------------- */
  const P = (o) => o;
  const idle = (t) => {
    // t = 0..3 : breathing cycle, chest rises 1px, head bobs, tail sways
    const br = [0, -0.6, -1, -0.6][t];
    const tl = [0, 2, 3, 1][t];
    return P({
      body: { y: Math.round(br), sy: 1 + (-br) * 0.012 },
      neck: { r: [0, 1, 1.5, 1][t] },
      head: { r: [0, -0.5, -1, -0.5][t], y: Math.round(br * 0.5) },
      tail: { r: tl * 0.8 }, tail2: { r: tl * 1.5 },
      earF: { r: [0, 0, -3, 0][t] },
    });
  };
  const POSES = {
    idle0: idle(0), idle1: idle(1), idle2: idle(2), idle3: idle(3),
    // windup: crouch, head low and drawn back, lips peeled, tail stiff
    windup0: P({
      body: { y: 2, r: -2 }, neck: { r: -6, y: 1 }, head: { r: -4, x: 1 }, jaw: { r: -12 },
      ffU: { r: 8, y: 1 }, ffL: { r: -10 }, ffP: { r: 2 },
      fbU: { r: 6, y: 1 }, fbL: { r: -8 },
      hfU: { r: -4, y: 2 }, hfL: { r: 8 }, hfP: { r: -4 },
      hbU: { r: -4, y: 2 }, hbL: { r: 8 }, hbP: { r: -4 },
      tail: { r: -12 }, tail2: { r: -18 }, earF: { r: 16 }, earB: { r: 16 },
      _show: ['mouth'], _snarl: true,
    }),
    windup1: P({
      body: { y: 4, r: -4, x: 3 }, neck: { r: -10, y: 3 }, head: { r: -6, x: 2 }, jaw: { r: -22 },
      ffU: { r: 14, x: 3, y: 2 }, ffL: { r: -18 }, ffP: { r: 4 },
      fbU: { r: 12, x: 3, y: 2 }, fbL: { r: -16 },
      hfU: { r: -8, x: 3, y: 4 }, hfL: { r: 16 }, hfP: { r: -8 },
      hbU: { r: -8, x: 3, y: 4 }, hbL: { r: 16 }, hbP: { r: -8 },
      tail: { r: -20 }, tail2: { r: -26 }, earF: { r: 24 }, earB: { r: 24 },
      _show: ['mouth'], _snarl: true,
    }),
    // lunge: fully extended leap, jaws wide
    lunge: P({
      root: { x: -4, y: -9 },
      body: { r: 4 }, neck: { r: 4 }, head: { r: 4, x: -2 }, jaw: { r: -34 },
      ffU: { r: 62, x: -2, y: -2 }, ffL: { r: -18 }, ffP: { r: -20 },
      fbU: { r: 54, x: 0, y: -2 }, fbL: { r: -12 }, fbP: { r: -16 },
      hfU: { r: -58, x: 2, y: -2 }, hfL: { r: -30 }, hfP: { r: 10 },
      hbU: { r: -66, x: 2, y: -2 }, hbL: { r: -24 }, hbP: { r: 10 },
      tail: { r: -26 }, tail2: { r: -30 }, earF: { r: 30 }, earB: { r: 30 },
      _show: ['mouth'], _snarl: true,
    }),
    // recoil: struck in the face, head thrown up and back
    recoil: P({
      root: { x: 3 }, body: { r: 3, x: 1 }, neck: { r: 12 }, head: { r: 16, x: 1, y: -1 }, jaw: { r: -14 },
      ffU: { r: -6 }, ffL: { r: 4 }, fbU: { r: -4 },
      tail: { r: 10 }, tail2: { r: 12 }, earF: { r: 30 }, earB: { r: 30 },
      _show: ['mouth'], _eye: 'shut',
    }),
    stagger0: P({
      body: { y: 3, r: 2 }, neck: { r: -12, y: 2 }, head: { r: -12 },
      ffU: { r: 6, y: 2 }, ffL: { r: -6 }, fbU: { r: 4, y: 2 }, hfU: { r: -2, y: 3 }, hfL: { r: 6 },
      hbU: { r: -2, y: 3 }, hbL: { r: 6 }, tail: { r: 18 }, tail2: { r: 10 }, earF: { r: 20 }, earB: { r: 20 },
      _eye: 'shut',
    }),
    stagger1: P({
      body: { y: 3, r: 1, x: 1 }, neck: { r: -14, y: 3 }, head: { r: -16, y: 1 },
      ffU: { r: 5, y: 2 }, ffL: { r: -5 }, fbU: { r: 3, y: 2 }, hfU: { r: -2, y: 3 }, hfL: { r: 6 },
      hbU: { r: -2, y: 3 }, hbL: { r: 6 }, tail: { r: 22 }, tail2: { r: 14 }, earF: { r: 22 }, earB: { r: 22 },
      _show: ['mouth'], _eye: 'shut',
    }),
  };

  const ORDER = ['idle0', 'idle1', 'idle2', 'idle3', 'windup0', 'windup1', 'lunge', 'lungeSmear', 'recoil', 'stagger0', 'stagger1'];

  function build() {
    const frames = {};
    for (const k in POSES) frames[k] = SH.rig.render(def, POSES[k]);
    frames.lungeSmear = SH.rig.smear(frames.lunge, +1, 14, ['fur4', 'fur3', 'fur2', 'fur1']);
    return frames;
  }

  SH.sprites = SH.sprites || {};
  SH.sprites.wolf = { def, POSES, ORDER, build, scale: 1, facing: -1,
    anim: { idle: ['idle0', 'idle1', 'idle2', 'idle3'], windup: ['windup0', 'windup1'], lunge: ['lungeSmear', 'lunge'],
      recoil: ['recoil'], stagger: ['stagger0', 'stagger1'] } };
})(typeof window !== 'undefined' ? window : globalThis);
