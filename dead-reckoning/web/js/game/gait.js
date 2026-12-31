// How everybody's body moves. George: "The zombie's feet are glitching out as they move". Steps come from the ground they've really covered,
// never from a clock, so a foot that's down stays where it was put, and somebody who's standing isn't walking. Nothing ever snaps: whatever
// changes, a pose or a speed, the body eases into it. Works out the joints; city.js bends the figure to fit.
import { POSE as P } from './pose.js';

const TAU = 6.28318, REACH = .7575, BACK = .05, ANKLE = .10, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => u * u * (3 - 2 * u);
// What each pose is at rest. h: how high the hips are. lean: from the hips. a, b: each shoulder (forward is minus). ea, eb: elbows. fa, fb: where each foot is
const REST = { h: .855, lean: .02, a: .04, b: .04, ea: -.18, eb: -.18, fa: .03, fb: -.03, sw: .5, lie: 0, ham: 0, dig: 0, look: 0, knee: 0, up: .06, duty: .6 };
const HOW = {
  [P.stand]: {}, [P.walk]: {}, [P.run]: { lean: .2, ea: -1.35, eb: -1.35, sw: .8, up: .17, duty: .4, h: .82 },
  [P.fight]: { a: -.9, b: -.7, ea: -.7, eb: -.9, fa: .24, fb: -.22, lean: .16, h: .79, ham: 1 }, [P.sit]: { h: .15, fa: .5, fb: .42, lean: -.08, a: -.5, b: -.45, ea: -.75, eb: -.85 }, [P.lie]: { lie: 1, a: .05, b: -.1, fa: .05 },
  [P.creep]: { h: .68, lean: .5, a: -.6, b: -.45, ea: -.6, eb: -.7, sw: .16, up: .05, duty: .66 }, [P.crouch]: { h: .47, fa: .2, fb: -.3, lean: .24, a: -.75, b: -.5, ea: -.7, eb: -.7, look: .35, knee: 1 },
  [P.aim]: { a: -1.5, b: -1.25, ea: -.05, eb: -.45, fa: .2, fb: -.2, lean: .06, h: .81 }, [P.look]: { a: -2.0, ea: -1.5, look: .75 }, [P.carry]: { a: -.75, b: -.75, ea: -.95, eb: -.95, sw: .05, lean: .06, up: .05 },
  [P.rummage]: { lean: .95, h: .74, a: -.75, b: -.75, ea: -.3, eb: -.3, fa: .14, fb: -.12, dig: 1 }, [P.hands]: { a: -2.75, b: -2.75, ea: -.35, eb: -.35 }
};
const KEYS = Object.keys(REST), FULL = Object.fromEntries(Object.entries(HOW).map(([k, v]) => [k, { ...REST, ...v }]));
// Covering more ground than anybody could at a walk, because the clock's running fast: then it's a jog
const HASTE = { duty: .42, up: .13, lean: .13, ea: -.95, eb: -.95, sw: .62, h: .83 }, mix = (a, b, k) => { const o = { ...a }; for (const i in b) o[i] += (b[i] - o[i]) * k; return o; };
// The dead: stooped, head lolling, one good leg and one that drags. No two hold their arms alike, and they reach when they're after somebody
function corpse(l, keen) { const r = l * 7.13 % 1, q = l * 3.71 % 1, one = r < .4; return { ...REST, h: .8, lean: .16 + q * .16, a: keen ? -1.35 : one ? -1.05 : -.15 - q * .25, b: keen ? -1.1 - q * .3 : r > .75 ? -.8 : -.05 - r * .3, ea: keen ? -.15 : -.3 - r * .3, eb: keen ? -.3 : -.25 - q * .5, fa: .05, fb: -.09, sw: keen ? .06 : .13, up: .045, duty: .64 }; }

// How far one whole stride goes, at so many body-lengths a second, and the quickest their legs can go round
const stride = (dead, how, v) => dead ? Math.min(1.35, .3 + .78 * v) : how === P.run ? clamp(.9 + .42 * v, 1, 2.4) : how === P.creep || how === P.carry ? Math.min(1.1, .3 + .62 * v) : Math.min(1.25, .3 + .68 * v);
const quick = (dead, how) => dead ? 1.2 : how === P.run ? 1.75 : 1.45;
// The heel comes up first, and then the toe's what stays put. Gives the ankle: along, up, and how far the toes point down
export const TOE = .13; const tip = (x, z, p) => p > 0 ? [x + TOE * (1 - Math.cos(p)) + ANKLE * Math.sin(p), z + TOE * Math.sin(p) + ANKLE * (Math.cos(p) - 1), p] : [x, z + .07 * Math.sin(-p), p];

