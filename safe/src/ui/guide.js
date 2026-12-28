// The first day's lessons, on the real street: who's talking, what to do next, and nothing else works until it's done.
// The steps are in data/lessons.js. Game asks before every order, and says when one has been carried out.
import { SQUAD } from '../data/units.js'; import { portrait } from './portraits.js'; import { el } from './hud.js'; import { ME } from './tale.js'; import { ready } from './pics.js';

export class Guide {
  constructor(call, me) { this.call = call; this.steps = call.steps; this.me = me; this.n = -1; }
  get boss() { return ME[this.me].name; }
  get tint() { return ME[this.me].color; }
  attach(game) { this.G = game; this.hud = game.hud; this.box = el('div', 'coach'); this.hud.root.append(this.box); this.hud.root.classList.add('guided'); this.watch = new ResizeObserver(() => this.hud.root.style.setProperty('--coach', this.box.offsetHeight + 'px')); this.watch.observe(this.box); }
  drop() { this.watch?.disconnect(); this.box?.remove(); this.hud?.root.classList.remove('guided', 'learning'); this.G?.marks.drop('ringGuide'); }
  get step() { return this.steps[this.n]; }
  get free() { return !this.step || !!this.step.free; }
  who() { return this.free || !this.step.who ? null : this.G.F.squad.find(u => u.kind === this.step.who); }
  get moving() { return this.free || this.step.do === 'move'; }

  // ---- may they? ----
  ok(what, a, b) {
    const s = this.step; if (this.free) return true; let ok = false;
    if (what === 'mode') ok = a === s.do; else if (what === 'end') ok = s.do === 'end'; else if (what === 'tile') ok = !!s.at?.some(([x, z]) => x === a && z === b);
    else if (what === 'unit') ok = s.do === 'fire' && a.kind === s.on || (this.G.mode === s.do && a.kind === s.on); else if (what === 'go') { const g = this.G; ok = g.mode === s.do && (!s.on || g.target?.kind === s.on) && (!s.at || (g.spot && this.ok('tile', ...g.spot))); }
    if (!ok) this.nudge(); return ok;
  }
  wants(x, z) { return !this.free && (this.step.do === 'move' || this.G.mode === this.step.do) && !!this.step.at?.some(p => p[0] === x && p[1] === z); }
  nudge() { this.G.snd.no(); this.box.classList.remove('nudge'); void this.box.offsetWidth; this.box.classList.add('nudge'); }

  // ---- on to the next thing ----
  async advance() {
    if (this.step?.free) { this.turnTalk(); return; } this.n++; const s = this.step, F = this.G.F; if (!s) return; this.hide(); F.s.sure = !!s.sure || !!this.call.doomed; let u = this.who(); if (u && u.ap < 1 && u.state === 'ok') u.ap = 1; if (s.before) { s.before(F); F.look(); F.ev.push({ t: 'vis', vis: [...F.s.vis] }); await this.G.play.play(F.done()); if (this.G.gone) return; }
    this.say(s.by, s.text, s.how); this.hud.root.classList.toggle('learning', !this.free);
  }
  turnTalk() { const F = this.G.F, t = this.step.turns?.[F.s.turn]; if (t && this.turn !== F.s.turn) { this.turn = F.s.turn; this.say(...t); } else this.hide(); }
  async say(by, text, how, mood = 'neutral') {
    const d = SQUAD[by], c = d ? d.color : ME[this.me].color, n = this.told = (this.told || 0) + 1, e = el('div', '', `<i class="edge"></i><i class="fill"></i><div class="pic">${d ? portrait(by, d.color) : `<div class="shot boss" style="--bg:${ME[this.me].deep}"><img src="pictures/${this.me}-${mood}.webp?b=${window.BUILD || 0}" alt="" decoding="sync" draggable="false"></div>`}</div><p><b>${d ? d.name : ME[this.me].name}</b>${text}</p>${how ? `<em>${how}</em>` : ''}`); await ready(e, 1.5); if (n !== this.told || this.G.gone) return;   // something else has been said since, or it's over
    this.box.style.setProperty('--c', c); this.box.replaceChildren(...e.childNodes); this.box.className = 'coach'; void this.box.offsetWidth; this.box.className = 'coach on'; this.G.snd.swipe();
  }
  hide() { this.told = (this.told || 0) + 1; this.box.className = 'coach'; }

  // ---- pointing at things ----
  // every time the buttons are drawn: light up the one that's wanted
  paint() {
    if (this.free) return; const s = this.step, G = this.G, root = this.hud.root; for (const b of root.querySelectorAll('.hey')) b.classList.remove('hey'); const armed = G.mode === s.do && G.mode !== 'move' || G.spot; const want = s.do === 'end' ? '.end' : armed && root.querySelector('.panel.on .go') && this.ready() ? '.panel .go' : s.do !== 'move' && G.mode === 'move' ? `.act[data-act="${s.do}"]` : null; if (want) root.querySelector(want)?.classList.add('hey');
  }
  ready() { const s = this.step, g = this.G; return (!s.on || g.target?.kind === s.on) && (!s.at || (!!g.spot && s.at.some(([x, z]) => x === g.spot[0] && z === g.spot[1]))); }
  point() {   // arrows over the tiles, or over whoever it's to be done to
    const s = this.step, G = this.G; if (this.free) { const c = this.call.doomed && G.F.clutches[0]; return c && !G.busy ? G.marks.arrows('ringGuide', [[c.x, c.z, 0, 0, 'clutch']], '#ffb23e') : G.marks.drop('ringGuide'); } const at = s.at && (s.do === 'move' || G.mode === s.do) ? s.at.map(([x, z]) => [x, z, G.play.floor(x, z), 1]) : s.on ? G.F.s.units.filter(u => u.kind === s.on && u.state !== 'dead' && (u.side === 'squad' || G.F.visible(u))).map(u => [u.x, u.z, G.play.floor(u.x, u.z), 0, u.kind]) : []; G.marks.arrows('ringGuide', at, '#ffb23e');
  }
  look() { const s = this.step, G = this.G, u = this.who(); if (!u || this.free) return; const to = s.at ? s.at[0] : s.on ? (t => t && [t.x, t.z])(G.F.s.units.find(o => o.kind === s.on && o.state !== 'dead')) : null; if (to) G.st.look((u.x + to[0]) / 2 + 0.5, (u.z + to[1]) / 2 + 0.5, { dist: Math.max(G.st.wide ? 17 : 20, Math.hypot(u.x - to[0], u.z - to[1]) * 1.5 + 10) }); }
}
