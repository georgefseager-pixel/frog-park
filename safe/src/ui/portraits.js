// Everybody's picture, made by tools/pictures.py. The colour goes behind it.
const PAINTED = { rabbit: '#6b1d30', frog: '#24562f', wasp: '#6b5a10', shark: '#46525f', alien: '#8a3f63', ghost: '#514a86', lizard: '#2b4c9c', doctor: '#7e5046' };
const file = (kind, look, head) => `pictures/${kind}-${look}${head ? '-head' : ''}.webp?b=${window.BUILD || 0}`, img = (src, cls = '') => `<img class="${cls}" src="${src}" alt="" draggable="false">`;
// o.look: armour, pain, casual, happy or upset. o.whole: the full figure instead of just the head. o.both: the hurt face as well, waiting for .pain
export function portrait(kind, color, o = {}) {
  return `<div class="shot ${o.whole ? 'whole' : ''}" style="--bg:${PAINTED[kind]}">${img(file(kind, o.look || 'armour', !o.whole))}${o.both ? img(file(kind, 'pain', true), 'ow') : ''}</div>`;
}
// fetch the ones a fight or a file needs before anybody sees them
export const fetchPictures = () => { for (const k in PAINTED) for (const f of [file(k, 'armour', true), file(k, 'pain', true), file(k, 'armour'), file(k, 'casual')]) new Image().src = f; };
