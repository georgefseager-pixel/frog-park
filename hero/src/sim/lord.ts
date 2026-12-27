import { clear, DT, fx, noise, roomAt, say, upright, type Guard, type World } from './sim';
import { T } from './tuning';
import { powerless } from './place';
/** The Landlord runs his building from three fuse boxes, one to a floor. While a floor has power its cameras are on, and while any floor has power he can't be touched. */
export const lordly = (w: World) => w.lv.goal?.v === 'lord';
/** The ones that are his fuse boxes, not evidence. */
const boxes = (w: World) => w.items.slice(0, w.lv.goal?.proof);
export const powered = (w: World) => lordly(w) && !boxes(w).every(Boolean) && !powerless(w);
export const shielded = (w: World, g: Guard) => g.boss && powered(w);
/** Is this room on that floor? A hall with galleries is on every floor it goes through. */
const onFloor = (r: { y0: number; y1: number }, y: number) => y < r.y1 + 0.6 && y > r.y0 + 1;
/** Is there a working camera in this room? */
export const watched = (w: World, room: number) => { const r = w.lv.rooms[room]; return !!r && lordly(w) && w.blown[room] <= 0 && w.lv.items!.some((q, i) => !w.items[i] && i < boxes(w).length && onFloor(r, q.y)); };
const lord = (w: World) => w.guards.find((g) => g.boss)!;
const SEEN = ['There. In the', 'Found him. Try the', 'He\u2019s in the', 'Wipe your feet. The'];
/** Stay too long in one room and he finds you, puts the light on and tells everyone. Dark rooms take him twice as long. */
export function cameras(w: World) {
  if (!lordly(w) || w.over) return; const h = w.hero, room = roomAt(w.lv, h.x, h.y - 0.8);
  if (w.eye < 0) { w.eye = Math.min(0, w.eye + DT); return; }
  if (room !== w.eyeRoom || !watched(w, room) || h.hid > 0 || h.box) { w.eyeRoom = room; w.eye = 0; return; }
  const a = w.eye; w.eye += (DT / T.eye) * (w.lights[room] ? 1 : 0.5); if (a < 0.6 && w.eye >= 0.6) fx(w, 'eye', h.x, h.y - 1.5);
  if (w.eye < 1) return; w.eye = -3; const L = lord(w); if (w.blown[room] <= 0) w.lights[room] = true; w.called++;
  if (upright(L)) say(w, L, `${SEEN[w.called % SEEN.length]} ${w.lv.rooms[room].name.toLowerCase()}.`); fx(w, 'caught', h.x, h.y - 1.5); noise(w, h.x, h.y, 13, 'camera');
}
/** One box fewer. The last one takes the lights, and the only thing keeping you off him. */
export function cut(w: World, i: number) {
  if (!lordly(w) || i >= boxes(w).length) return; const q = w.lv.items![i], L = lord(w), left = boxes(w).filter((v) => !v).length;
  w.lv.rooms.forEach((r, k) => { if (onFloor(r, q.y) || !left) w.lights[k] = false; }); w.eye = 0; fx(w, left ? 'cut' : 'dark', q.x, q.y - 1, left);
  if (upright(L)) say(w, L, left === 2 ? 'That was load-bearing.' : left === 1 ? 'You\u2019ll be billed for that.' : 'We can discuss the rent.'); noise(w, q.x, q.y, 10, 'fuse');
}
/** Anything you do to him while he's got power comes straight back. */
export function repel(w: World, g: Guard): boolean {
  if (!shielded(w, g)) return false; const h = w.hero, d = Math.sign(h.x - g.x) || 1; fx(w, 'shielded', g.x, g.y - 1, d, g.id);
  if (Math.hypot(h.x - g.x, h.y - g.y) < 2 && h.st !== 'dead') { h.st = 'air'; h.g = -1; h.h = 1.1; h.t = 0; h.coyote = 0; h.leapt = false; h.vx = d * 6; h.vy = -4; h.peak = h.y; h.mighty = h.up = 0; }
  if (g.st === 'pinned' || g.st === 'held' || g.st === 'lift') g.st = 'fight'; if (clear(w, h.x, h.y - 0.7, g.x, g.y - 1)) { g.lx = h.x; g.ly = h.y; if (g.st !== 'fight') { g.st = 'fight'; g.t = 0; w.stats.spotted++; } } return true;
}
