// Everybody's picture, made by tools/pictures.py. The colour goes behind it.
import { FORMS } from '../data/grub.js'; import { GRUB, MOODS, grub, large } from './orb.js'; import { look } from '../view/wear.js';
const PAINTED = { rabbit: '#6b1d30', frog: '#24562f', wasp: '#6b5a10', shark: '#46525f', alien: '#8a3f63', ghost: '#514a86', lizard: '#2b4c9c', doctor: '#7e5046' };
const file = (kind, look, head) => `pictures/${kind}-${look}${head ? '-head' : ''}.webp?b=${window.BUILD || 0}`, img = (src, cls = '') => `<img class="${cls}" src="${src}" alt="" decoding="sync" draggable="false">`;
// o.whole: the full figure, and then o.look is armour, pain, casual, happy or upset. Without it it's just the head, in whatever they're wearing (wear.js): o.look is pain or nothing. o.both: the hurt face as well, waiting for .pain
export function portrait(kind, color, o = {}) {
  return `<div class="shot ${o.whole ? 'whole' : ''}" style="--bg:${PAINTED[kind]}">${img(file(kind, o.whole ? o.look || 'armour' : look(kind, o.look === 'pain'), !o.whole))}${o.both ? img(file(kind, look(kind, true), true), 'ow') : ''}</div>`;
}
// what a fight can't do without: the heads on its cards, and yours on the radio
export const HEADS = (kinds = Object.keys(PAINTED), me) => [...kinds.flatMap(k => [`${k}-${look(k)}-head.webp`, `${k}-${look(k, true)}-head.webp`]), ...(me ? [`${me}-neutral.webp`, `${me}-upset.webp`] : [])];
// and everything else, in the order it's likely to be wanted
export const REST = me => ['armour', 'casual', 'happy', 'upset', 'pain'].flatMap(l => Object.keys(PAINTED).map(k => `${k}-${l}.webp`)).concat(MOODS.flatMap(m => [`${me}-${m}.webp`, grub(m)]), 'bubble.svg', MOODS.map(m => large(m)), FORMS[GRUB.form + 1] ? MOODS.map(m => grub(m, GRUB.form + 1)) : []);
