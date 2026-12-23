// The Frigging Gang: every frog in the game. First the roll call, one frog to a picture in the order of
// the menu, then the gang doing things together, and last of all the group photo. Every frog in every
// picture comes from gang-kit.mjs, so that each looks the same wherever it turns up.
import { pictures as first } from './gang-a.mjs';
import { pictures as second } from './gang-b.mjs';

const all = [...first, ...second];
const ORDER = [
  // the roll call
  'friggle', 'biggle', 'tiggle', 'froggle', 'tilly', 'princess', 'pip', 'rhubarb', 'cino', 'pep',
  'chriggle', 'ilc', 'mermiggle', 'fig', 'glitter', 'zombiggle', 'gecko', 'fraggle', 'jiggle',
  // the gang together
  'tower of frogs', 'minibus', 'campfire', 'tug of war', 'the band',
  'film night', 'feast', 'conga line', 'birthday party', 'tree house',
  'group photo',
];
export const pictures = ORDER.map((name) => {
  const p = all.find(([n]) => n === name);
  if (!p) throw new Error(`gang: no picture called "${name}"`);
  return p;
});
if (all.length !== ORDER.length) throw new Error(`gang: ${all.length} pictures drawn, ${ORDER.length} wanted`);
