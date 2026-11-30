// The game engine: a deterministic script VM plus the investigation and trial controllers.
// The UI and the headless bot both drive this class; nothing in here touches the DOM.
import type { Content, Cond, GameState, Instr, Pending, Pos, StageChar, Testimony, Statement, EvidenceDef } from './types.ts';

export interface PuzzleInfo { id: string; ribbits: number; required: boolean; title: string }
export interface GameData {
  content: Content;
  evidence: Record<string, EvidenceDef>;
  puzzles: Record<string, PuzzleInfo>;
}

export type GameEvent =
  | { t: 'fx'; kind: string }
  | { t: 'sfx'; id: string }
  | { t: 'bubble'; who: string; kind: string }
  | { t: 'evidence'; id: string; action: string }
  | { t: 'mystery'; n: number; action: string }
  | { t: 'button' }
  | { t: 'teacup'; left: number }
  | { t: 'save' };

export const SAVE_VERSION = 1;
export const MAX_TEACUPS = 5;

export function newState(): GameState {
  return {
    v: SAVE_VERSION, stack: [], mode: 'title',
    stage: { bg: null, chars: [], cg: null, item: null, music: null, fg: null },
    flags: {}, evidence: [], updated: {}, newItems: [], mysteries: {}, puzzles: {},
    buttons: 1, foundButtons: [], examined: [], readLines: [], teacups: MAX_TEACUPS,
    location: null, trial: null, caseNo: 1, log: [],
  };
}

const NOTHING_LINES: [string, string][] = [
  ['friggle', "Nothing of note there, I'm afraid."],
  ['tiggle', "Hmm. Just ordinary stuff, Brother."],
  ['friggle', "A fine example of… nothing in particular."],
  ['tiggle', "I looked really hard. It's not a clue."],
];

export class Game {
  s: GameState;
  d: GameData;
  pending: Pending | null = null;
  events: GameEvent[] = [];
  private listeners = new Set<() => void>();
  private charKey = 1;
  private nothingIdx = 0;
  /** Set by investigation "nothing here" lines and similar: advance() returns to idle instead of the VM. */
  private ephemeral = false;
  talking: string | null = null;

  constructor(d: GameData, s?: GameState) { this.d = d; this.s = s ?? newState(); }

  // ---------- subscription ----------
  subscribe(f: () => void) { this.listeners.add(f); return () => this.listeners.delete(f); }
  private emit() { for (const f of this.listeners) f(); }
  drainEvents() { const e = this.events; this.events = []; return e; }

  // ---------- conditions ----------
  check(c?: Cond): boolean {
    if (!c) return true;
    switch (c.k) {
      case 'true': return true;
      case 'flag': return !!this.s.flags[c.name];
      case 'has': return this.s.evidence.includes(c.id);
      case 'solved': return !!this.s.puzzles[c.id]?.solved;
      case 'examined': return this.s.examined.includes(c.id);
      case 'not': return !this.check(c.a);
      case 'and': return this.check(c.a) && this.check(c.b);
      case 'or': return this.check(c.a) || this.check(c.b);
    }
  }

  // ---------- flow ----------
  start(scene = 'start') {
    this.s.stack = [{ scene, pc: 0 }];
    this.s.mode = 'story';
    this.run();
  }

  /** Load a saved state and resume exactly where it was. */
  resume() { this.run(); }

  private frame() { return this.s.stack[this.s.stack.length - 1]; }
  private jump(scene: string) {
    if (!this.d.content.scenes[scene]) throw new Error(`No scene "${scene}"`);
    const f = this.frame();
    if (f) { f.scene = scene; f.pc = 0; } else this.s.stack.push({ scene, pc: 0 });
    this.autosave();
  }
  private call(scene: string) {
    if (!this.d.content.scenes[scene]) throw new Error(`No scene "${scene}"`);
    this.s.stack.push({ scene, pc: 0 });
  }

