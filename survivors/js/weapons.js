'use strict';
// Weapon behaviours. Each weapon instance: { id, def, level, slot, timer, s (current stats), dmgDone }.
// Projectiles live in G.projs, short-lived visuals / zones in G.fx.

const Weapons = {
  create(id, slot) {
    const w = { id, def: WEAPONS[id], level: 1, slot, timer: 0.3, s: null, dmgDone: 0, burst: 0, burstT: 0, activeT: 0, angle: 0, side: 1 };
    this.refresh(w);
    return w;
  },
  // Recompute a weapon's stats from its level and the player's passives.
  refresh(w) {
    const b = Object.assign({}, w.def.base);
    for (let i = 0; i < w.level - 1; i++) for (const k in w.def.levels[i]) b[k] += w.def.levels[i][k];
    if (w.evo) for (const k in w.evo.add) b[k] += w.evo.add[k];
    const S = G.stats;
    w.s = {
      damage: b.damage * S.might,
      cooldown: Math.max(0.15, b.cooldown * S.cooldown),
      amount: b.amount + S.amount,
      area: b.area * S.area,
      speed: b.speed,
      pierce: b.pierce,
      duration: b.duration * S.duration,
      knockback: b.knockback,
    };
  },
  // A maxed toy + its partner passive, out of a chest: it becomes its evolved form for the rest of the run.
  evolve(w) {
    w.evo = EVOS[w.id]; this.refresh(w);
    G.run.evolved[w.id] = true;
    if (w.evo.forever) w.activeT = 1e9;
    FX.puff(G.player.x, G.player.y, '#ffd166', 30);
  },
  update(dt) {
    for (const w of G.weapons) {
      const T = TYPES[w.id];
      if (T.tick) T.tick(w, dt);
      if (T.fire) {
        w.timer -= dt;
        if (w.timer <= 0) {
          if (T.fire(w) === false) w.timer = 0.15; // nothing to shoot at yet
          else w.timer = Math.max(0.05, w.timer + w.s.cooldown);
        }
      }
      if (w.burst > 0) {
        w.burstT -= dt;
        while (w.burst > 0 && w.burstT <= 0) {
          T.shot(w, w.s.amount - w.burst);
          w.burst--; w.burstT += T.burstGap;
        }
      }
    }
    this.updateProjs(dt);
    this.updateFx(dt);
  },

  // ---------- projectiles ----------
  spawnProj(o) {
    const p = Object.assign({ x: 0, y: 0, vx: 0, vy: 0, r: 6, life: 1, pierce: 1, rot: 0, spin: 0, grav: 0, hits: [], dead: false }, o);
    G.projs.push(p);
    return p;
  },
  updateProjs(dt) {
    const projs = G.projs;
    for (let i = 0; i < projs.length; i++) {
      const p = projs[i];
      if (p.dead) continue;
      if (p.update) p.update(p, dt);
      p.vy += p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.rot = p.faceVel ? Math.atan2(p.vy, p.vx) : p.rot + p.spin * dt;
      if (p.trail) { p.trail.push(p.x, p.y); if (p.trail.length > 28) p.trail.splice(0, 2); }
      p.life -= dt;
      if (p.life <= 0) { p.dead = true; if (p.onEnd) p.onEnd(p); continue; }
      if (p.noHit) continue;
      G.grid.query(p.x, p.y, p.r + 50, e => {
        if (e.ally || e.ghostOut) return false; // a smitten frog is on Rosie's side; a faded-out ghost isn't really there
        const rr = p.r + e.r;
        if (dist2(p.x, p.y, e.x, e.y) > rr * rr || p.hits.includes(e.id)) return false;
        p.hits.push(e.id);
        const sp = Math.hypot(p.vx, p.vy) || 1;
        if (p.dmg > 0) Enemies.hit(e, p.dmg, p.w, p.vx / sp, p.vy / sp);
        if (p.onHit && (!e.dead || p.hitDead)) p.onHit(e);
        if (--p.pierce <= 0) { p.dead = true; return true; }
        return false;
      });
    }
    G.projs = projs.filter(p => !p.dead);
  },
  // ---------- effects / damage zones ----------
  updateFx(dt) {
    const P = G.player;
    for (const f of G.fx) {
      f.t += dt;
      if (f.kind === 'rain') { // Rain Cloud (Thunderstorm: follows him, and lightning strikes soggy baddies underneath)
        if (f.follow) { const k = Math.min(1, dt * 2.5); f.x += (P.x + f.follow.ox - f.x) * k; f.y += (P.y + f.follow.oy - f.y) * k; }
        if ((f.tick -= dt) <= 0) {
          f.tick += 0.4;
          G.grid.query(f.x, f.y, f.r + 50, e => {
            if (e.ally || e.ghostOut || e.dead || dist2(f.x, f.y, e.x, e.y) > (f.r + e.r * 0.5) ** 2) return false;
            soak(e, 4); Enemies.hit(e, f.w.s.damage, f.w, 0, 0, 0);
            return false;
          });
        }
        if (f.follow && (f.zapT -= dt) <= 0) {
          f.zapT = 1.1;
          const c = []; G.grid.query(f.x, f.y, f.r + 40, e => { if (!e.dead && !e.ally && !e.ghostOut && e.soggy > 0 && dist2(f.x, f.y, e.x, e.y) < (f.r + 20) ** 2) c.push(e); return false; });
          if (c.length) { const e = pick(c); G.fx.push({ kind: 'zap', x: e.x, y: e.y, sx: f.x, sy: f.y - 70, t: 0, life: 0.25, seed: rand(0, 99) }); areaDamage(e.x, e.y, 26, f.w.s.damage * 4, f.w, 0.5); Sfx.zap(); }
        }
      } else if (f.kind === 'lily') { // Lily Pads (Water Garden: standing on one heals him)
        if (f.heal && dist2(f.x, f.y, P.x, P.y) < f.r * f.r) P.hp = Math.min(P.maxHp, P.hp + f.heal * dt);
        if ((f.tick -= dt) <= 0) {
          f.tick += 0.5;
          G.grid.query(f.x, f.y, f.r + 50, e => {
            if (e.ally || e.ghostOut || e.dead || dist2(f.x, f.y, e.x, e.y) > (f.r + e.r * 0.6) ** 2) return false;
            soak(e, 3);
            const d = Math.hypot(e.x - f.x, e.y - f.y) || 1;
            Enemies.hit(e, f.dmg, f.w, (e.x - f.x) / d, (e.y - f.y) / d);
            return false;
          });
        }
      }
      if (f.kind === 'pool') {
        if (f.heal && dist2(f.x, f.y, G.player.x, G.player.y) < f.r * f.r) { const p = G.player; p.hp = Math.min(p.maxHp, p.hp + f.heal * dt); }
        f.tick -= dt;
        if (f.tick <= 0) {
          f.tick += 0.4;
          areaDamage(f.x, f.y, f.r, f.dmg, f.w, 0);
        }
      }
    }
    G.fx = G.fx.filter(f => f.t < f.life);
  },

  drawGround(ctx) {
    for (const f of G.fx) { // bubble bath puddles
      if (f.kind !== 'pool') continue;
      const fade = Math.min(1, (f.life - f.t) / 0.4, f.t / 0.15);
      const r = f.r * (0.94 + 0.06 * Math.sin(f.t * 6));
      ctx.globalAlpha = 0.5 * fade; ctx.fillStyle = '#bfe3ff';
      ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.35 * fade; ctx.fillStyle = '#ffd1ec';
      ctx.beginPath(); ctx.arc(f.x - r * 0.2, f.y - r * 0.15, r * 0.55, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.9 * fade; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4;
      for (let j = 0; j < 9; j++) {
        const a = j * 2.4 + f.seed, d = r * (0.15 + 0.7 * ((j * 0.37 + f.seed) % 1));
        const br = (2.5 + (j % 3) * 2) * (0.85 + 0.15 * Math.sin(f.t * 4 + j));
        const bx = f.x + Math.cos(a) * d, by = f.y + Math.sin(a) * d * 0.8 - Math.sin(f.t * 3 + j) * 2;
        ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx - br * 0.35, by - br * 0.35, br * 0.25, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    for (const f of G.fx) {
      if (f.kind === 'lily') { // a lily pad on the floor (a lotus flower on it in Water Garden)
        const fade = Math.min(1, (f.life - f.t) / 0.5, f.t / 0.15), spr = Sprites.proj[f.heal ? 'lotus' : 'lily'], sz = f.r * 2.3;
        ctx.globalAlpha = 0.9 * fade; ctx.fillStyle = 'rgba(90,170,220,.35)';
        ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * 1.15, f.r * 0.9, 0, 0, TAU); ctx.fill();
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot + Math.sin(G.time * 1.5 + f.rot) * 0.08); ctx.scale(1, 0.82);
        ctx.drawImage(spr, -sz / 2, -sz / 2, sz, sz); ctx.restore(); ctx.globalAlpha = 1;
      } else if (f.kind === 'rain') { // the wet patch under a rain cloud
        const fade = Math.min(1, (f.life - f.t) / 0.4, f.t / 0.2);
        ctx.globalAlpha = 0.17 * fade; ctx.fillStyle = '#5aa0e6';
        ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r, f.r * 0.75, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      }
    }
    for (const w of G.weapons) if (w.id === 'aura') { // Cuddle Zone: a soft pink ring of hearts
      const p = G.player, r = auraRadius(w), pulse = 1 + Math.sin(G.time * 5) * 0.03;
      ctx.fillStyle = w.evo ? 'rgba(255,90,150,0.18)' : 'rgba(255,140,190,0.12)'; // Group Hug: deeper pink
      ctx.strokeStyle = w.evo ? 'rgba(255,210,120,0.8)' : 'rgba(255,175,215,0.6)'; ctx.lineWidth = w.evo ? 3 : 2; ctx.setLineDash([5, 7]);
      ctx.beginPath(); ctx.arc(p.x, p.y, r * pulse, 0, TAU); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
      const spr = Sprites.proj.heart, n = Math.max(5, Math.round(r / 14)), sz = spr.size;
      for (let i = 0; i < n; i++) {
        const a = G.time * 0.7 + i * TAU / n, bob = Math.sin(G.time * 4 + i) * 2;
        ctx.drawImage(spr, p.x + Math.cos(a) * r * pulse - sz / 2, p.y + Math.sin(a) * r * pulse - sz / 2 + bob, sz, sz);
      }
    }
  },
  drawAir(ctx) {
    for (const p of G.projs) {
      if (p.trail && p.trail.length > 3) { // the strand of wool unravelling behind the ball
        ctx.strokeStyle = p.trailCol; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(p.trail[0], p.trail[1]);
        for (let j = 2; j < p.trail.length; j += 2) ctx.lineTo(p.trail[j], p.trail[j + 1] + Math.sin(j + G.time * 12) * 1.2);
        ctx.stroke();
      }
      if (p.swarm) { // Fly Swarm: a little cloud of flies buzzing about
        const fs = Sprites.proj.fly, fz = fs.size;
        for (let j = 0; j < 5; j++) {
          const a = G.time * (9 + j) + j * 1.3, d = 3 + (j % 3) * 2.5;
          ctx.drawImage(fs, p.x + Math.cos(a) * d - fz / 2, p.y + Math.sin(a * 1.3) * d - fz / 2, fz, fz);
        }
        continue;
      }
      const spr = Sprites.proj[p.spr];
      const sz = spr.size * (p.scale || 1);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      if (p.flap) ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(G.time * 22 + p.flap))); // George's moths flap
      ctx.drawImage(spr, -sz / 2, -sz / 2, sz, sz);
      ctx.restore();
      if (p.sparkle) { // Fancy Rosie's hearts glitter
        ctx.fillStyle = '#fff';
        for (let j = 0; j < 3; j++) {
          const a = G.time * 5 + j * 2.1, d = sz * 0.55, g = 1.5 + 1.5 * Math.abs(Math.sin(G.time * 9 + j * 1.7));
          const gx = p.x + Math.cos(a) * d, gy = p.y + Math.sin(a) * d;
          ctx.fillRect(gx - g, gy - 0.5, g * 2, 1); ctx.fillRect(gx - 0.5, gy - g, 1, g * 2);
        }
      }
    }
    for (const w of G.weapons) if (w.id === 'orbit' && w.activeT > 0) {
      orbitPositions(w).forEach((o, i) => {
        const spr = Sprites.proj['pom' + (i % 5)], sz = spr.size * w.s.area * (1 + Math.sin(G.time * 9 + i) * 0.06);
        ctx.drawImage(spr, o.x - sz / 2, o.y - sz / 2, sz, sz);
      });
    }
    for (const f of G.fx) {
      const k = f.t / f.life;
      if (f.kind === 'slash') {
        ctx.save(); ctx.translate(f.x, f.y); ctx.scale(f.side, 1);
        ctx.globalAlpha = 1 - k * k;
        ctx.fillStyle = f.duvet ? '#d9e8ff' : '#fdf3ff'; ctx.strokeStyle = f.duvet ? '#6f8fd0' : '#c3a8e0'; ctx.lineWidth = 2; // Duvet Day: a starry blue duvet
        ctx.beginPath();
        ctx.ellipse(f.w * 0.5, 0, f.w * 0.5, f.h * 0.5, 0, Math.PI * 1.05, Math.PI * 1.95 + k * 0.6);
        ctx.ellipse(f.w * 0.5, f.h * 0.15, f.w * 0.45, f.h * 0.25, 0, Math.PI * 1.95 + k * 0.6, Math.PI * 1.05, true);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.setLineDash([3, 4]); ctx.strokeStyle = '#e2cdf2'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(f.w * 0.5, f.h * 0.04, f.w * 0.46, f.h * 0.38, 0, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); ctx.setLineDash([]);
        const fs = Sprites.proj.feather, fz = fs.size;
        for (let j = 0; j < 4; j++) { // feathers fly out and drift
          ctx.save(); ctx.translate(f.w * (0.25 + j * 0.2), -f.h * (0.35 + 0.1 * (j % 2)) - k * (14 + j * 6) + k * k * 20);
          ctx.rotate(j * 1.3 + k * (j % 2 ? 3 : -3)); ctx.drawImage(fs, -fz / 2, -fz / 2, fz, fz); ctx.restore();
        }
        ctx.restore(); ctx.globalAlpha = 1;
      } else if (f.kind === 'flop') { // Flopsy's yell: a pink shockwave
        ctx.globalAlpha = 0.8 * (1 - k); ctx.strokeStyle = '#ff93c4'; ctx.lineWidth = 6 * (1 - k) + 1;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.25 + 0.75 * Math.sqrt(k)), 0, TAU); ctx.stroke();
        ctx.globalAlpha = 0.5 * (1 - k); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.1 + 0.75 * Math.sqrt(k)), 0, TAU); ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (f.kind === 'roar') { // boss Rae's yell: thick red shockwaves and a huge RAE!
        for (let j = 0; j < 3; j++) {
          const kk = Math.max(0, k - j * 0.12); if (kk <= 0) continue;
          ctx.globalAlpha = 0.9 * (1 - kk); ctx.strokeStyle = j === 1 ? '#fff' : '#ff3b3b'; ctx.lineWidth = 10 * (1 - kk) + 1;
          ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * Math.sqrt(kk), f.r * 0.85 * Math.sqrt(kk), 0, 0, TAU); ctx.stroke();
        }
        ctx.globalAlpha = Math.min(1, 2.5 * (1 - k)); ctx.font = `900 ${Math.round(40 + 18 * Math.min(1, k * 4))}px system-ui`; ctx.textAlign = 'center';
        ctx.lineWidth = 6; ctx.strokeStyle = '#3a0a0a'; ctx.fillStyle = '#ff5a4a';
        ctx.strokeText('RAE!', f.x, f.y - 70 - k * 20); ctx.fillText('RAE!', f.x, f.y - 70 - k * 20);
        ctx.globalAlpha = 1;
      } else if (f.kind === 'strike') { // a wishing star drops in, then bursts into little stars
        const fall = Math.min(1, k / 0.3), cx = f.sx + (f.x - f.sx) * fall, cy = f.sy + (f.y - f.sy) * fall;
        const spr = Sprites.proj.star;
        ctx.lineCap = 'round';
        for (const [col, lw] of [['rgba(255,150,205,', 8], ['rgba(255,250,200,', 3.5]]) { // pink glow, bright core
          ctx.strokeStyle = col + (0.95 * (1 - k)) + ')'; ctx.lineWidth = lw;
          ctx.beginPath(); ctx.moveTo(cx - (f.x - f.sx) * 0.4, cy - (f.y - f.sy) * 0.4); ctx.lineTo(cx, cy); ctx.stroke();
        }
        if (fall < 1) ctx.drawImage(spr, cx - spr.size / 2, cy - spr.size / 2, spr.size, spr.size);
        else {
          const kk = (k - 0.3) / 0.7;
          ctx.globalAlpha = 0.4 * (1 - kk); ctx.fillStyle = '#fff2a8';
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.6 + kk * 0.6), 0, TAU); ctx.fill();
          ctx.globalAlpha = 1 - kk;
          const big = spr.size * (1 + kk * 0.3);
          ctx.drawImage(spr, f.x - big / 2, f.y - big / 2, big, big);
          const sm = spr.size * 0.45;
          for (let i = 0; i < 6; i++) {
            const a = i * TAU / 6 + 0.3, d = f.r * (0.3 + kk * 0.9);
            ctx.drawImage(spr, f.x + Math.cos(a) * d - sm / 2, f.y + Math.sin(a) * d - sm / 2, sm, sm);
          }
          ctx.globalAlpha = 1;
        }
      } else if (f.kind === 'word') { // a word that pops up and floats away (FIRED!)
        ctx.globalAlpha = 1 - k * k; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
        ctx.lineWidth = 3; ctx.strokeStyle = '#1b2a4a'; ctx.fillStyle = f.col;
        ctx.strokeText(f.text, f.x, f.y - k * 24); ctx.fillText(f.text, f.x, f.y - k * 24);
        ctx.globalAlpha = 1;
      } else if (f.kind === 'lullaby') { // a soft pink puff
        ctx.globalAlpha = 0.45 * (1 - k); ctx.fillStyle = '#ffd6ec';
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.5 + 0.5 * Math.sqrt(k)), 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.8 * (1 - k); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.5 + 0.5 * Math.sqrt(k)), 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.globalAlpha = 1;
      } else if (f.kind === 'heartbreak') { // Goth Rosie: a broken heart goes bang
        ctx.globalAlpha = 0.85 * (1 - k); ctx.strokeStyle = '#9b4dd6'; ctx.lineWidth = 5 * (1 - k) + 1;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.2 + 0.8 * Math.sqrt(k)), 0, TAU); ctx.stroke();
        const L = Sprites.proj.heartL, R = Sprites.proj.heartR, hz = L.size * 1.3, sp = 22 * k;
        ctx.globalAlpha = 1 - k * k;
        ctx.save(); ctx.translate(f.x - sp, f.y - 6 + 30 * k * k); ctx.rotate(-0.6 * k); ctx.drawImage(L, -hz / 2, -hz / 2, hz, hz); ctx.restore();
        ctx.save(); ctx.translate(f.x + sp, f.y - 6 + 30 * k * k); ctx.rotate(0.6 * k); ctx.drawImage(R, -hz / 2, -hz / 2, hz, hz); ctx.restore();
        ctx.globalAlpha = 1;
      } else if (f.kind === 'tongue') { // shoots out and snaps back
        const out = k < 0.45 ? k / 0.45 : 1 - (k - 0.45) / 0.55, tx = f.x + (f.ex - f.x) * out, ty = f.y + (f.ey - f.y) * out;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#a3364d'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.strokeStyle = '#ff7f98'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.fillStyle = '#ff7f98'; ctx.strokeStyle = '#a3364d'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(tx, ty, 6, 0, TAU); ctx.fill(); ctx.stroke();
      } else if (f.kind === 'croak') { // green sound rings
        for (let j = 0; j < (f.evo ? 3 : 2); j++) {
          const kk = Math.max(0, k - j * 0.15); if (kk <= 0) continue;
          ctx.globalAlpha = 0.85 * (1 - kk); ctx.strokeStyle = j ? '#d8f5a0' : '#5fbf3f'; ctx.lineWidth = (f.evo ? 7 : 5) * (1 - kk) + 1;
          ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * Math.sqrt(kk), f.r * 0.85 * Math.sqrt(kk), 0, 0, TAU); ctx.stroke();
        }
        if (k < 0.6 && !f.quiet) {
          ctx.globalAlpha = 1 - k / 0.6; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center'; ctx.lineWidth = 3;
          ctx.strokeStyle = '#1e3a12'; ctx.fillStyle = '#b6f07a';
          ctx.strokeText(f.evo ? 'CROOOAK!' : 'CROAK!', f.x, f.y - 46 - k * 16); ctx.fillText(f.evo ? 'CROOOAK!' : 'CROAK!', f.x, f.y - 46 - k * 16);
        }
        ctx.globalAlpha = 1;
      } else if (f.kind === 'rain') { // a rain cloud with streaks of rain
        const fade = Math.min(1, (f.life - f.t) / 0.4, f.t / 0.2), cy = f.y - 70, spr = Sprites.proj[f.follow ? 'storm' : 'cloud'], sz = Math.min(105, f.r * 1.25);
        ctx.globalAlpha = 0.5 * fade; ctx.strokeStyle = '#7fb6f0'; ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let j = 0; j < 10; j++) {
          const q = ((G.time * 2.2 + j * 0.37 + f.seed) % 1), rx = f.x + ((j * 0.61 + f.seed) % 1 - 0.5) * f.r * 1.4, ry = cy + 8 + q * 70;
          ctx.moveTo(rx, ry); ctx.lineTo(rx - 2, ry + 9);
        }
        ctx.stroke();
        // the cloud itself is see-through, and fades right back when it's over Friggle, so he's never hidden
        const P = G.player, near = Math.hypot(P.x - f.x, P.y - 20 - cy) < sz * 0.6;
        ctx.globalAlpha = (f.follow ? 0.42 : 0.55) * (near ? 0.35 : 1) * fade;
        ctx.drawImage(spr, f.x - sz / 2 + Math.sin(G.time + f.seed) * 3, cy - sz / 2, sz, sz);
        ctx.globalAlpha = 1;
      } else if (f.kind === 'zap') { // Thunderstorm: a lightning bolt
        ctx.globalAlpha = 1 - k; ctx.lineJoin = 'round';
        for (const [col, lw] of [['#fff6a0', 6], ['#ffffff', 2.5]]) {
          ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(f.sx, f.sy);
          for (let j = 1; j <= 5; j++) { const q = j / 5; ctx.lineTo(f.sx + (f.x - f.sx) * q + (j < 5 ? Math.sin(f.seed + j * 2.7) * 10 : 0), f.sy + (f.y - f.sy) * q); }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else if (f.kind === 'boom') {
        ctx.globalAlpha = (1 - k) * 0.6; ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * k, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      }
    }
  },
};

