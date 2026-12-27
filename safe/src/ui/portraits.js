// Everybody's picture. People who have been cast have painted ones, made by tools/pictures.py. The rest are drawn
// here with their visors down, until George says who they are.
let uid = 0;

const frame = (id, a, b, inner, tint) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" preserveAspectRatio="xMidYMin slice"><defs><linearGradient id="${id}b" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5474"/><stop offset="1" stop-color="#1f2436"/></linearGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset=".7" stop-color="#0a0d1a" stop-opacity="0"/><stop offset="1" stop-color="#0a0d1a" stop-opacity=".75"/></linearGradient><radialGradient id="${id}g"><stop offset="0" stop-color="${tint}" stop-opacity=".5"/><stop offset="1" stop-color="${tint}" stop-opacity="0"/></radialGradient></defs><rect width="400" height="500" fill="url(#${id}b)"/><circle cx="318" cy="120" r="210" fill="url(#${id}g)"/>${[[40, 90, 14], [84, 40, 9], [350, 210, 18], [24, 250, 22], [372, 70, 10], [330, 320, 12], [60, 160, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${tint}" opacity=".13"/>`).join('')}<path d="M-20 420 L420 250 V270 L-20 446Z" fill="${tint}" opacity=".08"/>${inner}<rect width="400" height="500" fill="url(#${id}f)"/></svg>`;

// the uniform from the chest up
function vest(id, c, o = {}) {
  return `<path d="M16 500 Q22 420 92 398 L166 364 Q200 392 236 364 L308 398 Q378 420 384 500Z" fill="#262c42"/><path d="M308 398 Q378 420 384 500 H300Z" fill="#1a1f30"/>
  <path d="M146 352 Q200 392 256 352 L268 392 Q200 436 132 392Z" fill="#333b57"/><path d="M146 352 Q200 392 256 352 L258 362 Q200 402 144 362Z" fill="${c}"/><path d="M214 398 L268 392 L256 352 Q242 366 220 376Z" fill="#1f2438" opacity=".6"/>
  <path d="M96 412 L148 398 Q200 440 252 398 L304 412 L318 500 H82Z" fill="url(#${id}s)"/><path d="M96 412 L148 398 L156 404 L112 500 H82Z" fill="#fff" opacity=".07"/><path d="M200 428 V500" stroke="#171b2b" stroke-width="4"/><path d="M106 446 H186 V500 H98Z M214 446 H294 L302 500 H214Z" fill="#2a3048" stroke="#171b2b" stroke-width="3"/>
  <path d="M20 470 Q28 408 86 396 L112 402 L96 470 Q60 460 20 470Z" fill="${c}"/><path d="M20 470 Q28 408 86 396 L96 398 Q48 414 44 466Z" fill="#fff" opacity=".22"/><path d="M380 470 Q372 408 314 396 L288 402 L304 470 Q340 460 380 470Z" fill="#46506f"/><path d="M380 470 Q372 408 314 396 L304 399 Q350 412 358 466Z" fill="#fff" opacity=".10"/>
  <g transform="translate(130 470)"><path d="M-17 -16 H17 V4 Q15 18 0 26 Q-15 18 -17 4Z" fill="${c}"/><path d="M-13 -12 H13 V3 Q11 14 0 21 Q-11 14 -13 3Z" fill="none" stroke="#0d1120" stroke-width="1.6" stroke-dasharray="4 2.6"/>${o.badge || ''}</g><rect x="232" y="458" width="46" height="12" rx="2" fill="#11162a"/><text x="255" y="468" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="11" fill="#e9e4da" letter-spacing="1">S.A.F.E.</text>`;
}

function sealed(id, c) {   // visor down, nobody in particular
  const helm = `<path d="M104 210 Q98 84 200 74 Q302 84 296 210 Q296 300 200 338 Q104 300 104 210Z" fill="#e3e8f2"/><path d="M296 210 Q296 300 200 338 Q252 290 254 210 Q254 112 200 74 Q302 84 296 210Z" fill="#a9b3c8"/><path d="M118 186 Q200 152 282 186 Q284 244 244 270 L200 282 L156 270 Q116 244 118 186Z" fill="#12162a"/><path d="M126 192 Q200 162 274 192 Q275 238 240 260 L200 270 L160 260 Q125 238 126 192Z" fill="${c}"/><path d="M134 196 Q164 182 204 180 L180 258 L162 252 Q134 234 134 196Z" fill="#fff" opacity=".42"/><path d="M294 150 L318 60 L324 62 L304 160Z" fill="#525d82"/><circle cx="321" cy="58" r="8" fill="${c}"/><rect x="90" y="200" width="24" height="50" rx="10" fill="#7d86a3"/><rect x="286" y="200" width="24" height="50" rx="10" fill="#5b647f"/><path d="M170 296 L200 306 L230 296 L222 322 Q200 332 178 322Z" fill="#262c42"/>`;
  return frame(id, '#2b3350', '#10121c', '<path d="M160 300 H240 L246 376 Q200 402 154 376Z" fill="#171b2b"/>' + vest(id, c) + helm, c);
}
const PAINTED = { rabbit: '#6b1d30', frog: '#24562f', wasp: '#6b5a10', shark: '#46525f', alien: '#8a3f63', ghost: '#514a86', lizard: '#2b4c9c' };
const file = (kind, look, head) => `pictures/${kind}-${look}${head ? '-head' : ''}.webp?b=${window.BUILD || 0}`, img = (src, cls = '') => `<img class="${cls}" src="${src}" alt="" draggable="false">`;
// o.look: armour, pain, casual, happy or upset. o.whole: the full figure instead of just the head. o.both: the hurt face as well, waiting for .pain
export function portrait(kind, color, o = {}) {
  if (PAINTED[kind]) return `<div class="shot ${o.whole ? 'whole' : ''}" style="--bg:${PAINTED[kind]}">${img(file(kind, o.look || 'armour', !o.whole))}${o.both ? img(file(kind, 'pain', true), 'ow') : ''}</div>`;
  const id = 'p' + (uid++); return sealed(id, color);
}
// fetch the ones a fight or a file needs before anybody sees them
export const fetchPictures = () => { for (const k in PAINTED) for (const f of [file(k, 'armour', true), file(k, 'pain', true), file(k, 'armour'), file(k, 'casual')]) new Image().src = f; };
