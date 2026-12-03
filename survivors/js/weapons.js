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
      p.vy += p.grav * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.rot += p.spin * dt;
      p.life -= dt;
      if (p.life <= 0) { p.dead = true; if (p.onEnd) p.onEnd(p); continue; }
      if (p.noHit) continue;
      G.grid.query(p.x, p.y, p.r + 50, e => {
        const rr = p.r + e.r;
        if (dist2(p.x, p.y, e.x, e.y) > rr * rr || p.hits.includes(e.id)) return false;
        p.hits.push(e.id);
        const sp = Math.hypot(p.vx, p.vy) || 1;
        Enemies.hit(e, p.dmg, p.w, p.vx / sp, p.vy / sp);
        if (--p.pierce <= 0) { p.dead = true; return true; }
        return false;
      });
    }
    G.projs = projs.filter(p => !p.dead);
  },
  // ---------- effects / damage zones ----------
  updateFx(dt) {
    for (const f of G.fx) {
      f.t += dt;
      if (f.kind === 'pool') {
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
    for (const f of G.fx) {
      if (f.kind !== 'pool') continue;
      const fade = Math.min(1, (f.life - f.t) / 0.4, f.t / 0.15);
      ctx.globalAlpha = 0.55 * fade;
      ctx.fillStyle = '#7bdc5a';
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.92 + 0.08 * Math.sin(f.t * 8)), 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.8 * fade; ctx.strokeStyle = '#c8ff9a'; ctx.lineWidth = 2; ctx.stroke();
      ctx.globalAlpha = 1;
    }
    for (const w of G.weapons) if (w.id === 'aura') {
      const r = auraRadius(w), pulse = 1 + Math.sin(G.time * 5) * 0.03;
      ctx.fillStyle = 'rgba(170,255,140,0.13)';
      ctx.strokeStyle = 'rgba(200,255,170,0.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(G.player.x, G.player.y, r * pulse, 0, TAU); ctx.fill(); ctx.stroke();
    }
  },
  drawAir(ctx) {
    for (const p of G.projs) {
      const spr = Sprites.proj[p.spr];
      const sz = spr.size * (p.scale || 1);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.drawImage(spr, -sz / 2, -sz / 2, sz, sz);
      ctx.restore();
    }
    for (const w of G.weapons) if (w.id === 'orbit' && w.activeT > 0) {
      const spr = Sprites.proj.stone, sz = spr.size * w.s.area;
      for (const o of orbitPositions(w)) ctx.drawImage(spr, o.x - sz / 2, o.y - sz / 2, sz, sz);
    }
    for (const f of G.fx) {
      const k = f.t / f.life;
      if (f.kind === 'slash') {
        ctx.save(); ctx.translate(f.x, f.y); ctx.scale(f.side, 1);
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.ellipse(f.w * 0.5, 0, f.w * 0.5, f.h * 0.5, 0, Math.PI * 1.05, Math.PI * 1.95 + k * 0.6);
        ctx.ellipse(f.w * 0.5, f.h * 0.15, f.w * 0.45, f.h * 0.25, 0, Math.PI * 1.95 + k * 0.6, Math.PI * 1.05, true);
        ctx.fill();
        ctx.restore(); ctx.globalAlpha = 1;
      } else if (f.kind === 'strike') {
        ctx.globalAlpha = 1 - k;
        ctx.strokeStyle = '#e8f6ff'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(f.pts[0], f.pts[1]);
        for (let i = 2; i < f.pts.length; i += 2) ctx.lineTo(f.pts[i], f.pts[i + 1]);
        ctx.stroke();
        ctx.fillStyle = 'rgba(160,210,255,.5)';
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.6 + k * 0.6), 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
      } else if (f.kind === 'boom') {
        ctx.globalAlpha = (1 - k) * 0.6; ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * k, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      }
    }
  },
};

