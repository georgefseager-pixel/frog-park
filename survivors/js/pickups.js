'use strict';
// Experience gems and floor pickups (heal, magnet, bomb, treasure chest).

const Pickups = {
  gem(x, y, v) {
    if (G.gems.length >= 350) { // too many on the floor: fold the value into an existing gem
      G.gems[Math.floor(Math.random() * G.gems.length)].v += v;
      return;
    }
    G.gems.push({ x: x + rand(-4, 4), y: y + rand(-4, 4), v, fly: false, sp: 0 });
  },
  drop(kind, x, y) { const it = { kind, x, y, t: Math.random() * 5, fly: false, sp: 0 }; World.push(it, 0, 16); G.items.push(it); }, // never inside a solid thing
  // Shiny buttons (the currency kept between runs). Too many on the floor: add to one that's already there.
  button(x, y, v) {
    const lying = G.items.filter(it => it.kind === 'button' && !it.fly);
    if (lying.length >= 120) { lying[Math.floor(Math.random() * lying.length)].v += v; return; }
    G.items.push({ kind: 'button', x: x + rand(-6, 6), y: y + rand(-6, 6), v, t: Math.random() * 5, fly: false, sp: 0 });
  },

  update(dt) {
    const p = G.player, mag = 60 * G.stats.magnet, mag2 = mag * mag, grab = p.r + 6;
    for (const g of G.gems) {
      const d2 = dist2(g.x, g.y, p.x, p.y);
      if (!g.fly && d2 < mag2) { g.fly = true; g.sp = -110; }
      if (!g.fly) continue;
      g.sp += 1500 * dt;
      const d = Math.sqrt(d2) || 1, step = Math.min(g.sp * dt, d);
      g.x += (p.x - g.x) / d * step; g.y += (p.y - g.y) / d * step;
      if (d < grab) { g.dead = true; Game.addXp(g.v); Sfx.gem(); }
    }
    G.gems = G.gems.filter(g => !g.dead);

    for (const it of G.items) {
      it.t += dt;
      const d2 = dist2(it.x, it.y, p.x, p.y);
      if (!it.fly && it.kind !== 'chest' && d2 < mag2) { it.fly = true; it.sp = -80; }
      if (it.fly) {
        it.sp += 1200 * dt;
        const d = Math.sqrt(d2) || 1, step = Math.min(it.sp * dt, d);
        it.x += (p.x - it.x) / d * step; it.y += (p.y - it.y) / d * step;
      }
      if (d2 < (p.r + 16) * (p.r + 16)) { it.dead = true; this.collect(it); }
    }
    G.items = G.items.filter(it => !it.dead);
  },

  collect(it) {
    const p = G.player;
    if (it.kind === 'heal') { p.hp = Math.min(p.maxHp, p.hp + 30); Sfx.pick(); FX.puff(p.x, p.y, '#ff4d6d', 10); G.run.hearts++; }
    else if (it.kind === 'button') { Game.earn(it.v); Sfx.coin(); }
    else if (it.kind === 'magnet') { for (const g of G.gems) { g.fly = true; g.sp = Math.max(g.sp, 200); } Sfx.pick(); }
    else if (it.kind === 'bomb') {
      const v = G.view;
      for (const e of G.enemies) {
        if (e.dead || Math.abs(e.x - p.x) > v.hw || Math.abs(e.y - p.y) > v.hh) continue;
        if (e.def.boss || e.def.elite) Enemies.hit(e, 300, null, 0, 0, 0); else Enemies.kill(e);
      }
      G.eprojs = [];
      G.fx.push({ kind: 'boom', x: p.x, y: p.y, r: Math.hypot(v.hw, v.hh), t: 0, life: 0.5 });
      UI.flash(); Sfx.boom();
    } else if (it.kind === 'chest') Game.openChest();
  },

  draw(ctx) {
    const v = G.view, p = G.player;
    for (const g of G.gems) {
      if (Math.abs(g.x - p.x) > v.hw + 20 || Math.abs(g.y - p.y) > v.hh + 20) continue;
      const spr = Sprites.gem[g.v < 5 ? 0 : g.v < 25 ? 1 : 2], s = spr.size * (g.v >= 25 ? 1.3 : 1);
      ctx.drawImage(spr, g.x - s / 2, g.y - s / 2, s, s);
    }
    for (const it of G.items) {
      if (Math.abs(it.x - p.x) > v.hw + 30 || Math.abs(it.y - p.y) > v.hh + 30) continue;
      const spr = it.kind === 'button' && it.v >= 5 ? Sprites.pickup.bigButton : Sprites.pickup[it.kind], s = spr.size, bob = Math.sin(it.t * 4) * 3;
      if (it.kind === 'chest') {
        ctx.fillStyle = `rgba(255,209,102,${0.25 + 0.15 * Math.sin(it.t * 5)})`;
        ctx.beginPath(); ctx.arc(it.x, it.y, 26, 0, TAU); ctx.fill();
      }
      ctx.drawImage(spr, it.x - s / 2, it.y - s / 2 + bob, s, s);
    }
  },
  // At night (the Graveyard) everything on the floor glows, so it isn't lost in the dark: a soft halo,
  // then the pickup again on top of the darkness at full brightness
  drawGlow(ctx) {
    const v = G.view, p = G.player;
    if (!this.halos) {
      const halo = rgb => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
        const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${rgb},.9)`); gr.addColorStop(0.35, `rgba(${rgb},.35)`); gr.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; };
      this.halos = { gem: [halo('90,169,255'), halo('95,211,107'), halo('255,90,106')], heal: halo('255,110,140'), magnet: halo('255,120,120'),
        bomb: halo('255,200,120'), button: halo('255,214,102'), chest: halo('255,209,102') };
    }
    const pulse = 0.85 + 0.15 * Math.sin(G.time * 4);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * pulse;
    for (const g of G.gems) {
      if (Math.abs(g.x - p.x) > v.hw + 20 || Math.abs(g.y - p.y) > v.hh + 20) continue;
      const tier = g.v < 5 ? 0 : g.v < 25 ? 1 : 2, s = 30 + tier * 8;
      ctx.drawImage(this.halos.gem[tier], g.x - s / 2, g.y - s / 2, s, s);
    }
    for (const it of G.items) {
      if (Math.abs(it.x - p.x) > v.hw + 30 || Math.abs(it.y - p.y) > v.hh + 30) continue;
      const h = this.halos[it.kind] || this.halos.button, s = it.kind === 'chest' ? 90 : 60;
      ctx.drawImage(h, it.x - s / 2, it.y - s / 2, s, s);
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    this.draw(ctx);
  },
};
