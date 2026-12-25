// What colour a frog is: its skin, the markings on its head and back, and its belly.
// Plain numbers only (no drawing), so the simulation and the tests can use it too.
// Colours are [hue 0-360, saturation 0-100, lightness 0-100].

// Every skin colour a frog can have, by family.
export const COATS = [
  // greens
  { name: 'Leaf', fam: 'green', h: 104, s: 60, l: 47 },
  { name: 'Fern', fam: 'green', h: 128, s: 54, l: 44 },
  { name: 'Lime', fam: 'green', h: 86, s: 62, l: 48 },
  { name: 'Jade', fam: 'green', h: 152, s: 52, l: 43 },
  { name: 'Moss', fam: 'green', h: 72, s: 42, l: 42 },
  { name: 'Mint', fam: 'green', h: 148, s: 50, l: 64 },
  { name: 'Pea', fam: 'green', h: 92, s: 55, l: 62 },
  { name: 'Olive', fam: 'green', h: 62, s: 40, l: 40 },
  // yellows and oranges
  { name: 'Lemon', fam: 'warm', h: 52, s: 86, l: 56 },
  { name: 'Butter', fam: 'warm', h: 48, s: 85, l: 72 },
  { name: 'Gold', fam: 'warm', h: 42, s: 86, l: 52 },
  { name: 'Apricot', fam: 'warm', h: 30, s: 85, l: 62 },
  { name: 'Tangerine', fam: 'warm', h: 24, s: 90, l: 55 },
  { name: 'Pumpkin', fam: 'warm', h: 20, s: 78, l: 48 },
  // reds and pinks
  { name: 'Tomato', fam: 'red', h: 6, s: 72, l: 55 },
  { name: 'Coral', fam: 'red', h: 12, s: 85, l: 67 },
  { name: 'Cherry', fam: 'red', h: 352, s: 68, l: 50 },
  { name: 'Rose', fam: 'red', h: 345, s: 70, l: 68 },
  { name: 'Bubblegum', fam: 'red', h: 328, s: 78, l: 74 },
  { name: 'Raspberry', fam: 'red', h: 333, s: 60, l: 50 },
  { name: 'Peach', fam: 'red', h: 18, s: 82, l: 78 },
  // purples
  { name: 'Plum', fam: 'purple', h: 285, s: 38, l: 48 },
  { name: 'Lavender', fam: 'purple', h: 262, s: 55, l: 74 },
  { name: 'Violet', fam: 'purple', h: 268, s: 52, l: 58 },
  { name: 'Orchid', fam: 'purple', h: 300, s: 48, l: 66 },
  { name: 'Grape', fam: 'purple', h: 255, s: 40, l: 46 },
  // blues
  { name: 'Sky', fam: 'blue', h: 202, s: 72, l: 64 },
  { name: 'Cornflower', fam: 'blue', h: 224, s: 64, l: 65 },
  { name: 'Denim', fam: 'blue', h: 214, s: 45, l: 48 },
  { name: 'Ice', fam: 'blue', h: 192, s: 60, l: 82 },
  { name: 'Teal', fam: 'blue', h: 180, s: 55, l: 42 },
  { name: 'Aqua', fam: 'blue', h: 174, s: 60, l: 58 },
  { name: 'Cobalt', fam: 'blue', h: 220, s: 62, l: 50 },
  // browns, greys and white
  { name: 'Cocoa', fam: 'plain', h: 24, s: 36, l: 42 },
  { name: 'Caramel', fam: 'plain', h: 32, s: 56, l: 52 },
  { name: 'Sand', fam: 'plain', h: 40, s: 44, l: 70 },
  { name: 'Slate', fam: 'plain', h: 210, s: 16, l: 52 },
  { name: 'Pebble', fam: 'plain', h: 30, s: 10, l: 66 },
  { name: 'Snow', fam: 'plain', h: 55, s: 30, l: 91 },
];