// Damage everything within radius r of (x, y). kb: knockback strength (pushes away from the centre).
function areaDamage(x, y, r, dmg, w, kb) { // returns how many it hit
  let n = 0;
  G.grid.query(x, y, r + 50, e => {
    const rr = r + e.r * 0.5;
    const d2 = dist2(x, y, e.x, e.y);
    if (d2 > rr * rr) return false;
    const d = Math.sqrt(d2) || 1;
    if (dmg > 0) Enemies.hit(e, dmg, w, (e.x - x) / d, (e.y - y) / d, kb);
    else if (!e.straight) { const k = kb * (e.def.kb !== undefined ? e.def.kb : 1); e.kx += (e.x - x) / d * 260 * k; e.ky += (e.y - y) / d * 260 * k; }
    n++;
    return false;
  });
  return n;
}
function auraRadius(w) { return 55 * w.s.area; }
function orbitPositions(w) {
  const n = w.s.amount, R = 72 * w.s.area, out = [];
  for (let i = 0; i < n; i++) {
    const a = w.angle + i * TAU / n;
    out.push({ x: G.player.x + Math.cos(a) * R, y: G.player.y + Math.sin(a) * R });
  }
  return out;
}
// ---------- Spooked (George's moths) ----------
// A spooked frog has e.spook seconds left: it runs away from George (Enemies.spooked), can't hurt him, and crashes into
// other frogs, hurting both and knocking the other one back. His other toys still hit it. Fright Night spreads the fear.
// Each George outfit changes how it works (`fear` on the outfit): crash (the moth jumper), cosy (Comfy: each scare heals him a
// little), fired (Work: a frog that runs off the screen is gone for good), fling (Superhero: frogs are flung away like
// cannonballs), orbit (Fancy: moths circle him first), bleary (Sleepy: no glasses, so twice the moths, flying any old way).
const FEAR_TIME = { fling: 0.8 };
const fearMode = () => (G.kit && G.kit.fear) || 'crash';
function spookFrog(e, w, spread, bark) {
  if (e.dead || e.def.boss || e.straight || e.def.shy || e.down > 0) return; // bosses aren't scared of a moth; swarms fly straight past; Gecko is scared enough
  const mode = fearMode();
  const t = w.s.duration * (spread ? w.evo.spread : 1) * (e.def.elite ? 0.4 : 1) * (FEAR_TIME[mode] || 1);
  if (!(e.spook > 0)) {
    G.run.spooks++; e.crashT = 0.15; Sfx.eek();
    if (mode === 'cosy') { const p = G.player; p.hp = Math.min(p.maxHp, p.hp + 2); }
    if (mode === 'woof' && !bark) woof(e, w);
    if (mode === 'fling') { // super strength: sent flying straight away from him
      const p = G.player, dx = e.x - p.x, dy = e.y - p.y, l = Math.hypot(dx, dy) || 1, k = e.def.elite ? 0.5 : 1;
      e.flx = dx / l * 460 * k; e.fly = dy / l * 460 * k;
    }
  }
  e.spook = Math.max(e.spook || 0, t); e.spookW = w; e.spookSpread = !!(w.evo && !spread && !bark);
  e.flapT = rand(0, 6);
}
// Christmas Jumper George: the golden dog on his jumper barks at each frog he spooks, scaring up to 3 more nearby
// (barked-at frogs don't bark on, so it never chains)
function woof(e, w) {
  const r = 70 * w.s.area; let n = 0;
  G.grid.query(e.x, e.y, r, o => {
    if (n >= 3 || o === e || o.dead || o.spook > 0 || o.ally || o.def.boss) return false;
    if (dist2(e.x, e.y, o.x, o.y) > r * r) return false;
    n++; spookFrog(o, w, false, true); return false;
  });
  if (G.time - (woof.said || -9) > 0.7) {
    woof.said = G.time; Sfx.woof();
    G.fx.push({ kind: 'word', text: 'WOOF!', col: '#f2c14e', x: e.x, y: e.y - e.r - 6, t: 0, life: 0.7 });
  }
}