// Damage everything within radius r of (x, y). kb: knockback strength (pushes away from the centre).
function areaDamage(x, y, r, dmg, w, kb) {
  G.grid.query(x, y, r + 50, e => {
    const rr = r + e.r * 0.5;
    const d2 = dist2(x, y, e.x, e.y);
    if (d2 > rr * rr) return false;
    const d = Math.sqrt(d2) || 1;
    Enemies.hit(e, dmg, w, (e.x - x) / d, (e.y - y) / d, kb);
    return false;
  });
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
function nearestEnemies(n, range) {
  const p = G.player, r2 = range * range, list = [];
  for (const e of G.enemies) {
    if (e.dead) continue;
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
      const targets = nearestEnemies(w.s.amount, 520);
      if (!targets.length) return false;
      w.targets = targets; w.burst = w.s.amount; w.burstT = 0;
    },
    shot(w, i) {
      const p = G.player;
      let t = w.targets[i % w.targets.length];
      if (!t || t.dead) t = nearestEnemies(1, 600)[0];
      let dx, dy;
      if (t) { dx = t.x - p.x; dy = t.y - p.y; } else { dx = p.faceX; dy = p.faceY; }
      const l = Math.hypot(dx, dy) || 1, sp = 380 * w.s.speed;
      Weapons.spawnProj({ w, spr: 'bolt', x: p.x, y: p.y, vx: dx / l * sp, vy: dy / l * sp, r: 7 * w.s.area, scale: w.s.area,
        dmg: w.s.damage, pierce: w.s.pierce, life: w.s.duration });
    },
  },
  knife: {
    burstGap: 0.07,
    fire(w) { w.burst = w.s.amount; w.burstT = 0; },
    shot(w) {
      const p = G.player, fx = p.faceX, fy = p.faceY, off = rand(-10, 10), sp = 620 * w.s.speed;
      Weapons.spawnProj({ w, spr: 'knife', x: p.x - fy * off, y: p.y + fx * off, vx: fx * sp, vy: fy * sp, r: 6 * w.s.area, scale: w.s.area,
        rot: Math.atan2(fy, fx), dmg: w.s.damage, pierce: w.s.pierce, life: 0.9 * w.s.duration });
    },
  },
  slash: {
    burstGap: 0.14,
    fire(w) { w.burst = w.s.amount; w.burstT = 0; w.side = G.player.faceX >= 0 ? 1 : -1; },
    shot(w, i) {
      const p = G.player, side = i % 2 ? -w.side : w.side;
      const len = 150 * w.s.area, h = 46 * w.s.area, y = p.y - Math.floor(i / 2) * 26;
      G.fx.push({ kind: 'slash', x: p.x + side * 6, y, w: len, h, side, t: 0, life: 0.2 });
      G.grid.query(p.x + side * len / 2, y, len / 2 + 50, e => {
        const dx = (e.x - p.x) * side;
        if (dx > -e.r && dx < len + e.r && Math.abs(e.y - y) < h / 2 + e.r) Enemies.hit(e, w.s.damage, w, side, 0);
        return false;
      });
    },
  },
  orbit: {
    fire(w) { w.activeT = w.s.duration; w.timer = w.s.duration; },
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
      areaDamage(G.player.x, G.player.y, auraRadius(w), w.s.damage, w, w.s.knockback);
    },
  },
  axe: {
    burstGap: 0.1,
    fire(w) { w.burst = w.s.amount; w.burstT = 0; },
    shot(w, i) {
      const p = G.player, sp = w.s.speed;
      const dir = i % 2 ? -1 : 1;
      Weapons.spawnProj({ w, spr: 'axe', x: p.x, y: p.y, vx: (dir * (40 + i * 30) + rand(-30, 30)) * sp, vy: -470 * sp, grav: 760 * sp * sp,
        r: 12 * w.s.area, scale: w.s.area, spin: 10 * dir, dmg: w.s.damage, pierce: w.s.pierce, life: 2.2 });
    },
  },
  storm: {
    fire(w) {
      const v = G.view, cand = G.enemies.filter(e => !e.dead && Math.abs(e.x - G.player.x) < v.hw && Math.abs(e.y - G.player.y) < v.hh);
      if (!cand.length) return false;
      for (let i = 0; i < w.s.amount && cand.length; i++) {
        const e = cand.splice(Math.floor(Math.random() * cand.length), 1)[0];
        const r = 38 * w.s.area, pts = [];
        let x = e.x + rand(-30, 30), y = e.y - v.hh - 40;
        const steps = 7;
        for (let s = 0; s <= steps; s++) { pts.push(x, y); x = e.x + (s < steps - 1 ? rand(-22, 22) : 0); y += (e.y - y) / (steps - s); }
        pts.push(e.x, e.y);
        G.fx.push({ kind: 'strike', x: e.x, y: e.y, r, pts, t: 0, life: 0.22 });
        areaDamage(e.x, e.y, r, w.s.damage, w, 0);
      }
      Sfx.zap();
    },
  },
  pool: {
    burstGap: 0.12,
    fire(w) { w.burst = w.s.amount; w.burstT = 0; },
    shot(w) {
      const p = G.player;
      const near = nearestEnemies(8, 280);
      let tx, ty;
      if (near.length) { const e = pick(near); tx = e.x; ty = e.y; }
      else { const a = rand(0, TAU), d = rand(40, 160); tx = p.x + Math.cos(a) * d; ty = p.y + Math.sin(a) * d; }
      const T = 0.4;
      Weapons.spawnProj({ w, spr: 'flask', x: p.x, y: p.y, vx: (tx - p.x) / T, vy: (ty - p.y) / T - 300 * T, grav: 600,
        spin: 12, life: T, noHit: true,
        onEnd: q => G.fx.push({ kind: 'pool', x: q.x, y: q.y, r: 42 * w.s.area, dmg: w.s.damage, w, tick: 0, t: 0, life: w.s.duration }) });
    },
  },
};
