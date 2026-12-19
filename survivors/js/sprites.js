'use strict';
// Placeholder art, drawn once into offscreen canvases and then stamped with drawImage (fast).
const SPR_SCALE = 2; // render sprites at 2x for crispness on high-dpi phones

function makeSprite(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = Math.ceil(size * SPR_SCALE);
  const g = c.getContext('2d');
  g.scale(SPR_SCALE, SPR_SCALE);
  g.translate(size / 2, size / 2);
  draw(g);
  c.size = size;
  return c;
}
function flashOf(spr) { // white silhouette for hit flashes
  const c = document.createElement('canvas');
  c.width = spr.width; c.height = spr.height;
  const g = c.getContext('2d');
  g.drawImage(spr, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  c.size = spr.size;
  return c;
}
function whiteOf(img) { // white silhouette of an image (hit flash)
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  return c;
}
function flipOf(spr) { // mirrored copy, so sprites can face left without save/restore per draw
  const c = document.createElement('canvas');
  c.width = spr.width; c.height = spr.height;
  const g = c.getContext('2d');
  g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(spr, 0, 0);
  c.size = spr.size;
  return c;
}
function eyes(g, x, y, gap, r, pupil = '#111', white = '#fff') {
  for (const s of [-1, 1]) {
    g.fillStyle = white; g.beginPath(); g.arc(x + s * gap, y, r, 0, TAU); g.fill();
    g.fillStyle = pupil; g.beginPath(); g.arc(x + s * gap + r * 0.35, y, r * 0.55, 0, TAU); g.fill();
  }
}
function shade(hex, amt) { // darken (amt<0) / lighten (amt>0) a #rrggbb colour
  const n = parseInt(hex.slice(1), 16);
  const f = v => clamp(Math.round(v + amt * 255), 0, 255);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

const SHAPES = {
  blob(g, r, col) {
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(0, r * 0.85, r, r * 0.3, 0, 0, TAU); g.fill();
    g.fillStyle = col; g.strokeStyle = shade(col, -0.35); g.lineWidth = 2;
    g.beginPath(); g.moveTo(-r, r * 0.8); g.quadraticCurveTo(-r * 1.05, -r, 0, -r); g.quadraticCurveTo(r * 1.05, -r, r, r * 0.8); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-r * 0.4, -r * 0.45, r * 0.25, r * 0.15, -0.5, 0, TAU); g.fill();
    eyes(g, r * 0.1, -r * 0.05, r * 0.32, r * 0.22);
  },
  bat(g, r, col) {
    g.fillStyle = shade(col, -0.15);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.4, -r * 0.2); g.lineTo(s * r * 1.6, -r * 0.8); g.lineTo(s * r * 1.3, r * 0.1); g.lineTo(s * r * 1.0, -r * 0.05); g.lineTo(s * r * 0.7, r * 0.4); g.closePath(); g.fill(); }
    g.fillStyle = col; g.beginPath(); g.arc(0, 0, r * 0.75, 0, TAU); g.fill();
    g.fillStyle = '#ff4a4a'; g.beginPath(); g.arc(-r * 0.25, -r * 0.1, r * 0.16, 0, TAU); g.arc(r * 0.25, -r * 0.1, r * 0.16, 0, TAU); g.fill();
  },
  skull(g, r, col) {
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(0, r * 0.95, r * 0.8, r * 0.25, 0, 0, TAU); g.fill();
    g.fillStyle = col; g.strokeStyle = shade(col, -0.4); g.lineWidth = 2;
    g.beginPath(); g.arc(0, -r * 0.15, r * 0.85, 0, TAU); g.fill(); g.stroke();
    g.fillRect(-r * 0.45, r * 0.4, r * 0.9, r * 0.45); g.strokeRect(-r * 0.45, r * 0.4, r * 0.9, r * 0.45);
    g.fillStyle = '#1a1a1a';
    g.beginPath(); g.arc(-r * 0.32, -r * 0.15, r * 0.22, 0, TAU); g.arc(r * 0.32, -r * 0.15, r * 0.22, 0, TAU); g.fill();
    g.fillRect(-r * 0.05, r * 0.15, r * 0.1, r * 0.15);
    for (let i = -1; i <= 1; i++) g.fillRect(i * r * 0.22 - 1, r * 0.45, 2, r * 0.35);
  },
  brute(g, r, col) {
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(0, r * 0.9, r, r * 0.3, 0, 0, TAU); g.fill();
    g.fillStyle = shade(col, 0.25);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.5, -r * 0.7); g.lineTo(s * r * 0.85, -r * 1.25); g.lineTo(s * r * 0.85, -r * 0.55); g.fill(); }
    g.fillStyle = col; g.strokeStyle = shade(col, -0.35); g.lineWidth = 2.5;
    g.beginPath(); g.roundRect(-r * 0.9, -r * 0.8, r * 1.8, r * 1.65, r * 0.45); g.fill(); g.stroke();
    eyes(g, r * 0.1, -r * 0.15, r * 0.35, r * 0.2, '#111', '#ffe9a8');
    g.strokeStyle = '#111'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(-r * 0.55, -r * 0.5); g.lineTo(-r * 0.1, -r * 0.35); g.moveTo(r * 0.75, -r * 0.5); g.lineTo(r * 0.3, -r * 0.35); g.stroke();
    g.fillStyle = '#3a1410'; g.fillRect(-r * 0.35, r * 0.3, r * 0.8, r * 0.18);
  },
  wisp(g, r, col) {
    const grd = g.createRadialGradient(0, 0, 0, 0, 0, r * 1.5);
    grd.addColorStop(0, 'rgba(255,255,255,.9)'); grd.addColorStop(0.4, col); grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.beginPath(); g.arc(0, 0, r * 1.5, 0, TAU); g.fill();
    g.fillStyle = col; g.beginPath(); g.moveTo(-r * 0.7, 0); g.quadraticCurveTo(-r * 1.4, r * 0.6, -r * 1.5, r * 1.1); g.quadraticCurveTo(-r * 0.5, r * 0.9, 0, r * 0.6); g.fill();
    g.fillStyle = '#123'; g.beginPath(); g.arc(-r * 0.05, -r * 0.1, r * 0.15, 0, TAU); g.arc(r * 0.4, -r * 0.1, r * 0.15, 0, TAU); g.fill();
  },
  boss(g, r, col) {
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, r * 0.9, r, r * 0.3, 0, 0, TAU); g.fill();
    g.fillStyle = '#f0e0c0';
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * 0.35, -r * 0.6); g.quadraticCurveTo(s * r * 1.1, -r * 0.9, s * r * 0.9, -r * 1.35); g.quadraticCurveTo(s * r * 0.7, -r * 0.8, s * r * 0.15, -r * 0.7); g.fill(); }
    g.fillStyle = col; g.strokeStyle = shade(col, -0.4); g.lineWidth = 3;
    g.beginPath(); g.arc(0, 0, r * 0.85, 0, TAU); g.fill(); g.stroke();
    eyes(g, r * 0.1, -r * 0.15, r * 0.35, r * 0.22, '#111', '#ffdf3a');
    g.fillStyle = '#2a0610'; g.beginPath(); g.ellipse(r * 0.1, r * 0.35, r * 0.45, r * 0.2, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff';
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(r * (0.1 + i * 0.16) - 4, r * 0.2); g.lineTo(r * (0.1 + i * 0.16) + 4, r * 0.2); g.lineTo(r * (0.1 + i * 0.16), r * 0.34); g.fill(); }
  },
};

