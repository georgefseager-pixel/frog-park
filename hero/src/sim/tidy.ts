import { clear, fx, goTo, roll, roomAt, say, torches, upright, type Guard, type World } from './sim';
import { dozing } from './routine';
import { T } from './tuning';

/** How often he'll shut a window he finds open, and see to the lights in a room he's only passing through. */
export const SHUTS = 0.75, LAMPS = 0.55;
/** At the window: a look out, then his hand up to it, then across. */
export const LOOK = 0.95, PULL = 1.55;

/** Things that are not as he left them. */
export function notice(w: World, g: Guard) {
  for (let i = 0; i < w.panes.length; i++) {
    const s = w.panes[i], p = w.lv.panes[i], px = (p.x0 + p.x1) / 2; if (s.st === 0 || s.noted || p.flat || Math.abs(p.y1 + 0.3 - g.y) > 0.4 || (px - g.x) * g.f < 0 || Math.abs(px - g.x) > 7 || !clear(w, g.x, g.y - 1.5, px - Math.sign(px - g.x) * 0.3, g.y - 1.5)) continue;
    const shut = s.st === 1 && roll(w) < SHUTS; s.noted = true; Object.assign(g, { st: 'curious', job: shut ? 'window' : 'none', jobId: i, t: 0, tx: shut ? px - Math.sign(px - g.x) * 0.55 : px, ty: g.y, urge: 0, delay: 0.6, wary: 1 }); say(w, g, s.st === 2 ? 'Who broke that?' : 'That was shut.'); fx(w, 'curious', g.x, g.y, 0, g.id); return;
  }
  for (let i = 0; i < w.doors.length; i++) {
    const s = w.doors[i], d = w.lv.doors[i]; if (!s.open || s.auto > 0 || Math.abs(d.y - g.y) > 0.4 || (d.x - g.x) * g.f < 0 || Math.abs(d.x - g.x) > 6 || !clear(w, g.x, g.y - 1.5, d.x, d.y - 1.5)) continue;
    g.st = 'curious'; g.job = 'door'; g.jobId = i; g.t = 0; g.tx = d.x - Math.sign(d.x - g.x) * 0.7; g.ty = g.y; g.urge = 0; g.delay = 0.6; g.wary = Math.max(g.wary, 0.5); say(w, g, 'I shut that.'); fx(w, 'curious', g.x, g.y, 0, g.id); return;
  }
  if (w.tick % 15 === g.id % 15) gloom(w, g);
}
/** Over to the window, a look out of it, and shut. */
export function shutting(w: World, g: Guard) {
  const i = g.jobId, s = w.panes[i], p = w.lv.panes[i], px = (p.x0 + p.x1) / 2, done = (wait: number) => { g.job = 'none'; g.st = 'calm'; g.waitT = wait; };
  if (s.st !== 1) { done(0.6); return; } if (g.waitT < 100) { if (goTo(w, g, g.tx, g.ty, T.guardWalk * 1.3, 0.2)) { g.waitT = 100; g.t = 0; g.f = Math.sign(px - g.x) || g.f; } else if (g.t > 9) done(0.3); return; }
  if (g.t < PULL) return; const h = w.hero; if (h.st !== 'dead' && Math.abs(h.x - px) < 1.2 && h.y > p.y0 - 0.2 && h.y - h.h < p.y1 + 0.2) { done(0.6); return; } // you're in the way
  s.st = 0; s.noted = false; fx(w, 'slide', p.x0, (p.y0 + p.y1) / 2, 0, g.id); say(w, g, ['It is now.', 'Born in a barn.', 'There\u2019s a draught.', 'I\u2019m not heating the whole city.'][Math.floor(roll(w) * 4)]); done(1);
}
/** It was light in here, and it isn't now. He may do something about it, or he may think somebody else will. */
function gloom(w: World, g: Guard) {
  if (w.shrug.length) w.shrug = w.shrug.filter((q) => !w.lights[Math.floor(q / 1000)]); if (g.stair >= 0 || g.cop || g.tail || g.risen || g.kind === 'snipe' || g.kind === 'taker' || w.show?.on || torches(w)) return;
  const i = roomAt(w.lv, g.x, g.y - 0.8), r = w.lv.rooms[i], me = i * 1000 + g.id; if (!r || !r.on || w.lights[i] || w.blown[i] > 0 || Math.abs(g.y - r.y1) > 0.5 || w.shrug.includes(me) || dozing(w, g) || w.guards.some((o) => o !== g && o.job === 'light' && o.jobId === i && upright(o))) return;
  if (roll(w) >= LAMPS) { w.shrug.push(me); return; } Object.assign(g, { st: 'curious', job: 'light', jobId: i, t: 0, tx: r.sw, ty: r.y1, urge: 0, delay: 0.5, wary: Math.max(g.wary, 0.5) }); say(w, g, ['Who turned that off?', 'Lights.', 'I can\u2019t see a thing.', 'It was on earlier.'][Math.floor(roll(w) * 4)]); fx(w, 'curious', g.x, g.y, 0, g.id);
}