// ---------- Smitten (Rosie's hearts) ----------
// A smitten frog has e.charm seconds left. In most outfits it's an ally (e.ally): it ignores Rosie, goes for other
// frogs and the rest of her toys leave it alone (Enemies.charmed moves it). Sleepy Rosie's hearts just send frogs to sleep.
const LOVE_SPR = { fight: 'love', break: 'loveGoth', sleep: 'loveSleep', line: 'love', spirit: 'love', dazzle: 'loveFancy', gift: 'love' };
const LOVE_TIME = { sleep: 2, break: 0.7, dazzle: 0.75 }; // how long a charm lasts, compared with the base outfit
const loveMode = () => (G.kit && G.kit.love) || 'fight';
function charmFrog(e, w, mode = loveMode()) {
  if (e.dead || e.def.boss || e.straight || e.def.shy || e.down > 0) return; // bosses are too proud; swarms fly straight past; Gecko is far too shy
  let t = w.s.duration * (LOVE_TIME[mode] || 1) * (e.def.elite ? 0.4 : 1);
  if (!(e.charm > 0)) { e.charmT0 = G.time; G.run.charms++; e.biteT = 0.2; e.foe = null; Sfx.smooch(); }
  e.charm = Math.max(e.charm || 0, t); e.charmW = w; e.charmMode = mode; e.ally = mode !== 'sleep';
  e.kx = e.ky = 0;
}
function uncharmFrog(e) {
  const w = e.charmW, mode = e.charmMode;
  e.charm = 0; e.ally = false; e.foe = null; e.lead = null;
  if (mode === 'gift' && !e.dead && !e.def.boss) { // Festive Rosie: Secret Santa leaves a present behind
    Pickups.gem(e.x, e.y, e.def.xp);
    if (Math.random() < 0.25) Pickups.button(e.x + rand(-14, 14), e.y + 12, 1);
    G.fx.push({ kind: 'word', text: '🎁', col: '#ff6b8a', x: e.x, y: e.y - e.r, t: 0, life: 0.7 });
  }
  if (mode === 'break' && !e.dead) { // Goth Rosie: the heart breaks with a bang (the frog itself included)
    const r = 62 * w.s.area;
    G.fx.push({ kind: 'heartbreak', x: e.x, y: e.y - e.r * 0.4, r, t: 0, life: 0.5 });
    areaDamage(e.x, e.y, r, w.s.damage * 2 * (w.evo ? w.evo.devoted : 1), w, 0.8);
    Sfx.heartbreak();
  }
}
// Cosplay Rosie: a smitten frog's spirit floats out when it's defeated and charms the next frog
function loveSpirit(e) {
  const w = e.charmW;
  let best = null, bd = 320 * 320;
  for (const o of G.enemies) {
    if (o.dead || o === e || o.charm > 0 || o.straight || o.def.boss) continue;
    const d = dist2(e.x, e.y, o.x, o.y); if (d < bd) { bd = d; best = o; }
  }
  if (!best) return;
  const dx = best.x - e.x, dy = best.y - e.y, l = Math.hypot(dx, dy) || 1, sp = 190;
  Weapons.spawnProj({ w, spr: 'loveSpirit', x: e.x, y: e.y - e.r, vx: dx / l * sp, vy: dy / l * sp, r: 9, life: 2, pierce: 1, dmg: 0,
    trail: [], trailCol: 'rgba(190,160,255,.55)', onHit: o => charmFrog(o, w, 'spirit') });
}
function nearestEnemies(n, range) {
  const p = G.player, r2 = range * range, list = [];
  for (const e of G.enemies) {
    if (e.dead || e.ally || e.ghostOut) continue;
    const d = dist2(p.x, p.y, e.x, e.y);
    if (d < r2) list.push({ e, d });
  }
  list.sort((a, b) => a.d - b.d);
  return list.slice(0, n).map(o => o.e);
}