  /** Run until something needs the player. */
  run() {
    let guard = 0;
    while (true) {
      if (++guard > 100000) throw new Error('VM runaway');
      const f = this.frame();
      if (!f) { this.idle(); break; }
      const code = this.d.content.scenes[f.scene]?.code;
      if (!code) throw new Error(`Missing scene ${f.scene}`);
      const ins = code[f.pc];
      if (!ins) { this.s.stack.pop(); continue; }
      if (this.exec(ins, f)) break;
    }
    this.emit();
  }

  /** Execute one instruction. Returns true if it blocks (pc stays on it until resolved). */
  private exec(ins: Instr, f: { scene: string; pc: number }): boolean {
    const st = this.s.stage;
    switch (ins.op) {
      case 'say': {
        if (ins.who && ins.expr) { const c = st.chars.find(c => c.who === ins.who); if (c) c.expr = ins.expr; }
        this.pending = { kind: 'say', data: { who: ins.who, text: ins.text, id: `${f.scene}:${ins.line}` } };
        return true;
      }
      case 'bg': st.bg = ins.id; st.variant = ins.variant; st.fg = null; st.cg = null; if (ins.trans !== 'keep') st.chars = []; break;
      case 'court': {
        if (ins.pos === 'lobby') { st.bg = 'court_lobby'; st.fg = null; }
        else { st.bg = `court_${ins.pos}`; st.fg = ins.pos === 'wide' ? null : `court_${ins.pos}_fg`; }
        st.variant = undefined; st.cg = null;
        st.chars = ins.who ? [this.mkChar(ins.who, ins.expr || 'neutral', 'center')] : [];
        break;
      }
      case 'show': {
        const ex = st.chars.find(c => c.who === ins.who);
        if (ex) { ex.expr = ins.expr; ex.pos = ins.pos; ex.anim = ins.anim; }
        else st.chars.push(this.mkChar(ins.who, ins.expr, ins.pos, ins.anim));
        break;
      }
      case 'hide': st.chars = st.chars.filter(c => c.who !== ins.who); break;
      case 'hideall': st.chars = []; break;
      case 'move': { const c = st.chars.find(c => c.who === ins.who); if (c) c.pos = ins.pos; break; }
      case 'face': { const c = st.chars.find(c => c.who === ins.who); if (c) c.expr = ins.expr; break; }
      case 'music': st.music = ins.id; break;
      case 'sfx': this.events.push({ t: 'sfx', id: ins.id }); break;
      case 'fx': this.events.push({ t: 'fx', kind: ins.kind }); break;
      case 'bubble': this.events.push({ t: 'bubble', who: ins.who, kind: ins.kind }); break;
      case 'cg': st.cg = ins.id; break;
      case 'item': st.item = ins.id; break;
      case 'evidence': {
        if (ins.action === 'add') {
          if (!this.s.evidence.includes(ins.id)) { this.s.evidence.push(ins.id); this.s.newItems.push(ins.id); }
          this.pending = { kind: 'say', data: { gotItem: ins.id } };
          this.events.push({ t: 'evidence', id: ins.id, action: 'add' });
          return true; // blocks on this instruction; advance() moves past it
        }
        if (ins.action === 'remove') this.s.evidence = this.s.evidence.filter(e => e !== ins.id);
        if (ins.action === 'update') { this.s.updated[ins.id] = (this.s.updated[ins.id] ? this.s.updated[ins.id] + ',' : '') + 'u'; this.s.newItems.push(ins.id); this.events.push({ t: 'evidence', id: ins.id, action: 'update' }); }
        break;
      }
      case 'profile': if (!this.s.evidence.includes(ins.id)) this.s.evidence.push(ins.id); break;
      case 'mystery': this.s.mysteries[ins.n] = ins.action === 'open' ? (this.s.mysteries[ins.n] || 'open') : 'solved'; this.events.push({ t: 'mystery', n: ins.n, action: ins.action }); break;
      case 'flag': this.s.flags[ins.name] = ins.set; break;
      case 'jz': if (!this.check(ins.cond)) { f.pc = ins.to; return false; } break;
      case 'jmp': f.pc = ins.to; return false;
      case 'choice': {
        const options = ins.options.map((o, i) => ({ ...o, i })).filter(o => this.check(o.cond));
        this.pending = { kind: 'choice', data: { options: options.map(o => ({ text: o.text, i: o.i })), court: ins.court } };
        return true;
      }
      case 'goto': this.jump(ins.target); return false;
      case 'call': f.pc++; this.call(ins.target); return false;
      case 'return': case 'end': this.s.stack.pop(); return false;
      case 'puzzle': {
        const p = this.s.puzzles[ins.id] || (this.s.puzzles[ins.id] = { found: true, solved: false, ribbits: 0, wrong: 0, hints: 0 });
        p.found = true;
        if (p.solved) break; // already solved elsewhere: skip
        this.pending = { kind: 'puzzle', data: { id: ins.id } };
        this.s.mode = this.s.mode === 'title' ? 'story' : this.s.mode;
        return true;
      }
      case 'investigate': {
        this.s.stack = []; this.s.trial = null; this.s.mode = 'investigate';
        this.enterLocation(ins.location);
        return false;
      }
      case 'testimony': {
        const t = this.d.content.testimonies[ins.id];
        if (!t) throw new Error(`No testimony ${ins.id}`);
        this.s.stack = []; this.s.mode = 'trial';
        this.s.stage.chars = [];
        this.s.trial = { testimony: ins.id, idx: -1, phase: 'testimony', snapshot: '', seen: [] };
        this.court(t);
        this.checkpoint();
        this.autosave();
        return false;
      }
      case 'present': this.pending = { kind: 'present', data: { prompt: ins.prompt, profiles: ins.profiles } }; return true;
      case 'point': this.pending = { kind: 'point', data: { picture: ins.picture, prompt: ins.prompt } }; return true;
      case 'teacups': this.s.teacups = ins.delta === 'refill' ? MAX_TEACUPS : Math.max(0, Math.min(MAX_TEACUPS, this.s.teacups + ins.delta)); break;
      case 'penalty': this.penalise(ins.n); if (this.s.mode === 'gameover') return true; break;
      case 'buttons': this.s.buttons += ins.delta; break;
      case 'save': f.pc++; this.checkpoint(); this.autosave(); return false;
      case 'title': this.pending = { kind: 'title', data: { text: ins.text, sub: ins.sub } }; return true;
      case 'wait': this.pending = { kind: 'wait', data: { ms: ins.ms } }; return true;
      case 'case_end': this.pending = { kind: 'case_end', data: { n: ins.n } }; return true;
    }
    f.pc++;
    return false;
  }

