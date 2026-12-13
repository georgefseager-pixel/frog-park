// Draws one frog as an upright soft-toy character: a big head with eyes on top,
// a small round body, stubby arms with mitten hands and big three-toed feet.
const TAU = Math.PI * 2;

// Everything below is drawn in "frog units"; this turns them into meadow units.
export const FROG_SCALE = 0.9;
// Handy heights above the ground, in frog units, for things that need to aim at a frog.
export const FROG_MID = 30;
export const FROG_EYES = 56;
export const FROG_TOP = 68;

const hsl = (h, s, l, a = 1) => `hsla(${Math.round(h)},${Math.round(s)}%,${Math.round(l)}%,${a})`;

function colours(f) {
  if (!f._c) {
    const { hue: h, sat: s, light: l } = f;
    f._c = {
      base: hsl(h, s, l),
      light: hsl(h + 8, s + 8, l + 15),
      dark: hsl(h - 5, s + 4, l - 9),
      line: hsl(h - 8, s + 6, l - 25),
      lineSoft: hsl(h - 8, s + 6, l - 25, 0.55),
      belly: hsl(h + 14, s + 4, Math.min(90, l + 28)),
      pad: hsl(h + 14, s + 4, Math.min(88, l + 22), 0.75),
      spot: hsl(h - 10, s, l - 15, 0.55),
    };
  }
  return f._c;
}

function ell(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
}

function poseOf(f) {
  if (f.state === 'held' || (f.state === 'air' && f.gentle)) return 'dangle';
  if (f.state === 'air') return 'splay';
  if (f.state === 'swim') return 'swim';
  if (f.state === 'pad' || (f.state === 'idle' && f.sit)) return 'sit';
  return 'stand';
}

// Works out where every body part goes for the current pose.
function rigFor(f, pose) {
  const t = f.age;
  const breath = Math.sin(t * 2.3);
  const joyful = f.joy > 0 && f.state === 'idle';
  const waving = f.wave > 0 && (f.state === 'idle' || f.state === 'pad');
  const r = {
    headY: -43, bodyY: -19, bodyRx: 13.5, bodyRy: 14,
    shoulders: [[-11.5, -27], [11.5, -27]],
    hands: [], handsInFront: [false, false], legs: [], feet: [], feetInFront: true,
  };
  switch (pose) {
    case 'stand': {
      const up = f.state === 'hop' && f.z > 1 ? Math.min(1, f.z / 14) : 0;
      const sway = Math.sin(t * 1.7) * 0.6;
      r.headY += breath * 0.6 - up * 1.5;
      r.feet = [[-8.5, -2.5 + up * 2.5, 0.12, 'toes'], [8.5, -2.5 + up * 2.5, -0.12, 'toes']];
      r.hands = [[-18.5 - up * 5, -15 - up * 9 + sway], [18.5 + up * 5, -15 - up * 9 - sway]];
      if (joyful) {
        const w = Math.sin(t * 16) * 2;
        r.hands = [[-27, -46 + w], [27, -46 - w]];
        r.handsInFront = [true, true];
      } else if (waving) {
        r.hands[1] = [26.5 + Math.sin(t * 13) * 3.5, -45];
        r.handsInFront[1] = true;
      }
      break;
    }
    case 'sit': {
      r.headY = -35 + breath * 0.5;
      r.bodyY = -13.5; r.bodyRx = 14.5; r.bodyRy = 12.5;
      r.shoulders = [[-12, -21], [12, -21]];
      r.feet = [[-12, -5.5, Math.PI - 0.22, 'sole'], [12, -5.5, Math.PI + 0.22, 'sole']];
      r.hands = [[-18, -10], [18, -10]];
      if (waving) {
        r.hands[1] = [26.5 + Math.sin(t * 13) * 3.5, -37];
        r.handsInFront[1] = true;
      }
      break;
    }
    case 'dangle': {
      r.headY = -45;
      r.bodyY = -21; r.bodyRx = 12.5; r.bodyRy = 15;
      r.feetInFront = false;
      for (const side of [-1, 1]) {
        const hip = [side * 6, -9];
        const knee = [hip[0] + side * 2 + Math.sin(f.phi) * 5, hip[1] + 7];
        const foot = [knee[0] + Math.sin(f.phi * 1.15) * 8, knee[1] + 8];
        r.legs.push([hip, knee, foot]);
        r.feet.push([foot[0] + side * 1.5, foot[1] + 2.5, -side * 0.2 - f.phi * 0.5, 'toes']);
      }
      r.hands = [[-19.5 + Math.sin(f.phi) * 4, -16], [19.5 + Math.sin(f.phi) * 4, -16]];
      break;
    }
    case 'splay': {
      const k = Math.sin(t * 22) * 1.5;
      r.feetInFront = false;
      for (const side of [-1, 1]) {
        const hip = [side * 6, -9], foot = [side * 17, 0.5 + k];
        r.legs.push([hip, foot]);
        r.feet.push([foot[0] + side * 2.5, foot[1] + 2, -side * 0.9, 'toes']);
      }
      r.hands = [[-27, -45 - k], [27, -45 + k]];
      r.handsInFront = [true, true];
      break;
    }
  }
  return r;
}

