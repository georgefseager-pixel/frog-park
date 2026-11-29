/* SPELLHOWL master palette: sunny, round and bouncy.
 * 37 colours shared by every sprite, backdrop, tile and UI element. Index 0 is transparent.
 * Ramps run dark -> light and are hue-shifted: shadows lean plum/blue, highlights lean butter-warm.
 * Outlines are a soft dark plum (or the darkest step of a sprite's own hue), never black.
 *
 * Older modules still name a few colours from the first (frost-night) palette; ALIASES map those
 * names onto this palette so everything stays inside the same 37 colours. */
(function (G) {
  'use strict';
  const SH = G.SH || (G.SH = {});

  const COLORS = [
    // darks
    ['ink', '#2b1d2f'], ['shade', '#4a3550'],
    // warm neutrals
    ['cocoa', '#6b4a3a'], ['tan', '#a8774f'], ['sand', '#d9a86c'], ['cream', '#f6e2b3'], ['paper', '#fff6e0'], ['white', '#ffffff'],
    // greens
    ['forest', '#2f5a3e'], ['leaf', '#3f8a4a'], ['grass', '#6cbf4e'], ['lime', '#a8e05f'], ['mint', '#d4f59a'],
    // blues
    ['navy', '#2c3f7a'], ['ocean', '#3f6fc4'], ['sky', '#6fb6f0'], ['ice', '#a9dcff'], ['cloud', '#e2f3ff'],
    // pinks
    ['berry', '#a8326a'], ['rose', '#e05a8e'], ['pink', '#ff8fb8'], ['blush', '#ffc2d6'],
    // purples
    ['grape', '#5b3a8c'], ['lilac', '#9a6ad6'], ['lavender', '#c9a8f0'],
    // yellows and oranges
    ['rust', '#b8502c'], ['orange', '#f08a3c'], ['honey', '#ffc14a'], ['lemon', '#ffe680'], ['butter', '#fff4b0'],
    // teals
    ['teal', '#1f7a78'], ['aqua', '#3fc0a8'], ['seafoam', '#8fe8c8'],
    // red
    ['cherry', '#e0403a'],
    // skin
    ['skin0', '#b86f52'], ['skin1', '#f0a882'], ['skin2', '#ffd8bc'],
  ];

  const HEX = [null];
  const IDX = {};
  COLORS.forEach(([name, hex], i) => { HEX.push(hex); IDX[name] = i + 1; });

  // first-palette names -> this palette (so effect code and older references stay in palette)
  const ALIASES = {
    night1: 'shade', night2: 'grape', night3: 'navy', night4: 'ocean', slate: 'lilac', dusk: 'sky', frost: 'ice',
    snow2: 'cloud', snow1: 'paper',
    fur0: 'ink', fur1: 'cocoa', fur2: 'tan', fur3: 'sand', fur4: 'cream', fur5: 'paper',
    wine: 'berry', crim0: 'berry', crim1: 'cherry', ember: 'orange', amber: 'honey', gold: 'lemon', pale: 'butter',
    teal0: 'forest', teal1: 'teal', teal2: 'aqua', teal3: 'seafoam',
    vio0: 'grape', vio1: 'lilac', vio2: 'lavender', vio3: 'pink',
    ice0: 'sky', ice1: 'ice',
  };
  for (const [old, now] of Object.entries(ALIASES)) IDX[old] = IDX[now];

  const RGB = HEX.map(h => h ? [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] : [0, 0, 0]);
  const r = (...names) => names.map(n => { if (!(n in IDX)) throw new Error('colour ' + n); return IDX[n]; });

  /* Ramps: [outline, deep shadow, shadow, base, light, highlight]. */
  const RAMPS = {
    // Wren
    hat:     r('grape', 'grape', 'lilac', 'lavender', 'cloud', 'white'),
    hair:    r('cocoa', 'cocoa', 'tan', 'sand', 'cream', 'paper'),
    skin:    r('skin0', 'skin0', 'skin1', 'skin2', 'paper', 'white'),
    tunic:   r('navy', 'navy', 'ocean', 'sky', 'ice', 'cloud'),
    scarf:   r('berry', 'berry', 'cherry', 'orange', 'honey', 'lemon'),
    boots:   r('ink', 'cocoa', 'cocoa', 'tan', 'sand', 'cream'),
    wood:    r('cocoa', 'cocoa', 'tan', 'sand', 'cream', 'paper'),
    star:    r('rust', 'orange', 'honey', 'lemon', 'butter', 'white'),
    // critters
    jelly:   r('berry', 'berry', 'rose', 'pink', 'blush', 'white'),
    moss:    r('forest', 'teal', 'aqua', 'seafoam', 'mint', 'white'),
    leafy:   r('forest', 'forest', 'leaf', 'grass', 'lime', 'mint'),
    honey:   r('rust', 'rust', 'orange', 'honey', 'lemon', 'white'),
    crown:   r('rust', 'orange', 'honey', 'lemon', 'butter', 'white'),
    petal:   r('berry', 'rose', 'pink', 'blush', 'paper', 'white'),
    gem:     r('grape', 'grape', 'lilac', 'lavender', 'cloud', 'white'),
    eye:     r('ink', 'ink', 'ink', 'shade', 'shade', 'white'),
    // shared
    cream:   r('cocoa', 'tan', 'sand', 'cream', 'paper', 'white'),
    mouth:   r('ink', 'berry', 'berry', 'rose', 'pink', 'blush'),
    // first-palette ramp names, kept for older callers
    fur:     r('ink', 'cocoa', 'tan', 'sand', 'cream', 'paper'),
    teal:    r('forest', 'forest', 'teal', 'aqua', 'seafoam', 'white'),
    ice:     r('navy', 'ocean', 'sky', 'ice', 'cloud', 'white'),
    violet:  r('ink', 'grape', 'lilac', 'lavender', 'pink', 'butter'),
    gold:    r('rust', 'orange', 'honey', 'lemon', 'butter', 'white'),
    bone:    r('cocoa', 'tan', 'sand', 'cream', 'paper', 'white'),
    teeth:   r('cocoa', 'cream', 'paper', 'white', 'white', 'white'),
    iron:    r('ink', 'shade', 'grape', 'lilac', 'lavender', 'cloud'),
    leather: r('ink', 'cocoa', 'cocoa', 'tan', 'sand', 'cream'),
  };

  SH.pal = { HEX, RGB, IDX, RAMPS, COLORS, ALIASES, c: (n) => IDX[n] };
})(typeof window !== 'undefined' ? window : globalThis);