  private mkChar(who: string, expr: string, pos: Pos, anim?: string): StageChar { return { who, expr, pos, anim, key: this.charKey++ }; }

  /** Nothing left on the stack: hand control to the current mode's controller. */
  private idle() {
    if (this.s.mode === 'investigate' && this.s.location) {
      const loc = this.d.content.locations[this.s.location];
      if (loc.done && !this.s.flags[`done:${loc.id}`] && this.check(loc.done.cond)) {
        this.s.flags[`done:${loc.id}`] = true;
        this.s.stack = [{ scene: loc.done.target, pc: 0 }];
        this.run(); return;
      }
      this.s.stage.bg = loc.bg; this.s.stage.variant = loc.variant; this.s.stage.fg = null; this.s.stage.cg = null; this.s.stage.item = null;
      if (!this.talking) this.s.stage.chars = [];
      if (loc.music) this.s.stage.music = loc.music;
      this.pending = { kind: 'investigate' };
      this.autosave();
      return;
    }
    if (this.s.mode === 'trial' && this.s.trial) {
      const t = this.d.content.testimonies[this.s.trial.testimony];
      this.court(t);
      if (this.s.trial.phase === 'testimony') { this.reciteNext(); return; }
      this.pending = { kind: 'cross', data: { statement: this.visibleStatements(t)[this.s.trial.idx] } };
      return;
    }
    this.pending = { kind: 'end' };
  }