export function drawFrog(ctx, f, look, padBob = 0) {
  const c = colours(f);
  const pose = poseOf(f);
  const s = f.size * FROG_SCALE;
  const giggle = f.joy > 0 && f.state === 'idle' ? Math.abs(Math.sin(f.age * 15)) * 5 * Math.min(1, f.joy) : 0;

  ctx.save();
  ctx.translate(f.x, f.y - f.z - giggle + padBob);
  ctx.scale(s, s);
  ctx.lineJoin = ctx.lineCap = 'round';

  if (pose === 'swim') {
    drawSwimmer(ctx, f, c, look);
    ctx.restore();
    return;
  }

  if (pose === 'dangle') {
    // Hangs from the top of its head.
    ctx.translate(0, -66);
    ctx.rotate(f.theta * 0.55);
    ctx.translate(0, 66);
    ctx.scale(1 + f.sq * 0.5, 1 - f.sq * 0.8);
  } else {
    ctx.scale(1 + f.sq * 0.75, 1 - f.sq);
    const lean = f.state === 'dizzy' ? Math.sin(f.age * 6) * 0.09 : 0;
    if (f.rot || lean) {
      ctx.translate(0, -32);
      ctx.rotate(f.rot + lean);
      ctx.translate(0, 32);
    }
  }

  const r = rigFor(f, pose);
  const turn = f.face * 1.3;

  // Legs, when they show.
  for (const leg of r.legs) limb(ctx, leg, 8.6, c);
  if (!r.feetInFront) for (const ft of r.feet) drawFoot(ctx, ft, c);

  // Arms that hang behind the head.
  r.hands.forEach((hand, i) => { if (!r.handsInFront[i]) drawArm(ctx, r.shoulders[i], hand, c); });

  // Body and tummy.
  const bodyFill = ctx.createLinearGradient(0, r.bodyY - r.bodyRy, 0, r.bodyY + r.bodyRy);
  bodyFill.addColorStop(0, c.base);
  bodyFill.addColorStop(1, c.dark);
  ctx.fillStyle = bodyFill;
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 1.3;
  ell(ctx, 0, r.bodyY, r.bodyRx, r.bodyRy);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = c.belly;
  ell(ctx, turn * 0.4, r.bodyY + 2, r.bodyRx * 0.66, r.bodyRy * 0.68);
  ctx.fill();
  if (f.pattern === 'spots') {
    ctx.fillStyle = c.spot;
    for (const [x, y, rad] of [[-10.5, -3, 1.8], [10.8, -5, 2.1], [-11, 4.5, 1.4]]) {
      ell(ctx, x, r.bodyY + y, rad, rad); ctx.fill();
    }
  }

  if (r.feetInFront) for (const ft of r.feet) drawFoot(ctx, ft, c);

  // Throat sac while croaking, tucked under the chin.
  if (f.croakT > 0) {
    const k = Math.sin(Math.PI * (1 - f.croakT / 0.75)) ** 0.7;
    const pulse = 1 + Math.sin(f.age * 40) * 0.05;
    ctx.fillStyle = c.belly;
    ctx.strokeStyle = c.lineSoft;
    ctx.lineWidth = 1;
    ell(ctx, turn, r.headY + 15, (3 + 8 * k) * pulse, (3 + 6.5 * k) * pulse);
    ctx.fill(); ctx.stroke();
  }

  drawHead(ctx, f, c, look, turn, r.headY, pose);

  // Raised arms go in front of the head.
  r.hands.forEach((hand, i) => { if (r.handsInFront[i]) drawArm(ctx, r.shoulders[i], hand, c); });

  if (f.state === 'dizzy') drawDizzyStars(ctx, f, r.headY - 30);
  ctx.restore();
}

function limb(ctx, pts, w, c) {
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  };
  ctx.strokeStyle = c.line;
  ctx.lineWidth = w + 2.2;
  trace();
  ctx.strokeStyle = c.base;
  ctx.lineWidth = w;
  trace();
}