export function makeGait() {
  const all = new Map(); let turn_ = 0;
  // One foot, at `u` through its stride: on the ground until it's behind them, then off it and round to the front. Once it's down it's pinned to that
  // spot in the street, whatever the rest of them does: turning, slowing, getting shoved. `off` is how far that's pulled it from where it would have been
  function foot(m, n, f, S, u, X, duty, up, drag, at) {
    u -= Math.floor(u); const q = m.feet[n], side = n ? -.09 : .09, k = Math.min(1, X * 4), c = Math.cos(f.yaw), s_ = Math.sin(f.yaw), down = u < duty, s = down ? u / duty : (u - duty) / (1 - duty), x = at + X * (down ? 1 - 2 * s : 2 * ease(s) - 1);
    const wx = f.x + S * (c * (x + TOE) - s_ * side), wy = f.y + S * (s_ * (x + TOE) + c * side); let ox = 0, oy = 0;
    if (down) { if (!q.pin) { const [a, b] = q.again ? q.off : [0, 0]; q.pin = [wx + S * (a * c - b * s_), wy + S * (a * s_ + b * c)]; } q.again = false; const ex = (q.pin[0] - wx) / S, ey = (q.pin[1] - wy) / S; ox = ex * c + ey * s_; oy = ey * c - ex * s_; const l = Math.hypot(ox, oy), most = .34; if (l > most) { ox *= most / l; oy *= most / l; q.pin = [wx + S * (ox * c - oy * s_), wy + S * (ox * s_ + oy * c)]; } q.off = [ox, oy]; ox *= m.hold; oy *= m.hold; }
    else { q.pin = null; const e = (1 - ease(s)) * m.hold; ox = q.off[0] * e; oy = q.off[1] * e; }
    q.down = down; const p = down ? Math.max(drag * k, .55 * k * ease(clamp((s - .7) / .3, 0, 1))) : Math.max(drag * k, .55 * k * (1 - ease(Math.min(1, s * 1.4)))) - .25 * k * Math.sin(Math.PI * s) * s * (drag ? 0 : 1);
    return [...tip(x + ox, down ? 0 : up * Math.sin(Math.PI * s), p), oy];
  }
  // `big`: how much larger than life they're drawn. `real`: seconds since the last frame, 0 while it's paused. `rate`: how many times quicker the clock's going
  function each(f, big, real, rate) {
    let key = f.key ?? f.id ?? f; if (all.get(key)?.on === turn_) key = 'also ' + (f.key?.luck ?? key); const how = f.gait || 0, S = f.size * big, to = f.dead ? how === P.lie ? FULL[P.lie] : corpse(f.luck, f.keen) : FULL[how] || FULL[0]; let m = all.get(key);
    if (m && real <= 0 && m.body && m.S === S && m.x === f.x && m.y === f.y && m.yaw === f.yaw && m.how === how && m.keen === f.keen) { m.on = turn_; f.body = m.body; return; }
    if (!m) all.set(key, m = { x: f.x, y: f.y, yaw: f.yaw, u: f.luck * 5.7 % 1, v: 0, go: 0, haste: 0, step: 0, hold: 1, now: { ...to }, t: f.luck * 60, feet: [{ pin: null, off: [0, 0] }, { pin: null, off: [0, 0] }] }); m.on = turn_; if (m.S !== S) { m.S = S; for (const q of m.feet) { q.again = !!q.pin; q.pin = null; } }      // zoomed in or out: the same stance, at the new size
    const d = Math.hypot(f.x - m.x, f.y - m.y) / S, far = d > Math.max(4, real * 220); if (far) for (const q of m.feet) { q.pin = null; q.again = false; q.off = [0, 0]; }
    // The clock's stopped, because something's come up or it's paused. There's no time to ease into anything, so whatever they're now doing, they're doing it
    else if (real <= 0 && m.body) { if (m.how !== how || m.keen !== f.keen) { m.now = { ...to }; m.go = m.step = m.haste = m.v = m.h = 0; m.hold = 1; m.u = .06; for (const q of m.feet) { q.pin = null; q.again = false; q.off = [0, 0]; q.down = true; } } else if (m.x !== f.x || m.y !== f.y || m.yaw !== f.yaw) for (const q of m.feet) { q.again = !!q.pin; q.pin = null; } }
    m.how = how; m.keen = f.keen; if (real > 0) {
      if (!far) m.v += (d / real - m.v) * (1 - Math.exp(-real * 9)); m.t += real;
      const L = m.L = stride(f.dead, how, m.v), legs = quick(f.dead, how) * Math.min(1.35, Math.sqrt(rate)) * (1 + .35 * m.haste), over = m.v / L > legs, most = legs * real * (over ? 1 : 1.8), want = far ? m.v * real / L : d / L, go = clamp(m.v * 14 - .3, 0, 1); m.go += (go - m.go) * (1 - Math.exp(-real * 10));
      // Stood with their feet all anyhow, because they've stopped, or turned, or squared up to something: they shuffle until they're under them again
      const strain = Math.max(...m.feet.map(q => q.down ? Math.hypot(...q.off) : 0)), hurry = !over && strain > .15 ? Math.min(legs, (strain - .1) * 9) : 0;      // turning hard while a foot's down: they pick it up sooner
      const shuffle = m.go < .5 && !m.now.lie && m.feet.some(q => !q.down || Math.hypot(...q.off) > .09); m.u += Math.min(most, Math.max(want, shuffle ? .95 * real : 0, hurry * real)); m.u -= Math.floor(m.u);
      m.step += ((shuffle || go > .1 ? 1 : 0) - m.step) * (1 - Math.exp(-real * 14)); m.haste += ((!f.dead && m.v > 2.6 && (how === P.walk || how === P.carry) ? 1 : 0) - m.haste) * (1 - Math.exp(-real * 5)); m.hold += ((over || m.now.h < .3 ? 0 : 1) - m.hold) * (1 - Math.exp(-real * 10)); const q = 1 - Math.exp(-real * 8); for (const i of KEYS) m.now[i] += (to[i] - m.now[i]) * q; }
    m.x = f.x; m.y = f.y; m.yaw = f.yaw; const s = m.haste > .01 ? mix(m.now, HASTE, m.haste) : m.now, L = m.L ?? .3, duty = s.duty + (.62 - s.duty) * (1 - m.go), X = L * duty / 2 * m.go, up = s.up * m.step, t = m.t, c = Math.cos(m.u * TAU), idle = 1 - m.go, dead = f.dead && how !== P.lie, trail = dead ? 0 : BACK * m.go;                             // more of a stride's behind you than in front
    // The good leg's down for longer and lifts; the bad one's hardly off the ground, and lands behind
    const still = dead ? 1 : idle; let A = foot(m, 0, f, S, m.u, X, duty, up, 0, s.fa * still - trail), B = foot(m, 1, f, S, m.u + .5, X, duty, dead ? up * .15 : up, dead ? .3 : 0, s.fb * still - trail);
    const kneel = s.knee * idle; if (kneel > .01) B = [...tip(B[0], 0, B[2] + 1.1 * kneel), B[3]];                    // down on one knee, on the toes of the back foot
    // Hips as high as both legs will let them be, and they dip and rise with each step
    const need = p => ANKLE + p[1] + Math.sqrt(Math.max(.02, REACH * REACH - p[0] * p[0] - (p[3] || 0) ** 2)), top = Math.min(need([X - trail + Math.max(0, s.fa * still), 0]), need(A), need(B)), h_ = Math.min(s.h, top + .012 * Math.cos(m.u * TAU * 2 + 2.4) * m.go), h = m.h = real > 0 && m.h ? m.h + (h_ - m.h) * (1 - Math.exp(-real * 16)) : h_;
    const swing = s.sw * m.go * Math.min(1, .35 + m.v * .5), hit = s.ham * Math.abs(Math.sin(t * 4.6)), dig = s.dig * Math.sin(t * 3.4), lurch = dead ? Math.sin((m.u - .1) * TAU) * m.go : 0, sway = dead ? Math.sin(t * .8) * (.4 + idle * .6) : 0;
    f.body = m.body = [f.size, A[0], A[1], A[2], B[0], B[1], B[2], h,
      s.lean + (dead ? .05 * lurch + .035 * sway : .012 * Math.sin(t * 1.5) * idle) + s.dig * .06 * Math.sin(t * 1.7) + hit * .12, dead ? .1 * lurch + .04 * sway : .025 * Math.sin(m.u * TAU) * m.go, s.look * Math.sin(t * .55) + (dead ? .1 * lurch : -.09 * c * m.go), (dead ? (f.luck * 5.3 % 1 - .5) * .9 + .1 * Math.sin(t * 1.1) + .12 * lurch : 0),
      s.a + swing * c + hit * -1.0 + dig * .35 + (dead ? .07 * Math.sin(t * 1.3) : 0), s.b - swing * c + dig * -.35 + (dead ? .07 * Math.sin(t * 1.05 + 2) : 0), s.ea - hit * .5 + Math.min(0, swing * c * .5), s.eb + Math.min(0, -swing * c * .5), s.lie, dead ? .35 : .08, A[3], B[3]];
  }
  return {
    move(list, big, real, rate = 1) { turn_++; for (const f of list) each(f, big, real, rate); for (const [k, m] of all) if (m.on !== turn_) all.delete(k); return list; }, clear() { all.clear(); }, of: k => all.get(k)
  };
}