// The colours of marsh frogs, never seen in a town until the marsh is open.
export const MARSH_COATS = [
  { name: 'Duckweed', fam: 'marsh', h: 78, s: 82, l: 40 },
  { name: 'Bulrush', fam: 'marsh', h: 18, s: 58, l: 30 },
  { name: 'Kingfisher', fam: 'marsh', h: 194, s: 92, l: 42 },
  { name: 'Marigold', fam: 'marsh', h: 38, s: 98, l: 50 },
  { name: 'Mallow', fam: 'marsh', h: 312, s: 66, l: 58 },
  { name: 'Heron', fam: 'marsh', h: 216, s: 24, l: 34 },
  { name: 'Firefly', fam: 'marsh', h: 66, s: 95, l: 58 },
  { name: 'Dragonfly', fam: 'marsh', h: 168, s: 88, l: 36 },
];

// Markings that stand out from the skin, as poison-dart frogs have.
const BOLD = [
  [225, 30, 20], // inky blue-black
  [230, 60, 32], // navy
  [24, 92, 54],  // orange
  [48, 92, 56],  // yellow
  [0, 76, 50],   // red
  [275, 50, 44], // purple
  [24, 46, 30],  // brown
  [50, 40, 95],  // white
  [170, 60, 40], // teal
];
const BELLIES = [[45, 70, 91], [0, 0, 96], [36, 60, 86], [330, 70, 92], [200, 60, 92]];
export const PATTERNS = ['plain', 'spots', 'freckles'];

export const hueGap = (a, b) => { const d = Math.abs((((a - b) % 360) + 360) % 360); return Math.min(d, 360 - d); };

// The named colour nearest a frog's skin.
export function nearestCoat(f, marsh = f.marsh) {
  let best = COATS[0], bestD = Infinity;
  for (const c of marsh ? [...MARSH_COATS, ...COATS] : COATS) {
    const d = (hueGap(c.h, f.hue) / 2) ** 2 * (Math.min(c.s, f.sat) / 60) + (c.s - f.sat) ** 2 * 0.15 + (c.l - f.light) ** 2;
    if (d < bestD) { best = c; bestD = d; }
  }
  return best;
}

// A new frog's colours. `taken` holds coats already in use, to spread the first settlers
// across the families: no more than two from one family while others are unused.
export function newCoat(rng, taken = [], coats = COATS) {
  const count = (fam) => taken.filter((c) => c.fam === fam).length;
  let pool = coats.filter((c) => !taken.includes(c) && count(c.fam) < 2);
  if (!pool.length) pool = coats;
  const coat = rng.pick(pool);
  const skin = [coat.h + rng.range(-5, 5), coat.s, coat.l];
  const pattern = rng.pick(PATTERNS);
  // Half the marked frogs have markings in a darker shade of their skin, half in a bold colour.
  let mark = [skin[0], skin[1], skin[2] * 0.72];
  if (rng.chance(0.5)) {
    const bold = BOLD.filter(([h, s, l]) => Math.abs(l - skin[2]) > 22 || (hueGap(h, skin[0]) > 60 && s > 30));
    if (bold.length) mark = [...rng.pick(bold)];
  }
  // Most bellies are a pale tint of the skin; some are cream, white or a soft pastel.
  const belly = rng.chance(0.55) ? [skin[0] + 7, skin[1] * 0.75, 90] : [...rng.pick(BELLIES)];
  return { coat, hue: skin[0], sat: skin[1], light: skin[2], pattern, mark, belly };
}

// A frog's three colours, for frogs saved before markings and bellies had their own.
export function colours(f) {
  return {
    skin: [f.hue, f.sat, f.light],
    mark: f.mark || [f.hue, f.sat, f.light * 0.74],
    belly: f.belly || [f.hue + 7, f.sat * 0.75, 90],
  };
}

export const css = ([h, s, l]) => `hsl(${Math.round(h * 10) / 10}, ${Math.round(s * 10) / 10}%, ${Math.round(l * 10) / 10}%)`;

// A short string that changes whenever the frog's look does, for caching pictures of it.
export const lookKey = (f) => `${f.hue}:${f.sat}:${f.light}:${f.pattern}:${f.mark}:${f.belly}`;