// A stubby arm ending in a three-fingered mitten.
function drawArm(ctx, sh, hand, c) {
  limb(ctx, [sh, hand], 7.4, c);
  const a = Math.atan2(hand[1] - sh[1], hand[0] - sh[0]);
  const parts = [[hand[0], hand[1], 5.2]];
  for (const da of [-0.7, 0, 0.7]) parts.push([hand[0] + Math.cos(a + da) * 4.6, hand[1] + Math.sin(a + da) * 4.6, 2.5]);
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 2.2;
  for (const [x, y, rad] of parts) { ell(ctx, x, y, rad, rad); ctx.stroke(); }
  ctx.fillStyle = c.base;
  for (const [x, y, rad] of parts) { ell(ctx, x, y, rad, rad); ctx.fill(); }
}

// A big soft foot with three toes. 'sole' feet face the viewer, as when sitting.
function drawFoot(ctx, [x, y, rot, kind], c) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const sole = kind === 'sole';
  const parts = sole
    ? [[0, 0, 8.4, 8.2], [-5.8, 6.4, 3.5, 3.5], [0, 8.6, 3.7, 3.7], [5.8, 6.4, 3.5, 3.5]]
    : [[0, 0, 9.2, 5.6], [-6, 3.2, 3.3, 3.1], [0, 4.6, 3.5, 3.2], [6, 3.2, 3.3, 3.1]];
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 2.2;
  for (const [px, py, rx, ry] of parts) { ell(ctx, px, py, rx, ry); ctx.stroke(); }
  ctx.fillStyle = c.base;
  for (const [px, py, rx, ry] of parts) { ell(ctx, px, py, rx, ry); ctx.fill(); }
  if (sole) {
    ctx.fillStyle = c.pad;
    ell(ctx, 0, -0.5, 4.6, 4.4);
    ctx.fill();
    for (const [px, py] of [[-5.6, 6.4], [0, 8.4], [5.6, 6.4]]) { ell(ctx, px, py, 1.7, 1.7); ctx.fill(); }
  }
  ctx.restore();
}

function drawHead(ctx, f, c, look, turn, hy, pose) {
  const shapes = [[-12 + turn * 0.6, hy - 13.5, 8.3, 8.3], [12 + turn * 0.6, hy - 13.5, 8.3, 8.3], [0, hy, 21, 16]];
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 2.4;
  for (const sh of shapes) { ell(ctx, ...sh); ctx.stroke(); }
  const skin = ctx.createRadialGradient(-8, hy - 12, 2, 0, hy - 2, 30);
  skin.addColorStop(0, c.light);
  skin.addColorStop(0.55, c.base);
  skin.addColorStop(1, c.dark);
  ctx.fillStyle = skin;
  for (const sh of shapes) { ell(ctx, ...sh); ctx.fill(); }

  if (f.pattern === 'spots') {
    ctx.fillStyle = c.spot;
    for (const [x, y, rad] of [[-17.5, -3.5, 2.3], [-15.5, -9, 1.6], [17, -8, 2.4], [18.3, -2.5, 1.5], [0.5, -12.5, 1.9]]) {
      ell(ctx, x, hy + y, rad, rad); ctx.fill();
    }
  } else if (f.pattern === 'freckles') {
    ctx.fillStyle = c.spot;
    for (const [x, y] of [[-9.5, -3], [-7, -4.6], [-11.6, -5], [9.5, -3], [7, -4.6], [11.6, -5]]) {
      ell(ctx, x + turn, hy + y, 0.95, 0.95); ctx.fill();
    }
  }

  drawFace(ctx, f, c, look, turn, hy, pose);

  // A soft shine on the head and on each eye bump.
  ctx.fillStyle = 'rgba(255,255,255,0.36)';
  ell(ctx, -9.5, hy - 8.5, 5.6, 2.6, -0.5);
  ctx.fill();
  for (const side of [-1, 1]) { ell(ctx, side * 12 + turn * 0.6 - 3.6, hy - 19.4, 2.1, 1, -0.5); ctx.fill(); }
}

