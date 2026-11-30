// Teacup script compiler: .tea text -> Content (scenes, locations, topics, testimonies).
// Syntax reference: docs/08-tech.md. Errors carry file:line.
import type { Content, Cond, Instr, Location, Pos, Scene, Testimony, TopicSet } from '../../src/engine/types.ts';

export class TeaError extends Error {}

const POS: Pos[] = ['left', 'center', 'right', 'farleft', 'farright'];

export function parseCond(src: string, where = ''): Cond {
  const toks = src.match(/\(|\)|[A-Za-z_][\w.]*\([^)]*\)|[A-Za-z_][\w.]*|\S/g) || [];
  let i = 0;
  const peek = () => toks[i];
  const next = () => toks[i++];
  function prim(): Cond {
    const t = next();
    if (t === undefined) throw new TeaError(`${where}: empty condition`);
    if (t === '(') { const c = or(); if (next() !== ')') throw new TeaError(`${where}: missing ) in "${src}"`); return c; }
    if (t === 'not' || t === '!') return { k: 'not', a: prim() };
    if (t === 'true') return { k: 'true' };
    const m = t.match(/^(flag|has|solved|examined)\(([^)]*)\)$/);
    if (m) return { k: m[1] as any, ...(m[1] === 'flag' ? { name: m[2].trim() } : { id: m[2].trim() }) } as Cond;
    if (/^[A-Za-z_][\w.]*$/.test(t)) return { k: 'flag', name: t };
    throw new TeaError(`${where}: bad condition token "${t}" in "${src}"`);
  }
  function and(): Cond { let a = prim(); while (peek() === 'and' || peek() === '&&') { next(); a = { k: 'and', a, b: prim() }; } return a; }
  function or(): Cond { let a = and(); while (peek() === 'or' || peek() === '||') { next(); a = { k: 'or', a, b: and() }; } return a; }
  const c = or();
  if (i < toks.length) throw new TeaError(`${where}: trailing tokens in condition "${src}"`);
  return c;
}

/** Split "a b="c d" e=f" into words, keeping quoted strings. */
function words(s: string): string[] {
  return (s.match(/[\w.-]+="[^"]*"|"[^"]*"|\S+/g) || []);
}
function kv(ws: string[]): { pos: string[]; kv: Record<string, string> } {
  const pos: string[] = []; const o: Record<string, string> = {};
  for (const w of ws) {
    const m = w.match(/^([\w-]+)=(.*)$/);
    if (m) o[m[1]] = m[2].replace(/^"|"$/g, ''); else pos.push(w.replace(/^"|"$/g, ''));
  }
  return { pos, kv: o };
}
function rect(s: string, where: string): [number, number, number, number] {
  const r = s.split(',').map(Number);
  if (r.length !== 4 || r.some(isNaN)) throw new TeaError(`${where}: bad rect "${s}"`);
  return r as any;
}

