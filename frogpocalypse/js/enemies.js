'use strict';
const SPIN_SHOTS = ['mint', 'snowball', 'bauble', 'card']; // round things thrown at you tumble as they fly; the rest point the way they're going
// Enemies: spawning (waves + events), chasing, crowding, taking damage and dying.
// Also the small visual effects they make (damage numbers, death puffs).

let nextEnemyId = 1;
const RAINBOW = ['#e2463f', '#f39a2b', '#f6d743', '#55b85a', '#3d8fe0', '#8d5bd1'];

const Enemies = {
  spawn(type, x, y, extra) {
    const d = ENEMIES[type];
    const t = G.time / 60;
    let hp = d.hp * (1 + t * 0.3);
    if (d.elite || d.boss) hp = d.hp * (1 + G.time / 600) * (1 + G.level * 0.03);
    if (G.grumpy) hp *= GRUMPY.hp;
    const H = G.stage.hard; // the Graveyard and Christmas Eve: tougher frogs that hit harder
    if (H) hp *= H.hp;
    if (x === undefined) { const p = edgePoint(d.r); x = p.x; y = p.y; }
    const e = {
      id: nextEnemyId++, def: d, type, x, y, r: d.r, hp, maxHp: hp,
      speed: d.speed * rand(0.92, 1.08) * (G.grumpy ? GRUMPY.speed : 1), dmg: d.dmg * (G.grumpy ? GRUMPY.dmg : 1) * (H ? H.dmg : 1), kx: 0, ky: 0, flash: 0, dead: false,
      face: 1, phase: Math.random() * TAU, hitT: new Float32Array(MAX_WEAPONS).fill(-99),
      straight: null, life: 0, bossT: 4, charge: 0, cdx: 0, cdy: 0, napT: rand(2, 6), nap: 0,
    };
    if (d.ghost) e.ghostT = rand(1.5, 4);
    if (extra) Object.assign(e, extra);
    G.enemies.push(e);
    return e;
  },

  hit(e, dmg, w, nx, ny, kbOverride) {
    if (e.dead || (e.ally && w) || e.ghostOut) return; // Rosie's toys never hurt a frog that's on her side; faded-out ghosts can't be touched
    if (e.def.shy) { e.seen = true; if (e.shy === 'idle') { e.shy = 'run'; e.shyT = 2.6; } } // startled (but too puffed out to run while panting)
    dmg *= rand(0.9, 1.1);
    if (e.def.armor) dmg *= 1 - e.def.armor; // Shelly's shell, Jammy's jar, Sponge's sponginess
    if (e.charm > 0 && e.charmMode === 'sleep') dmg *= 1.5; // Sleepy Rosie's frogs are fast asleep and can't dodge
    e.hp -= dmg; e.flash = 0.1;
    if (w) w.dmgDone += dmg;
    const kb = (kbOverride !== undefined ? kbOverride : (w ? w.s.knockback : 1)) * (e.def.kb !== undefined ? e.def.kb : 1);
    if (kb > 0 && !e.straight) { e.kx += nx * 260 * kb; e.ky += ny * 260 * kb; }
    FX.number(e.x, e.y - e.r, dmg);
    Sfx.hit();
    if (e.hp <= 0) this.kill(e);
  },

  kill(e, silent) {
    if (e.def.revive && !e.revived && !silent && !e.straight) { // Skelefrog / Zombiggle: falls in a heap, then gets back up
      e.revived = true; e.down = e.def.reviveT; e.maxHp *= e.def.revive; e.hp = e.maxHp;
      e.charge = 0; e.kx = e.ky = 0;
      if (e.charm > 0) uncharmFrog(e);
      e.spook = 0;
      FX.puff(e.x, e.y, e.def.color, e.def.boss ? 18 : 4); Sfx.rattle();
      if (e.def.reviveText) { UI.banner(e.def.reviveText); Sfx.warn(); }
      return;
    }
    e.dead = true;
    if (e.flies > 0) { if (silent) e.flies = 0; else fliesMoveOn(e); } // the flies move on to the next baddie
    if (e.charm > 0) { if (e.charmMode === 'spirit' && !silent) loveSpirit(e); e.charm = 0; e.ally = false; }
    if (silent) return;
    G.kills++;
    const book = e.def.book || e.type; // Little Bubbles count towards Bubbles' page
    G.run.killsBy[book] = (G.run.killsBy[book] || 0) + 1;
    if (Save.spot(book)) { // a frog we've never beaten before: into the Frog Book it goes
      G.run.spotted.push(book);
      UI.spotted(book, Game.earn(BESTIARY_FIND_BONUS));
    }
    if (e.def.split) { // Bubbles pops into two smaller Bubbles; a Pressie bursts open and elves jump out
      const n = e.def.splitN || 2;
      for (let i = 0; i < n; i++) {
        if (G.enemies.length >= MAX_ENEMIES) break;
        const a = n === 2 ? (i ? 0 : Math.PI) : i / n * TAU + rand(-0.3, 0.3), cx = Math.cos(a), cy = Math.sin(a);
        Enemies.spawn(e.def.split, e.x + cx * 10, e.y + cy * 6 + rand(-4, 4), { kx: cx * 160, ky: cy * 100 + rand(-30, 30) });
      }
      if (e.def.splitText && !silent && Math.abs(e.x - G.player.x) < G.view.hw && Math.abs(e.y - G.player.y) < G.view.hh && (G.time - (this.splitSaid || -9)) > 6) {
        this.splitSaid = G.time; G.fx.push({ kind: 'word', text: e.def.splitText, col: '#ffd166', x: e.x, y: e.y - e.r, t: 0, life: 0.9 });
      }
    }
    Pickups.gem(e.x, e.y, e.def.xp);
    if (e.def.shy) { // Gecko: a shower of shiny buttons
      const n = 12;
      for (let i = 0; i < n; i++) { const a = i / n * TAU + rand(-0.2, 0.2), r = rand(18, 46); Pickups.button(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, Math.round(GECKO.buttons / n)); }
      UI.banner('You caught Gecko! Buttons everywhere!'); Sfx.chest();
    } else if (e.def.elite || e.def.boss) {
      Pickups.drop('chest', e.x, e.y);
      Pickups.button(e.x, e.y + 16, e.def.boss ? 30 : 5);
      if (e.def.boss) { Pickups.gem(e.x + 20, e.y, 50); Pickups.drop('heal', e.x - 20, e.y); G.run.beat[e.type] = true; }
    } else {
      const r = Math.random();
      if (r < 0.006) Pickups.drop('heal', e.x, e.y);
      else if (r < 0.008) Pickups.drop('magnet', e.x, e.y);
      else if (r < 0.0095) Pickups.drop('bomb', e.x, e.y);
      else if (r < 0.03) Pickups.button(e.x, e.y, 1); // a shiny button
    }
    FX.puff(e.x, e.y, e.def.color, e.def.boss ? 30 : e.def.elite ? 16 : 5);
    Sfx.kill();
  },

  update(dt) {
    const p = G.player, v = G.view;
    const farR = Math.max(v.hw, v.hh) * 1.8 + 120;
    const decay = Math.exp(-9 * dt);
    if (loveMode() === 'line') { // Miss Rosie's line: each smitten frog follows the one charmed before it
      let prev = null;
      for (const e of G.enemies.filter(e => e.charm > 0 && !e.dead).sort((a, b) => a.charmT0 - b.charmT0)) { e.lead = prev; prev = e; }
    }
    for (const e of G.enemies) {
      if (e.dead) continue;
      if (e.flash > 0) e.flash -= dt;
      if (e.plaster) { // a stuck-on plaster keeps stinging
        const pl = e.plaster;
        pl.t -= dt;
        if ((pl.k -= dt) <= 0) { pl.k += 0.5; Enemies.hit(e, pl.dmg, pl.w, 0, 0, 0); }
        if (pl.t <= 0) e.plaster = null;
        if (e.dead) continue;
      }
      if (e.soggy > 0) e.soggy -= dt; // rained on / stepped on a lily pad (Friggle Fraggle's frog toys)
      if (e.flies > 0) { // Fly Swarm: nibbled every half second (Plague of Flies: twice as often)
        e.flies -= dt;
        if ((e.fliesK -= dt) <= 0) { e.fliesK += e.fliesW.evo ? 0.25 : 0.5; Enemies.hit(e, e.fliesW.s.damage, e.fliesW, 0, 0, 0); }
        if (e.dead) continue;
      }
      const ox = e.x, oy = e.y; // to replay this frame's movement past any furniture
      if (e.def.ghost) { // Boogle fades out for a moment now and then
        if ((e.ghostT -= dt) <= 0) {
          e.ghostOut = !e.ghostOut; e.ghostT = e.ghostOut ? rand(1.2, 1.8) : rand(2.5, 4.5);
          FX.puff(e.x, e.y - 14, '#e4f1ff', 4); // a wisp of mist as he slips away (and back)
        }
        e.ghostA = (e.ghostA ?? 0.85) + ((e.ghostOut ? 0.2 : 0.85) - (e.ghostA ?? 0.85)) * Math.min(1, dt * 7); // fades, never snaps
      }
      if (e.down > 0) { // in a heap on the floor, pulling itself back together
        e.x += e.kx * dt; e.y += e.ky * dt; e.kx *= decay; e.ky *= decay;
        if ((e.down -= dt) <= 0) { e.down = 0; FX.puff(e.x, e.y, e.def.color, 3); }
        continue;
      }
      if (e.def.shy) { this.shy(e, dt, p, decay, farR); if (!e.dead) this.unstick(e, ox, oy, p); continue; }
      if (e.straight) { // swarm members fly straight across and leave
        e.x += e.straight.vx * dt; e.y += e.straight.vy * dt;
        e.life -= dt;
        if (e.life <= 0) { this.kill(e, true); continue; }
      } else if (e.charm > 0) {
        this.charmed(e, dt, p, decay);
        if (e.dead) continue;
      } else if (e.spook > 0) {
        this.spooked(e, dt, p, decay);
        if (e.dead) continue;
      } else {
        let dx = p.x - e.x, dy = p.y - e.y;
        const d = Math.hypot(dx, dy) || 1;
        dx /= d; dy /= d;
        let sp = e.speed;
        if (e.slowT > 0) { e.slowT -= dt; sp *= e.slowK; }  // asleep (Duvet Day) or tangled (Cat's Cradle)
        if (e.plaster && e.plaster.freeze) sp = 0;          // Plaster Cast
        if (e.soggy > 0) sp *= 0.85;                        // soggy fur
        if (e.flies > 0) sp *= 0.8;                         // swatting at flies
        if (e.stunT > 0) { e.stunT -= dt; sp = 0; }         // Big Croak: dizzy
        if (e.def.skid) sp *= 0.3 + 1.5 * Math.max(0, Math.sin(G.time * 2.6 + e.phase)); // Duckle zooms across the wet floor in spurts
        if (e.def.wobble) { const s = Math.sin(G.time * 6 + e.phase) * 0.6; const ox = -dy * s, oy = dx * s; dx += ox; dy += oy; }
        if (e.def.spit && !e.def.boss && d < e.def.spit.range && (e.spits || 0) < 4) { // Mermiggle keeps her distance for a few spits, then closes in
          if (d < e.def.spit.keep) { dx = -dx; dy = -dy; }
          else if (d < e.def.spit.keep + 50) { const s = Math.sin(e.phase) > 0 ? 1 : -1; const ox = -dy * s, oy = dx * s; dx = ox; dy = oy; sp *= 0.6; }
        }
        if (e.def.spit) this.spit(e, dt, d);
        if (e.def.boss) {
          sp = this.bossMove(e, dt, dx, dy);
          if (e.def.boss === 'march' && e.charge <= 0) { // Rhubarb marches in straight lines
            if (Math.abs(p.x - e.x) > Math.abs(p.y - e.y)) { dx = Math.sign(p.x - e.x); dy = 0; } else { dx = 0; dy = Math.sign(p.y - e.y); }
          }
          if (e.def.boss === 'yell') { // Rae: stops, winds up, then RAE! (hurts the player if they're close)
            const R = e.def.roar;
            if (e.wind > 0) {
              sp = 0; e.wind -= dt; e.bossT = Math.max(e.bossT, 1); // no charging mid-breath
              if (e.wind <= 0) {
                e.roarT = rand(R.every[0], R.every[1]);
                G.fx.push({ kind: 'roar', x: e.x, y: e.y - e.r * 0.5, r: R.r, t: 0, life: 0.6 });
                Sfx.yell(1.0, 4); shake = Math.max(shake, 9);
                if (dist2(e.x, e.y, p.x, p.y) < R.r * R.r) Game.hurtPlayer(R.dmg);
              }
            } else if ((e.roarT = (e.roarT ?? 4) - dt) <= 0 && e.charge <= 0 && d < 520) { e.wind = R.wind; e.windMax = R.wind; }
          }
          if (e.def.boss === 'summon' && (e.callT = (e.callT ?? 4) - dt) <= 0) { // calls in backup (Friggle Fraggle's office staff, the Queen's bees...)
            e.callT = rand(6, 8);
            const who = e.summon || e.def.summon || 'tiggle';
            for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; Enemies.spawn(who, e.x + Math.cos(a) * 70, e.y + Math.sin(a) * 70); }
            UI.banner(e.def.summonText || e.def.name + ' calls for help!');
          }
        }
        if (e.def.sleepy) { // Tilly stops for a drowsy moment now and then
          if (e.nap > 0) { e.nap -= dt; sp = 0; }
          else if ((e.napT -= dt) <= 0) { e.nap = rand(0.8, 1.4); e.napT = rand(3, 6); }
        }
        if (e.charge > 0) { e.x += e.cdx * dt; e.y += e.cdy * dt; }
        else { e.x += dx * sp * dt; e.y += dy * sp * dt; }
        e.x += e.kx * dt; e.y += e.ky * dt;
        e.kx *= decay; e.ky *= decay;
        // anything that falls far behind gets moved back to the edge of the screen
        if (d > farR) { const q = edgePoint(e.r); e.x = q.x; e.y = q.y; }
      }
      if (!(e.charm > 0) && !(e.spook > 0)) e.face = p.x < e.x ? -1 : 1;
      // keep the crowd from stacking on one spot
      let n = 0;
      G.grid.query(e.x, e.y, e.r * 2, o => {
        if (o === e) return false;
        const mx = e.x - o.x, my = e.y - o.y, min = (e.r + o.r) * 0.85, d2 = mx * mx + my * my;
        if (d2 >= min * min) return false;
        const dd = Math.sqrt(d2) || 0.01, push = (min - dd) / dd * (o.r / (e.r + o.r)) * (e.def.boss ? 0.1 : 0.6);
        e.x += mx * push; e.y += my * push;
        return ++n >= 6;
      });
      if (!e.straight && !e.def.float) this.unstick(e, ox, oy, p);
      // touching the player
      const rr = e.r * 0.85 + p.r * 0.8;
      if (!(e.charm > 0) && !(e.spook > 0) && e.dmg > 0 && dist2(e.x, e.y, p.x, p.y) < rr * rr) Game.hurtPlayer(e.dmg); // smitten or spooked frogs leave the bunny be
    }
    G.enemies = G.enemies.filter(e => !e.dead);
  },
  // around furniture legs, not through them
  unstick(e, ox, oy, p) {
    const mx = e.x - ox, my = e.y - oy;
    if (mx * mx + my * my > 200 * 200) World.push(e, e.r * 0.8, e.r * 0.55, p); // moved back to the edge of the screen
    else { e.x = ox; e.y = oy; World.move(e, mx, my, e.r * 0.8, e.r * 0.55, p); }
  },

  // Gecko never fights. He stands about looking around until you come close (or hit him), then runs for it in bursts,
  // stopping to catch his breath. If he gets well away, or nobody finds him for a while, he's gone.
  shy(e, dt, p, decay, farR) {
    e.x += e.kx * dt; e.y += e.ky * dt; e.kx *= decay; e.ky *= decay;
    let dx = e.x - p.x, dy = e.y - p.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const v = G.view, onScreen = Math.abs(e.x - p.x) < v.hw && Math.abs(e.y - p.y) < v.hh;
    if (onScreen && !e.seen) { e.seen = true; UI.banner('Gecko! Shh, he\'s very shy...'); }
    e.stay -= dt;
    if ((e.seen ? d > farR : e.stay <= 0)) { // got away
      e.dead = true;
      if (e.seen) UI.banner('Gecko got away!');
      return;
    }
    if (e.shy === 'run') {
      if ((e.shyT -= dt) <= 0) { e.shy = 'pant'; e.shyT = rand(1.1, 1.6); return; }
      const wig = Math.sin(G.time * 5 + e.phase * 4) * 0.45, mx = dx - dy * wig, my = dy + dx * wig, ml = Math.hypot(mx, my) || 1;
      e.x += mx / ml * e.speed * dt; e.y += my / ml * e.speed * dt;
      e.face = mx < 0 ? -1 : 1;
    } else {
      if (e.shy === 'pant' && (e.shyT -= dt) <= 0) e.shy = 'idle';
      if (e.shy !== 'pant' && d < GECKO.near) { e.shy = 'run'; e.shyT = rand(2.2, 3); Sfx.eek(); return; }
      if ((e.lookT = (e.lookT || 0) - dt) <= 0) { e.lookT = rand(0.8, 1.8); e.face = -e.face; } // looking about
    }
  },

  // A frog smitten by Rosie's hearts: it goes for the nearest other frog (or, for Miss Rosie, follows her in a line)
  // and the two hurt each other when they bump. Sleepy Rosie's frogs just sleep it off.
  charmed(e, dt, p, decay) {
    const w = e.charmW, mode = e.charmMode;
    e.x += e.kx * dt; e.y += e.ky * dt; e.kx *= decay; e.ky *= decay;
    if ((e.charm -= dt) <= 0) { uncharmFrog(e); return; }
    if (mode === 'sleep') return;
    let tx, ty, gap = 0, sp = Math.max(55, e.speed * 1.3);
    if (mode === 'line') {
      const L = e.lead;
      if (L && !L.dead && L.charm > 0) { tx = L.x; ty = L.y; gap = (L.r + e.r) * 0.95; }
      else { const b = p.r + e.r + 6; tx = p.x - p.faceX * b; ty = p.y - p.faceY * b; }
      sp = Math.max(sp, 210);
    } else {
      if ((e.pickT = (e.pickT || 0) - dt) <= 0 || !e.foe || e.foe.dead || e.foe.ally) {
        e.pickT = 0.4; e.foe = null; let bd = 250 * 250;
        G.grid.query(e.x, e.y, 250, o => {
          if (o === e || o.dead || o.ally || o.straight) return false;
          const d = dist2(e.x, e.y, o.x, o.y); if (d < bd) { bd = d; e.foe = o; }
          return false;
        });
      }
      if (e.foe && dist2(e.x, e.y, p.x, p.y) < 340 * 340) { tx = e.foe.x; ty = e.foe.y; }
      else { tx = p.x; ty = p.y; gap = 60; } // nothing to pick on: stay near her
    }
    const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1;
    if (d > gap) {
      const step = Math.min(d - gap, sp * dt); e.x += dx / d * step; e.y += dy / d * step;
      if (Math.abs(dx) > 2) e.face = dx < 0 ? -1 : 1;
    }
    if ((e.biteT -= dt) > 0) return;
    let n = 0;
    const dmg = w.s.damage * (w.evo ? w.evo.devoted : 1);
    G.grid.query(e.x, e.y, e.r + 50, o => {
      if (o === e || o.dead || o.ally) return false;
      const rr = (e.r + o.r) * 0.95, mx = o.x - e.x, my = o.y - e.y, d2 = mx * mx + my * my;
      if (d2 > rr * rr) return false;
      const l = Math.sqrt(d2) || 1;
      Enemies.hit(o, dmg, w, mx / l, my / l, 0.5);
      Enemies.hit(e, o.dmg * 0.35, null, -mx / l, -my / l, 0);
      return e.dead || ++n >= 2;
    });
    if (n) e.biteT = 0.5;
  },

  // A frog spooked by George's moths runs away from him, zigzagging in a panic, and crashes into other frogs.
  spooked(e, dt, p, decay) {
    const w = e.spookW;
    e.x += e.kx * dt; e.y += e.ky * dt; e.kx *= decay; e.ky *= decay;
    if ((e.spook -= dt) <= 0) { e.spook = 0; return; }
    const mode = fearMode(), v = G.view;
    if (mode === 'fling') { // Super George: flying like a cannonball, slowing down
      const f = Math.exp(-2.2 * dt); e.x += e.flx * dt; e.y += e.fly * dt; e.flx *= f; e.fly *= f;
      if (Math.abs(e.flx) > 5) e.face = e.flx < 0 ? -1 : 1;
    } else {
      let dx = e.x - p.x, dy = e.y - p.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const zig = Math.sin(G.time * 9 + e.phase * 5) * 0.55, sp = Math.max(80, e.speed * 1.7);
      const mx = dx - dy * zig, my = dy + dx * zig, ml = Math.hypot(mx, my) || 1;
      e.x += mx / ml * sp * dt; e.y += my / ml * sp * dt;
      if (Math.abs(mx) > 0.1) e.face = mx < 0 ? -1 : 1;
    }
    if (mode === 'fired' && !e.def.elite && (Math.abs(e.x - p.x) > v.hw + 8 || Math.abs(e.y - p.y) > v.hh + 8)) {
      // Work George: it ran off the screen in a panic, so it's fired. Its gem lands just inside the edge.
      e.x = clamp(e.x, p.x - v.hw + 16, p.x + v.hw - 16); e.y = clamp(e.y, p.y - v.hh + 16, p.y + v.hh - 16);
      G.fx.push({ kind: 'word', text: 'FIRED!', col: '#ff6b6b', x: clamp(e.x, p.x - v.hw + 30, p.x + v.hw - 30), y: Math.max(e.y - e.r, p.y - v.hh + 50), t: 0, life: 0.9 });
      this.kill(e);
      return;
    }
    if ((e.crashT -= dt) > 0) return;
    const fast = mode === 'fling' && Math.hypot(e.flx, e.fly) > 60;
    let n = 0;
    G.grid.query(e.x, e.y, e.r + 50, o => {
      if (o === e || o.dead || o.spook > 0) return false;
      const rr = (e.r + o.r) * 0.95, ox = o.x - e.x, oy = o.y - e.y, d2 = ox * ox + oy * oy;
      if (d2 > rr * rr) return false;
      const l = Math.sqrt(d2) || 1;
      Enemies.hit(o, w.s.damage * (fast ? 2.4 : 1.6), w, ox / l, oy / l, fast ? 2.2 : 1.5); // bowled over (by a cannonball frog, harder)
      if (e.spookSpread) spookFrog(o, w, true);       // Fright Night: fear is catching
      Enemies.hit(e, w.s.damage * 0.5, w, -ox / l, -oy / l, 0);
      return e.dead || ++n >= (fast ? 5 : 3);
    });
    if (n) e.crashT = fast ? 0.08 : 0.25;
  },

  // Spitting frogs: Mermiggle's water blobs, Peppermint's fans of peppermint sweets.
  spit(e, dt, d) {
    const s = e.def.spit;
    if ((e.spitT = (e.spitT ?? rand(0.5, s.every)) - dt) > 0 || d > s.range || e.charge > 0) return;
    e.spitT = s.every * rand(0.85, 1.15);
    e.spits = (e.spits || 0) + 1;
    const p = G.player, base = Math.atan2(p.y - e.y, p.x - e.x), n = s.fan || 1;
    for (let i = 0; i < n; i++) {
      const a = base + (i - (n - 1) / 2) * 0.28;
      G.eprojs.push({ x: e.x, y: e.y - e.r * 0.6, vx: Math.cos(a) * s.speed, vy: Math.sin(a) * s.speed, r: SPIN_SHOTS.includes(s.kind) ? 9 : 7,
        dmg: s.dmg, kind: s.kind, life: 4, rot: 0 });
    }
  },
  updateShots(dt) {
    const p = G.player;
    for (const b of G.eprojs) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; b.rot += dt * 8;
      const rr = b.r + p.r * 0.7;
      if (dist2(b.x, b.y, p.x, p.y) < rr * rr) { b.life = 0; Game.hurtPlayer(b.dmg); }
    }
    G.eprojs = G.eprojs.filter(b => b.life > 0);
  },
  drawShots(ctx) {
    for (const b of G.eprojs) {
      const spr = Sprites.shot[b.kind], s = spr.size;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(SPIN_SHOTS.includes(b.kind) ? b.rot : Math.atan2(b.vy, b.vx));
      ctx.drawImage(spr, -s / 2, -s / 2, s, s); ctx.restore();
    }
  },

  // Bosses walk at you, stop to wind up (flashing), then charge.
  bossMove(e, dt, dx, dy) {
    if (e.charge > 0) { e.charge -= dt; return 0; }
    e.bossT -= dt;
    if (e.bossT < 0.8) {
      if (Math.floor(e.bossT * 10) % 2 === 0) e.flash = 0.05;
      if (e.bossT <= 0) { e.bossT = rand(4, 6); e.charge = 0.8; e.cdx = dx * e.speed * 4; e.cdy = dy * e.speed * 4; }
      return 0;
    }
    return e.speed;
  },

  // extras: other things standing on the floor (the bunny, solid furniture), as { y: where they touch the floor, draw }, sorted
  draw(ctx, extras = []) {
    const v = G.view, p = G.player, t = G.time, art = Sprites.enemyArt || {};
    G.enemies.sort((a, b) => a.y + a.r * 0.8 - b.y - b.r * 0.8); // nearer the bottom of the screen draws in front
    let j = 0;
    const upTo = y => { while (j < extras.length && extras[j].y <= y) extras[j++].draw(); ctx.imageSmoothingEnabled = false; };
    ctx.imageSmoothingEnabled = false;
    for (const e of G.enemies) {
      if (Math.abs(e.x - p.x) > v.hw + 60 || Math.abs(e.y - p.y) > v.hh + 60) continue;
      upTo(e.y + e.r * 0.8);
      const fl = e.flash > 0, A = art[e.type], d = e.def;
      if (A) {
        const a = d.art, c = a.cell, s = c * a.scale;
        let col = 0;
        if (a.idle && e.shy !== 'run') { // Gecko standing about, looking around
          const n = Math.floor(t * a.idleFps + e.phase * 3) % (2 * a.frames - 2);
          col = a.idle + (n < a.frames ? n : 2 * a.frames - 2 - n);
        } else if (a.frames && e.nap <= 0 && !(e.down > 0)) { // ping-pong through the move frames
          const n = Math.floor(t * a.fps + e.phase * 3) % (2 * a.frames - 2);
          col = 1 + (n < a.frames ? n : 2 * a.frames - 2 - n);
        }
        const left = e.face < 0;
        // a hit turns the frog white for a moment; at night (where a solid white frog strobes against the dark) it's a tint instead
        const soft = fl && G.stage.night, base = left ? A.flip : A.img, white = left ? A.flashFlip : A.flash;
        const sheet = fl && !soft ? white : base;
        if (left) col = a.cols - 1 - col;
        // shadow, then the frog standing on it (Frighead floats and bobs above its shadow)
        const lift = d.float ? 14 + Math.sin(t * 4 + e.phase) * 4 : a.hop ? Math.abs(Math.sin(t * 7 + e.phase)) * 6 : 0;
        ctx.fillStyle = 'rgba(0,0,0,.25)';
        ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r * 0.8, e.r * (d.float ? 0.7 : 1), e.r * 0.32, 0, 0, TAU); ctx.fill();
        if (e.ally) { // smitten: a pink ring round its feet
          ctx.strokeStyle = e.charmMode === 'break' ? 'rgba(170,90,230,.9)' : 'rgba(255,110,170,.9)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r * 0.8, e.r * 1.15, e.r * 0.42, 0, 0, TAU); ctx.stroke();
        }
        if (d.rainbow) { // Fig leaves a short rainbow streak
          const mx = e.straight ? e.straight.vx : p.x - e.x, my = e.straight ? e.straight.vy : p.y - e.y, ml = Math.hypot(mx, my) || 1;
          const ux = mx / ml, uy = my / ml, cols = RAINBOW;
          ctx.lineWidth = 2.2; ctx.globalAlpha = 0.7;
          for (let i = 0; i < cols.length; i++) {
            const o = (i - 2.5) * 2.2, bx = e.x - uy * o, by = e.y - 6 + ux * o;
            ctx.strokeStyle = cols[i]; ctx.beginPath(); ctx.moveTo(bx - ux * 6, by - uy * 6); ctx.lineTo(bx - ux * 30, by - uy * 30); ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
        const footY = d.float ? c * 0.75 : a.footY, fy = e.y + e.r * 0.8;
        let wav = 0;
        if (d.ghost) { // Boogle is a bit see-through, and fades right out now and then, wavering like a ghost while he's gone
          const ga = e.ghostA ?? 0.85, out = (0.85 - ga) / 0.65;
          ctx.globalAlpha = ga; wav = Math.sin(t * 9 + e.phase * 5) * 3 * out;
        }
        const a0 = ctx.globalAlpha;
        for (const img of soft ? [sheet, white] : [sheet]) {
          if (img === white && soft) ctx.globalAlpha = a0 * 0.4;
          if (e.down > 0) { // a heap on the floor, rattling as it pulls itself back up
            const up = Math.max(0, 1 - e.down / 0.6), jig = e.down < 0.6 ? Math.sin(t * 60) * 1.5 : 0;
            ctx.save(); ctx.translate(e.x + jig, fy); ctx.scale(1.2 - 0.2 * up, 0.34 + 0.66 * up * up);
            ctx.drawImage(img, col * c, 0, c, c, -s / 2, -footY * a.scale, s, s); ctx.restore();
          } else ctx.drawImage(img, col * c, 0, c, c, e.x - s / 2 + wav, fy - footY * a.scale - lift, s, s);
        }
        ctx.globalAlpha = 1;
        if (d.shy && e.shy === 'pant') { // puffed out: little sweat drops
          ctx.fillStyle = '#bfe8ff';
          for (const k of [-1, 1]) { const q = (t * 2 + (k + 1) * 0.25) % 1; ctx.globalAlpha = 1 - q; ctx.beginPath(); ctx.arc(e.x + k * (8 + q * 6), fy - footY * a.scale * 0.95 + q * 8, 2.2, 0, TAU); ctx.fill(); }
          ctx.globalAlpha = 1;
        }
      } else {
        const spr = e.face < 0 ? (fl ? Sprites.enemyFlashL : Sprites.enemyL)[e.type] : (fl ? Sprites.enemyFlash : Sprites.enemy)[e.type];
        const sz = spr.size, bob = Math.sin(t * 10 + e.phase) * 0.06;
        const w = sz * (1 - bob), h = sz * (1 + bob);
        ctx.drawImage(spr, e.x - w / 2, e.y - h / 2 - sz * bob * 0.5, w, h);
      }
      if (e.plaster) {
        const ps = Sprites.proj.plaster, pz = ps.size * 0.7;
        ctx.save(); ctx.translate(e.x, e.y - e.r * 0.7); ctx.rotate(e.plaster.rot); ctx.drawImage(ps, -pz / 2, -pz / 2, pz, pz);
        if (e.plaster.freeze) { ctx.rotate(1.5); ctx.drawImage(ps, -pz / 2, -pz / 2 + 6, pz, pz); ctx.rotate(-2.4); ctx.drawImage(ps, -pz / 2, -pz / 2 - 6, pz, pz); } // Plaster Cast
        ctx.restore();
      }
      if (e.slowT > 0) { // Duvet Day: zzz / Cat's Cradle: tangled in yarn
        if (e.zz) {
          ctx.fillStyle = '#e6f0ff'; ctx.strokeStyle = '#1b2a4a'; ctx.lineWidth = 3; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
          const zy = e.y - e.r * 1.4 - (G.time * 14 % 10);
          ctx.strokeText('z', e.x + 8, zy); ctx.fillText('z', e.x + 8, zy);
          ctx.strokeText('Z', e.x + 15, zy - 9); ctx.fillText('Z', e.x + 15, zy - 9);
        } else {
          ctx.strokeStyle = '#ff8fb8'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.ellipse(e.x, e.y, e.r * 1.05, e.r * 0.45, 0.5, 0, TAU); ctx.ellipse(e.x, e.y - 2, e.r * 0.9, e.r * 0.5, -0.6, 0, TAU); ctx.stroke();
        }
      }
      if (e.wind > 0) { // Rae taking a deep breath: a red warning ring shows how far the yell will reach
        const R = d.roar, k = 1 - e.wind / e.windMax;
        ctx.globalAlpha = 0.25 + 0.35 * k; ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.ellipse(e.x, e.y, R.r, R.r * 0.85, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.globalAlpha = 0.12 + 0.18 * k; ctx.fillStyle = '#ff3b3b';
        ctx.beginPath(); ctx.ellipse(e.x, e.y, R.r * k, R.r * 0.85 * k, 0, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
      }
      if (e.soggy > 0 || e.flies > 0 || e.stunT > 0) { // Friggle Fraggle's toys: drips, flies and dizzy stars
        const a = d.art, top = (A && a.top !== undefined ? e.y + e.r * 0.8 - (a.footY - a.top) * a.scale : e.y - e.r * 1.3) - (d.elite ? 10 : 2);
        if (e.soggy > 0) {
          ctx.fillStyle = '#6fb3f2';
          for (let j = 0; j < 3; j++) {
            const q = (G.time * 1.6 + j * 0.33 + e.phase) % 1, dx = (j - 1) * e.r * 0.7;
            ctx.globalAlpha = Math.min(1, e.soggy) * (1 - q);
            ctx.beginPath(); ctx.ellipse(e.x + dx, top + 8 + q * (e.y - top), 1.6, 2.6, 0, 0, TAU); ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
        if (e.flies > 0) {
          const fs = Sprites.proj.fly, fz = fs.size * 0.8;
          for (let j = 0; j < 4; j++) {
            const ang = G.time * (7 + j) + j * 1.6 + e.phase, rr = e.r * 0.6 + (j % 2) * 5;
            ctx.drawImage(fs, e.x + Math.cos(ang) * rr - fz / 2, top + 4 + Math.sin(ang * 1.4) * 5 - fz / 2, fz, fz);
          }
        }
        if (e.stunT > 0) {
          ctx.fillStyle = '#ffe066'; ctx.strokeStyle = '#7a5a00'; ctx.lineWidth = 1;
          for (let j = 0; j < 3; j++) {
            const ang = G.time * 6 + j * TAU / 3, sx = e.x + Math.cos(ang) * e.r * 0.7, sy = top - 4 + Math.sin(ang) * 3;
            ctx.beginPath(); for (let q = 0; q < 10; q++) { const rr = q % 2 ? 1.4 : 3.4, aa = q * Math.PI / 5 - Math.PI / 2; ctx.lineTo(sx + Math.cos(aa) * rr, sy + Math.sin(aa) * rr); }
            ctx.closePath(); ctx.fill(); ctx.stroke();
          }
        }
      }
      if (e.spook > 0) { // a moth flapping on its head and a panicky '!'
        const a = d.art, top = (A && a.top !== undefined ? e.y + e.r * 0.8 - (a.footY - a.top) * a.scale : e.y - e.r * 1.3) - (d.elite ? 14 : 4);
        if (e.spook > 0.6 || Math.floor(G.time * 8) % 2) {
          const ms = Sprites.proj.moth, mz = ms.size;
          ctx.save(); ctx.translate(e.x - 3, top); ctx.rotate(-Math.PI / 2); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(G.time * 14 + e.flapT)));
          ctx.drawImage(ms, -mz / 2, -mz / 2, mz, mz); ctx.restore();
        }
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 3; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center';
        const jy = top - 10 - Math.abs(Math.sin(G.time * 12 + e.phase)) * 3;
        ctx.strokeText('!', e.x + 9, jy); ctx.fillText('!', e.x + 9, jy);
      }
      if (e.charm > 0) { // a little heart over its head (zzz for Sleepy Rosie's), blinking as the charm runs out
        const a = d.art, top = (A && a.top !== undefined ? e.y + e.r * 0.8 - (a.footY - a.top) * a.scale : e.y - e.r * 1.3) - (d.elite ? 18 : 8);
        if (e.charmMode === 'sleep') {
          ctx.fillStyle = '#ffd6ec'; ctx.strokeStyle = '#5a1838'; ctx.lineWidth = 3; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
          const zy = top - (G.time * 14 % 10);
          ctx.strokeText('z', e.x + 6, zy); ctx.fillText('z', e.x + 6, zy);
          ctx.strokeText('Z', e.x + 13, zy - 9); ctx.fillText('Z', e.x + 13, zy - 9);
        } else if (e.charm > 0.8 || Math.floor(G.time * 8) % 2) {
          const hs = Sprites.proj[e.charmMode === 'break' ? 'markGoth' : 'mark'], hz = hs.size * (1 + Math.sin(G.time * 8 + e.phase) * 0.12);
          ctx.drawImage(hs, e.x - hz / 2, top - hz / 2 - Math.abs(Math.sin(G.time * 4 + e.phase)) * 3, hz, hz);
        }
      }
      if (d.elite || d.boss) {
        const a = d.art, bw = e.r * 2;
        const by = A && a.top !== undefined ? e.y + e.r * 0.8 - (a.footY - a.top) * a.scale - 10 : e.y - e.r * 1.5 - 8; // just above the head
        ctx.fillStyle = '#000a'; ctx.fillRect(e.x - bw / 2 - 1, by - 1, bw + 2, 6);
        ctx.fillStyle = d.boss ? '#ff3355' : '#ffd166'; ctx.fillRect(e.x - bw / 2, by, bw * Math.max(0, e.hp / e.maxHp), 4);
      }
    }
    upTo(Infinity);
    ctx.imageSmoothingEnabled = true;
  },
};

// A random point just outside the visible area, around the player.
function edgePoint(r) {
  const v = G.view, p = G.player, m = 30 + r;
  const w = v.hw + m, h = v.hh + m;
  const per = 4 * (w + h);
  let s = Math.random() * per;
  if (s < 2 * w) return { x: p.x - w + s, y: p.y - h };
  s -= 2 * w;
  if (s < 2 * w) return { x: p.x - w + s, y: p.y + h };
  s -= 2 * w;
  if (s < 2 * h) return { x: p.x - w, y: p.y - h + s };
  s -= 2 * h;
  return { x: p.x + w, y: p.y - h + s };
}

// ---------- Spawner ----------
const Spawner = {
  acc: 0, evIdx: 0,
  reset() { this.acc = 0; this.evIdx = 0; this.geckoAt = Math.random() < GECKO.chance ? rand(GECKO.from, GECKO.to) : Infinity; },
  wave() {
    const W = G.stage.waves;
    let w = W[0];
    for (const x of W) if (G.time >= x.t) w = x;
    return w;
  },
  update(dt) {
    const wave = this.wave(), H = G.stage.hard;
    this.acc += wave.rate * (H ? H.rate : 1) * dt;
    let n = Math.floor(this.acc);
    this.acc -= n;
    const alive = G.enemies.length;
    const min = wave.min * (H ? H.rate : 1);
    if (alive < min) n = Math.max(n, Math.min(8, Math.ceil(min - alive)));
    for (let i = 0; i < n && G.enemies.length < MAX_ENEMIES; i++) Enemies.spawn(weightedPick(wave.types));
    if (G.time >= this.geckoAt) { this.geckoAt = Infinity; this.gecko(); }
    const E = G.stage.events;
    while (this.evIdx < E.length && E[this.evIdx].t <= G.time) this.event(E[this.evIdx++]);
  },
  // Gecko turns up a little way off the screen, somewhere clear, and waits there looking about.
  gecko() {
    const p = G.player, v = G.view, a = rand(0, TAU), R = Math.hypot(v.hw, v.hh) + 60;
    const e = Enemies.spawn('gecko', p.x + Math.cos(a) * R, p.y + Math.sin(a) * R, { shy: 'idle', stay: GECKO.stay, seen: false });
    World.push(e, e.r * 0.8, e.r * 0.55, p);
    UI.banner('Psst... someone shy is nearby 👀'); Sfx.twinkle();
  },
  event(ev) {
    const p = G.player, v = G.view;
    if (ev.type === 'elite') Enemies.spawn(ev.enemy);
    else if (ev.type === 'boss') { Enemies.spawn(ev.enemy, undefined, undefined, ev.summon ? { summon: ev.summon } : null); UI.banner(ENEMIES[ev.enemy].name + ' approaches!'); Sfx.warn(); G.player.yellT = Math.min(G.player.yellT, 1.2); }
    else if (ev.type === 'ring') {
      const R = Math.max(v.hw, v.hh) + 40;
      for (let i = 0; i < ev.count; i++) {
        const a = i / ev.count * TAU;
        Enemies.spawn(ev.enemy, p.x + Math.cos(a) * R, p.y + Math.sin(a) * R);
      }
      UI.banner(G.stage.ringText || 'Surrounded!'); Music.fill();
    } else if (ev.type === 'swarm') {
      const a = rand(0, TAU), cx = Math.cos(a), cy = Math.sin(a);
      const R = Math.hypot(v.hw, v.hh) + 40, sp = 170;
      for (let i = 0; i < ev.count; i++) {
        const off = rand(-260, 260), back = rand(0, 160);
        const x = p.x - cx * (R + back) - cy * off, y = p.y - cy * (R + back) + cx * off;
        Enemies.spawn(ev.enemy, x, y, { straight: { vx: cx * sp, vy: cy * sp }, life: (2 * R + 200) / sp });
      }
      const st = G.stage.swarmText; // one line for the whole stage, or one for each kind of swarm
      UI.banner((Array.isArray(st) ? st[G.stage.swarm.indexOf(ev.enemy)] : st) || 'Here they come!'); Music.fill();
    }
  },
};

// ---------- Visual effects ----------
const FX = {
  number(x, y, v) {
    if (!G.settings.numbers) return;
    if (G.nums.length > 70) G.nums.shift();
    G.nums.push({ x: x + rand(-6, 6), y, v: Math.max(1, Math.round(v)), t: 0 });
  },
  puff(x, y, col, n) {
    for (let i = 0; i < n && G.parts.length < 220; i++) {
      const a = rand(0, TAU), s = rand(30, 140);
      G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: rand(0.25, 0.5), col: i % 2 ? '#f6f1e4' : col, size: rand(2, 5) }); // fur and stuffing
    }
  },
  update(dt) {
    for (const n of G.nums) { n.t += dt; n.y -= 30 * dt; }
    G.nums = G.nums.filter(n => n.t < 0.6);
    const k = Math.exp(-4 * dt);
    for (const q of G.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= k; q.vy *= k; }
    G.parts = G.parts.filter(q => q.t < q.life);
  },
  draw(ctx) {
    for (const q of G.parts) {
      ctx.globalAlpha = 1 - q.t / q.life; ctx.fillStyle = q.col;
      ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size);
    }
    ctx.globalAlpha = 1;
    ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center';
    for (const n of G.nums) {
      ctx.globalAlpha = n.t < 0.4 ? 1 : 1 - (n.t - 0.4) / 0.2;
      ctx.fillStyle = '#000'; ctx.fillText(n.v, n.x + 1, n.y + 1);
      ctx.fillStyle = '#fff'; ctx.fillText(n.v, n.x, n.y);
    }
    ctx.globalAlpha = 1;
  },
};
