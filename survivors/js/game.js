'use strict';
// Game state, the main loop, the player, levelling up, and drawing the world.

const G = {
  state: 'title', time: 0, kills: 0, level: 1, xp: 0, xpNext: 5, pendingLv: 0,
  player: null, stats: null, kit: null,
  weapons: [], passives: [], enemies: [], projs: [], fx: [], gems: [], items: [], nums: [], parts: [], eprojs: [],
  grid: new Grid(48, 72), view: { hw: 400, hh: 300 }, settings: { numbers: true },
};

const BASE_STATS = { maxHp: 100, speed: 1, might: 1, area: 1, cooldown: 1, amount: 0, duration: 1, magnet: 1, recovery: 0, armor: 0, growth: 1, greed: 1, luck: 0 };
const GRUMPY = { hp: 1.6, speed: 1.1, dmg: 1.3, buttons: 1.5 }; // Grumpy Mode: tougher frogs, more buttons
const PLAYER_SPEED = 140;

const canvas = $('game');
const ctx = canvas.getContext('2d');
let W = 0, H = 0, DPR = 1, ZOOM = 1;
let shake = 0;

const Game = {
  get state() { return G.state; },

  start(kit) {
    Object.assign(G, {
      state: 'play', time: 0, kills: 0, level: 1, xp: 0, xpNext: xpForLevel(1), pendingLv: 0, kit,
      weapons: [], passives: [], enemies: [], projs: [], fx: [], gems: [], items: [], nums: [], parts: [], eprojs: [],
    });
    const CH = CHARACTERS[kit.char];
    G.hero = CH;
    // this run's numbers, folded into the lifetime stats when it ends (Save.endRun)
    G.run = { char: kit.char, buttons: 0, chests: 0, hearts: 0, flops: 0, beat: {}, maxed: {}, evolved: {}, killsBy: {}, spotted: [] };
    G.grumpy = !!(Save.d.grumpy && Save.d.st.winsAny);
    const up = Save.bonus();
    G.rerolls = up.reroll || 0; G.revives = up.revive || 0;
    G.player = { x: 0, y: 0, r: CH.r, hp: 100, maxHp: 100, faceX: 1, faceY: 0, iframes: 0, moving: false, walkT: 0, dirRow: 0,
      // the hero shouts now and then (yell = seconds since they started, -1 = quiet; checkT = Willow's check-up cooldown)
      yellT: rand(6, 10), yell: -1, yellText: '', checkT: 0 };
    this.computeStats();
    G.player.hp = G.player.maxHp;
    G.weapons.push(Weapons.create(kit.weapon, 0));
    Spawner.reset();
    Input.release();
    UI.hudCache = {};
    UI.closeAll();
    $('hud').classList.remove('hidden');
    resize();
    // Debug / testing helpers: ?t=300 starts 5 minutes in
    const t = parseFloat(new URLSearchParams(location.search).get('t'));
    if (t > 0) { G.time = t; Spawner.evIdx = EVENTS.findIndex(e => e.t >= t); if (Spawner.evIdx < 0) Spawner.evIdx = EVENTS.length; }
  },

  toTitle() {
    G.state = 'title';
    $('hud').classList.add('hidden');
    UI.showBest();
    UI.open('title');
  },

  computeStats() {
    const s = Object.assign({}, BASE_STATS);
    for (const k in G.hero.bonus) s[k] += G.hero.bonus[k];
    for (const k in G.kit.bonus) s[k] += G.kit.bonus[k];
    const up = Save.bonus();
    for (const k in up) if (k in s) s[k] += up[k];
    for (const q of G.passives) for (const k in q.def.per) s[k] += q.def.per[k] * q.level;
    s.cooldown = Math.max(0.3, s.cooldown);
    G.stats = s;
    const p = G.player, oldMax = p.maxHp;
    p.maxHp = s.maxHp;
    if (p.maxHp > oldMax) p.hp += p.maxHp - oldMax;
    p.hp = Math.min(p.hp, p.maxHp);
    for (const w of G.weapons) Weapons.refresh(w);
  },

  update(dt) {
    G.time += dt;
    const p = G.player, S = G.stats;

    // player movement
    const d = Input.dir();
    p.moving = d.x !== 0 || d.y !== 0;
    if (p.moving) {
      const sp = PLAYER_SPEED * S.speed;
      p.x += d.x * sp * dt; p.y += d.y * sp * dt;
      const l = Math.hypot(d.x, d.y);
      p.faceX = d.x / l; p.faceY = d.y / l;
      p.walkT += dt * RAE.walkFps * Math.max(0.5, l);
      // pick one of Rae's 8 facing directions (row in her sprite sheet)
      const k = Math.round(Math.atan2(p.faceY, p.faceX) / (Math.PI / 4));
      p.dirRow = (2 - k + 8) % 8;
    }
    if (p.iframes > 0) p.iframes -= dt;
    if (S.recovery > 0) p.hp = Math.min(p.maxHp, p.hp + S.recovery * dt);

    G.grid.build(G.enemies, p.x, p.y);
    Spawner.update(dt);
    Weapons.update(dt);
    Enemies.update(dt);
    Enemies.updateShots(dt);
    Pickups.update(dt);
    FX.update(dt);
    const CH = G.hero;
    if (p.checkT > 0) p.checkT -= dt;
    if (p.yell >= 0) { p.yell += dt; if (p.yell > yellTime(p.yellText)) p.yell = -1; }
    else if ((p.yellT -= dt) <= 0) this.yell();
    else if (CH.checkup && p.checkT <= 0 && p.hp < p.maxHp * CH.checkup.below) { p.checkT = CH.checkup.every; this.yell(); } // "I'm a doctor!"
    else if (CH.crowd && p.checkT <= 0 && this.crowded(CH.crowd)) { p.checkT = CH.crowd.every; this.yell(); } // "THIS FLOPSY!"
    if (shake > 0) shake = Math.max(0, shake - dt * 30);

    if (G.state !== 'play') return; // died this frame
    if (G.time >= WIN_TIME) return this.die(true);
    if (G.pendingLv > 0) this.openLevelUp();
  },

  // The hero shouts. Willow's yells also patch her up.
  yell() {
    const p = G.player, CH = G.hero;
    p.yell = 0; p.yellText = pick(CH.yells); p.yellT = rand(CH.yellEvery[0], CH.yellEvery[1]);
    Sfx.yell(CH.pitch, p.yellText.length);
    if (CH.yellHeal && p.hp < p.maxHp) {
      const h = Math.min(p.maxHp - p.hp, p.maxHp * CH.yellHeal);
      p.hp += h; FX.puff(p.x, p.y, '#ff7fb0', 12);
    }
    if (CH.yellBlast) { // Flopsy's yell knocks frogs flying (and stings a bit, more as she levels up)
      const B = CH.yellBlast;
      G.run.flops += areaDamage(p.x, p.y, B.r, (4 + G.level) * G.stats.might, null, B.kb);
      G.fx.push({ kind: 'flop', x: p.x, y: p.y, r: B.r, t: 0, life: 0.45 });
      shake = Math.max(shake, 4);
    }
  },
  crowded(c) {
    const p = G.player; let n = 0;
    G.grid.query(p.x, p.y, c.r, e => { if (!e.dead && dist2(p.x, p.y, e.x, e.y) < c.r * c.r) n++; return n >= c.n; });
    return n >= c.n;
  },
  hurtPlayer(dmg) {
    const p = G.player;
    if (p.iframes > 0 || G.state !== 'play') return;
    const d = Math.max(1, dmg - G.stats.armor);
    p.hp -= d; p.iframes = G.hero.iframes || 0.45; shake = 6;
    Sfx.hurt();
    if (navigator.vibrate) try { navigator.vibrate(25); } catch (_) {}
    if (p.hp <= 0 && G.revives > 0) { // Second Wind: pop back up and shove everything away
      G.revives--; p.hp = p.maxHp * 0.5; p.iframes = 2.5;
      areaDamage(p.x, p.y, 220, 0, null, 4);
      G.fx.push({ kind: 'flop', x: p.x, y: p.y, r: 220, t: 0, life: 0.6 });
      FX.puff(p.x, p.y, '#ff7fb0', 24); UI.banner('Second Wind!'); Sfx.levelUp();
      return;
    }
    if (p.hp <= 0) { p.hp = 0; this.die(false); }
  },

  addXp(v) {
    G.xp += v * G.stats.growth;
    while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpForLevel(G.level); G.pendingLv++; }
  },

  // ---------- level up ----------
  rollChoices(n, upgradesOnly) {
    const pool = [];
    const ownW = new Set(G.weapons.map(w => w.id)), ownP = new Set(G.passives.map(q => q.id));
    for (const w of G.weapons) if (w.level < w.def.max) pool.push({ kind: 'weapon', id: w.id, level: w.level + 1, wt: 1.4 });
    for (const q of G.passives) if (q.level < q.def.max) pool.push({ kind: 'passive', id: q.id, level: q.level + 1, wt: 1 });
    if (!upgradesOnly) {
      if (G.weapons.length < MAX_WEAPONS) for (const id in WEAPONS) if (!ownW.has(id) && Save.weaponAvailable(id)) pool.push({ kind: 'weapon', id, level: 1, wt: 1.1 });
      if (G.passives.length < MAX_PASSIVES) for (const id in PASSIVES) if (!ownP.has(id)) pool.push({ kind: 'passive', id, level: 1, wt: 0.8 });
    }
    const out = [];
    while (out.length < n && pool.length) {
      let total = 0; for (const c of pool) total += c.wt;
      let r = Math.random() * total, i = 0;
      for (; i < pool.length - 1; i++) { r -= pool[i].wt; if (r <= 0) break; }
      out.push(pool.splice(i, 1)[0]);
    }
    if (!out.length) out.push({ kind: 'heal' });
    return out;
  },
  apply(ch) {
    if (ch.kind === 'weapon') {
      const w = G.weapons.find(x => x.id === ch.id);
      if (w) { w.level++; Weapons.refresh(w); if (w.level >= w.def.max) G.run.maxed[w.id] = true; }
      else G.weapons.push(Weapons.create(ch.id, G.weapons.length));
    } else if (ch.kind === 'evo') {
      Weapons.evolve(G.weapons.find(x => x.id === ch.id));
    } else if (ch.kind === 'passive') {
      const q = G.passives.find(x => x.id === ch.id);
      if (q) q.level++; else G.passives.push({ id: ch.id, def: PASSIVES[ch.id], level: 1 });
      this.computeStats();
    } else if (ch.kind === 'heal') {
      G.player.hp = Math.min(G.player.maxHp, G.player.hp + 40);
    }
  },
  openLevelUp() {
    G.state = 'levelup';
    Input.release();
    Sfx.levelUp();
    UI.showLevelUp(this.rollChoices(Math.random() < 0.1 + G.stats.luck ? 4 : 3));
  },
  reroll() {
    if (G.state !== 'levelup' || G.rerolls <= 0) return;
    G.rerolls--; Sfx.pick();
    UI.showLevelUp(this.rollChoices(Math.random() < 0.1 + G.stats.luck ? 4 : 3));
  },
  choose(ch) {
    if (G.state !== 'levelup') return;
    this.apply(ch);
    G.pendingLv--;
    if (G.pendingLv > 0) this.openLevelUp(); else this.resume();
  },

  // ---------- treasure ----------
  openChest() {
    G.state = 'chest';
    Input.release();
    Sfx.chest();
    G.run.chests++;
    const count = Math.random() < 0.15 + G.stats.luck ? 3 : 1, got = [];
    // a maxed toy whose partner passive you carry evolves (from 5:00 on)
    const evo = G.time >= EVO_AFTER && G.weapons.find(w => !w.evo && EVOS[w.id] && w.level >= w.def.max && G.passives.some(q => q.id === EVOS[w.id].with));
    if (evo) { const ch = { kind: 'evo', id: evo.id }; this.apply(ch); got.push(ch); }
    for (let i = got.length; i < count; i++) { const ch = this.rollChoices(1, true)[0]; this.apply(ch); got.push(ch); }
    const btn = this.earn(randInt(4, 10));
    UI.showChest(got, btn);
  },
  closeChest() { if (G.state === 'chest') this.resume(); },
  // Shiny buttons: Piggy Bank and Grumpy Mode multiply them. Returns how many were added.
  earn(n) {
    const v = n * G.stats.greed * (G.grumpy ? GRUMPY.buttons : 1);
    G.run.buttons += v;
    return Math.round(v);
  },

  // ---------- pause / end ----------
  resume() { G.state = 'play'; UI.closeAll(); lastT = performance.now(); },
  togglePause() {
    if (G.state === 'play') { G.state = 'paused'; Input.release(); UI.showPause(); }
    else if (G.state === 'paused') this.resume();
  },
  die(win, quit) {
    if (G.state === 'over' || G.state === 'title') return;
    G.state = 'over';
    Input.release();
    if (win) Sfx.win(); else if (!quit) Sfx.die();
    let best = null, isBest = false;
    try { best = JSON.parse(localStorage.getItem('surv.best') || 'null'); } catch (_) {}
    if (!best || G.time > best.time || (Math.floor(G.time) === Math.floor(best.time) && G.kills > best.kills)) {
      isBest = G.time > 5;
      if (isBest) try { localStorage.setItem('surv.best', JSON.stringify({ time: G.time, kills: G.kills, level: G.level })); } catch (_) {}
    }
    // pay out (2 buttons a minute survived, 25 for surviving it all) and fold the run into the lifetime stats
    const bonus = this.earn(Math.floor(G.time / 60) * 2 + (win ? 25 : 0));
    Object.assign(G.run, { time: G.time, kills: G.kills, level: G.level, win: !!win, buttons: Math.round(G.run.buttons) });
    const fresh = Save.endRun(G.run);
    UI.showOver(win, isBest, G.run.buttons, bonus, fresh);
  },
};