function drawFace(ctx, f, c, look, turn, hy, pose) {
  const joyful = f.joy > 0 && pose !== 'splay' && pose !== 'dangle';
  const happy = joyful || pose === 'swim';
  const dizzy = f.state === 'dizzy';
  const wide = pose === 'dangle';
  const blinking = f.blink < 0 && !wide && pose !== 'splay';

  // Cheeks.
  ctx.fillStyle = 'rgba(255,150,158,0.72)';
  for (const side of [-1, 1]) { ell(ctx, side * 15.5 + turn, hy + 1.2, 3.5, 2.3); ctx.fill(); }

  // Nostrils.
  ctx.fillStyle = c.lineSoft;
  for (const side of [-1, 1]) { ell(ctx, side * 3.4 + turn, hy - 5.4, 0.8, 0.8); ctx.fill(); }

  // Mouth: a long, gentle smile that runs most of the way across the head.
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 1.6;
  if (pose === 'splay' || (joyful && f.joy > 0.5)) {
    ctx.fillStyle = '#7c2a3c';
    ctx.beginPath();
    ctx.moveTo(-10 + turn, hy + 1.5);
    ctx.lineTo(10 + turn, hy + 1.5);
    ctx.quadraticCurveTo(turn, hy + 18, -10 + turn, hy + 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff8ea1';
    ell(ctx, turn, hy + 8.4, 4, 2.3);
    ctx.fill();
  } else if (wide) {
    ctx.fillStyle = '#7c2a3c';
    ell(ctx, turn, hy + 5, 2.8, 3.3);
    ctx.fill(); ctx.stroke();
  } else if (dizzy) {
    ctx.beginPath();
    ctx.moveTo(-9 + turn, hy + 4.5);
    ctx.bezierCurveTo(-5 + turn, hy + 1, -3 + turn, hy + 8, turn, hy + 4.5);
    ctx.bezierCurveTo(3 + turn, hy + 1, 5 + turn, hy + 8, 9 + turn, hy + 4.5);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-13 + turn, hy + 2.2);
    ctx.quadraticCurveTo(turn, hy + (f.croakT > 0 ? 7 : 10.5), 13 + turn, hy + 2.2);
    ctx.stroke();
  }

  // Eyes: glossy black beads on top of the head.
  for (const side of [-1, 1]) {
    const ex = side * 12 + turn * 0.6, ey = hy - 13.5;
    if (happy || blinking) {
      ctx.strokeStyle = c.line;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      if (happy) ctx.arc(ex, ey + 2.4, 4, Math.PI * 1.14, Math.PI * 1.86);
      else ctx.arc(ex, ey - 2.6, 4, Math.PI * 0.2, Math.PI * 0.8);
      ctx.stroke();
      continue;
    }
    if (wide || dizzy) {
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = c.lineSoft;
      ctx.lineWidth = 0.9;
      ell(ctx, ex, ey, 6, 6.1);
      ctx.fill(); ctx.stroke();
    }
    if (dizzy) {
      ctx.strokeStyle = '#2a3b30';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      const spin = f.age * 9 * side;
      for (let i = 0; i <= 24; i++) {
        const a = spin + i * 0.42, rr = 0.4 + i * 0.17;
        const px = ex + Math.cos(a) * rr, py = ey + Math.sin(a) * rr;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.stroke();
      continue;
    }
    const pr = wide ? 3.1 : 4.1;
    const reach = wide ? 2.2 : 1.7;
    const px = ex + look.x * reach, py = ey + look.y * reach * 0.85;
    ctx.fillStyle = '#17231c';
    ell(ctx, px, py, pr, pr * 1.04);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ell(ctx, px - pr * 0.34, py - pr * 0.38, pr * 0.34, pr * 0.34);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ell(ctx, px + pr * 0.36, py + pr * 0.34, pr * 0.15, pr * 0.15);
    ctx.fill();
  }
}

// In water only the head shows, with hands paddling at the surface.
function drawSwimmer(ctx, f, c, look) {
  const dunk = f.dunk > 0 ? Math.sin(Math.PI * Math.min(1, f.dunk / 0.5)) * 30 : 0;
  const bob = Math.sin(f.age * 2.6) * 1.2;
  const turn = f.face * 1.3;
  const waterline = -2;

  ctx.save();
  ctx.beginPath();
  ctx.rect(-40, -90, 80, 90 + waterline);
  ctx.clip();
  ctx.translate(0, 29 + dunk + bob);
  drawHead(ctx, f, c, look, turn, -43, 'swim');
  ctx.restore();

  if (dunk < 6) {
    const pad = Math.sin(f.age * 5);
    ctx.fillStyle = c.base;
    ctx.strokeStyle = c.lineSoft;
    ctx.lineWidth = 1;
    for (const side of [-1, 1]) {
      ell(ctx, side * (23.5 + pad * side * 1.5), waterline - 2.2 + Math.abs(pad) * 1.2, 4.6, 2.9, side * 0.3);
      ctx.fill(); ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 1.7;
  ell(ctx, 0, waterline, 24.5 - dunk * 0.3, 7 - dunk * 0.1);
  ctx.stroke();
}

function drawDizzyStars(ctx, f, y0) {
  for (let i = 0; i < 3; i++) {
    const a = f.age * 5 + (i * TAU) / 3;
    star(ctx, Math.cos(a) * 18, y0 + Math.sin(a) * 5, 4.2 + Math.sin(a) * 0.8, '#ffd84a', '#e9a21b');
  }
}

export function star(ctx, x, y, r, fill, line) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (line) { ctx.strokeStyle = line; ctx.lineWidth = 0.8; ctx.stroke(); }
}
