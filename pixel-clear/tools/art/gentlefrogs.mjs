// Gentlefrogs' pictures: dressing well and good manners first, then the grand
// places to practise them, ending on the three frogs raising their hats.
import { pictures as manners } from './gentlefrogs-a.mjs';
import { pictures as places } from './gentlefrogs-b.mjs';

const hero = places.find(([name]) => /frogs/.test(name)) || places[places.length - 1];
export const pictures = [...manners, ...places.filter((p) => p !== hero), hero];