// ---------- Rae's toy-box weapons ----------
// Each takes a canvas context centred on the toy, about 24 units across.
const TOY_PAL = [ // [fill, outline]
  ['#ff8fb8', '#b8436f'], ['#ffd25e', '#b8862a'], ['#8fe0c0', '#3f9b7a'], ['#b9a2ff', '#6d55c0'], ['#7fc8ff', '#3478b0'],
];
const WOOL_PAL = [TOY_PAL[0], TOY_PAL[4], TOY_PAL[3]]; // Flopsy's dress colours: pink, blue, lilac
const TOY = {
  button(g, [f, e]) { // a sewing button
    g.fillStyle = f; g.strokeStyle = e; g.lineWidth = 1.6;
    g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.stroke();
    g.globalAlpha = 0.5; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 6, 0, TAU); g.stroke(); g.globalAlpha = 1;
    g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(-2.3, -2.3); g.lineTo(2.3, 2.3); g.moveTo(2.3, -2.3); g.lineTo(-2.3, 2.3); g.stroke();
    g.fillStyle = e; for (const [x, y] of [[-2.3, -2.3], [2.3, -2.3], [-2.3, 2.3], [2.3, 2.3]]) { g.beginPath(); g.arc(x, y, 1.3, 0, TAU); g.fill(); }
  },
  carrot(g) { // pointing right
    g.fillStyle = '#4fbf4a'; g.strokeStyle = '#2a7a2a'; g.lineWidth = 1.1;
    for (const a of [-0.5, 0, 0.5]) { g.save(); g.translate(-6, 0); g.rotate(Math.PI + a); g.beginPath(); g.ellipse(4.5, 0, 5, 1.8, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); }
    g.fillStyle = '#ff9a3c'; g.strokeStyle = '#b85a14'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(13, 0); g.quadraticCurveTo(2, -5.5, -6, -4.2); g.quadraticCurveTo(-8, 0, -6, 4.2); g.quadraticCurveTo(2, 5.5, 13, 0); g.fill(); g.stroke();
    g.lineWidth = 1; g.beginPath(); g.moveTo(-1, -3.5); g.lineTo(1, -1.5); g.moveTo(4, 2.8); g.lineTo(6, 1); g.moveTo(-3, 3.5); g.lineTo(-1.5, 2); g.stroke();
  },
  pom(g, [f, e]) { // fluffy yarn pom-pom
    for (const [col, r] of [[e, 4.2], [f, 3.4]]) {
      g.fillStyle = col;
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; g.beginPath(); g.arc(Math.cos(a) * 7.5, Math.sin(a) * 7.5, r, 0, TAU); g.fill(); }
    }
    g.fillStyle = f; g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill();
    g.strokeStyle = e; g.globalAlpha = 0.45; g.lineWidth = 1;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; g.beginPath(); g.moveTo(Math.cos(a) * 2, Math.sin(a) * 2); g.lineTo(Math.cos(a) * 8, Math.sin(a) * 8); g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(-3.5, -3.5, 2.6, 0, TAU); g.fill();
  },
  plane(g) { // folded paper plane (lined notepaper), pointing right
    g.lineJoin = 'round'; g.strokeStyle = '#5a6b85'; g.lineWidth = 1.2;
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(13, 0); g.lineTo(-11, -8); g.lineTo(-6, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#dfe8f5'; g.beginPath(); g.moveTo(13, 0); g.lineTo(-6, 0); g.lineTo(-11, 7); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#c3d1e6'; g.beginPath(); g.moveTo(13, 0); g.lineTo(-6, 0); g.lineTo(-8, 3.5); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(110,160,230,.7)'; g.lineWidth = 0.8;
    g.beginPath(); g.moveTo(-7, -5.2); g.lineTo(3, -1.6); g.moveTo(-4, -2.8); g.lineTo(5, -0.9); g.stroke();
    g.strokeStyle = 'rgba(230,90,110,.7)'; g.beginPath(); g.moveTo(-9, -6.6); g.lineTo(-5.5, -1.5); g.stroke();
  },
  star(g) { // a sleepy little star with a face
    g.fillStyle = '#ffe066'; g.strokeStyle = '#c98a12'; g.lineWidth = 1.6; g.lineJoin = 'round';
    g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 5 : 11; g.lineTo(Math.cos(a) * r, Math.sin(a) * r + 1); }
    g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#6b4510'; g.lineWidth = 1.1; g.lineCap = 'round';
    g.beginPath(); g.arc(-2.6, 1, 1.2, 0, Math.PI); g.moveTo(3.8, 1); g.arc(2.6, 1, 1.2, 0, Math.PI); g.stroke(); // closed, happy eyes
    g.fillStyle = 'rgba(255,120,150,.6)'; g.beginPath(); g.arc(-4.5, 3.3, 1.3, 0, TAU); g.arc(4.5, 3.3, 1.3, 0, TAU); g.fill();
  },
  bottle(g) { // bubble bath bottle
    g.fillStyle = '#8fe0ff'; g.strokeStyle = '#3478b0'; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(-3, -10, 6, 4, 1); g.fill(); g.stroke();
    g.fillStyle = '#ff9ccf'; g.strokeStyle = '#b0447f'; g.lineWidth = 1.4;
    g.beginPath(); g.roundRect(-6.5, -6, 13, 15, 4); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 2, 3.2, 0, TAU); g.fill();
    g.strokeStyle = '#8fd0f0'; g.lineWidth = 1; g.beginPath(); g.arc(0, 2, 3.2, 0, TAU); g.stroke();
  },
  heart(g, f, e) {
    g.fillStyle = f; g.strokeStyle = e; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-12, 1, -9, -10, 0, -4); g.bezierCurveTo(9, -10, 12, 1, 0, 9); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(-4.5, -3, 1.8, 0, TAU); g.fill();
  },
  plaster(g) { // sticking plaster, diagonal
    g.rotate(-0.7);
    g.fillStyle = '#f2c8a2'; g.strokeStyle = '#a8724a'; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(-11, -4.5, 22, 9, 4.5); g.fill(); g.stroke();
    g.fillStyle = '#fbe9da'; g.beginPath(); g.roundRect(-4, -3.2, 8, 6.4, 1.5); g.fill();
    g.fillStyle = '#c99570'; for (const x of [-8, -6.3, 6.3, 8]) for (const y of [-1.3, 1.3]) g.fillRect(x - 0.4, y - 0.4, 0.8, 0.8);
  },
  yarn(g, [f, e]) { // a ball of wool
    g.fillStyle = f; g.strokeStyle = e; g.lineWidth = 1.5;
    g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.stroke();
    g.save(); g.beginPath(); g.arc(0, 0, 8.3, 0, TAU); g.clip();
    g.lineWidth = 1.1; g.globalAlpha = 0.75;
    for (let i = -3; i <= 3; i++) { g.beginPath(); g.ellipse(i * 2.6, 0, 3, 11, 0.6, 0, TAU); g.stroke(); }
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(-10, i * 3.4 - 3); g.quadraticCurveTo(0, i * 3.4 + 3, 10, i * 3.4 - 1); g.stroke(); }
    g.restore();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(-3.5, -4, 2.2, 0, TAU); g.fill();
  },
  moth(g) { // a death's-head moth seen from above, head pointing right: brown forewings with orange bands, orange hindwings
    g.lineJoin = 'round'; g.lineWidth = 1.1; g.strokeStyle = '#2a1408';
    for (const s of [-1, 1]) {
      g.fillStyle = '#f07a2a'; // hindwings
      g.beginPath(); g.moveTo(-2, 0); g.quadraticCurveTo(-9, s * 9, -3, s * 10); g.quadraticCurveTo(1, s * 6, 1, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#5a3520'; // forewings
      g.beginPath(); g.moveTo(3, s * 1); g.quadraticCurveTo(0, s * 12, -7, s * 12); g.quadraticCurveTo(-6, s * 6, -3, s * 1); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#ff9a3c'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(1, s * 4); g.quadraticCurveTo(-3, s * 7, -6, s * 10); g.stroke();
      g.strokeStyle = '#2a1408'; g.lineWidth = 1.1;
    }
    g.fillStyle = '#3a2216'; g.beginPath(); g.ellipse(-1, 0, 7, 2.6, 0, 0, TAU); g.fill(); g.stroke(); // body
    g.fillStyle = '#f2d38a'; g.beginPath(); g.arc(3, 0, 2, 0, TAU); g.fill(); // the pale skull mark
    g.fillStyle = '#2a1408'; g.fillRect(2.3, -0.9, 0.8, 0.8); g.fillRect(2.3, 0.2, 0.8, 0.8);
    g.strokeStyle = '#3a2216'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(6, -1); g.lineTo(9, -3.5); g.moveTo(6, 1); g.lineTo(9, 3.5); g.stroke(); // antennae
  },
  feather(g) {
    g.fillStyle = '#fffaf5'; g.strokeStyle = '#c9b8d8'; g.lineWidth = 1;
    g.beginPath(); g.ellipse(1, 0, 7, 3, 0, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-8, 0); g.lineTo(7, 0); g.stroke();
  },
  pillow(g) {
    g.fillStyle = '#fdf3ff'; g.strokeStyle = '#a98cc8'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(-11, -7); g.quadraticCurveTo(0, -4, 11, -7); g.quadraticCurveTo(8, 0, 11, 7); g.quadraticCurveTo(0, 4, -11, 7); g.quadraticCurveTo(-8, 0, -11, -7); g.fill(); g.stroke();
    g.setLineDash([2, 2]); g.strokeStyle = '#d6bfe8'; g.beginPath(); g.roundRect(-7, -3.5, 14, 7, 2); g.stroke(); g.setLineDash([]);
  },
};
// Friggle Fraggle's frog toys, drawn the same way
const FROGTOY = {
  tongue(g) { // a long pink tongue curling out to the right, with a sticky blob on the end
    g.lineCap = 'round'; g.strokeStyle = '#a3364d'; g.lineWidth = 6.5;
    g.beginPath(); g.moveTo(-12, 6); g.bezierCurveTo(-4, 8, 0, -8, 9, -5); g.stroke();
    g.strokeStyle = '#ff7f98'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(-12, 6); g.bezierCurveTo(-4, 8, 0, -8, 9, -5); g.stroke();
    g.fillStyle = '#ff7f98'; g.strokeStyle = '#a3364d'; g.lineWidth = 1.4; g.beginPath(); g.arc(10, -5, 4.2, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(8.8, -6.4, 1.3, 0, TAU); g.fill();
  },
  croak(g) { // a frog's throat pouch puffed up, with sound waves
    g.fillStyle = '#8fc46a'; g.strokeStyle = '#3e6b2a'; g.lineWidth = 1.5;
    g.beginPath(); g.arc(-4, 2, 8.5, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#f3e7b4'; g.beginPath(); g.ellipse(-3, 5, 6, 4.5, 0, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = '#4fb06a'; g.lineWidth = 1.8; g.lineCap = 'round';
    for (const r of [8, 12.5]) { g.beginPath(); g.arc(-3, 2, r + 2, -0.7, 0.7); g.stroke(); }
  },
  cloud(g, col = '#eef3fb', edge = '#7d8ea8') { // a puffy cloud, about 26 across
    g.fillStyle = col; g.strokeStyle = edge; g.lineWidth = 1.5;
    const puffs = [[-7, 2, 6], [0, -2, 7.5], [7, 2, 6], [0, 4, 6]];
    g.beginPath(); for (const [x, y, r] of puffs) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.stroke();
    for (const [x, y, r] of puffs) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  },
  fly(g) { // a little housefly facing right
    g.fillStyle = 'rgba(220,240,255,.85)'; g.strokeStyle = '#6a8aa8'; g.lineWidth = 0.7;
    g.beginPath(); g.ellipse(-1, -3.5, 3.2, 1.8, -0.5, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(-1, 3.5, 3.2, 1.8, 0.5, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#26232e'; g.beginPath(); g.ellipse(0, 0, 3.6, 2.4, 0, 0, TAU); g.fill();
    g.fillStyle = '#c0392b'; g.beginPath(); g.arc(3, -1, 1.1, 0, TAU); g.arc(3, 1, 1.1, 0, TAU); g.fill();
  },
  tadpole(g) { // head to the right, wiggly tail
    g.strokeStyle = '#2c3b2a'; g.lineWidth = 2.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-2, 0); g.bezierCurveTo(-6, -4, -9, 4, -13, 0); g.stroke();
    g.strokeStyle = '#5b7a4a'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(-2, 0); g.bezierCurveTo(-6, -4, -9, 4, -13, 0); g.stroke();
    g.fillStyle = '#4a6a3a'; g.strokeStyle = '#1f2b1c'; g.lineWidth = 1.2;
    g.beginPath(); g.ellipse(3, 0, 6, 4.6, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(5.5, -1.8, 1.4, 0, TAU); g.arc(5.5, 1.8, 1.4, 0, TAU); g.fill();
    g.fillStyle = '#111'; g.beginPath(); g.arc(6, -1.8, 0.7, 0, TAU); g.arc(6, 1.8, 0.7, 0, TAU); g.fill();
  },
  lily(g, flower) { // a lily pad with a notch (and a lotus flower in Water Garden)
    g.fillStyle = '#5fae4a'; g.strokeStyle = '#2f6b2a'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 11, 0.35, TAU - 0.05); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(30,80,30,.55)'; g.lineWidth = 0.9;
    for (let i = 0; i < 6; i++) { const a = 0.9 + i * 0.95; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 9, Math.sin(a) * 9); g.stroke(); }
    if (flower) {
      g.fillStyle = '#ffb3d1'; g.strokeStyle = '#c2477a'; g.lineWidth = 0.9;
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.beginPath(); g.ellipse(Math.cos(a) * 3.2, Math.sin(a) * 3.2 - 1, 3.6, 1.8, a, 0, TAU); g.fill(); g.stroke(); }
      g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(0, -1, 1.8, 0, TAU); g.fill();
    }
  },
  briefcase(g) {
    g.fillStyle = '#3a2416'; g.strokeStyle = '#1a0f08'; g.lineWidth = 1.5;
    g.beginPath(); g.roundRect(-4, -11, 8, 5, 2); g.stroke(); // handle
    g.fillStyle = '#7a4a26'; g.beginPath(); g.roundRect(-11, -7, 22, 15, 2.5); g.fill(); g.stroke();
    g.strokeStyle = '#4e2e16'; g.lineWidth = 1; g.beginPath(); g.moveTo(-11, -1); g.lineTo(11, -1); g.stroke();
    g.fillStyle = '#e3c25a'; g.fillRect(-7, -2.5, 3, 3); g.fillRect(4, -2.5, 3, 3);
  },
  paper(g) {
    g.fillStyle = '#fbfbf5'; g.strokeStyle = '#8a8a9a'; g.lineWidth = 1;
    g.beginPath(); g.rect(-5, -6.5, 10, 13); g.fill(); g.stroke();
    g.strokeStyle = '#9ab0d0'; for (const y of [-3, -0.5, 2, 4.5]) { g.beginPath(); g.moveTo(-3, y); g.lineTo(3, y); g.stroke(); }
  },
};
// Card / HUD icons for each weapon
const TOY_ICONS = {
  tongue: g => FROGTOY.tongue(g),
  croak: g => FROGTOY.croak(g),
  rain: g => {
    g.strokeStyle = '#4a90d9'; g.lineWidth = 1.6; g.lineCap = 'round';
    for (const x of [-7, -1, 5]) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x - 2, 12); g.stroke(); }
    g.save(); g.translate(0, -3); FROGTOY.cloud(g, '#dfe6f2', '#55647a'); g.restore();
  },
  flies: g => { for (const [x, y, s] of [[-5, 4, 1.2], [6, -3, 1.05], [-3, -7, 0.85]]) { g.save(); g.translate(x, y); g.scale(s, s); g.rotate(x * 0.1); FROGTOY.fly(g); g.restore(); } },
  tadpole: g => { g.save(); g.translate(3, -4); g.rotate(-0.4); FROGTOY.tadpole(g); g.restore(); g.save(); g.translate(-2, 7); g.rotate(0.2); g.scale(0.75, 0.75); FROGTOY.tadpole(g); g.restore(); },
  lily: g => { g.scale(1.1, 1.1); FROGTOY.lily(g, true); },
  briefcase: g => { g.rotate(-0.15); FROGTOY.briefcase(g); },
  bolt: g => { g.save(); g.translate(-4, 3); TOY.button(g, TOY_PAL[0]); g.restore(); g.save(); g.translate(5, -4); g.scale(0.75, 0.75); TOY.button(g, TOY_PAL[4]); g.restore(); },
  knife: g => { g.rotate(-0.6); TOY.carrot(g); },
  slash: g => { g.rotate(-0.15); g.scale(1.15, 1.15); TOY.pillow(g); g.save(); g.translate(8, -9); g.rotate(-0.6); g.scale(0.55, 0.55); TOY.feather(g); g.restore(); },
  orbit: g => { for (const [x, y, i] of [[-6, 5, 0], [6, 5, 2], [0, -5, 1]]) { g.save(); g.translate(x, y); g.scale(0.6, 0.6); TOY.pom(g, TOY_PAL[i]); g.restore(); } },
  aura: g => TOY.heart(g, '#ff7fb0', '#c2477a'),
  plaster: g => { g.save(); g.translate(-2, 2); TOY.plaster(g); g.restore(); g.save(); g.translate(2, -1); g.rotate(1.4); TOY.plaster(g); g.restore(); },
  axe: g => { g.rotate(-0.45); TOY.plane(g); g.rotate(0.45); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-13, 6); g.lineTo(-7, 6); g.moveTo(-12, 10); g.lineTo(-4, 10); g.stroke(); },
  storm: g => TOY.star(g),
  wool: g => {
    g.strokeStyle = '#ff8fb8'; g.lineWidth = 1.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(4, 6); g.bezierCurveTo(10, 14, 14, 2, 13, -6); g.stroke();
    g.save(); g.translate(-2, -1); TOY.yarn(g, TOY_PAL[0]); g.restore();
    g.strokeStyle = '#c9a26b'; g.lineWidth = 2; g.beginPath(); g.moveTo(-12, 10); g.lineTo(6, -11); g.moveTo(-7, 12); g.lineTo(9, -8); g.stroke();
  },
  love: g => { // a heart with an arrow through it
    g.strokeStyle = '#8a5a2b'; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-13, 9); g.lineTo(13, -9); g.stroke();
    TOY.heart(g, '#ff4f7e', '#a3173d');
    g.strokeStyle = '#8a5a2b'; g.beginPath(); g.moveTo(5, -3.4); g.lineTo(13, -9); g.stroke();
    g.fillStyle = '#d9d9e8'; g.beginPath(); g.moveTo(14, -10); g.lineTo(9, -9); g.lineTo(12, -6); g.closePath(); g.fill();
    g.strokeStyle = '#ffd1e0'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-13, 9); g.lineTo(-15, 5); g.moveTo(-11, 8); g.lineTo(-13, 4); g.stroke();
  },
  moth: g => { g.rotate(-0.5); g.scale(1.1, 1.1); TOY.moth(g); },
  pool: g => { TOY.bottle(g); g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); g.arc(8, -8, 3, 0, TAU); g.moveTo(11.5, -2); g.arc(10, -2, 1.5, 0, TAU); g.stroke(); },
};