const TYPES = {
  bolt: {
    burstGap: 0.08,
    fire(w) {
      if (w.evo) { w.burst = w.s.amount; w.burstT = 0; w.angle += 0.37; return; } // Button Storm: a spinning ring
      const targets = nearestEnemies(w.s.amount, 520);
      if (!targets.length) return false;
      w.targets = targets; w.burst = w.s.amount; w.burstT = 0;
    },
    shot(w, i) {
      const p = G.player;
      let dx, dy;
      if (w.evo) { const a = w.angle + i * TAU / w.s.amount; dx = Math.cos(a); dy = Math.sin(a); }
      else {
        let t = w.targets[i % w.targets.length];
        if (!t || t.dead) t = nearestEnemies(1, 600)[0];
        if (t) { dx = t.x - p.x; dy = t.y - p.y; } else { dx = p.faceX; dy = p.faceY; }
      }
      const l = Math.hypot(dx, dy) || 1, sp = 380 * w.s.speed;
      Weapons.spawnProj({ w, spr: 'button' + (w.evo ? i % 5 : randInt(0, 4)), x: p.x, y: p.y, vx: dx / l * sp, vy: dy / l * sp, r: 7 * w.s.area, scale: w.s.area, spin: 9,
        dmg: w.s.damage, pierce: w.s.pierce, life: w.s.duration });
    },
  },
  plaster: {
    burstGap: 0.09,
    fire(w) {
      const targets = nearestEnemies(w.s.amount, 480);
      if (!targets.length) return false;
      w.targets = targets; w.burst = w.s.amount; w.burstT = 0;
    },
    shot(w, i) {
      const p = G.player;
      let t = w.targets[i % w.targets.length];
      if (!t || t.dead) t = nearestEnemies(1, 520)[0];
      if (!t) return;
      const dx = t.x - p.x, dy = t.y - p.y, l = Math.hypot(dx, dy) || 1, sp = 330 * w.s.speed;
      Weapons.spawnProj({ w, spr: 'plaster', x: p.x, y: p.y, vx: dx / l * sp, vy: dy / l * sp, r: 7 * w.s.area, scale: w.s.area, spin: 10,
        dmg: w.s.damage, pierce: w.s.pierce, life: 1.6,
        onHit: e => { e.plaster = { t: w.s.duration, k: 0.5, dmg: w.s.damage * 0.5, w, rot: rand(-0.7, 0.7), freeze: !!w.evo && !e.def.boss && !e.def.elite }; } });
    },
  },
  wool: {
    burstGap: 0.12,
    fire(w) {
      const targets = nearestEnemies(w.s.amount, 460);
      if (!targets.length) return false;
      w.targets = targets; w.burst = w.s.amount; w.burstT = 0;
    },
    shot(w, i) {
      const p = G.player;
      let t = w.targets[i % w.targets.length];
      if (!t || t.dead) t = nearestEnemies(1, 500)[0];
      if (!t) return;
      const dx = t.x - p.x, dy = t.y - p.y, l = Math.hypot(dx, dy) || 1, sp = 340 * w.s.speed, c = i % WOOL_PAL.length;
      Weapons.spawnProj({ w, spr: 'wool' + c, x: p.x, y: p.y, vx: dx / l * sp, vy: dy / l * sp, r: 8 * w.s.area, scale: w.s.area, spin: 8,
        dmg: w.s.damage, pierce: w.s.pierce, life: 1.4, trail: [], trailCol: WOOL_PAL[c][0], hitDead: true,
        onHit(e) { // bounce on to the nearest frog it hasn't hit yet
          if (w.evo && !e.dead && !e.def.boss) { e.slowT = w.evo.tangle; e.slowK = 0.35; e.zz = false; } // Cat's Cradle: tangled up
          let best = null, bd = 230 * 230;
          G.grid.query(e.x, e.y, 230, o => {
            if (o === e || o.dead || this.hits.includes(o.id)) return false;
            const d = dist2(e.x, e.y, o.x, o.y); if (d < bd) { bd = d; best = o; }
            return false;
          });
          if (!best) { this.pierce = 1; return; } // nothing to bounce to: stop here
          const ex = best.x - e.x, ey = best.y - e.y, el = Math.hypot(ex, ey) || 1;
          this.vx = ex / el * sp; this.vy = ey / el * sp; this.x = e.x; this.y = e.y;
          this.life = Math.max(this.life, 0.9);
        } });
    },
  },
  knife: {
    burstGap: 0.07,
    fire(w) { w.burst = w.s.amount; w.burstT = 0; },
    shot(w, i) {
      const p = G.player, back = w.evo && i % 2 ? -1 : 1, fx = p.faceX * back, fy = p.faceY * back, off = rand(-10, 10), sp = 620 * w.s.speed;
      Weapons.spawnProj({ w, spr: 'carrot', x: p.x - fy * off, y: p.y + fx * off, vx: fx * sp, vy: fy * sp, r: 6 * w.s.area, scale: w.s.area,
        rot: Math.atan2(fy, fx), dmg: w.s.damage, pierce: w.s.pierce, life: 0.9 * w.s.duration });
    },
  },
  slash: {
    burstGap: 0.14,
    fire(w) { w.burst = w.s.amount; w.burstT = 0; w.side = G.player.faceX >= 0 ? 1 : -1; },
    shot(w, i) {
      const sleepy = w.evo && w.evo.sleep;
      const p = G.player, side = i % 2 ? -w.side : w.side;
      const len = 150 * w.s.area, h = 46 * w.s.area, y = p.y - Math.floor(i / 2) * 26;
      G.fx.push({ kind: 'slash', x: p.x + side * 6, y, w: len, h, side, t: 0, life: 0.2, duvet: !!w.evo });
      G.grid.query(p.x + side * len / 2, y, len / 2 + 50, e => {
        const dx = (e.x - p.x) * side;
        if (dx > -e.r && dx < len + e.r && Math.abs(e.y - y) < h / 2 + e.r) {
          Enemies.hit(e, w.s.damage, w, side, 0);
          if (sleepy && !e.dead && !e.def.boss) { e.slowT = sleepy; e.slowK = 0.12; e.zz = true; } // nods off
        }
        return false;
      });
    },
  },
  orbit: {
    fire(w) { w.activeT = w.evo ? 1e9 : w.s.duration; w.timer = w.s.duration; },
    tick(w, dt) {
      if (w.activeT <= 0) return;
      w.activeT -= dt;
      w.angle += 3.4 * w.s.speed * dt;
      const hitR = 11 * w.s.area;
      for (const o of orbitPositions(w)) {
        G.grid.query(o.x, o.y, hitR + 50, e => {
          const rr = hitR + e.r;
          if (dist2(o.x, o.y, e.x, e.y) > rr * rr || G.time - e.hitT[w.slot] < 0.45) return false;
          e.hitT[w.slot] = G.time;
          const dx = e.x - G.player.x, dy = e.y - G.player.y, l = Math.hypot(dx, dy) || 1;
          Enemies.hit(e, w.s.damage, w, dx / l, dy / l);
          return false;
        });
      }
    },
  },
  aura: {
    fire(w) {
      const n = areaDamage(G.player.x, G.player.y, auraRadius(w), w.s.damage, w, w.s.knockback);
      if (w.evo && n) { const p = G.player; p.hp = Math.min(p.maxHp, p.hp + Math.min(2, n * w.evo.lifesteal)); } // Group Hug
    },
  },
  axe: {
    burstGap: 0.1,
    fire(w) { w.burst = w.s.amount; w.burstT = 0; },
    shot(w, i) {
      const p = G.player, sp = w.s.speed;
      const dir = i % 2 ? -1 : 1;
      Weapons.spawnProj({ w, spr: 'plane', faceVel: true, x: p.x, y: p.y, vx: (dir * (40 + i * 30) + rand(-30, 30)) * sp, vy: -470 * sp, grav: 760 * sp * sp,
        r: 12 * w.s.area, scale: w.s.area, spin: 7 * dir, dmg: w.s.damage, pierce: w.s.pierce, life: 2.2 });
    },
  },
  storm: {
    fire(w) {
      const v = G.view, cand = G.enemies.filter(e => !e.dead && !e.ally && !e.ghostOut && Math.abs(e.x - G.player.x) < v.hw && Math.abs(e.y - G.player.y) < v.hh);
      if (!cand.length) return false;
      for (let i = 0; i < w.s.amount && cand.length; i++) {
        const e = cand.splice(Math.floor(Math.random() * cand.length), 1)[0];
        const r = 38 * w.s.area;
        G.fx.push({ kind: 'strike', x: e.x, y: e.y, r, sx: e.x + rand(-90, 90), sy: e.y - 260, t: 0, life: 0.5 });
        areaDamage(e.x, e.y, r, w.s.damage, w, 0);
      }
      Sfx.twinkle();
    },
  },
  love: { // Smitten: hearts at the nearest frogs that aren't smitten yet
    burstGap: 0.12,
    fire(w) {
      const t = nearestEnemies(12, 440).filter(e => !(e.charm > 0) && !e.straight);
      if (!t.length) return false;
      w.targets = t; w.burst = w.s.amount; w.burstT = 0;
    },
    shot(w, i) {
      const p = G.player, mode = loveMode();
      let t = w.targets[i % w.targets.length];
      if (!t || t.dead || t.charm > 0) t = nearestEnemies(12, 480).find(e => !(e.charm > 0) && !e.straight);
      if (!t) return;
      const sy = p.y - 8, dx = t.x - p.x, dy = t.y - sy, l = Math.hypot(dx, dy) || 1, sp = 300 * w.s.speed;
      const dazzle = mode === 'dazzle';
      Weapons.spawnProj({ w, spr: LOVE_SPR[mode], x: p.x, y: sy, vx: dx / l * sp, vy: dy / l * sp, r: 8 * w.s.area, scale: w.s.area,
        dmg: w.s.damage, pierce: w.s.pierce + (dazzle ? 2 : 0), life: 1.6, hitDead: dazzle, sparkle: dazzle,
        onHit(e) {
          charmFrog(e, w);
          if (mode === 'sleep') { // Sleepy Rosie: the heart bursts into a sleepy puff
            const r = 42 * w.s.area;
            G.fx.push({ kind: 'lullaby', x: e.x, y: e.y, r, t: 0, life: 0.5 });
            G.grid.query(e.x, e.y, r + 30, o => { if (o !== e && dist2(e.x, e.y, o.x, o.y) < (r + o.r * 0.5) ** 2) charmFrog(o, w); return false; });
            areaDamage(e.x, e.y, r, w.s.damage, w, 0);
          }
          if (!dazzle) return;
          let best = null, bd = 220 * 220; // Fancy Rosie: bounce on to the next frog that isn't smitten yet
          G.grid.query(e.x, e.y, 220, o => {
            if (o === e || o.dead || o.charm > 0 || o.straight || this.hits.includes(o.id)) return false;
            const d = dist2(e.x, e.y, o.x, o.y); if (d < bd) { bd = d; best = o; }
            return false;
          });
          if (!best) { this.pierce = 1; return; }
          const ex = best.x - e.x, ey = best.y - e.y, el = Math.hypot(ex, ey) || 1;
          this.vx = ex / el * sp; this.vy = ey / el * sp; this.x = e.x; this.y = e.y; this.life = Math.max(this.life, 0.9);
        } });
    },
  },
  moth: { // Spooked: moths flutter off towards the nearest frogs that aren't scared yet
    burstGap: 0.14,
    fire(w) {
      const t = nearestEnemies(12, 420).filter(e => !(e.spook > 0) && !e.straight);
      if (!t.length) return false;
      w.targets = t; w.burst = w.s.amount * (fearMode() === 'bleary' ? 2 : 1); w.burstT = 0; Sfx.flutter();
    },
    shot(w, i) {
      const p = G.player, mode = fearMode(), blind = mode === 'bleary', ring = mode === 'orbit';
      let t = blind ? null : w.targets[i % w.targets.length];
      if (!blind && (!t || t.dead || t.spook > 0)) t = nearestEnemies(12, 460).find(e => !(e.spook > 0) && !e.straight);
      if (!blind && !t) return;
      const sp = 300 * w.s.speed;
      // set off at a slant, then home in (Sleepy George can't see without his glasses: any old way, no homing)
      const a0 = blind ? rand(0, TAU) : Math.atan2(t.y - p.y, t.x - p.x) + rand(-0.9, 0.9);
      Weapons.spawnProj({ w, spr: 'moth', x: p.x, y: p.y - 10, vx: Math.cos(a0) * sp, vy: Math.sin(a0) * sp, r: 8 * w.s.area, scale: w.s.area,
        faceVel: true, flap: rand(0, 6), dmg: w.s.damage, pierce: w.s.pierce, life: ring ? 3.4 : blind ? 1.6 : 2, target: t, wob: rand(0, 6),
        circle: ring ? 1.4 : 0, ang: a0,
        update(q, dt) {
          if (q.circle > 0) { // Fancy George: the moths can't resist his fluffy jumper and circle him first
            q.circle -= dt; q.ang += 3.2 * dt;
            const R = 46 * w.s.area, cx = p.x + Math.cos(q.ang) * R, cy = p.y - 8 + Math.sin(q.ang) * R * 0.8;
            q.vx = -Math.sin(q.ang) * R * 3.2; q.vy = Math.cos(q.ang) * R * 2.56;
            q.x = cx - q.vx * dt; q.y = cy - q.vy * dt;
            if (q.circle <= 0) q.target = nearestEnemies(12, 460).find(e => !(e.spook > 0) && !e.straight);
            return;
          }
          if (!blind && (!q.target || q.target.dead)) q.target = nearestEnemies(1, 300)[0];
          const T = blind ? null : q.target; q.wob += dt * 9;
          let dx = Math.cos(q.wob) * 0.6, dy = Math.sin(q.wob * 1.3) * 0.6;
          if (blind) { dx += q.vx / sp * 2; dy += q.vy / sp * 2; } // keeps going roughly the way it set off
          if (T) { const tx = T.x - q.x, ty = T.y - q.y, l = Math.hypot(tx, ty) || 1; dx += tx / l * 2; dy += ty / l * 2; }
          const k = Math.min(1, dt * 6), l = Math.hypot(dx, dy) || 1;
          q.vx += (dx / l * sp - q.vx) * k; q.vy += (dy / l * sp - q.vy) * k;
        },
        onHit: e => spookFrog(e, w) });
    },
  },
  pool: {
    burstGap: 0.12,
    fire(w) { w.burst = w.s.amount; w.burstT = 0; },
    shot(w, i) {
      const p = G.player;
      const near = nearestEnemies(8, 280);
      let tx, ty;
      if (w.evo && i === 0) { tx = p.x + rand(-20, 20); ty = p.y + rand(-20, 20); } // Hot Tub: one lands right by her
      else if (near.length) { const e = pick(near); tx = e.x; ty = e.y; }
      else { const a = rand(0, TAU), d = rand(40, 160); tx = p.x + Math.cos(a) * d; ty = p.y + Math.sin(a) * d; }
      const T = 0.4;
      Weapons.spawnProj({ w, spr: 'bottle', x: p.x, y: p.y, vx: (tx - p.x) / T, vy: (ty - p.y) / T - 300 * T, grav: 600,
        spin: 12, life: T, noHit: true,
        onEnd: q => G.fx.push({ kind: 'pool', x: q.x, y: q.y, r: 42 * w.s.area, dmg: w.s.damage, w, tick: 0, t: 0, life: w.s.duration, seed: rand(0, 10), heal: w.evo ? w.evo.heal : 0 }) });
    },
  },

  // ---------- Friggle Fraggle's frog toys ----------
  tongue: { // licks everything in a line towards the nearest baddie
    burstGap: 0.13,
    fire(w) {
      const t = nearestEnemies(w.s.amount + 2, tongueReach(w) + 20);
      if (!t.length) return false;
      w.targets = t; w.burst = w.s.amount; w.burstT = 0;
    },
    shot(w, i) {
      const p = G.player, reach = tongueReach(w);
      let t = w.targets[i % w.targets.length];
      if (!t || t.dead) t = nearestEnemies(1, reach + 20)[0];
      if (!t) return;
      const sx = p.x, sy = p.y - 10, l0 = Math.hypot(t.x - sx, t.y - sy) || 1, dx = (t.x - sx) / l0, dy = (t.y - sy) / l0;
      const ex = sx + dx * reach, ey = sy + dy * reach, half = 10 * Math.sqrt(w.s.area);
      G.fx.push({ kind: 'tongue', x: sx, y: sy, ex, ey, t: 0, life: 0.24 });
      Sfx.lick();
      G.grid.query((sx + ex) / 2, (sy + ey) / 2, reach / 2 + 50, e => {
        if (e.ally || e.ghostOut || e.dead) return false;
        const along = (e.x - sx) * dx + (e.y - sy) * dy, off = Math.abs((e.x - sx) * dy - (e.y - sy) * dx);
        if (along < -e.r || along > reach + e.r || off > half + e.r) return false;
        const snack = e.flies > 0;
        Enemies.hit(e, w.s.damage * (e.soggy > 0 ? 1.5 : 1), w, dx, dy); // soggy: 50% harder
        if (snack && G.time - (w.snackT || -9) > 0.3) { // a fly-covered snack: heals him
          w.snackT = G.time; G.player.hp = Math.min(G.player.maxHp, G.player.hp + 2);
          G.fx.push({ kind: 'word', text: 'Yum!', col: '#9be15d', x: e.x, y: e.y - e.r - 4, t: 0, life: 0.6 });
        }
        return false;
      });
      if (w.evo) for (const g of G.gems) { // Chameleon Tongue: slurps up the gems along it
        const along = (g.x - sx) * dx + (g.y - sy) * dy;
        if (along > 0 && along < reach && Math.abs((g.x - sx) * dy - (g.y - sy) * dx) < 26) { g.fly = true; g.sp = Math.max(g.sp, 300); }
      }
    },
  },
  croak: { // a shockwave round him; soggy baddies are stunned (Bullfrog Bellow: everyone, and an echo)
    burstGap: 0.3,
    fire(w) {
      if (!nearestEnemies(1, croakRadius(w) + 30).length) return false;
      w.burst = w.s.amount + (w.evo ? 1 : 0); w.burstT = 0;
    },
    shot(w, i) {
      const p = G.player, r = croakRadius(w) * (i ? 0.85 : 1);
      G.fx.push({ kind: 'croak', x: p.x, y: p.y - 6, r, t: 0, life: 0.42, evo: !!w.evo });
      Sfx.croak(); shake = Math.max(shake, w.evo ? 3 : 1.5);
      G.grid.query(p.x, p.y, r + 50, e => {
        if (e.ally || e.ghostOut || e.dead) return false;
        const d2 = dist2(p.x, p.y, e.x, e.y), rr = r + e.r * 0.5;
        if (d2 > rr * rr) return false;
        const wet = e.soggy > 0, d = Math.sqrt(d2) || 1;
        Enemies.hit(e, w.s.damage, w, (e.x - p.x) / d, (e.y - p.y) / d);
        if (wet || w.evo) stunFrog(e, w.s.duration);
        return false;
      });
    },
  },
  rain: { // little rain clouds over the crowd: drizzle damage, and everything under them goes soggy
    burstGap: 0.18,
    fire(w) {
      const t = nearestEnemies(10, 340);
      if (!t.length) return false;
      w.targets = t; w.burst = w.s.amount; w.burstT = 0;
    },
    shot(w, i) {
      const p = G.player, t = w.targets[i % w.targets.length], ok = t && !t.dead;
      const x = ok ? t.x + rand(-20, 20) : p.x + rand(-140, 140), y = ok ? t.y + rand(-20, 20) : p.y + rand(-140, 140);
      // only so many clouds at once (storm clouds follow him, so they'd pile up overhead): the oldest drifts off
      const mine = G.fx.filter(f => f.kind === 'rain' && f.w === w && f.life - f.t > 0.4);
      if (mine.length >= (w.evo ? w.s.amount : w.s.amount * 2)) { const o = mine[0]; o.life = o.t + 0.4; }
      G.fx.push({ kind: 'rain', x, y, r: 50 * w.s.area, w, tick: 0.1, zapT: 0.6, t: 0, life: w.s.duration, seed: rand(0, 10),
        follow: w.evo ? { ox: x - p.x, oy: y - p.y } : null });
    },
  },
  flies: { // a swarm buzzes off to pester the nearest baddie that hasn't got flies yet
    burstGap: 0.15,
    fire(w) {
      const t = nearestEnemies(12, 400).filter(e => !(e.flies > 0) && !e.straight);
      if (!t.length) return false;
      w.targets = t; w.burst = w.s.amount; w.burstT = 0; Sfx.buzz();
    },
    shot(w, i) {
      const p = G.player;
      let t = w.targets[i % w.targets.length];
      if (!t || t.dead || t.flies > 0) t = nearestEnemies(12, 440).find(e => !(e.flies > 0) && !e.straight);
      if (!t) return;
      const sp = 250 * w.s.speed, a0 = Math.atan2(t.y - p.y, t.x - p.x) + rand(-0.8, 0.8);
      Weapons.spawnProj({ w, spr: 'fly', swarm: true, x: p.x, y: p.y - 10, vx: Math.cos(a0) * sp, vy: Math.sin(a0) * sp, r: 9 * w.s.area,
        dmg: w.s.damage, pierce: 1, life: 2.4, target: t,
        update(q, dt) {
          if (!q.target || q.target.dead || q.target.flies > 0) q.target = nearestEnemies(6, 320).find(e => !(e.flies > 0) && !e.straight) || q.target;
          const T = q.target; if (!T || T.dead) return;
          const tx = T.x - q.x, ty = T.y - q.y, l = Math.hypot(tx, ty) || 1, k = Math.min(1, dt * 5);
          q.vx += (tx / l * sp - q.vx) * k; q.vy += (ty / l * sp - q.vy) * k;
        },
        onHit: e => pester(e, w, w.s.duration) });
    },
  },
  tadpole: { // wriggly tadpoles home in on baddies, and swim straight through soggy ones
    burstGap: 0.08,
    fire(w) {
      if (!nearestEnemies(1, 440).length) return false;
      w.burst = w.s.amount; w.burstT = 0;
    },
    shot(w) { const p = G.player; launchTadpole(w, p.x, p.y, rand(0, TAU), 0); },
  },
  lily: { // lily pads left behind him: a nip, a bounce and soggy feet for anything that steps on one
    fire(w) {
      const p = G.player;
      for (let i = 0; i < w.s.amount; i++) {
        const a = rand(0, TAU), d = i ? rand(26, 46) * w.s.area : 0;
        G.fx.push({ kind: 'lily', x: p.x - p.faceX * 16 + Math.cos(a) * d, y: p.y + 8 - p.faceY * 16 + Math.sin(a) * d, r: 24 * w.s.area,
          w, dmg: w.s.damage, tick: 0.05, t: 0, life: w.s.duration, rot: rand(0, TAU), heal: w.evo ? w.evo.heal : 0 });
      }
    },
  },
  briefcase: { // flung out and back like a boomerang, hitting on the way out and again on the way back
    burstGap: 0.22,
    fire(w) {
      w.burst = w.s.amount; w.burstT = 0;
      const t = nearestEnemies(1, 420)[0], p = G.player;
      w.angle = t ? Math.atan2(t.y - p.y, t.x - p.x) : Math.atan2(p.faceY, p.faceX);
    },
    shot(w, i) {
      const p = G.player, a = w.angle + (i ? (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.7 : 0);
      const R = 200 * w.s.area, sp = 460 * w.s.speed;
      Weapons.spawnProj({ w, spr: 'briefcase', x: p.x, y: p.y - 6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 13 * w.s.area, scale: w.s.area,
        spin: 11, dmg: w.s.damage, pierce: 999, life: 4, ox: p.x, oy: p.y, back: false, paperT: 0,
        update(q, dt) {
          if (!q.back) {
            if (dist2(q.x, q.y, q.ox, q.oy) >= R * R) { q.back = true; q.hits = []; } // hits everything again on the way back
          } else {
            const pl = G.player, dx = pl.x - q.x, dy = pl.y - q.y, l = Math.hypot(dx, dy) || 1;
            q.vx = dx / l * sp; q.vy = dy / l * sp;
            if (l < 20) q.life = 0;
          }
          if (w.evo && (q.paperT -= dt) <= 0) { // Hostile Takeover: paperwork everywhere
            q.paperT = 0.11;
            Weapons.spawnProj({ w, spr: 'paper', x: q.x, y: q.y, vx: rand(-70, 70), vy: rand(-70, 70), spin: rand(-6, 6), r: 8,
              dmg: w.s.damage * 0.3, pierce: 1, life: 0.9 });
          }
        },
        onHit(e) { // a soggy baddie skids off twice as far
          if (e.soggy > 0 && !e.straight) { const k = e.def.kb ?? 1, l = Math.hypot(this.vx, this.vy) || 1; e.kx += this.vx / l * 260 * k * w.s.knockback; e.ky += this.vy / l * 260 * k * w.s.knockback; }
        } });
    },
  },
};

// ---------- the frog toys' helpers ----------
// Soggy (e.soggy seconds left): rained on or stepped on a lily pad. Drips, moves 15% slower, and the other frog toys love it.
const soak = (e, t) => { if (!e.dead && !e.def.shy) e.soggy = Math.max(e.soggy || 0, t); };
const stunFrog = (e, t) => { if (!e.dead && !e.def.boss && !e.def.shy) e.stunT = Math.max(e.stunT || 0, t); }; // dizzy stars, can't move
const tongueReach = w => 145 * w.s.area * (w.evo ? 1.5 : 1);
const croakRadius = w => 95 * w.s.area;
// Fly Swarm: a pestered baddie (e.flies seconds left) is nibbled every half second and moves 20% slower
function pester(e, w, t) {
  if (e.dead || e.def.shy) return;
  if (!(e.flies > 0)) e.fliesK = 0.25;
  e.flies = Math.max(e.flies || 0, t); e.fliesW = w;
}
// ...and when it falls, the flies move on to the nearest baddie that hasn't got any (Plague of Flies: two of them)
function fliesMoveOn(e) {
  const w = e.fliesW, left = e.flies; e.flies = 0;
  if (!w || !(left > 0) || !G.weapons.includes(w)) return;
  const near = [];
  G.grid.query(e.x, e.y, 180, o => { if (o !== e && !o.dead && !o.ally && !o.straight && !(o.flies > 0) && !o.def.shy) near.push(o); return false; });
  near.sort((a, b) => dist2(e.x, e.y, a.x, a.y) - dist2(e.x, e.y, b.x, b.y));
  for (const o of near.slice(0, w.evo ? 2 : 1)) {
    const dx = o.x - e.x, dy = o.y - e.y, l = Math.hypot(dx, dy) || 1, T = Math.min(0.6, l / 300);
    Weapons.spawnProj({ w, spr: 'fly', swarm: true, x: e.x, y: e.y - 8, vx: dx / T, vy: dy / T, r: 6, life: T, noHit: true,
      onEnd: () => pester(o, w, Math.max(2, left)) });
  }
}
function launchTadpole(w, x, y, a0, gen) {
  const sp = 270 * w.s.speed;
  Weapons.spawnProj({ w, spr: 'tadpole', x, y, vx: Math.cos(a0) * sp, vy: Math.sin(a0) * sp, r: 7 * w.s.area, scale: w.s.area * (gen ? 0.7 : 1),
    faceVel: true, wig: rand(0, 6), dmg: w.s.damage * (gen ? 0.6 : 1), pierce: w.s.pierce, life: w.s.duration * (gen ? 0.6 : 1), target: null,
    update(q, dt) {
      if (!q.target || q.target.dead) q.target = nearestEnemies(1, 380)[0];
      q.wig += dt * 13;
      let dx = -q.vy / sp * Math.sin(q.wig) * 0.7, dy = q.vx / sp * Math.sin(q.wig) * 0.7; // wiggle side to side
      const T = q.target;
      if (T) { const tx = T.x - q.x, ty = T.y - q.y, l = Math.hypot(tx, ty) || 1; dx += tx / l * 2; dy += ty / l * 2; }
      else { dx += q.vx / sp * 2; dy += q.vy / sp * 2; }
      const k = Math.min(1, dt * 5), l = Math.hypot(dx, dy) || 1;
      q.vx += (dx / l * sp - q.vx) * k; q.vy += (dy / l * sp - q.vy) * k;
    },
    onHit(e) {
      if (e.soggy > 0) { this.pierce++; this.target = null; } // swims straight through a soggy baddie
      if (w.evo && !gen) for (let k = 0; k < 2; k++) launchTadpole(w, e.x, e.y, rand(0, TAU), 1); // Frogspawn: hatches two more
    } });
}
