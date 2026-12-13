// Draws one frog: a glossy round blob with big eyes, in whatever pose its state calls for.
const TAU = Math.PI * 2;

const hsl = (h, s, l, a = 1) => `hsla(${Math.round(h)},${Math.round(s)}%,${Math.round(l)}%,${a})`;

function colours(f) {
  if (!f._c) {
    const { hue: h, sat: s, light: l } = f;
    f._c = {
      base: hsl(h, s, l),
      light: hsl(h + 8, s + 10, l + 19),
      dark: hsl(h - 5, s + 4, l - 12),
      line: hsl(h - 8, s + 8, l - 27),
      lineSoft: hsl(h - 8, s + 8, l - 27, 0.55),
      belly: 'hsl(56,88%,91%)',
      bellyLow: 'hsl(60,62%,80%)',
    };
  }
  return f._c;
}

function ell(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
}

// Works out the pose for the frog's current state.
function poseOf(f) {
  const tossed = f.state === 'air' && !f.gentle;
  if (f.state === 'held' || (f.state === 'air' && f.gentle)) return 'dangle';
  if (tossed) return 'splay';
  if (f.state === 'swim') return 'swim';
  return 'sit';
}

export function drawFrog(ctx, f, look, padBob = 0) {
  const c = colours(f);
  const pose = poseOf(f);
  const s = f.size;
  const giggle = f.joy > 0 && f.state === 'idle' ? Math.abs(Math.sin(f.age * 15)) * 5 * Math.min(1, f.joy) : 0;

  ctx.save();
  ctx.translate(f.x, f.y - f.z - giggle + padBob);
  ctx.scale(s, s);

  if (pose === 'swim') {
    drawSwimmer(ctx, f, c, look);
    ctx.restore();
    return;
  }

  if (pose === 'dangle') {
    // Hangs from the scruff of its neck.
    ctx.translate(0, -40);
    ctx.rotate(f.theta * 0.55);
    ctx.translate(0, 40);
    ctx.scale(1 + f.sq * 0.5, 1 - f.sq * 0.8);
  } else {
    ctx.scale(1 + f.sq * 0.75, 1 - f.sq);
    if (f.rot) {
      ctx.translate(0, -18);
      ctx.rotate(f.rot);
      ctx.translate(0, 18);
    }
  }

  const hopping = f.state === 'hop' && f.z > 1;
  const breath = pose === 'sit' && !hopping ? Math.sin(f.age * 2.3) * 0.02 : 0;
  if (breath) ctx.scale(1 - breath * 0.5, 1 + breath);
  if (hopping) ctx.scale(0.95, 1.07);

  const turn = f.face * 1.4; // the face sits slightly to the side it is looking

  // ---- limbs and body shapes, outlined first so only the silhouette gets a line ----
  const shapes = [];
  if (pose === 'sit') {
    const drop = hopping ? Math.min(7, f.z * 0.35) : 0;
    shapes.push(['foot', -16, -3 + drop, 9.5, 5.4, -0.22], ['foot', 16, -3 + drop, 9.5, 5.4, 0.22]);
    shapes.push(['haunch', -17.5, -10 + drop * 0.4, 8, 9, 0], ['haunch', 17.5, -10 + drop * 0.4, 8, 9, 0]);
  }
  const limbs = [];
  if (pose === 'dangle') {
    for (const side of [-1, 1]) {
      const hip = [side * 8, -6];
      const knee = [hip[0] + side * 5 + Math.sin(f.phi) * 6, hip[1] + 9.5];
      const foot = [knee[0] - side * 2 + Math.sin(f.phi * 1.15) * 9, knee[1] + 10];
      limbs.push({ pts: [hip, knee, foot], w: 6.4, foot: [foot[0] + side * 2, foot[1] + 1.5, 7, 4, side * 0.3] });
      const sh = [side * 17, -17];
      limbs.push({ pts: [sh, [sh[0] + side * 3 + Math.sin(f.phi) * 4, sh[1] + 10]], w: 5 });
    }
  } else if (pose === 'splay') {
    const k = Math.sin(f.age * 22) * 1.5;
    for (const side of [-1, 1]) {
      limbs.push({ pts: [[side * 10, -8], [side * 19, 0 + k], [side * 26, 7]], w: 6.4, foot: [side * 28, 8, 7, 4, side * 0.8] });
      limbs.push({ pts: [[side * 16, -20], [side * 27, -27 - k]], w: 5 });
    }
  }
  const bodyRx = pose === 'dangle' ? 19.5 : 21, bodyRy = pose === 'dangle' ? 18.5 : 17;
  shapes.push(['body', 0, -17, bodyRx, bodyRy, 0]);
  shapes.push(['bump', -10.5 + turn, -31, 8.6, 8.6, 0], ['bump', 10.5 + turn, -31, 8.6, 8.6, 0]);

  // Outline pass.
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.strokeStyle = c.line;
  for (const l of limbs) {
    ctx.lineWidth = l.w + 2.4;
    ctx.beginPath();
    ctx.moveTo(l.pts[0][0], l.pts[0][1]);
    for (let i = 1; i < l.pts.length; i++) ctx.lineTo(l.pts[i][0], l.pts[i][1]);
    ctx.stroke();
    if (l.foot) { ctx.lineWidth = 2.4; ell(ctx, ...l.foot); ctx.stroke(); }
  }
  ctx.lineWidth = 2.4;
  for (const sh of shapes) { ell(ctx, sh[1], sh[2], sh[3], sh[4], sh[5]); ctx.stroke(); }

  // Fill pass.
  for (const l of limbs) {
    ctx.strokeStyle = c.dark;
    ctx.lineWidth = l.w;
    ctx.beginPath();
    ctx.moveTo(l.pts[0][0], l.pts[0][1]);
    for (let i = 1; i < l.pts.length; i++) ctx.lineTo(l.pts[i][0], l.pts[i][1]);
    ctx.stroke();
    if (l.foot) { ctx.fillStyle = c.dark; ell(ctx, ...l.foot); ctx.fill(); }
  }
  const skin = ctx.createRadialGradient(-7, -28, 2, 0, -17, 28);
  skin.addColorStop(0, c.light);
  skin.addColorStop(0.5, c.base);
  skin.addColorStop(1, c.dark);
  for (const sh of shapes) {
    ctx.fillStyle = sh[0] === 'foot' ? c.dark : sh[0] === 'haunch' ? c.base : skin;
    ell(ctx, sh[1], sh[2], sh[3], sh[4], sh[5]);
    ctx.fill();
  }

  // Markings.
  if (f.pattern === 'spots') {
    ctx.fillStyle = hsl(f.hue - 10, f.sat, f.light - 16, 0.6);
    for (const [x, y, r] of [[-15, -21, 3], [-17.5, -13.5, 2.2], [15.5, -22, 2.6], [17, -14, 2], [-11, -8, 1.6], [12, -7.5, 1.8]]) {
      ell(ctx, x, y, r, r); ctx.fill();
    }
  } else if (f.pattern === 'freckles') {
    ctx.fillStyle = hsl(f.hue - 10, f.sat, f.light - 18, 0.55);
    for (const [x, y] of [[-16, -23], [-13.5, -25], [-17.5, -20], [16, -23], [13.5, -25], [17.5, -20]]) {
      ell(ctx, x, y, 1.1, 1.1); ctx.fill();
    }
  }

  // Belly.
  const belly = ctx.createLinearGradient(0, -21, 0, -2);
  belly.addColorStop(0, c.belly);
  belly.addColorStop(1, c.bellyLow);
  ctx.fillStyle = belly;
  ell(ctx, turn * 0.4, -11.5, 13, 9.6);
  ctx.fill();

  // Throat sac while croaking.
  if (f.croakT > 0) {
    const k = Math.sin(Math.PI * (1 - f.croakT / 0.75)) ** 0.7;
    const pulse = 1 + Math.sin(f.age * 40) * 0.05;
    ctx.fillStyle = c.belly;
    ctx.strokeStyle = c.lineSoft;
    ctx.lineWidth = 1;
    ell(ctx, turn, -11, (3 + 8.5 * k) * pulse, (3 + 7.5 * k) * pulse);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ell(ctx, turn - 2.5 * k, -13 - 2 * k, 2.2 * k, 1.4 * k, -0.5);
    ctx.fill();
  }

  // Front arms rest on the belly when sitting.
  if (pose === 'sit') {
    for (const side of [-1, 1]) {
      ctx.fillStyle = c.base;
      ctx.strokeStyle = c.lineSoft;
      ctx.lineWidth = 1;
      ell(ctx, side * 8.6 + turn * 0.3, -4.2, 4.6, 6, side * 0.22);
      ctx.fill(); ctx.stroke();
    }
  }

  drawFace(ctx, f, c, look, turn, pose);

  // Gloss.
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ell(ctx, -8.5, -27, 6.4, 3.2, -0.5);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ell(ctx, -14.5, -20.5, 1.6, 1.6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ell(ctx, 9, -6.5, 9, 3, -0.25);
  ctx.fill();

  if (f.state === 'dizzy') drawDizzyStars(ctx, f);
  ctx.restore();
}

function drawFace(ctx, f, c, look, turn, pose) {
  const happy = (f.joy > 0 && pose !== 'splay' && pose !== 'dangle') || pose === 'swim';
  const dizzy = f.state === 'dizzy';
  const wide = pose === 'dangle';
  const blinking = f.blink < 0 && !wide && pose !== 'splay';

  // Cheeks.
  ctx.fillStyle = 'rgba(255,150,158,0.78)';
  for (const side of [-1, 1]) { ell(ctx, side * 14.5 + turn, -18.5, 4, 2.6); ctx.fill(); }

  // Nostrils.
  ctx.fillStyle = c.lineSoft;
  for (const side of [-1, 1]) { ell(ctx, side * 2.4 + turn, -24.6, 0.75, 0.75); ctx.fill(); }

  // Mouth.
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  if (pose === 'splay' || (happy && f.joy > 0.6 && pose !== 'swim')) {
    ctx.fillStyle = '#7c2a3c';
    ctx.beginPath();
    ctx.moveTo(-7.5 + turn, -20.5);
    ctx.lineTo(7.5 + turn, -20.5);
    ctx.quadraticCurveTo(turn, -8, -7.5 + turn, -20.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff8ea1';
    ell(ctx, turn, -15.2, 3.2, 2);
    ctx.fill();
  } else if (wide) {
    ctx.fillStyle = '#7c2a3c';
    ell(ctx, turn, -17.6, 2.6, 3.1);
    ctx.fill(); ctx.stroke();
  } else if (dizzy) {
    ctx.beginPath();
    ctx.moveTo(-7 + turn, -18);
    ctx.bezierCurveTo(-4 + turn, -21, -2 + turn, -15, 0 + turn, -18);
    ctx.bezierCurveTo(2 + turn, -21, 4 + turn, -15, 7 + turn, -18);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-8.5 + turn, -20);
    ctx.quadraticCurveTo(turn, f.croakT > 0 ? -17.5 : -14.2, 8.5 + turn, -20);
    ctx.stroke();
  }

  // Eyes.
  for (const side of [-1, 1]) {
    const ex = side * 10.5 + turn, ey = -31;
    if (happy || blinking) {
      ctx.fillStyle = c.base;
      ell(ctx, ex, ey, 6.2, 6.4);
      ctx.fill();
      ctx.strokeStyle = c.line;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      if (happy) ctx.arc(ex, ey + 2.2, 4.2, Math.PI * 1.14, Math.PI * 1.86);
      else ctx.arc(ex, ey - 2.4, 4.2, Math.PI * 0.18, Math.PI * 0.82);
      ctx.stroke();
      continue;
    }
    const r = wide ? 7.1 : 6.4;
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = c.lineSoft;
    ctx.lineWidth = 0.9;
    ell(ctx, ex, ey, r, r + 0.2);
    ctx.fill(); ctx.stroke();
    if (dizzy) {
      ctx.strokeStyle = '#2a3b30';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      const spin = f.age * 9 * side;
      for (let i = 0; i <= 26; i++) {
        const a = spin + i * 0.42, rr = 0.4 + i * 0.17;
        const px = ex + Math.cos(a) * rr, py = ey + Math.sin(a) * rr;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.stroke();
      continue;
    }
    const pr = wide ? 2.9 : 3.9;
    const reach = r - pr - 0.9;
    const px = ex + look.x * reach, py = ey + look.y * reach;
    ctx.fillStyle = '#1b2921';
    ell(ctx, px, py, pr, pr);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ell(ctx, px - pr * 0.35, py - pr * 0.4, pr * 0.36, pr * 0.36);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ell(ctx, px + pr * 0.36, py + pr * 0.34, pr * 0.16, pr * 0.16);
    ctx.fill();
  }
  // A dab of shine on top of each eye bump.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (const side of [-1, 1]) { ell(ctx, side * 10.5 + turn - 3.4, -37.2, 2.2, 1.1, -0.5); ctx.fill(); }
}

function drawSwimmer(ctx, f, c, look) {
  const dunk = f.dunk > 0 ? Math.sin(Math.PI * Math.min(1, f.dunk / 0.5)) * 24 : 0;
  const bob = Math.sin(f.age * 2.6) * 1.2;
  const turn = f.face * 1.4;
  const waterline = -2;

  ctx.save();
  ctx.beginPath();
  ctx.rect(-40, -90, 80, 90 + waterline);
  ctx.clip();
  ctx.translate(0, 14 + dunk + bob);
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = c.line;
  const shapes = [[0, -17, 21, 17], [-10.5 + turn, -31, 8.6, 8.6], [10.5 + turn, -31, 8.6, 8.6]];
  for (const sh of shapes) { ell(ctx, ...sh); ctx.stroke(); }
  const skin = ctx.createRadialGradient(-7, -28, 2, 0, -17, 28);
  skin.addColorStop(0, c.light);
  skin.addColorStop(0.5, c.base);
  skin.addColorStop(1, c.dark);
  ctx.fillStyle = skin;
  for (const sh of shapes) { ell(ctx, ...sh); ctx.fill(); }
  drawFace(ctx, f, c, look, turn, 'swim');
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ell(ctx, -8.5, -27, 6.4, 3.2, -0.5);
  ctx.fill();
  ctx.restore();

  // Hands paddling at the surface.
  if (dunk < 6) {
    const pad = Math.sin(f.age * 5);
    ctx.fillStyle = c.base;
    ctx.strokeStyle = c.lineSoft;
    ctx.lineWidth = 1;
    for (const side of [-1, 1]) {
      ell(ctx, side * (20 + pad * side * 1.5), waterline - 2.5 + Math.abs(pad) * 1.2, 4.4, 2.8, side * 0.3);
      ctx.fill(); ctx.stroke();
    }
  }
  // The ring of water round its middle.
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 1.7;
  ell(ctx, 0, waterline, 23.5 - dunk * 0.3, 7 - dunk * 0.1);
  ctx.stroke();
}

function drawDizzyStars(ctx, f) {
  for (let i = 0; i < 3; i++) {
    const a = f.age * 5 + (i * TAU) / 3;
    const x = Math.cos(a) * 17, y = -47 + Math.sin(a) * 5;
    star(ctx, x, y, 4.2 + Math.sin(a) * 0.8, '#ffd84a', '#e9a21b');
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
