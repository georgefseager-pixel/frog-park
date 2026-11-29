/* SPELLHOWL master palette.
 * 37 colours shared by every sprite, the background and the UI. Index 0 is transparent.
 * Ramps run dark -> light and are hue-shifted: shadows lean cool and saturated (violet/blue),
 * highlights lean warm (cream/gold). Sprites only ever index into these ramps. */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});

  const COLORS = [
    // night ramp: sky, snow shadows, UI windows
    ['ink', '#0b0a17'], ['night1', '#161430'], ['night2', '#222346'], ['night3', '#2e3561'],
    ['night4', '#3b4b7d'], ['slate', '#4a6597'], ['dusk', '#6283b4'], ['frost', '#85a6cf'],
    ['snow2', '#b4cde6'], ['snow1', '#e4f0f7'], ['white', '#ffffff'],
    // fur ramp: violet shadow -> warm cream
    ['fur0', '#2b1f3d'], ['fur1', '#4a3b5c'], ['fur2', '#6e6178'], ['fur3', '#988a96'],
    ['fur4', '#c4b6b0'], ['fur5', '#ebdfcf'],
    // warm ramp: wine -> ember -> gold (cloak, fire, UI accents)
    ['wine', '#4a1a3a'], ['crim0', '#74213a'], ['crim1', '#ad3241'], ['ember', '#dd5f3a'],
    ['amber', '#f29b48'], ['gold', '#fbd07a'], ['pale', '#fff3c4'],
    // spirit teal
    ['teal0', '#0f3438'], ['teal1', '#1f6f5e'], ['teal2', '#3fb08a'], ['teal3', '#a6f0c4'],
    // violet / magic
    ['vio0', '#3c1a5b'], ['vio1', '#6b2f8c'], ['vio2', '#a44fb5'], ['vio3', '#e58bd8'],
    // ice glow
    ['ice0', '#47c6e6'], ['ice1', '#b5f4ff'],
    // skin
    ['skin0', '#6e3b38'], ['skin1', '#c47a5f'], ['skin2', '#f0b48c'],
  ];

  const HEX = [null];
  const IDX = {};
  COLORS.forEach(([name, hex], i) => { HEX.push(hex); IDX[name] = i + 1; });
  const RGB = HEX.map(h => h ? [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] : [0, 0, 0]);

  const r = (...names) => names.map(n => { if (!(n in IDX)) throw new Error('colour ' + n); return IDX[n]; });

  /* Ramps: [outline, deep shadow, shadow, base, light, highlight]. Outline is a tinted dark, never black. */
  const RAMPS = {
    fur:    r('fur0', 'fur1', 'fur2', 'fur3', 'fur4', 'fur5'),
    furDk:  r('ink', 'fur0', 'fur1', 'fur2', 'fur3', 'fur4'),
    cream:  r('fur0', 'fur2', 'fur3', 'fur4', 'fur5', 'pale'),
    cloak:  r('fur0', 'wine', 'crim0', 'crim1', 'ember', 'amber'),
    gold:   r('wine', 'crim0', 'ember', 'amber', 'gold', 'pale'),
    tunic:  r('ink', 'night2', 'night3', 'night4', 'slate', 'dusk'),
    leather:r('fur0', 'wine', 'skin0', 'skin1', 'skin2', 'pale'),
    skin:   r('wine', 'skin0', 'skin0', 'skin1', 'skin2', 'pale'),
    bone:   r('fur0', 'fur2', 'fur3', 'fur4', 'snow1', 'white'),
    teeth:  r('fur0', 'frost', 'snow2', 'snow1', 'white', 'white'),
    mouth:  r('ink', 'wine', 'wine', 'crim0', 'crim1', 'ember'),
    shroud: r('ink', 'night1', 'night2', 'vio0', 'vio1', 'vio2'),
    rag:    r('ink', 'night1', 'night2', 'night3', 'night4', 'slate'),
    teal:   r('teal0', 'teal0', 'teal1', 'teal2', 'teal3', 'white'),
    scale:  r('ink', 'night2', 'night3', 'night4', 'slate', 'dusk'),
    scaleLt:r('night1', 'night4', 'slate', 'dusk', 'frost', 'snow2'),
    belly:  r('night2', 'night4', 'frost', 'snow2', 'snow1', 'white'),
    ice:    r('night2', 'slate', 'dusk', 'ice0', 'ice1', 'white'),
    violet: r('ink', 'vio0', 'vio1', 'vio2', 'vio3', 'pale'),
    snow:   r('night3', 'slate', 'frost', 'snow2', 'snow1', 'white'),
    iron:   r('ink', 'night2', 'night4', 'slate', 'frost', 'snow1'),
  };

  SH.pal = { HEX, RGB, IDX, RAMPS, COLORS, c: (n) => IDX[n] };
})(typeof window !== 'undefined' ? window : globalThis);