  // ---------- player actions: story ----------
  advance() {
    const p = this.pending;
    if (!p) return;
    if (this.ephemeral) { this.ephemeral = false; this.pending = null; this.idle(); this.emit(); return; }
    if (p.kind === 'say' && p.data?.id) {
      if (!this.s.readLines.includes(p.data.id)) this.s.readLines.push(p.data.id);
      this.s.log.push({ who: p.data.who, text: p.data.text }); if (this.s.log.length > 60) this.s.log.shift();
    }
    if (p.kind === 'say' && p.data?.recital) { this.pending = null; this.reciteNext(); this.emit(); return; }
    if (p.kind === 'say' && p.data?.gotItem) { this.s.newItems = this.s.newItems.filter(x => x !== p.data.gotItem); }
    if (p.kind === 'say' || p.kind === 'title' || p.kind === 'wait' || p.kind === 'case_end') {
      this.pending = null;
      const f = this.frame(); if (f) f.pc++;
      if (p.kind === 'case_end') this.s.caseNo = p.data.n + 1;
      this.run();
    }
  }

  choose(i: number) {
    const p = this.pending; if (p?.kind !== 'choice') return;
    const f = this.frame(); const ins = this.d.content.scenes[f.scene].code[f.pc] as Extract<Instr, { op: 'choice' }>;
    const o = ins.options[i];
    this.pending = null;
    if (o.wrong && ins.court) { this.penalise(1); if (this.s.mode === 'gameover') { this.emit(); return; } }
    this.jump(o.target); this.run();
  }

  puzzleDone(solved: boolean) {
    const p = this.pending; if (p?.kind !== 'puzzle') return;
    const ps = this.s.puzzles[p.data.id];
    if (solved && !ps.solved) {
      ps.solved = true;
      const info = this.d.puzzles[p.data.id];
      ps.ribbits = Math.round((info?.ribbits || 0) * Math.max(0.4, 1 - 0.1 * ps.wrong));
    }
    this.pending = null;
    const f = this.frame(); if (f) f.pc++;
    this.run();
  }
  puzzleWrong(id: string) { const ps = this.s.puzzles[id]; if (ps) ps.wrong++; this.emit(); }
  buyHint(id: string, cost: number): boolean {
    const ps = this.s.puzzles[id]; if (!ps || this.s.buttons < cost) return false;
    this.s.buttons -= cost; ps.hints++; this.emit(); return true;
  }

  /** Present an item (evidence or profile id) to whatever is asking. */
  present(id: string) {
    const p = this.pending;
    if (p?.kind === 'present') {
      const f = this.frame(); const ins = this.d.content.scenes[f.scene].code[f.pc] as Extract<Instr, { op: 'present' }>;
      this.pending = null;
      if (ins.accept.includes(id)) this.jump(ins.target);
      else { this.penalise(1); if (this.s.mode === 'gameover') { this.emit(); return; } this.jump(ins.wrong); }
      this.run(); return;
    }
    if (p?.kind === 'cross' && this.s.trial) {
      const t = this.d.content.testimonies[this.s.trial.testimony];
      const st: Statement = this.visibleStatements(t)[this.s.trial.idx];
      this.pending = null;
      const target = st.presents[id];
      if (target) {
        this.s.trial = null; this.s.mode = 'story';
        this.s.stack = [{ scene: target, pc: 0 }];
        const first = this.d.content.scenes[target]?.code[0];
        if (first?.op !== 'bubble') this.events.push({ t: 'bubble', who: this.s.caseNo === 4 ? 'tiggle' : 'friggle', kind: 'isay' });
      } else {
        this.penalise(1);
        if (this.s.mode === 'gameover') { this.emit(); return; }
        this.s.stack = [{ scene: t.wrong, pc: 0 }];
      }
      this.run(); return;
    }
  }

