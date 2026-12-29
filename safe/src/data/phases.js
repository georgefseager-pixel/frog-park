// The shape of a run, from George: so many nights of ordinary calls, and then something that has to be faced however ready you are.
// To add a phase, add a row. kind is the job (data/districts.js), and what's said before and after it is in data/bosses.js.
export const PHASES = [
  // soon: what the House counts down to. dark: said on the map when districts have gone dark
  { id: 'nest', nights: 3, kind: 'last', district: 'bellwether', threat: 3, soon: 'The nest', over: 'You got as far as the nest, and no further.', prize: 'rare' },
  // first: what it's called until you know what it is
  { id: 'moth', nights: 4, kind: 'beast', district: 'gallows', threat: 3, soon: 'The Moth', first: 'Something big', over: 'You got as far as the Moth, and no further.' },
];
export const LONG = PHASES.reduce((n, p) => n + p.nights + 1, 0);   // nights in a whole run