// Chunky 7-pixel-tall font for the logo and Rae's yell
const PIXEL_FONT = {
  A: ['01110', '11011', '11011', '11111', '11011', '11011', '11011'],
  B: ['11110', '11011', '11011', '11110', '11011', '11011', '11110'],
  C: ['01111', '11000', '11000', '11000', '11000', '11000', '01111'],
  D: ['11110', '11011', '11011', '11011', '11011', '11011', '11110'],
  E: ['11111', '11000', '11000', '11110', '11000', '11000', '11111'],
  F: ['11111', '11000', '11000', '11110', '11000', '11000', '11000'],
  G: ['01111', '11000', '11000', '11011', '11011', '11011', '01111'],
  H: ['11011', '11011', '11011', '11111', '11011', '11011', '11011'],
  I: ['11', '11', '11', '11', '11', '11', '11'],
  J: ['00011', '00011', '00011', '00011', '00011', '11011', '01110'],
  K: ['11011', '11011', '11110', '11100', '11110', '11011', '11011'],
  L: ['11000', '11000', '11000', '11000', '11000', '11000', '11111'],
  M: ['1100011', '1110111', '1111111', '1101011', '1100011', '1100011', '1100011'],
  N: ['110011', '111011', '111111', '110111', '110011', '110011', '110011'],
  O: ['01110', '11011', '11011', '11011', '11011', '11011', '01110'],
  P: ['11110', '11011', '11011', '11110', '11000', '11000', '11000'],
  R: ['11110', '11011', '11011', '11110', '11110', '11011', '11011'],
  S: ['01111', '11000', '11000', '01110', '00011', '00011', '11110'],
  T: ['111111', '001100', '001100', '001100', '001100', '001100', '001100'],
  U: ['11011', '11011', '11011', '11011', '11011', '11011', '01110'],
  W: ['1100011', '1100011', '1100011', '1101011', '1111111', '1110111', '1100011'],
  Y: ['110011', '110011', '110011', '011110', '001100', '001100', '001100'],
  "'": ['11', '11', '01', '00', '00', '00', '00'],
  '!': ['11', '11', '11', '11', '11', '00', '11'],
};
const MINT_ROWS = ['#f2fffb', '#cdf7ee', '#a4eede', '#7cdccc', '#5ac4b7', '#40a89e', '#2e8a83']; // Willow's yells
const PINK_ROWS = ['#fff0f7', '#ffd3e8', '#ffb3d6', '#ff93c4', '#ff76b2', '#f25c9e', '#d9458a']; // Flopsy's yells
const CHERRY_ROWS = ['#ffe3ea', '#ffb8c8', '#ff8aa2', '#f45a78', '#de3a5b', '#c02545', '#9c1834']; // Rosie's yells, like her hair
const GREEN_ROWS = ['#eaffd6', '#c6f59a', '#9fe66a', '#78d14a', '#57b83a', '#3f9a2f', '#2d7a26']; // George's yells
const SWAMP_ROWS = ['#f4ffc4', '#e0f57a', '#c4e04a', '#a2c83a', '#82ac2e', '#648f26', '#4a701e']; // Friggle Fraggle's croaks
const YELL_STYLE = { willow: [MINT_ROWS, '#0f3d3a'], flopsy: [PINK_ROWS, '#5a1838'], rosie: [CHERRY_ROWS, '#4a0c1b'], george: [GREEN_ROWS, '#123d12'], friggle: [SWAMP_ROWS, '#1b2a3d'] }; // everyone else: Rae's yellow
const YELLOW_ROWS = ['#fff4b8', '#ffe066', '#ffd23f', '#ffc22e', '#ffab2e', '#ff9426', '#ff7a1f']; // sunny gradient, top to bottom