  point(x: number, y: number) {
    const p = this.pending; if (p?.kind !== 'point') return;
    const f = this.frame(); const ins = this.d.content.scenes[f.scene].code[f.pc] as Extract<Instr, { op: 'point' }>;
    const [rx, ry, rw, rh] = ins.rect;
    this.pending = null;
    if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) this.jump(ins.target);
    else { this.penalise(1); if (this.s.mode === 'gameover') { this.emit(); return; } this.jump(ins.wrong); }
    this.run();
  }

  // ---------- teacups ----------
  private penalise(n: number) {
    this.s.teacups = Math.max(0, this.s.teacups - n);
    this.events.push({ t: 'teacup', left: this.s.teacups });
    if (this.s.teacups <= 0) { this.s.mode = 'gameover'; this.pending = { kind: 'end', data: { gameover: true } }; }
  }
  /** After a game over: rewind to the start of the current testimony with full teacups. */
  retry() {
    const snap = this.s.checkpoint;
    if (!snap) return;
    const s = JSON.parse(snap) as GameState;
    s.checkpoint = snap; s.teacups = MAX_TEACUPS;
    this.s = s; this.pending = null; this.ephemeral = false;
    if (s.trial) { this.s.stack = []; this.s.mode = 'trial'; this.idle(); this.emit(); return; }
    this.run();
  }
  /** Remember this exact point as the place to rewind to after a game over. */
  private checkpoint() {
    this.s.checkpoint = JSON.stringify({ ...this.s, checkpoint: undefined, log: [] });
  }

  // ---------- trial ----------
  visibleStatements(t: Testimony) { return t.statements.filter(s => this.check(s.cond)); }
  private court(t: Testimony) {
    this.s.stage.bg = `court_${t.pos || 'witness'}`; this.s.stage.fg = `court_${t.pos || 'witness'}_fg`; this.s.stage.cg = null; this.s.stage.variant = undefined;
    const c = this.s.stage.chars.find(c => c.who === t.witness);
    this.s.stage.chars = [c || this.mkChar(t.witness, t.expr, 'center')];
  }
  private reciteNext() {
    const tr = this.s.trial!; const t = this.d.content.testimonies[tr.testimony];
    const sts = this.visibleStatements(t);
    if (tr.idx === -1) { tr.idx = 0; this.pending = { kind: 'title', data: { text: t.title, sub: 'Testimony', recital: true } }; return; }
    if (tr.idx < sts.length) {
      const st = sts[tr.idx]; tr.idx++;
      this.pending = { kind: 'say', data: { who: t.witness, text: st.text, recital: true, statement: true } };
      return;
    }
    tr.phase = 'cross'; tr.idx = 0;
    this.pending = { kind: 'title', data: { text: 'Cross-Examination', sub: t.title, recital: true, cross: true } };
  }
  /** Title cards during a testimony recital also route through here. */
  advanceTitle() {
    const p = this.pending;
    if (p?.kind === 'title' && p.data?.recital) {
      this.pending = null;
      if (p.data.cross) { this.idle(); this.emit(); return; }
      this.reciteNext(); this.emit(); return;
    }
    this.advance();
  }
  crossStep(dir: 1 | -1) {
    const tr = this.s.trial; if (!tr || this.pending?.kind !== 'cross') return;
    const t = this.d.content.testimonies[tr.testimony]; const n = this.visibleStatements(t).length;
    tr.idx = (tr.idx + dir + n) % n;
    this.idle(); this.emit();
  }
  press() {
    const tr = this.s.trial; if (!tr || this.pending?.kind !== 'cross') return;
    const st = this.visibleStatements(this.d.content.testimonies[tr.testimony])[tr.idx];
    if (!tr.seen.includes(st.n)) tr.seen.push(st.n);
    this.events.push({ t: 'bubble', who: this.s.caseNo === 4 ? 'tiggle' : 'friggle', kind: 'pardon' });
    this.pending = null;
    if (st.press) { this.s.stack = [{ scene: st.press, pc: 0 }]; this.run(); }
    else { this.idle(); this.emit(); }
  }
  hunch() {
    const tr = this.s.trial; if (!tr) return;
    const t = this.d.content.testimonies[tr.testimony];
    if (!t.hunch || this.s.buttons < 1) return;
    this.s.buttons--; this.pending = null;
    this.s.stack = [{ scene: t.hunch, pc: 0 }]; this.run();
  }

  // ---------- investigation ----------
  private enterLocation(id: string) {
    const loc = this.d.content.locations[id];
    if (!loc) throw new Error(`No location ${id}`);
    this.s.location = id; this.talking = null;
    this.s.stage.bg = loc.bg; this.s.stage.variant = loc.variant; this.s.stage.chars = []; this.s.stage.cg = null; this.s.stage.fg = null;
    if (loc.music) this.s.stage.music = loc.music;
    if (loc.enter && this.d.content.scenes[loc.enter]) this.s.stack = [{ scene: loc.enter, pc: 0 }];
  }
  location() { return this.s.location ? this.d.content.locations[this.s.location] : null; }
  hotspots() { return (this.location()?.hotspots || []).filter(h => this.check(h.cond)); }
  persons() { return (this.location()?.persons || []).filter(p => this.check(p.cond)); }
  moves() { return (this.location()?.moves || []).filter(m => this.check(m.cond)); }
  exits() { return (this.location()?.exits || []).map((e, i) => ({ ...e, i })).filter(e => this.check(e.cond)); }
  takeExit(i: number) {
    if (this.pending?.kind !== 'investigate') return;
    const e = this.location()!.exits[i];
    this.pending = null; this.talking = null; this.s.stack = [{ scene: e.target, pc: 0 }]; this.run();
  }
  isExamined(hid: string) { return this.s.examined.includes(`${this.s.location}.${hid}`); }

  examine(x: number, y: number) {
    if (this.pending?.kind !== 'investigate') return;
    const loc = this.location()!;
    const btn = loc.buttons.find(b => !this.s.foundButtons.includes(b.id) && inRect(x, y, b.rect, 2));
    if (btn) { this.s.foundButtons.push(btn.id); this.s.buttons++; this.events.push({ t: 'button' }); this.emit(); return; }
    const hits = this.hotspots().filter(h => inRect(x, y, h.rect)).sort((a, b) => a.rect[2] * a.rect[3] - b.rect[2] * b.rect[3]);
    const h = hits[0];
    if (h) {
      const key = `${loc.id}.${h.id}`;
      if (!this.s.examined.includes(key)) this.s.examined.push(key);
      this.pending = null; this.s.stack = [{ scene: h.target, pc: 0 }]; this.run(); return;
    }
    const [who, text] = NOTHING_LINES[this.nothingIdx++ % NOTHING_LINES.length];
    this.ephemeral = true; this.pending = { kind: 'say', data: { who, text } }; this.emit();
  }
  topicsFor(who: string) {
    const p = this.persons().find(p => p.who === who); if (!p) return [];
    const set = this.d.content.topics[p.topics]; if (!set) return [];
    return set.topics.map((t, i) => ({ ...t, i, key: `topic:${set.id}:${i}` }))
      .filter(t => this.check(t.cond) && !(t.once && this.s.flags[t.key]))
      .map(t => ({ text: t.text, i: t.i, seen: !!this.s.flags[t.key] }));
  }
  talkTo(who: string | null) {
    this.talking = who;
    const p = who ? this.persons().find(p => p.who === who) : null;
    this.s.stage.chars = p ? [this.mkChar(p.who, p.expr, 'center')] : [];
    this.emit();
  }
  topic(who: string, i: number) {
    const p = this.persons().find(p => p.who === who); if (!p) return;
    const set = this.d.content.topics[p.topics]; const t = set.topics[i];
    this.s.flags[`topic:${set.id}:${i}`] = true;
    this.pending = null; this.s.stack = [{ scene: t.target, pc: 0 }]; this.run();
  }
  presentTo(who: string, id: string) {
    const p = this.persons().find(p => p.who === who); if (!p) return;
    const set = this.d.content.topics[p.topics];
    const target = set?.presents[id] || set?.presentDefault;
    this.pending = null;
    if (target) { this.s.stack = [{ scene: target, pc: 0 }]; this.run(); return; }
    this.ephemeral = true; this.pending = { kind: 'say', data: { who, text: "I'm not sure what you want me to say about that." } }; this.emit();
  }
  moveTo(id: string) {
    if (this.pending?.kind !== 'investigate') return;
    this.pending = null; this.enterLocation(id); this.run();
  }

  // ---------- saving ----------
  autosave() { this.events.push({ t: 'save' }); }
  serialise() { return JSON.stringify(this.s); }
}

function inRect(x: number, y: number, r: [number, number, number, number], pad = 0) {
  return x >= r[0] - pad && x <= r[0] + r[2] + pad && y >= r[1] - pad && y <= r[1] + r[3] + pad;
}
