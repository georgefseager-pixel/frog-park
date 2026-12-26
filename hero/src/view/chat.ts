import { facing, laying, TURN, type Chat } from '../sim/chat';
import { clamp } from '../sim/geom';
import type { Guard, World } from '../sim/sim';
import { pose, type Pose } from './figure';
import { mixPose } from './motion';
/** Two people having a conversation: how they stand, what their hands are up to, and how the gun gets on the floor. */

const STOOP = pose({ hip: [-0.24, 0.6], neck: [0.17, 0.97], head: [0.3, 1.09], hr: [0.47, 0.2], er: [0.2, 0.44], hl: [0.08, 0.6], fl: [-0.24, 0], fr: [0.2, 0], tl: -0.3 }), BAT = { ...STOOP, hr: [0.5, 0.31] as [number, number], er: [0.22, 0.42] as [number, number] };
/** On the floor, arms round his knees, out of everybody's way. */
export const sat = (t: number, nod = 0): Pose => { const b = Math.sin(t * 1.7) * 0.008; return pose({ hip: [-0.24, 0.13], neck: [-0.17, 0.64 + b], head: [-0.1, 0.83 + b], hl: [0.13, 0.42], hr: [0.2, 0.46], fl: [0.28, 0], fr: [0.38, 0], kl: [0.06, 0.47], kr: [0.16, 0.5], nod }); };
/** On his knees, hands where you can see them. */
export const knelt = (t: number, nod = 0): Pose => { const j = Math.sin(t * 11) * 0.01; return pose({ hip: [-0.05, 0.5], neck: [-0.02, 1.02], head: [0.02, 1.21], hl: [-0.27, 1.45 + j], hr: [0.27, 1.47 - j], fl: [-0.46, 0], fr: [-0.4, 0], tl: -1.1, tr: -1.1, nod }); };
/** Is it his turn? How far into the line he is, or nothing. */
const saying = (c: Chat, him: boolean) => { const n = c.n - 1; if (n < 0 || (n % 2 === 1) !== him) return -1; const l = c.l[n], d = clamp(l.length * 0.052, 0.25, 1.3); return l === '\u2026' || c.t > d ? -1 : c.t; };
const talkTo = (id: number, k: number, big: number) => { const a = k * 8.5 + id, b = k * 6.1 + id * 2; return [0.3 + Math.sin(a) * 0.07 * big, 1.17 + Math.sin(b) * 0.1 * big] as [number, number]; };
/** How far back his head goes to look at somebody up there, or down to look at somebody down there. */
export const tilt = (a: { x: number; y: number }, b: { x: number; y: number }, up = 0) => clamp(Math.atan2(a.y - b.y + up, Math.abs(b.x - a.x) + 0.5) * 0.7, -0.5, 0.62);
/** Down there on the floor, he still looks up at you if you're in front of him. */
export const upTo = (w: World, g: Guard) => { const h = w.hero; return (h.x - g.x) * g.f > 0.2 && Math.hypot(h.x - g.x, h.y - g.y) < 9 && facing(w, g) ? Math.max(0, tilt(g, h, 0.7)) : 0; };
/** Whoever's being talked to; and a man who's had a talking to, having a go himself. He hears it, he looks round, and he's looking at you until it's over. */
export function attending(w: World, g: Guard, c: Chat, t: number): Pose {
  const first = c.who === g.id, o = first ? w.guards[c.to] : c.who < 0 ? w.hero : w.guards[c.who], k = saying(c, !first), j = Math.sin(t * 27) * 0.007, scared = c.who < 0 && w.rep < 0 && !c.dressed, fan = c.who < 0 && w.rep > 0 && !c.dressed, listening = Math.sin(t * 4.4 + g.id) > 0.55 && c.n > 1 ? -0.07 : 0, nod = tilt(g, o); let p: Pose;
  if (scared) p = pose({ hip: [-0.1 + j, 0.84], neck: [-0.1 + j, 1.35], head: [-0.11 + j, 1.54], hl: k >= 0 ? [0.34, 1.36 + Math.sin(k * 11) * 0.05] : [0.12, 1.24], hr: [0.2 + j, 0.92], fl: [-0.27, 0], fr: [0.11, 0], nod });
  else p = pose({ hip: [-0.02, 0.91], neck: [k >= 0 ? 0.03 : -0.01, 1.44], head: [(k >= 0 ? 0.09 : 0.04) - nod * 0.06, 1.63], hl: k >= 0 ? talkTo(g.id, k, 1) : fan ? [0.1, 1.27] : [-0.19, 0.89], hr: [0.21, 0.86], fl: [-0.14, 0], fr: [0.13, 0], nod: nod + listening });
  if (!first && c.n < 2 && c.t < TURN + 0.18) p = mixPose(pose({ hip: [-0.02, 0.93], neck: [-0.02, 1.47], head: [0.0, 1.67], hl: [-0.2, 0.94], hr: [0.21, 0.92], fl: [-0.14, 0], fr: [0.13, 0], nod: 0.14 }), p, clamp((c.t - TURN) / 0.18, 0, 1)); // what was that?
  const q = !first && c.arms ? laying(c) : 0; if (q > 0) { const s = Math.min(1, q * 2.2), to = g.kind === 'thug' ? BAT : STOOP, l = mixPose(p, to, s * s * (3 - 2 * s)); if (s > 0.5) l.er = to.er; return l; } return p;
}
/** You. How you stand goes with what they say about you. */
export function persuading(w: World, c: Chat, p: Pose, t: number): Pose {
  const k = saying(c, false), nod = tilt(w.hero, w.guards[c.to]); if (w.rep < 0 && !c.dressed) return { ...p, neck: [p.neck[0] + 0.03, p.neck[1] - 0.01], head: [p.head[0] + 0.07 + (k >= 0 ? 0.03 : 0), p.head[1] - 0.02], hl: [-0.17, 0.99], hr: [0.17, 0.99], el: [-0.42, 1.22], er: [0.4, 1.22], fl: [-0.22, 0], fr: [0.22, 0], nod }; // hands on hips
  const [x, y] = k >= 0 ? talkTo(3, k, 1.1) : [0.2, 0.92]; return { ...p, neck: [p.neck[0] + (k >= 0 ? 0.03 : 0), p.neck[1]], head: [p.head[0] + (k >= 0 ? 0.05 : 0.02 + Math.sin(t * 2.3) * 0.012) - nod * 0.05, p.head[1]], hr: [x, y], hl: k >= 0 ? [0.12 + Math.sin(k * 7) * 0.05, 1.06 + Math.cos(k * 5) * 0.05] : p.hl, nod };
}
/** His mouth, if he's got a line out. */
export const gob = (t: number, len: number) => { const d = clamp(len * 0.052, 0.25, 1.3); return t < d ? Math.abs(Math.sin(t * 16)) * 0.7 + 0.3 * Math.abs(Math.sin(t * 27 + 1)) : 0; };