const Sprites = {
  enemy: {}, enemyFlash: {}, shot: {}, enemyL: {}, enemyFlashL: {}, player: null, gem: [], pickup: {}, proj: {},
  build() {
    for (const id in ENEMIES) {
      const d = ENEMIES[id], size = d.r * (d.shape === 'bat' ? 3.6 : 3);
      this.enemy[id] = makeSprite(size, g => SHAPES[d.shape](g, d.r, d.color));
      this.enemyFlash[id] = flashOf(this.enemy[id]);
      this.enemyL[id] = flipOf(this.enemy[id]);
      this.enemyFlashL[id] = flipOf(this.enemyFlash[id]);
    }
    this.gem = ['#5aa9ff', '#5fd36b', '#ff5a6a'].map(col => makeSprite(18, g => {
      g.fillStyle = col; g.strokeStyle = '#fff'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(0, -7); g.lineTo(5, 0); g.lineTo(0, 7); g.lineTo(-5, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(0, -5); g.lineTo(2.5, -0.5); g.lineTo(0, 0); g.fill();
    }));
    this.pickup.heal = makeSprite(30, g => { // heart
      g.fillStyle = '#ff4d6d'; g.strokeStyle = '#fff'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-14, -1, -8, -13, 0, -5); g.bezierCurveTo(8, -13, 14, -1, 0, 9); g.fill(); g.stroke();
    });
    this.pickup.magnet = makeSprite(30, g => {
      g.lineWidth = 6; g.strokeStyle = '#d83a3a'; g.beginPath(); g.arc(0, -1, 8, Math.PI, 0); g.stroke();
      g.beginPath(); g.moveTo(-8, -1); g.lineTo(-8, 7); g.moveTo(8, -1); g.lineTo(8, 7); g.stroke();
      g.strokeStyle = '#ddd'; g.beginPath(); g.moveTo(-8, 5); g.lineTo(-8, 10); g.moveTo(8, 5); g.lineTo(8, 10); g.stroke();
    });
    this.pickup.bomb = makeSprite(30, g => {
      g.fillStyle = '#222'; g.strokeStyle = '#aaa'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 2, 9, 0, TAU); g.fill(); g.stroke();
      g.strokeStyle = '#c8a060'; g.lineWidth = 2; g.beginPath(); g.moveTo(4, -6); g.quadraticCurveTo(8, -12, 12, -10); g.stroke();
      g.fillStyle = '#ffd166'; g.beginPath(); g.arc(12, -10, 2.5, 0, TAU); g.fill();
    });
    // shiny buttons: the gold one is worth 5 or more
    this.pickup.button = makeSprite(20, g => { g.scale(0.85, 0.85); TOY.button(g, ['#ffe27a', '#b8862a']); });
    this.pickup.bigButton = makeSprite(30, g => {
      g.fillStyle = 'rgba(255,230,120,.35)'; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill();
      g.scale(1.15, 1.15); TOY.button(g, ['#ffd23f', '#a8700f']);
    });
    this.buttonIcon = this.pickup.button.toDataURL();
    this.pickup.chest = makeSprite(40, g => {
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 12, 16, 5, 0, 0, TAU); g.fill();
      g.fillStyle = '#8b5a2b'; g.strokeStyle = '#3d2410'; g.lineWidth = 2;
      g.beginPath(); g.roundRect(-14, -8, 28, 20, 3); g.fill(); g.stroke();
      g.fillStyle = '#a86e36'; g.beginPath(); g.roundRect(-14, -14, 28, 9, [6, 6, 0, 0]); g.fill(); g.stroke();
      g.fillStyle = '#ffd166'; g.fillRect(-14, -6, 28, 3); g.fillRect(-3, -8, 6, 8);
    });
    // Rae's toy-box weapons (drawn by TOY below; the same drawings make the card icons)
    TOY_PAL.forEach((c, i) => {
      this.proj['button' + i] = makeSprite(24, g => TOY.button(g, c));
      this.proj['pom' + i] = makeSprite(28, g => TOY.pom(g, c));
    });
    this.proj.plane = makeSprite(30, g => TOY.plane(g));
    this.proj.plaster = makeSprite(26, g => TOY.plaster(g));
    WOOL_PAL.forEach((c, i) => { this.proj['wool' + i] = makeSprite(24, g => TOY.yarn(g, c)); });
    this.proj.carrot = makeSprite(30, g => TOY.carrot(g));
    this.proj.bottle = makeSprite(24, g => TOY.bottle(g));
    this.proj.star = makeSprite(30, g => TOY.star(g));
    this.proj.heart = makeSprite(14, g => { g.scale(0.6, 0.6); TOY.heart(g, '#ff7fb0', '#c2477a'); });
    this.proj.feather = makeSprite(18, g => TOY.feather(g));
    // Smitten: a love heart for each of Rosie's outfits, and the little hearts over smitten frogs
    this.proj.love = makeSprite(22, g => TOY.heart(g, '#ff4f7e', '#a3173d'));
    this.proj.loveGoth = makeSprite(22, g => TOY.heart(g, '#2a1c33', '#9b4dd6'));
    this.proj.loveSleep = makeSprite(22, g => { TOY.heart(g, '#ffc2df', '#d97aa8'); g.fillStyle = '#fff'; g.font = 'bold 8px system-ui'; g.textAlign = 'center'; g.fillText('z', 3, 4); });
    this.proj.loveFancy = makeSprite(22, g => {
      TOY.heart(g, '#ffb38a', '#c0567a');
      g.fillStyle = 'rgba(255,240,200,.9)'; g.beginPath(); g.moveTo(0, 6); g.lineTo(-5, 0); g.lineTo(0, -2); g.lineTo(5, 0); g.closePath(); g.fill(); // a jewel cut
    });
    this.proj.loveSpirit = makeSprite(24, g => { g.globalAlpha = 0.75; TOY.heart(g, '#e6dcff', '#9a7bd8'); g.globalAlpha = 1; g.fillStyle = '#5ed38a'; g.beginPath(); g.arc(0, 1, 2.6, 0, TAU); g.fill(); });
    this.proj.mark = makeSprite(13, g => { g.scale(0.55, 0.55); TOY.heart(g, '#ff4f7e', '#a3173d'); });
    this.proj.markGoth = makeSprite(13, g => { g.scale(0.55, 0.55); TOY.heart(g, '#2a1c33', '#c58cf0'); });
    this.proj.moth = makeSprite(26, g => TOY.moth(g)); // George's death's-head moth, head to the right
    // Friggle Fraggle's frog toys
    this.proj.tadpole = makeSprite(26, g => FROGTOY.tadpole(g));
    this.proj.briefcase = makeSprite(28, g => FROGTOY.briefcase(g));
    this.proj.paper = makeSprite(16, g => FROGTOY.paper(g));
    this.proj.fly = makeSprite(12, g => FROGTOY.fly(g));
    this.proj.lily = makeSprite(26, g => FROGTOY.lily(g));
    this.proj.lotus = makeSprite(26, g => FROGTOY.lily(g, true));
    this.proj.cloud = makeSprite(30, g => FROGTOY.cloud(g));
    this.proj.storm = makeSprite(30, g => FROGTOY.cloud(g, '#9aa3b8', '#3c4458'));
    for (const [k, x0] of [['heartL', -14], ['heartR', 0]]) // the two halves of a broken heart
      this.proj[k] = makeSprite(18, g => { g.save(); g.beginPath(); g.rect(x0, -14, 14, 28); g.clip(); g.scale(0.75, 0.75); TOY.heart(g, '#2a1c33', '#9b4dd6'); g.restore(); });
    for (const id in TOY_ICONS) {
      const c = makeSprite(30, g => TOY_ICONS[id](g));
      if (WEAPONS[id]) WEAPONS[id].img = c.toDataURL();
    }
    this.shot.mint = makeSprite(22, g => { // peppermint swirl sweet
      g.fillStyle = '#fff'; g.strokeStyle = '#7a1020'; g.lineWidth = 1.2;
      g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill();
      g.fillStyle = '#e0253a';
      for (let i = 0; i < 6; i += 2) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 8, i * TAU / 6, (i + 1) * TAU / 6); g.closePath(); g.fill(); }
      g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.stroke();
    });
    this.shot.water = makeSprite(20, g => { // a blob of water, pointing the way it flies
      g.fillStyle = '#7fd6ff'; g.strokeStyle = '#1f6fa8'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(0, -6, -6, 0); g.quadraticCurveTo(0, 6, 8, 0); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(2, -1.5, 1.6, 0, TAU); g.fill();
    });
    this.shot.tea = makeSprite(20, g => { // a splash of tea
      g.fillStyle = '#b07a45'; g.strokeStyle = '#5a3418'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(0, -6, -6, 0); g.quadraticCurveTo(0, 6, 8, 0); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,240,220,.7)'; g.beginPath(); g.arc(2, -1.5, 1.6, 0, TAU); g.fill();
    });
    this.shot.bat = makeSprite(24, g => { // Count Frogula's bat, facing the way it flies
      g.fillStyle = '#2a2230'; g.strokeStyle = '#0d0a10'; g.lineWidth = 1;
      for (const s of [-1, 1]) { // two scalloped wings
        g.beginPath(); g.moveTo(1, 0); g.lineTo(-2, s * 10); g.quadraticCurveTo(-4, s * 6, -7, s * 8); g.quadraticCurveTo(-7, s * 4, -10, s * 4);
        g.quadraticCurveTo(-5, s * 2, -3, 0); g.closePath(); g.fill(); g.stroke();
      }
      g.beginPath(); g.ellipse(0, 0, 5, 3.4, 0, 0, TAU); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(3, -2.5); g.lineTo(5, -5); g.lineTo(4.6, -1.5); g.moveTo(3, 2.5); g.lineTo(5, 5); g.lineTo(4.6, 1.5); g.fill(); // ears
      g.fillStyle = '#ff4a5a'; g.fillRect(2, -1.6, 1.4, 1.2); g.fillRect(2, 0.4, 1.4, 1.2); // red eyes
    });
    this.shot.snowball = makeSprite(22, g => { // a Snowfrog's snowball
      g.fillStyle = '#f4f8ff'; g.strokeStyle = '#2f4566'; g.lineWidth = 2;
      g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = '#b4c6e2'; g.beginPath(); g.arc(2.5, 2.5, 4, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(-3, -3, 2.2, 0, TAU); g.fill();
    });
    this.shot.bauble = makeSprite(24, g => { // Bauble Belle's Christmas bauble (red, green or gold)
      g.fillStyle = '#d8323a'; g.strokeStyle = '#5a0f14'; g.lineWidth = 1.2;
      g.beginPath(); g.arc(0, 1, 8, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = '#f2c94c'; g.fillRect(-2.5, -9, 5, 3); // the little gold cap
      g.strokeStyle = '#f2c94c'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 1, 8, 2.6, 3.9); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(-3, -2, 2.2, 0, TAU); g.fill();
    });
    this.shot.card = makeSprite(24, g => { // a magician bunny's playing card (it spins as it flies)
      g.fillStyle = '#fffaf0'; g.strokeStyle = '#2a1c33'; g.lineWidth = 1.4;
      g.beginPath(); g.roundRect(-6, -8.5, 12, 17, 2); g.fill(); g.stroke();
      g.fillStyle = '#d8323a'; // a red heart in the middle
      g.beginPath(); g.moveTo(0, 3.5); g.bezierCurveTo(-5, -0.5, -3, -5, 0, -2); g.bezierCurveTo(3, -5, 5, -0.5, 0, 3.5); g.fill();
      g.fillRect(-4.5, -7, 1.6, 1.6); g.fillRect(2.9, 5.4, 1.6, 1.6); // corner pips
    });
    this.shot.bubble = makeSprite(22, g => { // a soap bubble
      g.fillStyle = 'rgba(200,225,255,.35)'; g.strokeStyle = '#9fd0ff'; g.lineWidth = 1.4;
      g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(255,170,230,.8)'; g.beginPath(); g.arc(0, 0, 6.5, 2.2, 3.6); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(-3, -3, 2, 0, TAU); g.fill();
    });
  },
  // Frog sprite sheets from PixelLab. Each gets a mirrored copy (for moving left) and white
  // copies for hit flashes. Until a sheet loads, that frog uses its placeholder shape.
  loadEnemyArt() {
    this.enemyArt = {};
    for (const id in ENEMIES) {
      const a = ENEMIES[id].art;
      if (!a) continue;
      const img = new Image();
      img.onload = () => {
        const flash = whiteOf(img);
        a.cell = img.height; a.cols = Math.round(img.width / img.height);
        this.enemyArt[id] = { img, flip: flipOf(img), flash, flashFlip: flipOf(flash) };
        UI.drawPortrait();
      };
      img.src = a.src;
    }
  },
  // Title logo: same chunky pixel letters as the yell. One small canvas per letter (1 canvas px = 1 font px).
  pixelWord(word, rows, outline, drips) {
    return word.split('').map((ch, i) => {
      if (ch === ' ') return null;
      const gl = PIXEL_FONT[ch], w = gl[0].length, h = gl.length, dr = drips ? drips[i] || 0 : 0;
      const c = document.createElement('canvas'); c.width = w + 3; c.height = h + 3 + dr;
      const g = c.getContext('2d'), px = [];
      gl.forEach((row, y) => row.split('').forEach((b, x) => { if (b === '1') px.push([x + 1, y + 1, y]); }));
      if (dr) { // slime dripping off the bottom of the letter
        const dx = gl[h - 1].indexOf('1') + 1 + (i % 2);
        for (let k = 1; k <= dr; k++) px.push([dx, h + k, h - 1]);
      }
      g.fillStyle = outline;
      for (const [x, y] of px) g.fillRect(x + 1, y + 2, 1, 1); // drop shadow
      for (const [x, y] of px) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillRect(x + dx, y + dy, 1, 1);
      for (const [x, y, r] of px) { g.fillStyle = rows[Math.min(r, rows.length - 1)]; g.fillRect(x, y, 1, 1); }
      g.fillStyle = 'rgba(255,255,255,.55)'; // a glint on the top-left of each letter
      const first = gl[0].indexOf('1'); g.fillRect(first + 1, 1, 1, 1);
      return c;
    });
  },
  buildLogo() {
    this.logo1 = this.pixelWord('RAE RABBIT', YELLOW_ROWS, '#5a2a12');
    this.logo2 = this.pixelWord('FROGPOCALYPSE', ['#eaffb5', '#c6f26c', '#9fe04c', '#7cc93b', '#5dae2f', '#438f26', '#2f7420'], '#12290a',
      [0, 2, 0, 3, 0, 1, 0, 2, 0, 0, 3, 0, 1]);
  },
  // Yells: every phrase each hero can shout, as chunky pixel letters
  buildYell() {
    this.yells = {};
    for (const id in CHARACTERS) for (const w of CHARACTERS[id].yells)
      this.yells[w] = this.pixelWord(w, ...(YELL_STYLE[id] || [YELLOW_ROWS, '#5a2a12']));
  },
  // Rae's outfit sheets (plus white copies for hit flashes). Until one loads, a plain circle stands in.
  loadCostumes() {
    this.costumes = {};
    for (const c of COSTUMES) {
      const img = new Image();
      img.onload = () => { this.costumes[c.id] = { img, flash: whiteOf(img) }; UI.buildChars(); };
      img.src = c.src;
    }
  },
};
