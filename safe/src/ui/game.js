// Turns fingers into orders.
import { def, gun, dist, moveOf, pow } from '../sim/fight.js'; import { POWERS } from '../data/powers.js'; import { T } from '../data/tuning.js'; import { Play } from '../view/play.js'; import { Talk } from '../sim/talk.js'; import { Marks } from '../view/marks.js';

const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export class Game {
  constructor({ stage, city, fight, hud, snd, keep, over, guide, me = 'george', heard, info, hear }) {   // keep: called to save, after every order. guide: a lesson, if this is one
    Object.assign(this, { st: stage, F: fight, hud, snd, keep, over, guide, me, talk: new Talk(fight, { heard, info, keep: hear, lesson: !!guide }), mode: 'move', sel: null, busy: false }); this.play = new Play(stage, city, fight, hud, snd); this.play.rate = localStorage.getItem('safe/fast') === 'on' ? 1.7 : 1; this.marks = new Marks(stage, fight.field); hud.attach(this); guide?.attach(this); this.save();
  }
  save() { this.keep?.(this.F); }
  dispose() { this.play.dispose(); this.marks.drop(...Object.keys(this.marks.parts)); this.st.scene.remove(this.marks.g); this.guide?.drop(); this.gone = true; }
  async start() { if (this.guide) { this.sel = this.F.up[0]; this.st.look(this.sel.x + 0.5, this.sel.z - 1.5, { dist: this.st.wide ? 20 : 24 }); this.mood(); this.busy = true; this.hud.root.classList.add('busy'); await new Promise(r => setTimeout(r, 1300)); await this.guide.advance(); if (this.gone) return; this.busy = false; this.hud.root.classList.remove('busy'); } const u = this.F.up.find(o => o.ap > 0) || this.F.up[0]; this.pick(u, true); this.mood(); this.hud.tip('move'); if (!this.guide && this.F.s.turn === 1 && this.F.up.every(o => o.ap > 1)) { await new Promise(r => setTimeout(r, 1500)); const o = !this.gone && !this.busy && this.talk.open(); if (o) { this.hud.talk(o.lines, o.pri); this.talk.said(o.id); } } }
  mood() { this.snd.mood(this.F.moths.some(m => m.awake && m.kind !== 'clutch') ? Math.min(1, 0.55 + this.F.inView().length * 0.12) : 0.12); }

  // ---- choosing ----
  pick(u, far) { u = this.guide?.who() || u; if (!u || u.state !== 'ok') return; this.sel = u; this.mode = 'move'; this.clear(); this.st.look(u.x + 0.5, u.z + 0.5, far ? { dist: this.st.wide ? 19 : 22 } : {}); this.guide?.look(); this.refresh(); }
  next() { const L = this.F.squad, k = L.indexOf(this.sel); for (let n = 1; n <= L.length; n++) { const u = L[(k + n) % L.length]; if (u.state === 'ok' && u.ap > 0) return this.pick(u); } this.refresh(); }
  clear() { this.spot = this.target = null; this.marks.clear(); this.hud.hide(); this.hud.noChips(); this.hud.noCover(); }
  cancel() { this.mode = 'move'; this.clear(); this.refresh(); this.snd.tap(); }
  refresh() {
    const u = this.sel, F = this.F; if (!u || this.busy || this.gone) return; this.hud.sync(); this.hud.actions(u); if (u.state !== 'ok') { this.marks.drop('ringPick'); return; } const r = this.marks.pick(def(u).color); r.position.set(u.x + 0.5, this.play.floor(u.x, u.z) + 0.05, u.z + 0.5);
    const home = F.level.zone?.(F); if (F.level.zone && !home) this.marks.drop('ringZone'); if (!this.marks.parts.ringZone && (home || F.s.failed || (F.kind === 'rescue' && F.s.stats.saved >= F.job.need))) { const w = F.field.w; this.marks.area('ringZone', [...Array(w * F.field.h).keys()].filter(i => i >= T.zone * w && F.field.f.stand[i] === 0), '#8dffb0', { wash: home ? 0.16 : 0.05 }); }
    this.guide?.point(); if (this.mode === 'move' && this.guide && !this.guide.moving) { this.reach = F.range(u); this.marks.drop('one', 'two'); } else if (this.mode === 'move') { this.reach = F.range(u); if (u.ap > 0) { const one = [], two = []; for (const [i, c] of this.reach.cost) (c <= moveOf(u) + 0.01 ? one : two).push(i); if (u.ap > 1) this.marks.area('two', [...one, ...two], '#ffb23e', { k: 0.7, wash: 0.03, w: 0.04 }); this.marks.area('one', one, '#58c8ff', { wash: 0.09 }); } else this.marks.drop('one', 'two'); }
  }
  setMode(id) {
    const u = this.sel, F = this.F; if (this.busy || !u || (this.guide && !this.guide.ok('mode', id))) return; if (this.mode === id) return this.cancel(); if (!F.can(u, id)) { this.snd.no(); const p = POWERS[id]; this.hud.ask(p?.name || ({ switch: 'Switch on', fire: 'Fire', overwatch: 'Overwatch', brace: 'Brace', reload: 'Reload' })[id], u.cd[id] > 0 ? `Ready in ${plural(u.cd[id], 'turn')}. ${p.text}` : u.ammo < 1 && (id === 'fire' || id === 'overwatch') ? 'Out of ammo. Reload first.' : u.ap < 1 ? 'No actions left this turn.' : p ? p.text : 'Not now.', '', false); return; }
    this.snd.tap(); this.clear(); this.mode = id; const p = pow(u, id);
    if (id === 'fire') { const L = F.targets(u); if (!L.length) { this.mode = 'move'; this.snd.no(); this.refresh(); this.hud.ask('Nothing in sight', 'Nobody to shoot from here.', '', false); return; } this.list = L.sort((a, b) => F.odds(u, b).hit - F.odds(u, a).hit); this.aim(this.list[0]); }
    else if (id === 'overwatch') this.hud.ask('Overwatch', 'Ends the turn. Shoots the first thing that moves where you can see it.', 'Hold'); else if (id === 'brace') this.hud.ask('Brace', 'Ends the turn. Takes another 20 off the aim of anything shooting at them until their next turn. Only works in cover.', 'Brace'); else if (id === 'reload') { this.mode = 'move'; return this.act(() => F.reload(u)); }
    else if (id === 'steady') { this.target = F.savable(u)[0]; this.hud.ask(`Save ${def(this.target).callsign}`, 'Stops the bleeding. They stay down until the fight is over.', 'Save'); }
    else if (id === 'switch') { const b = F.boxBy(u); this.target = b; this.ringOn(b, '#ffd28a'); this.hud.ask('Switch on', 'Lights this part of the street for good. They will notice.', 'Switch on'); }
    else if (id === 'salvo') { const L = F.targets(u); if (!L.length || u.ammo < 1) { this.mode = 'move'; this.refresh(); this.snd.no(); this.hud.ask(p.name, `${u.ammo < 1 ? 'Out of ammo.' : 'Nobody to shoot from here.'} ${p.text}`, '', false); return; } for (const m of L) this.hud.chip(m.id, `${F.odds(u, m, { salvo: true }).hit}%`, 'odds'); this.hud.ask(p.name, `${plural(L.length, 'shot')}, one at each. Uses 1 ammo in all.`, p.name); }
    else if (id === 'curl') { this.marks.disc('zone', u.x, u.z, 1.5, '#8fe8c8', this.play.floor(u.x, u.z)); for (const o of F.beside(u)) this.hud.chip(o.id, 'Shielded', 'pick'); this.hud.ask(p.name, p.text, p.name); }
    else if (p.target === 'self' && !p.radius) this.hud.ask(p.name, p.text, p.name);
    else if (p.target === 'self') { this.marks.disc('zone', u.x, u.z, T[p.radius], '#ff4d5e', this.play.floor(u.x, u.z)); const n = F.blast(u.x, u.z, T[p.radius]); for (const m of n) if (F.visible(m)) this.hud.chip(m.id, `-${Math.max(1, p.dmg + F.known(m) - F.soak(m))}`, 'hit'); this.hud.ask(p.name, n.length ? `Catches ${plural(n.length, 'Ant')}. ${p.text}` : `Nothing close enough yet. ${p.text}`, p.name); }
    else if (p.target === 'move') { this.reach = F.range(u); this.marks.area('one', [...this.reach.cost].filter(([, c]) => c <= moveOf(u) + 0.01).map(([i]) => i), '#ff4d5e', { wash: 0.12 }); this.hud.ask(p.name, `Pick a tile. ${p.text}`, '', false); }
    else if (p.target === 'leap') { this.spots = F.leapSpots(u); this.marks.area('one', this.spots.map(([x, z]) => F.field.i(x, z)), '#7ee04a', { wash: 0.1 }); this.hud.ask(p.name, `Pick a tile. ${p.text}`, '', false); }
    else if (p.target === 'tile') { this.marks.disc('range', u.x, u.z, p.range, '#ffb02e'); this.hud.ask(p.name, `Pick a tile. ${p.text}`, '', false); const near = F.inView().filter(m => dist(m, u) <= p.range).sort((a, b) => dist(a, u) - dist(b, u))[0]; if (near && id === 'frag') this.tapTile(near.x, near.z); }
    else { this.list = F.powerTargets(u, id).sort((a, b) => (b.side === 'moth') - (a.side === 'moth') || dist(a, u) - dist(b, u)); if (!this.list.length) { this.mode = 'move'; this.refresh(); this.hud.ask(p.name, `Nobody to use it on from here. ${p.text}`, '', false); this.snd.no(); return; } for (const m of this.list) this.hud.chip(m.id, p.name, 'pick'); this.choose(this.list[0]); }
    this.hud.actions(u); this.guide?.point();
  }
  choose(t) {   // for powers used on somebody
    const id = this.mode, p = pow(this.sel, id), F = this.F; this.target = t; this.ringOn(t, id === 'arc' ? '#45b8ff' : t.side === 'moth' ? '#ff4d5e' : '#8dffb0'); this.st.look(t.x + 0.5, t.z + 0.5); if (id === 'arc') { this.hud.noChips(); const c = F.arcChain(t); for (const m of c) this.hud.chip(m.id, `-${p.dmg + F.known(m)}`, 'hit'); this.hud.ask(p.name, `Hits ${plural(c.length, 'Ant')} and staggers ${c.length > 1 ? 'them' : 'it'}. Never misses.`, 'Arc'); }
    else if (id === 'lunge') { const u = this.sel, path = F.lungeAt(u, t), [a, b] = p.dmg, k = F.soak(t), more = (u.mod?.dmg || 0) + (t.mark ? T.markDmg : 0) + F.known(t); this.marks.path([[u.x, u.z], ...(path || [])], def(u).color); this.hud.chip(t.id, `-${Math.max(1, a + more - k)} to ${Math.max(1, b + more - k)}`, 'hit'); this.hud.ask(`${p.name}: ${def(t).name}`, 'Runs in and cuts it. Never misses. Ends the turn.', p.name); }
    else this.hud.ask(`${p.name}: ${t === this.sel ? 'themselves' : t.side === 'civ' ? 'civilian' : def(t).callsign || def(t).name}`, p.text, p.name);
  }
  ringOn(t, c) { const r = this.marks.ring('mark', c, 0.5); r.position.set(t.x + 0.5, this.play.floor(t.x, t.z) + 0.06, t.z + 0.5); }
  aim(t) {
    const u = this.sel, F = this.F, o = F.odds(u, t); this.target = t; this.ringOn(t, '#ff4d5e'); this.st.look(u.x * 0.35 + t.x * 0.65 + 0.5, u.z * 0.35 + t.z * 0.65 + 0.5); this.play.of(u.id).aimAt(t.x + 0.5, t.z + 0.5); for (const m of this.list) this.hud.chip(m.id, `${F.odds(u, m).hit}%`, 'odds ' + (m === t ? 'cur ' : '') + (F.odds(u, m).flanked ? 'flank' : '')); this.hud.aim(u, t, o, this.list.length); this.hud.tipDone('fire');
  }
  tapUnit(v) {
    if (this.busy || (this.guide && !this.guide.ok('unit', v))) return; const id = this.mode, F = this.F, u = this.sel; if (id === 'fire' && this.list.includes(v)) { this.snd.tap(); return v === this.target ? undefined : this.aim(v); } if (['ally', 'enemy', 'any'].includes(POWERS[id]?.target) && this.list.includes(v)) { this.snd.tap(); return this.choose(v); } if (POWERS[id]?.target === 'tile') return this.tapTile(v.x, v.z);
    if (v.side === 'squad' && v.state === 'ok') { this.snd.tap(); return this.pick(v); } if (v.side === 'squad' && v.state === 'down' && u && F.can(u, 'steady') && F.savable(u).includes(v)) return this.setMode('steady');
    if (v.side === 'moth' && u) { if (F.can(u, 'fire') && F.targets(u).includes(v)) { this.setMode('fire'); if (this.mode === 'fire') this.aim(v); } else { this.clear(); this.mode = 'move'; this.refresh(); this.ringOn(v, '#ff4d5e'); this.hud.ask(def(v).name, `${plural(v.hp, 'health')}. ${def(v).tip}${u.ap < 1 ? '' : u.ammo < 1 ? ' Out of ammo.' : ' Not in sight from here.'}`.replace('healths', 'health'), '', false); } return; }
    if (v.side === 'item') { if (v.kind === 'box' && u && F.can(u, 'switch') && F.boxBy(u) === v) return this.setMode('switch'); this.clear(); this.mode = 'move'; this.refresh(); this.ringOn(v, '#ffd28a'); this.hud.ask(v.kind === 'box' ? 'Fuse box' : 'Generator', v.kind === 'box' ? (v.on ? 'Switched on.' : 'Get somebody next to it to switch it on. Takes 1 action.') : `${v.hp} of ${v.max} health. They will go for it. If it goes, so does the job.`, '', false); return; }
    if (v.side === 'civ') { this.clear(); this.mode = 'move'; this.refresh(); this.hud.ask('Civilian', 'Get somebody next to them and they will run for the van.', '', false); }
  }
  tapTile(x, z) {
    if (this.busy || (this.guide && !this.guide.ok('tile', x, z))) return; const u = this.sel, F = this.F, f = F.field, i = f.i(x, z), id = this.mode; if (!u) return; const same = this.spot && this.spot[0] === x && this.spot[1] === z;
    if (id === 'move' || id === 'bolt' || id === 'leap') {
      const ok = id === 'leap' ? this.spots.some(s => s[0] === x && s[1] === z) : this.reach.cost.has(i) && i !== this.reach.start && (id === 'move' ? u.ap >= (this.reach.cost.get(i) <= moveOf(u) + 0.01 ? 1 : 2) : this.reach.cost.get(i) <= moveOf(u) + 0.01);
      if (!ok) { if (id === 'move') { this.clear(); this.refresh(); } this.snd.no(); return; } if (same) return this.go(); this.spot = [x, z]; this.snd.tap(); this.hud.noChips(); const col = id === 'bolt' ? '#ff4d5e' : id === 'leap' ? '#7ee04a' : this.reach.cost.get(i) <= moveOf(u) + 0.01 ? '#58c8ff' : '#ffb23e';
      this.marks.path(id === 'leap' ? [[u.x, u.z], [x, z]] : this.reach.path(i), col); const cov = f.covers(x, z), foes = F.inView(), bare = foes.filter(m => m.awake && def(m).cover && f.sees(m.x, m.z, x, z) && !f.coverFrom(x, z, m.x, m.z)).length; this.hud.cover(x, z, this.play.floor(x, z), cov, bare > 0); let shots = 0;
      for (const m of foes) if (Math.hypot(m.x - x, m.z - z) <= gun(u).range && f.sees(x, z, m.x, m.z)) { const o = F.odds(u, m, { x, z }); shots++; this.hud.chip(m.id, `${o.hit}%`, 'odds ' + (o.flanked ? 'flank' : '')); }
      const best = Math.max(...cov), high = f.standAt(x, z) > 1; this.hud.ask(id === 'move' ? (this.reach.cost.get(i) <= moveOf(u) + 0.01 ? 'Move: 1 action' : 'Run: 2 actions') : POWERS[id].name, [high ? 'High ground.' : '', best === 2 ? 'High cover.' : best === 1 ? 'Low cover.' : 'Out in the open.', bare ? `${plural(bare, 'Ant')} would have a clear shot.` : '', shots ? 'Numbers show your chance to hit from there.' : ''].filter(Boolean).join(' '), id === 'move' ? 'Move' : POWERS[id].name); return;
    }
    if (POWERS[id]?.target === 'tile') {
      const p = POWERS[id]; if (dist(u, { x, z }) > p.range + 0.01) { this.snd.no(); return; } if (same) return this.go(); this.spot = [x, z]; this.snd.tap(); this.hud.noChips();
      if (id === 'frag') { this.marks.disc('zone', x, z, T[p.radius], '#ff8a3c', this.play.floor(x, z)); const hit = F.blast(x, z, T[p.radius], true).filter(o => o.side !== 'moth' || F.visible(o)), own = hit.filter(o => o.side !== 'moth').length; for (const o of hit) this.hud.chip(o.id, `-${F.through(o, p.dmg + F.known(o), { pierce: true })}`, o.side === 'moth' ? 'hit' : 'oops'); this.hud.ask(p.name, own ? `Careful: this hits ${own} of ours.` : hit.length ? `Hits ${plural(hit.length, 'Ant')}, and destroys low cover.` : 'Destroys low cover. Nothing in the blast.', 'Throw', true, own ? 'warn' : ''); }
      else if (id === 'flare') { this.marks.disc('zone', x, z, T.flareRadius, '#ff8fbe', 0); this.hud.ask(p.name, p.text, 'Fire it'); }
      else if (id === 'mine') { if (!F.mineSpot(u, x, z)) { this.snd.no(); this.spot = null; return; } this.marks.disc('zone', x, z, T.mineReach, '#b07aff', 0); this.hud.ask(p.name, p.text, 'Set it'); }
      else { const c = F.barrierTiles(u, x, z); if (!c.length) { this.snd.no(); return; } this.marks.area('zone', c.map(([a, b]) => f.i(a, b)), '#8fe8c8', { wash: 0.35 }); this.hud.ask(p.name, p.text, 'Raise it'); } return;
    }
    if (id !== 'move') this.cancel();
  }
  go() {
    const F = this.F, u = this.sel, id = this.mode, t = this.target, s = this.spot; if (this.busy || (this.guide && !this.guide.ok('go'))) return; if (id === 'move') { if (!s) return; this.hud.tipDone('move'); return this.act(() => F.move(u, ...s)); } if (id === 'fire') return this.act(() => F.shoot(u, t)); if (id === 'overwatch') { this.hud.tipDone('watch'); return this.act(() => F.overwatch(u)); } if (id === 'brace') return this.act(() => F.brace(u)); if (id === 'steady') return this.act(() => F.steady(u, t)); if (id === 'switch') return this.act(() => F.switchOn(u));
    const p = POWERS[id]; if (p.target === 'self') return this.act(() => F.power(u, id)); const arg = ['tile', 'move', 'leap'].includes(p.target) ? s : t; if (arg) return this.act(() => F.power(u, id, arg));
  }
  nextTarget() { if (this.mode !== 'fire') return; const k = this.list.indexOf(this.target); this.snd.tap(); this.aim(this.list[(k + 1) % this.list.length]); }
  async act(f) {
    const ev = f(); if (!ev.length) { this.snd.no(); return this.cancel(); } this.save(); this.busy = true; this.mode = 'move'; this.clear(); this.marks.drop('ringPick'); this.hud.root.classList.add('busy'); this.mood(); await this.play.play(this.chat(ev)); if (this.gone) return; if (this.guide && !this.F.s.over) { await this.guide.advance(); if (this.gone) return; } this.busy = false; this.hud.root.classList.remove('busy'); this.mood(); if (this.F.s.over) return this.over(this.F);
    const u = this.sel; if (this.guide?.who()) this.pick(u); else if (u.state === 'ok' && (u.ap > 0 || (this.F.can(u, 'bolt') && u.red))) this.refresh(); else this.next(); if (this.sel.state !== 'ok') this.pick(this.F.up[0]); this.hud.sync(); const tips = this.F.inView().some(m => m.awake) ? ['cover', 'fire', 'watch'] : this.F.up.every(o => o.ap < 1) ? ['end'] : ['two', 'cover']; for (const k of tips) if (!this.hud.done.has(k)) { this.hud.tip(k); if (k === 'two' || k === 'cover') setTimeout(() => this.hud.tipDone(k), 9000); break; }
  }
  // whatever goes wrong with the talking, the fight carries on
  chat(ev) { try { return this.talk.weave(ev); } catch (e) { setTimeout(() => { throw e; }); return ev.filter(o => o.t !== 'say'); } }
  leave() { if (this.busy) return; this.act(() => this.F.leave()); }
  async end() { if (this.busy || (this.guide && !this.guide.ok('end'))) return; this.hud.tipDone('end'); this.snd.tap(); await this.act(() => this.F.endTurn()); if (this.gone || this.F.s.over) return; const u = this.sel?.state === 'ok' ? this.sel : this.F.up[0]; this.pick(u); this.hud.tip('two'); }
  // a finger came down and up in the same place
  tap(px, py) {
    if (this.busy) { this.play.hurry = true; return; } const S = this.st; let best = null, bd = 1e9; for (const u of this.F.s.units) { if ((u.state !== 'ok' && u.state !== 'down') || (u.kind === 'box' && u.on)) continue; const a = this.play.of(u.id); if (!a?.on) continue; const p = S.screen(a.x, a.y + (a.top - a.y) * 0.5, a.z), q = S.screen(a.x, a.y, a.z), d = Math.min(Math.hypot(p.x - px, p.y - py), Math.hypot(q.x - px, q.y - py) + 6), r = Math.max(24, 620 / S.view.dist); if (d < r && d < bd) { bd = d; best = u; } }
    const tile = this.tileAt(px, py), aiming = ['move', 'bolt', 'leap'].includes(this.mode) && this.spot && tile && tile[0] === this.spot[0] && tile[1] === this.spot[1]; if (tile && this.guide?.wants(...tile)) return this.tapTile(...tile); if (best && !aiming && !(best === this.sel && !this.list?.includes(best) && tile && (tile[0] !== best.x || tile[1] !== best.z))) return this.tapUnit(best); if (tile) this.tapTile(...tile); else this.cancel();
  }
  tileAt(px, py) { const f = this.F.field, S = this.st; for (const y of [1.7, 1.6, 0]) { const p = S.pick(px, py, y); if (!p) continue; const x = Math.floor(p.x), z = Math.floor(p.z); if (!f.inside(x, z)) continue; if (y === 0 || Math.abs(f.standAt(x, z) - y) < 0.05) return [x, z]; } return null; }
  tick(dt) { this.play.tick(dt); this.marks.tick(dt); this.hud.place(); }
}