// ---------- drawing ----------
const tiles = [];
function buildTiles() {
  const S = 256, k = 2;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let v = 0; v < 3; v++) {
    const c = document.createElement('canvas'); c.width = c.height = S * k;
    const g = c.getContext('2d'); g.scale(k, k);
    g.fillStyle = '#3b5a2c'; g.fillRect(0, 0, S, S);
    seed = 7; // every variant shares the same patches (wrapped), so neighbouring tiles join seamlessly
    for (let i = 0; i < 14; i++) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,200,.04)';
      const x = rnd() * S, y = rnd() * S, rx = 20 + rnd() * 40, ry = 14 + rnd() * 30, a = rnd() * 3;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.beginPath(); g.ellipse(x + ox, y + oy, rx, ry, a, 0, TAU); g.fill(); }
    }
    seed = 100 + v * 977; // tufts, stones and flowers differ per variant
    g.strokeStyle = '#4f7a3a'; g.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) { // grass tufts
      const x = rnd() * S, y = rnd() * S;
      g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x - 4, y - 5); g.moveTo(x, y); g.lineTo(x, y - 7); g.moveTo(x + 3, y); g.lineTo(x + 4, y - 5); g.stroke();
    }
    for (let i = 0; i < 4; i++) { g.fillStyle = '#6b6f62'; g.beginPath(); g.ellipse(rnd() * S, rnd() * S, 3 + rnd() * 3, 2 + rnd() * 2, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < (v === 2 ? 10 : 3); i++) { g.fillStyle = ['#f3e37c', '#f2f2f2', '#e98ab0'][i % 3]; g.beginPath(); g.arc(rnd() * S, rnd() * S, 2, 0, TAU); g.fill(); }
    tiles.push(c);
  }
}
function drawBackground() {
  const S = 256, v = G.view, p = G.player;
  const x0 = Math.floor((p.x - v.hw) / S), x1 = Math.floor((p.x + v.hw) / S);
  const y0 = Math.floor((p.y - v.hh) / S), y1 = Math.floor((p.y + v.hh) / S);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const h = Math.abs((tx * 73856093) ^ (ty * 19349663)) % 7;
    ctx.drawImage(tiles[h < 4 ? 0 : h < 6 ? 1 : 2], tx * S, ty * S, S + 0.5, S + 0.5);
  }
}
// "RAE!" pops up over her head letter by letter, shakes with the effort, floats up and fades.
const YELL_PX = 3.2, YELL_MAX_W = 230; // world units per font pixel; widest a yell may be
const yellTime = text => 1.5 + text.length * 0.04; // seconds on screen
function drawYell() {
  const p = G.player, t = p.yell, L = Sprites.yells && Sprites.yells[p.yellText];
  if (t < 0 || !L) return;
  const span = L.reduce((n, c) => n + (c ? c.width - 0.6 : 3), 0);
  const px = Math.min(YELL_PX, YELL_MAX_W / span), gap = -0.6 * px; // outlines overlap a touch
  const step = Math.min(0.07, 0.6 / L.length), T = yellTime(p.yellText);
  let x = p.x - span * px / 2;
  const baseY = p.y - G.hero.scale * 50 - t * 10, fade = Math.min(1, (T - t) / 0.35);
  ctx.imageSmoothingEnabled = false;
  L.forEach((c, i) => {
    if (!c) { x += 3 * px; return; } // space
    const lt = t - i * step, w = c.width * px, h = c.height * px;
    if (lt > 0) {
      const pop = lt < 0.1 ? lt / 0.1 * 1.35 : lt < 0.22 ? 1.35 - (lt - 0.1) / 0.12 * 0.35 : 1; // overshoot, then settle
      const shake = t < 0.6 ? (1 - t / 0.6) * 1.6 : 0;
      const jx = Math.sin(t * 55 + i * 2) * shake, jy = Math.cos(t * 47 + i * 3) * shake - Math.max(0, Math.sin(lt * 9)) * (lt < 0.35 ? 4 : 0);
      ctx.save(); ctx.globalAlpha = fade;
      ctx.translate(x + w / 2 + jx, baseY + jy); ctx.rotate((i % 2 ? 1 : -1) * 0.08); ctx.scale(pop, pop);
      ctx.drawImage(c, -w / 2, -h, w, h); ctx.restore();
    }
    x += w + gap;
  });
  ctx.imageSmoothingEnabled = true;
}

