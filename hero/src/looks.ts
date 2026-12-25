/** What you wear. You start in what you had lying about; the rest are earned, and none of them does anything. */
export type LookId = 'rags' | 'steel' | 'blue' | 'orange' | 'robe' | 'fur' | 'gi' | 'gold' | 'black' | 'white' | 'violet' | 'mint' | 'red';
export type Top = 'goggles' | 'cowl' | 'hood' | 'ears' | 'horns' | 'crest' | 'antenna' | 'band' | 'visor';
type Pair = [number, number];
export interface Look { name: string; top: Top; cape: Pair; shade: Pair; suit: Pair; body: Pair; glove?: Pair; /** A towel with stripes, and not much of it. */ stripe?: boolean; short?: number }
const p = (a: number, b: number): Pair => [a, b];
/** Pairs are in the dark, in the light. */
export const LOOKS: Record<LookId, Look> = {
  rags: { name: 'Laundry day', top: 'goggles', cape: p(0x6b6a66, 0xe6e0cf), shade: p(0x4a3238, 0xc05a5a), suit: p(0x2b2f3a, 0x59617a), body: p(0x3a3440, 0x7a6a72), glove: p(0x7a6a14, 0xf2d02e), stripe: true, short: 0.72 },
  steel: { name: 'Shed built', top: 'visor', cape: p(0x7a2a18, 0xe0562f), shade: p(0x3a4458, 0x7d8aa6), suit: p(0x3a4458, 0x8d9ab8), body: p(0x4a566e, 0xaab6cf) },
  blue: { name: 'Visitor', top: 'antenna', cape: p(0x174a80, 0x4aa8ff), shade: p(0x0f3560, 0x2a7ac9), suit: p(0x2c5a34, 0x63b56a), body: p(0x34683c, 0x76cc7c) },
  orange: { name: 'Hazmat', top: 'visor', cape: p(0x4a5210, 0xb8d02a), shade: p(0x343a0c, 0x8a9c1c), suit: p(0x7a3a10, 0xff8a2a), body: p(0x8a4414, 0xff9d48) },
  robe: { name: 'Sunday best', top: 'hood', cape: p(0x4a1030, 0xb02a68), shade: p(0x340a22, 0x7e1c4a), suit: p(0x1c1420, 0x3a2a42), body: p(0x241a2a, 0x4a3654) },
  fur: { name: 'Off the lead', top: 'ears', cape: p(0x5a3414, 0xc47a34), shade: p(0x40240e, 0x8e5522), suit: p(0x4a3018, 0x946236), body: p(0x5c3e22, 0xb98a56), short: 0.6 },
  gi: { name: 'Year twenty', top: 'band', cape: p(0x7a1420, 0xe8323f), shade: p(0x560c16, 0xb81f30), suit: p(0x5c6070, 0xe4e2da), body: p(0x6a6e80, 0xf4f1e8), short: 0.4 },
  gold: { name: 'The Mural', top: 'crest', cape: p(0x7a5a10, 0xffd34d), shade: p(0x57400a, 0xd1a01f), suit: p(0x4a1a2c, 0x8a2f50), body: p(0x561f34, 0xa23a5e) },
  black: { name: 'Bad Dream', top: 'horns', cape: p(0x1a1c26, 0x3a3f52), shade: p(0x12141b, 0x282c3a), suit: p(0x101118, 0x1f222e), body: p(0x14161f, 0x282c3a) },
  white: { name: 'Clean Hands', top: 'cowl', cape: p(0x76809c, 0xf4f7ff), shade: p(0x59627c, 0xc3cbe0), suit: p(0x46506e, 0x9aa7c8), body: p(0x525d7e, 0xb4c0dc) },
  violet: { name: 'Nobody', top: 'hood', cape: p(0x43267a, 0xa678ff), shade: p(0x2f1a57, 0x7a4fd0), suit: p(0x1c1a34, 0x35325e), body: p(0x211f3d, 0x403c6e) },
  mint: { name: 'Proper suit', top: 'cowl', cape: p(0x0f6a5d, 0x2ff3d0), shade: p(0x0a4a42, 0x18b79d), suit: p(0x18244a, 0x2b3c70), body: p(0x1c2a56, 0x324781) },
  red: { name: 'Eviction', top: 'cowl', cape: p(0x7a1420, 0xff3b4e), shade: p(0x560c16, 0xb81f30), suit: p(0x23202c, 0x3f3a4e), body: p(0x2a2635, 0x4b455d) },
};
export const ALL_LOOKS = Object.keys(LOOKS) as LookId[];
/** The one being worn. The scene reads this every frame. */
export const worn = { id: 'rags' as LookId };
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
const TOPS: Record<Top, (cape: string, suit: string, shade: string) => string> = {
  cowl: (_, s) => `<path d="M15 4l2 3 2 1-3 3z" fill="${s}"/>`, ears: (_, s) => `<path d="M15 9V2l4 4zM20 6l4-4v7z" fill="${s}"/>`, hood: (c) => `<path d="M12 15C10 6 16 2 21 3l5 4-4 2-1 6z" fill="${c}"/>`,
  horns: (c) => `<path d="M15 8C10 7 11 2 13 0c0 3 1 4 5 5zM22 5c4 0 4-3 4-5 3 3 2 7-2 8z" fill="${c}"/>`, crest: (c) => `<path d="M13 11C11 3 17 0 24 3l-1 3c-4-1-7 0-8 5z" fill="${c}"/>`, antenna: (c, s) => `<path d="M17 7l-3-6M22 7l3-6" stroke="${s}" stroke-width="1.200"/><circle cx="14" cy="1.500" r="1.500" fill="${c}"/><circle cx="25" cy="1.500" r="1.500" fill="${c}"/>`,
  band: (c) => `<path d="M15 7h10v2.500H15zM15 8l-7-1 1 2-3 2 9-1z" fill="${c}"/>`, visor: (_c, _s, d) => `<path d="M15 8q1-4 5-4t5 4z" fill="${d}"/><path d="M19 8h7v2.600h-7z" fill="#7fe9ff"/>`, goggles: (c, _, d) => `<path d="M15 8q0-5 5-5t5 4z" fill="${d}"/><circle cx="18" cy="2.500" r="1.700" fill="${c}"/><path d="M15 9h8" stroke="#20242e"/><circle cx="23" cy="9" r="2.400" fill="#20242e"/><circle cx="23" cy="9" r="1.500" fill="#ffb347"/>`,
};
/** A little picture of one, for a menu. */
export function figure(l: LookId): string {
  const q = LOOKS[l], c = hex(q.cape[1]), s = hex(q.suit[1]), b = hex(q.body[1]), d = hex(q.shade[1]), k = q.short ?? 1;
  return `<svg viewBox="0 0 40 52" aria-hidden="true"><path d="M17 14Q${17 - 13 * k} 26 ${17 - 14 * k} ${14 + 32 * k}q${8 * k}-3 ${13 * k} 0L22 18z" fill="${c}"/>${q.stripe ? `<path d="M9.500 24l8 2M7.500 30l8 2" stroke="${d}" stroke-width="2"/>` : ''}<path d="M15 14h10l-1 15 3 20h-5l-3-17-4 17h-5l5-20z" fill="${b}"/><path d="M24 15l7 8-2 9-3-1 1-7-5-4z" fill="${s}"/>${q.glove ? `<circle cx="27.500" cy="31.500" r="2.600" fill="${hex(q.glove[1])}"/>` : ''}<circle cx="20" cy="9" r="5" fill="${s}"/>${TOPS[q.top](c, s, d)}${q.top === 'goggles' || q.top === 'visor' ? '' : '<path d="M21 9.500h4" stroke="#fff" stroke-width="1.600"/>'}<path d="M15 29h9" stroke="${c}" stroke-width="2"/></svg>`;
}