export function compileTea(file: string, text: string, into: Content) {
  const lines = text.split(/\r?\n/);
  let scene: Scene | null = null;
  // if-stack for scenes: each entry tracks pending jz index and jmp-to-end indices
  let ifs: { jz: number | null; ends: number[] }[] = [];
  let i = 0;
  const where = (n = i) => `${file}:${n + 1}`;

  function emit(ins: Instr) { if (!scene) throw new TeaError(`${where()}: instruction outside a scene`); scene.code.push(ins); }
  function closeScene() {
    if (!scene) return;
    if (ifs.length) throw new TeaError(`${scene.file}: scene ${scene.id} has an unclosed @if`);
    scene.code.push({ op: 'end' });
    if (into.scenes[scene.id]) throw new TeaError(`${where()}: duplicate scene ${scene.id}`);
    into.scenes[scene.id] = scene; scene = null;
  }

  // Block readers consume indented lines until @end
  function blockLines(): { t: string; n: number }[] {
    const out: { t: string; n: number }[] = [];
    i++;
    while (i < lines.length) {
      const raw = lines[i]; const t = raw.trim();
      if (t === '@end') return out;
      if (t && !t.startsWith('#')) out.push({ t, n: i });
      i++;
    }
    throw new TeaError(`${file}: block not closed with @end`);
  }

  for (i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const t = raw.trim();
    if (!t || t.startsWith('#')) continue;

    if (t.startsWith('== ')) { closeScene(); scene = { id: t.slice(3).trim(), file, code: [] }; ifs = []; continue; }

    if (t.startsWith('@location ')) {
      closeScene();
      const { pos, kv: o } = kv(words(t.slice(10)));
      const loc: Location = { id: pos[0], name: o.name || pos[0], bg: o.bg || pos[0], variant: o.variant, music: o.music, enter: o.enter, hotspots: [], buttons: [], persons: [], moves: [], exits: [] };
      for (const { t: l, n } of blockLines()) {
        const w = `${file}:${n + 1}`;
        const [head, target] = l.split('->').map(s => s.trim());
        const { pos: p, kv: a } = kv(words(head));
        if (p[0] === 'examine') {
          const tgt = (target || '').split(/\s+/)[0];
          const ifm = (target || '').match(/if=(.*)$/);
          loc.hotspots.push({ id: p[1], rect: rect(a.rect, w), target: tgt, cond: ifm ? parseCond(ifm[1], w) : a.if ? parseCond(a.if, w) : undefined });
        } else if (p[0] === 'button') loc.buttons.push({ id: `${loc.id}.${p[1]}`, rect: rect(a.rect, w) });
        else if (p[0] === 'person') loc.persons.push({ who: p[1], expr: p[2] || 'neutral', topics: a.topics, cond: a.if ? parseCond(a.if, w) : undefined });
        else if (p[0] === 'move') {
          const m = l.match(/^move\s+(.*?)(?:\s+if=(.*))?$/)!;
          for (const to of m[1].split(',').map(s => s.trim()).filter(Boolean)) loc.moves.push({ to, cond: m[2] ? parseCond(m[2], w) : undefined });
        } else if (p[0] === 'exit') {
          const m = l.match(/^exit\s+"([^"]+)"\s+(.*?)\s*->\s*(\S+)$/);
          if (!m) throw new TeaError(`${w}: bad exit line (exit "Label" cond -> target)`);
          loc.exits.push({ label: m[1], cond: parseCond(m[2], w), target: m[3] });
        } else if (p[0] === 'done') {
          const m = l.match(/^done\s+(.*?)\s*->\s*(\S+)$/);
          if (!m) throw new TeaError(`${w}: bad done line`);
          loc.done = { cond: parseCond(m[1], w), target: m[2] };
        } else throw new TeaError(`${w}: unknown location line "${l}"`);
      }
      if (into.locations[loc.id]) throw new TeaError(`${where()}: duplicate location ${loc.id}`);
      into.locations[loc.id] = loc; continue;
    }

    if (t.startsWith('@topics ')) {
      closeScene();
      const id = t.slice(8).trim();
      const ts: TopicSet = { id, topics: [], presents: {} };
      for (const { t: l, n } of blockLines()) {
        const w = `${file}:${n + 1}`;
        let m = l.match(/^"([^"]+)"\s*->\s*(\S+)(.*)$/);
        if (m) {
          const rest = m[3]; const ifm = rest.match(/if=(.*?)(\s+once)?$/);
          ts.topics.push({ text: m[1], target: m[2], cond: ifm ? parseCond(ifm[1].trim(), w) : undefined, once: /\bonce\b/.test(rest) });
          continue;
        }
        m = l.match(/^present\s+(\S+)\s*->\s*(\S+)$/);
        if (m) { if (m[1] === '*') ts.presentDefault = m[2]; else for (const e of m[1].split(',')) ts.presents[e] = m[2]; continue; }
        throw new TeaError(`${w}: bad topic line "${l}"`);
      }
      into.topics[id] = ts; continue;
    }

    if (t.startsWith('@testimony ') && /\bwitness=/.test(t)) {
      closeScene();
      const { pos, kv: o } = kv(words(t.slice(11)));
      const tm: Testimony = { id: pos[0], witness: o.witness, expr: o.expr || 'neutral', title: o.title || '', statements: [], wrong: '', pos: o.pos, unbreakable: pos.includes('unbreakable') || undefined };
      let cur: Testimony['statements'][number] | null = null;
      for (const { t: l, n } of blockLines()) {
        const w = `${file}:${n + 1}`;
        let m = l.match(/^(s[\w]+):\s*(.*)$/);
        if (m) { cur = { n: m[1], text: m[2], presents: {} }; tm.statements.push(cur); continue; }
        m = l.match(/^press\s*->\s*(\S+)$/);
        if (m && cur) { cur.press = m[1]; continue; }
        m = l.match(/^present\s+(\S+)\s*->\s*(\S+)$/);
        if (m && cur) { for (const e of m[1].split(',')) cur.presents[e] = m[2]; continue; }
        m = l.match(/^if=(.*)$/);
        if (m && cur) { cur.cond = parseCond(m[1], w); continue; }
        m = l.match(/^(wrong|hunch)\s*->\s*(\S+)$/);
        if (m) { (tm as any)[m[1]] = m[2]; continue; }
        throw new TeaError(`${w}: bad testimony line "${l}"`);
      }
      if (!tm.wrong) throw new TeaError(`${where()}: testimony ${tm.id} needs "wrong ->"`);
      into.testimonies[tm.id] = tm; continue;
    }

    if (!scene) throw new TeaError(`${where()}: text outside a scene: "${t}"`);

    // Narration
    if (t.startsWith('>')) { for (const part of splitLong(t.slice(1).trim())) emit({ op: 'say', who: null, text: part, line: i + 1 }); continue; }

    // Commands
    if (t.startsWith('@')) {
      const sp = t.indexOf(' ');
      const cmd = sp < 0 ? t.slice(1) : t.slice(1, sp);
      const rest = sp < 0 ? '' : t.slice(sp + 1).trim();
      const ws = words(rest);
      const { pos: p, kv: a } = kv(ws);
      const w = where();
      switch (cmd) {
        case 'bg': emit({ op: 'bg', id: p[0] === 'none' ? null : p[0], variant: p[1] && !['fade', 'cut', 'curtain'].includes(p[1]) ? p[1] : undefined, trans: p.find(x => ['fade', 'cut', 'curtain'].includes(x)) }); break;
        case 'court': emit({ op: 'court', pos: p[0] as any, who: p[1], expr: p[2] }); break;
        case 'show': {
          const ps = p.filter(x => x !== 'at');
          const pos = (ps.find(x => POS.includes(x as Pos)) || 'center') as Pos;
          const anim = ps.slice(3).find(x => !POS.includes(x as Pos));
          emit({ op: 'show', who: ps[0], expr: ps[1] || 'neutral', pos, anim }); break;
        }
        case 'hide': emit(p[0] === 'all' ? { op: 'hideall' } : { op: 'hide', who: p[0] }); break;
        case 'move': emit({ op: 'move', who: p[0], pos: p[1] as Pos }); break;
        case 'face': emit({ op: 'face', who: p[0], expr: p[1] }); break;
        case 'music': emit({ op: 'music', id: p[0] === 'stop' ? null : p[0] }); break;
        case 'sfx': emit({ op: 'sfx', id: p[0] }); break;
        case 'shake': case 'flash': emit({ op: 'fx', kind: cmd }); break;
        case 'fx': emit({ op: 'fx', kind: p[0] }); break;
        case 'bubble': emit({ op: 'bubble', who: p[0], kind: p[1] }); break;
        case 'cg': emit({ op: 'cg', id: p[0] === 'none' ? null : p[0] }); break;
        case 'item': emit({ op: 'item', id: p[0] === 'none' ? null : p[0] }); break;
        case 'evidence': emit({ op: 'evidence', action: p[0] as any, id: p[1] }); break;
        case 'profile': emit({ op: 'profile', id: p[1] ?? p[0] }); break;
        case 'mystery': emit({ op: 'mystery', action: p[0] as any, n: Number(p[1]) }); break;
        case 'flag': emit({ op: 'flag', set: p[0] === 'set', name: p[1] }); break;
        case 'goto': emit({ op: 'goto', target: p[0] }); break;
        case 'call': emit({ op: 'call', target: p[0] }); break;
        case 'return': emit({ op: 'return' }); break;
        case 'end': emit({ op: 'end' }); break;
        case 'puzzle': emit({ op: 'puzzle', id: p[0] }); break;
        case 'investigate': emit({ op: 'investigate', location: p[0] }); break;
        case 'testimony': emit({ op: 'testimony', id: p[0] }); break;
        case 'present': {
          const m = rest.match(/^"([^"]*)"\s+accept=(\S+)\s*->\s*(\S+)\s+wrong=(\S+)(\s+profiles)?$/);
          if (!m) throw new TeaError(`${w}: @present "prompt" accept=a,b -> target wrong=scene [profiles]`);
          emit({ op: 'present', prompt: m[1], accept: m[2].split(','), target: m[3], wrong: m[4], profiles: !!m[5] }); break;
        }
        case 'point': {
          const m = rest.match(/^(\S+)\s+"([^"]*)"\s+rect=(\S+)\s*->\s*(\S+)\s+wrong=(\S+)$/);
          if (!m) throw new TeaError(`${w}: @point picture "prompt" rect=x,y,w,h -> target wrong=scene`);
          emit({ op: 'point', picture: m[1], prompt: m[2], rect: rect(m[3], w), target: m[4], wrong: m[5] }); break;
        }
        case 'teacups': emit({ op: 'teacups', delta: p[0] === 'refill' ? 'refill' : Number(p[0]) }); break;
        case 'penalty': emit({ op: 'penalty', n: Number(p[0] || 1) }); break;
        case 'buttons': emit({ op: 'buttons', delta: Number(p[0]) }); break;
        case 'save': emit({ op: 'save' }); break;
        case 'title': emit({ op: 'title', text: p[0], sub: p[1] }); break;
        case 'wait': emit({ op: 'wait', ms: Number(p[0]) }); break;
        case 'case_end': emit({ op: 'case_end', n: Number(p[0]) }); break;
        case 'if': {
          const at = scene.code.length; emit({ op: 'jz', cond: parseCond(rest, w), to: -1 });
          ifs.push({ jz: at, ends: [] }); break;
        }
        case 'elif': case 'else': {
          const top = ifs[ifs.length - 1]; if (!top) throw new TeaError(`${w}: @${cmd} without @if`);
          top.ends.push(scene.code.length); emit({ op: 'jmp', to: -1 });
          if (top.jz !== null) (scene.code[top.jz] as any).to = scene.code.length;
          if (cmd === 'elif') { top.jz = scene.code.length; emit({ op: 'jz', cond: parseCond(rest, w), to: -1 }); } else top.jz = null;
          break;
        }
        case 'endif': {
          const top = ifs.pop(); if (!top) throw new TeaError(`${w}: @endif without @if`);
          const end = scene.code.length;
          if (top.jz !== null) (scene.code[top.jz] as any).to = end;
          for (const e of top.ends) (scene.code[e] as any).to = end;
          break;
        }
        case 'choice': {
          const options: any[] = [];
          while (i + 1 < lines.length && lines[i + 1].trim().startsWith('- ')) {
            i++;
            const m = lines[i].trim().match(/^- (.*?)\s*->\s*(\S+)(.*)$/);
            if (!m) throw new TeaError(`${where()}: bad choice option`);
            const ifm = m[3].match(/if=(.*?)(\s+wrong)?$/);
            options.push({ text: m[1].replace(/^"|"$/g, ''), target: m[2], wrong: /\bwrong\b/.test(m[3]) || undefined, cond: ifm ? parseCond(ifm[1].trim(), where()) : undefined });
          }
          if (!options.length) throw new TeaError(`${w}: @choice with no options`);
          emit({ op: 'choice', options, court: p.includes('court') }); break;
        }
        default: throw new TeaError(`${w}: unknown command @${cmd}`);
      }
      continue;
    }

    // Speech: who (expr): text
    const m = t.match(/^([a-z_][\w]*)(?:\s*\(([\w]+)\))?:\s*(.*)$/);
    if (m) { for (const part of splitLong(m[3])) emit({ op: 'say', who: m[1], expr: m[2], text: part, line: i + 1 }); continue; }
    throw new TeaError(`${where()}: can't parse "${t}"`);
  }
  closeScene();
}

export function emptyContent(): Content { return { scenes: {}, locations: {}, topics: {}, testimonies: {} }; }

/** Split a line longer than ~110 visible characters into several boxes at sentence ends (never inside {markup}). */
export function splitLong(text: string, max = 110): string[] {
  const vis = (s: string) => s.replace(/\{[^}]*\}/g, '').length;
  if (vis(text) <= max) return [text];
  const parts: string[] = []; let cur = ''; let depth = 0; let i = 0;
  const sentences: string[] = [];
  let buf = '';
  while (i < text.length) {
    const ch = text[i];
    if (ch === '{') { const j = text.indexOf('}', i); const tag = text.slice(i, j + 1); buf += tag; if (tag === '{/}') depth--; else if (!['{pause}'].includes(tag)) depth++; i = j + 1; continue; }
    buf += ch; i++;
    if (depth === 0 && /[.!?…]/.test(ch) && text[i] === ' ') { sentences.push(buf); buf = ''; i++; }
  }
  if (buf) sentences.push(buf);
  for (const s of sentences) {
    if (cur && vis(cur + ' ' + s) > max) { parts.push(cur); cur = s; } else cur = cur ? cur + ' ' + s : s;
  }
  if (cur) parts.push(cur);
  return parts;
}