function drawPlayer() {
  const p = G.player;
  // soft shadow under her feet
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  const k0 = G.hero.scale / 0.8;
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 17 * k0, 15 * k0, 5 * k0, 0, 0, TAU); ctx.fill();
  ctx.globalAlpha = p.iframes > 0 && Math.floor(p.iframes * 20) % 2 === 0 ? 0.6 : 1;
  const look = Sprites.costumes[G.kit.id];
  if (look) {
    const sheet = p.iframes > 0.3 ? look.flash : look.img;
    const c = RAE.cell, col = p.moving ? 1 + (Math.floor(p.walkT) % RAE.walkFrames) : 0;
    const s = c * G.hero.scale;
    ctx.imageSmoothingEnabled = false; // keep the pixel art crisp
    ctx.drawImage(sheet, col * c, p.dirRow * c, c, c, p.x - s / 2, p.y - s / 2 - G.hero.liftY, s, s);
    ctx.imageSmoothingEnabled = true;
  } else {
    ctx.fillStyle = '#c9a27a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // health bar
  const bw = 34, by = p.y + 24;
  ctx.fillStyle = '#000b'; ctx.fillRect(p.x - bw / 2 - 1, by - 1, bw + 2, 6);
  const k = p.hp / p.maxHp;
  ctx.fillStyle = k > 0.5 ? '#5fd36b' : k > 0.25 ? '#ffd166' : '#ff4d4d';
  ctx.fillRect(p.x - bw / 2, by, bw * k, 4);
}
function drawScreenOverlay() {
  const p = G.player;
  // arrows pointing at off-screen treasure chests
  for (const it of G.items) {
    if (it.kind !== 'chest') continue;
    const sx = W / 2 + (it.x - p.x) * ZOOM, sy = H / 2 + (it.y - p.y) * ZOOM;
    if (sx > 0 && sx < W && sy > 0 && sy < H) continue;
    const a = Math.atan2(sy - H / 2, sx - W / 2), m = 28;
    const ax = clamp(sx, m, W - m), ay = clamp(sy, m + 70, H - m);
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(a);
    ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -10); ctx.lineTo(-4, 0); ctx.lineTo(-8, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // joystick
  const j = Input.joy;
  if (j.active && G.state === 'play') {
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(j.ox, j.oy, Input.RADIUS, 0, TAU); ctx.fill(); ctx.stroke();
    let dx = j.x - j.ox, dy = j.y - j.oy; const l = Math.hypot(dx, dy);
    if (l > Input.RADIUS) { dx = dx / l * Input.RADIUS; dy = dy / l * Input.RADIUS; }
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.beginPath(); ctx.arc(j.ox + dx, j.oy + dy, 20, 0, TAU); ctx.fill();
  }
  // red edges when low on health
  const k = p.hp / p.maxHp;
  if (k < 0.35) {
    const a = (0.35 - k) * 1.6 * (0.75 + 0.25 * Math.sin(G.time * 6));
    const grd = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) / 2);
    grd.addColorStop(0, 'rgba(255,0,0,0)'); grd.addColorStop(1, `rgba(200,0,0,${a})`);
    ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
  }
}
function draw() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = '#1b2418'; ctx.fillRect(0, 0, W, H);
  if (!G.player || G.state === 'title') return;
  const p = G.player;
  const sx = shake ? rand(-shake, shake) : 0, sy = shake ? rand(-shake, shake) : 0;
  ctx.setTransform(DPR * ZOOM, 0, 0, DPR * ZOOM, DPR * (W / 2 - p.x * ZOOM + sx), DPR * (H / 2 - p.y * ZOOM + sy));
  drawBackground();
  Weapons.drawGround(ctx);
  Pickups.draw(ctx);
  Enemies.draw(ctx);
  drawPlayer();
  Weapons.drawAir(ctx);
  Enemies.drawShots(ctx);
  FX.draw(ctx);
  drawYell();
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  drawScreenOverlay();
}

function resize() {
  W = window.innerWidth; H = window.innerHeight;
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
  ZOOM = clamp(Math.min(W, H) / 460, 0.7, 2.4);
  G.view.hw = W / 2 / ZOOM; G.view.hh = H / 2 / ZOOM;
}

let lastT = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  if (G.state === 'play') Game.update(dt);
  draw();
  if (G.state !== 'title') UI.hud();
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'play') Game.togglePause(); });
Save.load();
Sprites.build();
Sprites.buildYell(); Sprites.buildLogo(); Sprites.loadCostumes();
Sprites.loadEnemyArt();
buildTiles();
Input.init(canvas);
UI.init();
resize();
requestAnimationFrame(frame);
