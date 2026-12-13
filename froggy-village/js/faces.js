// Frogs' faces drawn flat: on the boards outside houses, and as little pictures next
// to their names on cards and messages.
import { colours, css, lookKey } from './coats.js';

// Paints a frog's face, the way it looks: its own colours and markings.
export function paintFace(g, cx, cy, r, f) {
  const c = colours(f);
  const skin = css(c.skin), shade = css([c.skin[0], c.skin[1], c.skin[2] * 0.78]), mark = css(c.mark);
  g.save();
  g.lineWidth = r * 0.09;
  g.strokeStyle = shade;
  g.fillStyle = skin;
  // The eye bumps, then the head over them.
  for (const side of [-1, 1]) {
    g.beginPath(); g.arc(cx + side * r * 0.52, cy - r * 0.55, r * 0.42, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  g.beginPath(); g.ellipse(cx, cy, r, r * 0.8, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  for (const side of [-1, 1]) {
    g.beginPath(); g.arc(cx + side * r * 0.52, cy - r * 0.55, r * 0.4, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  }
  if (f.pattern === 'spots') {
    g.fillStyle = mark;
    for (const [x, y, k] of [[-0.45, -0.15, 0.13], [0.5, -0.05, 0.11], [0.1, -0.42, 0.1]]) { g.beginPath(); g.arc(cx + x * r, cy + y * r, k * r, 0, Math.PI * 2); g.fill(); }
  } else if (f.pattern === 'freckles') {
    g.fillStyle = mark;
    for (const side of [-1, 1]) for (const [x, y] of [[0.5, 0.12], [0.64, 0.04], [0.56, 0.24]]) { g.beginPath(); g.arc(cx + side * x * r, cy + y * r, r * 0.045, 0, Math.PI * 2); g.fill(); }
  }
  // Eyes, with a glint.
  for (const side of [-1, 1]) {
    const ex = cx + side * r * 0.52, ey = cy - r * 0.55;
    g.fillStyle = '#1a1d24';
    g.beginPath(); g.ellipse(ex, ey, r * 0.2, r * 0.25, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(ex - r * 0.06, ey - r * 0.09, r * 0.07, 0, Math.PI * 2); g.fill();
  }
  // Pink cheeks and a smile.
  g.fillStyle = 'rgba(255, 130, 150, 0.55)';
  for (const side of [-1, 1]) { g.beginPath(); g.ellipse(cx + side * r * 0.66, cy + r * 0.2, r * 0.17, r * 0.11, 0, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = '#4a2f3a';
  g.lineWidth = r * 0.08;
  g.lineCap = 'round';
  g.beginPath(); g.arc(cx, cy - r * 0.05, r * 0.42, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  g.restore();
}

// A small picture of a frog's face, as an image address. Made once for each look.
const icons = new Map();
export function faceIcon(f) {
  const key = lookKey(f);
  let url = icons.get(key);
  if (!url) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    paintFace(c.getContext('2d'), 32, 36, 24, f);
    url = c.toDataURL();
    icons.set(key, url);
  }
  return url;
}

// The frog's name with its face in front, as HTML. `esc` makes the name safe to show.
export function named(f, esc) {
  return `<span class="who"><img class="face" src="${faceIcon(f)}" alt="">${esc(f.name)}</span>`;
}
