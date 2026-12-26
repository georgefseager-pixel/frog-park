import { Container, Graphics, Text } from 'pixi.js';
import { ALL_POWERS, POWERS, type Family, type PowerId } from '../sim/powers';
/** What it says in the comic, once you're famous enough to have one. */
const SAYS: Record<PowerId, string> = {
  laser: 'FZZZAP!', speed: 'ZOOM!', ice: 'BRRRR!', blast: 'KABLAM!', field: 'VWORP!', hide: 'POOF!', fly: 'WHOOSH!', shadow: 'FWIP!', voice: 'OI!', tele: 'YOINK!', volt: 'BZZT!', force: 'KAPOW!', skin: 'BOING!', hook: 'TWANG!', smoke: 'FOOMP!', blade: 'SHINK!', glide: 'SWISH!', bomb: 'BLEEP!', phase: 'WUBWUB!', mind: 'WOOOO!',
  rewind: 'WOPAK!', swap: 'FLIP!', decoy: 'TA-DA!', hush: 'SHHH!', claw: 'SLASH!', web: 'SPLAT!', crawl: 'SCUTTLE!', roar: 'RAAAR!', lunge: 'POUNCE!', counter: 'HI-YAH!', toss: 'CLONK!', guise: 'AHEM!', nerve: 'BOP!', roll: 'TUMBLE!', armour: 'CLANG!', magnet: 'CLUNK!', lift: 'WOBBLE!', abduct: 'WEEEOOO!', side: 'RING RING!',
  coin: 'CLINK!', pan: 'DONNNG!', chair: 'SQUEAK!', clip: 'TICK!', trip: 'FZZT!', drone: 'WHIRRR!', sham: 'URK!', stop: 'TOCK!', forget: 'ERM!', grow: 'STOMP!', shrink: 'EEP!', raise: 'URRRGH!', hex: 'RIBBIT!', wolf: 'AWOOO!', bees: 'BZZZZZ!', duel: 'EN GARDE!', link: 'BOGOF!', drain: 'SLURP!', regrow: 'SQUELCH!', bull: 'SNORT!',
  snare: 'SNAP!', talk: 'BLAH BLAH!', quick: 'BLAM BLAM!', melt: 'HISSSS!', blink: 'BLIP!', recall: 'ZWOOP!', rocket: 'FWOOOSH!', lucky: 'DING!', bang: 'FLASH!', look: 'HEY!', sense: 'TINGLE!', box: 'RUSTLE!', huff: 'HUFF!', herd: 'MEHHHH!', soul: 'OOOOOH!', hole: 'GLUG!', rang: 'WUPWUP!', sink: 'THUNK!', wet: 'SPLOSH!', tea: 'AAAAH!', phone: 'BEEP BOOP!', goo: 'NOM NOM!', haunt: 'RATTLE!', fan: 'SQUEEEE!', truce: 'PARLEY!', shark: 'CHOMP!', peek: 'BOO!', crane: 'THOOOM!', row: 'ACTUALLY!', breath: 'GASP!',
};
/** The star behind it, the one inside that, and the word. */
const INK: Record<Family, [number, number, number]> = { force: [0xd0323f, 0xffd34d, 0xffffff], move: [0x2456c8, 0x9fe4ff, 0xffffff], sense: [0x5b2a9d, 0xe2b8ff, 0xffffff], control: [0x0f6a5d, 0xa9f5dc, 0xffffff], endure: [0xb8521a, 0xffc46b, 0xffffff] };
const LONG = 0.95;
/** Big daft words, for heroes who've got their own lunchbox. */
export class Words {
  root = new Container(); private l: { box: Container; x: number; y: number; t: number; tip: number; half: number; side: number }[] = [];
  clear() { for (const q of this.l) q.box.destroy({ children: true }); this.l = []; }
  /** `n` counts through the powers. */
  say(n: number, x: number, y: number, f: number, seed: number) {
    const k = ALL_POWERS[n]; if (!k) return; while (this.l.length > 2) this.l.shift()!.box.destroy({ children: true }); const [a, b, c] = INK[POWERS[k].family], box = new Container(), g = new Graphics(), txt = new Text({ text: SAYS[k], style: { fontFamily: 'Anton', fontSize: 30, fill: c, letterSpacing: 1, stroke: { color: 0x14111b, width: 7, join: 'round' } }, resolution: 3 }); txt.anchor.set(0.5);
    const w = txt.width / 2 + 16, h = 27, N = 13, star = (s: number) => { const l: number[] = []; for (let i = 0; i < N * 2; i++) { const t = (i / (N * 2)) * 6.283, j = Math.sin(i * 12.9 + seed * 3.7) * 0.5 + 0.5, r = (i % 2 ? 1 : 1.42 + j * 0.3) * s; l.push(Math.cos(t) * w * r * (i % 2 ? 1 : 0.92), Math.sin(t) * h * r); } return l; };
    g.poly(star(1)).fill(a).stroke({ width: 5, color: 0x14111b, join: 'round' }).poly(star(0.8)).fill(b); box.addChild(g, txt); this.root.addChild(box); this.l.push({ box, x, y, t: 0, tip: (seed % 2 ? 1 : -1) * (0.09 + (seed % 5) * 0.02), half: w * 1.35, side: f < 0 ? 1 : -1 });
  }
  draw(dt: number, at: (x: number, y: number) => [number, number], W: number, H: number) {
    this.l = this.l.filter((q) => { q.t += dt; if (q.t < LONG) return true; q.box.destroy({ children: true }); return false; });
    this.l.forEach((q, i) => {
      const [x0, y0] = at(q.x, q.y), k = q.t < 0.45 ? 1 - Math.exp(-11 * q.t) * Math.cos(15 * q.t) : q.t > LONG - 0.13 ? (LONG - q.t) / 0.13 : 1; const n = this.l.length - 1 - i, x = Math.max(q.half + 6, Math.min(W - q.half - 6, x0 + q.side * (q.half * 0.62 + 12))), y = Math.max(74, Math.min(H - 90, y0 - 46 - q.t * 9 - n * 50));
      q.box.position.set(x, y); q.box.rotation = q.tip * (1 + Math.exp(-6 * q.t) * Math.sin(22 * q.t) * 1.4); q.box.scale.set(Math.max(0.001, k));
    });
  }
}
