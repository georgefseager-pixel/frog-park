// Compile all .tea scripts, lint them against the game data, and write src/content/*.json.
// Usage: tsx tools/content/build.ts [--strict]
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { compileTea, emptyContent, TeaError } from './teacup.ts';
import type { Content, Instr } from '../../src/engine/types.ts';
import { CHARACTERS } from '../../content/characters.ts';
import { EVIDENCE } from '../../content/evidence.ts';
import { PUZZLES } from '../../content/puzzles.ts';
import { MYSTERIES } from '../../content/mysteries.ts';

const ROOT = join(import.meta.dirname, '..', '..');

function walk(dir: string, ext: string, out: string[] = []) {
  if (!existsSync(dir)) return out;
  for (const f of readdirSync(dir).sort()) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, ext, out); else if (f.endsWith(ext)) out.push(p);
  }
  return out;
}

export function buildContent(): { content: Content; errors: string[]; warnings: string[]; stats: any } {
  const content = emptyContent();
  const errors: string[] = []; const warnings: string[] = [];
  for (const f of walk(join(ROOT, 'content', 'cases'), '.tea')) {
    try { compileTea(relative(ROOT, f), readFileSync(f, 'utf8'), content); }
    catch (e) { if (e instanceof TeaError) errors.push(e.message); else throw e; }
  }
  const bible = JSON.parse(readFileSync(join(ROOT, 'art', 'bible.json'), 'utf8'));
  const sceneIds = new Set(Object.keys(content.scenes));
  const needScene = (id: string | undefined, where: string) => { if (id && !sceneIds.has(id)) errors.push(`${where}: unknown scene "${id}"`); };
  const needEv = (id: string, where: string) => { if (!EVIDENCE[id]) errors.push(`${where}: unknown evidence/profile "${id}"`); };
  const exprOk = (who: string, expr: string) => {
    const b = bible.characters[who];
    return !b || !b.expressions || expr in b.expressions || ('pose_' + expr) in b.expressions || existsSync(join(ROOT, 'public', 'assets', 'chars', who, expr + '.png'));
  };

  let words = 0, boxes = 0; const perChar: Record<string, number> = {};
  for (const s of Object.values(content.scenes)) {
    for (const ins of s.code) {
      const w = `${s.file} [${s.id}]`;
      switch (ins.op) {
        case 'say': {
          boxes++; const plain = ins.text.replace(/\{[^}]*\}/g, ''); words += plain.split(/\s+/).filter(Boolean).length;
          if (ins.who) { perChar[ins.who] = (perChar[ins.who] || 0) + 1; if (!CHARACTERS[ins.who]) errors.push(`${s.file}:${ins.line}: unknown speaker "${ins.who}"`); }
          if (ins.who && ins.expr && !exprOk(ins.who, ins.expr)) errors.push(`${s.file}:${ins.line}: ${ins.who} has no expression "${ins.expr}"`);
          if (plain.length > 120) warnings.push(`${s.file}:${ins.line}: long line (${plain.length} chars)`);
          break;
        }
        case 'show': case 'face': if (!CHARACTERS[ins.who]) errors.push(`${w}: unknown character "${ins.who}"`); else if (!exprOk(ins.who, ins.expr)) errors.push(`${w}: ${ins.who} has no expression "${ins.expr}"`); break;
        case 'court': if (ins.who && !exprOk(ins.who, ins.expr || 'neutral')) errors.push(`${w}: ${ins.who} has no expression "${ins.expr}"`); break;
        case 'goto': case 'call': needScene(ins.target, w); break;
        case 'choice': ins.options.forEach(o => needScene(o.target, w)); break;
        case 'present': needScene(ins.target, w); needScene(ins.wrong, w); ins.accept.forEach(a => needEv(a, w)); break;
        case 'point': needScene(ins.target, w); needScene(ins.wrong, w); break;
        case 'evidence': case 'profile': needEv(ins.id, w); break;
        case 'puzzle': if (!PUZZLES[ins.id]) errors.push(`${w}: unknown puzzle ${ins.id}`); break;
        case 'investigate': if (!content.locations[ins.location]) errors.push(`${w}: unknown location ${ins.location}`); break;
        case 'testimony': if (!content.testimonies[ins.id]) errors.push(`${w}: unknown testimony ${ins.id}`); break;
        case 'mystery': if (!MYSTERIES[ins.n]) errors.push(`${w}: unknown mystery ${ins.n}`); break;
      }
    }
  }
  for (const l of Object.values(content.locations)) {
    const w = `location ${l.id}`;
    l.hotspots.forEach(h => needScene(h.target, w)); l.exits.forEach(e => needScene(e.target, w)); needScene(l.done?.target, w); needScene(l.enter, w);
    l.moves.forEach(m => { if (!content.locations[m.to]) errors.push(`${w}: unknown move target ${m.to}`); });
    for (const h of l.hotspots) {
      let own = 0, tot = 0;
      for (let yy = h.rect[1]; yy < h.rect[1] + h.rect[3]; yy += 2) for (let xx = h.rect[0]; xx < h.rect[0] + h.rect[2]; xx += 2) {
        tot++; const smaller = l.hotspots.some(o => o !== h && o.rect[2] * o.rect[3] < h.rect[2] * h.rect[3] && xx >= o.rect[0] && xx <= o.rect[0] + o.rect[2] && yy >= o.rect[1] && yy <= o.rect[1] + o.rect[3]);
        if (!smaller) own++;
      }
      if (own / tot < 0.3) errors.push(`${w}: hotspot ${h.id} is mostly covered by smaller hotspots (${Math.round(own / tot * 100)}% tappable)`);
    }
    l.persons.forEach(p => { if (!content.topics[p.topics]) errors.push(`${w}: unknown topics ${p.topics}`); if (!CHARACTERS[p.who]) errors.push(`${w}: unknown person ${p.who}`); });
  }
  for (const t of Object.values(content.topics)) {
    const w = `topics ${t.id}`;
    t.topics.forEach(x => needScene(x.target, w)); Object.entries(t.presents).forEach(([e, s]) => { needEv(e, w); needScene(s, w); }); needScene(t.presentDefault, w);
  }
  for (const t of Object.values(content.testimonies)) {
    const w = `testimony ${t.id}`;
    needScene(t.wrong, w); needScene(t.hunch, w);
    if (!CHARACTERS[t.witness]) errors.push(`${w}: unknown witness ${t.witness}`);
    for (const s of t.statements) { needScene(s.press, w); Object.entries(s.presents).forEach(([e, sc]) => { needEv(e, w); needScene(sc, w); }); }
    if (!t.unbreakable && !t.statements.some(s => Object.keys(s.presents).length)) errors.push(`${w}: no statement can be broken`);
  }

  // Reachability from "start"
  const seen = new Set<string>(); const seenLoc = new Set<string>(); const q: string[] = ['start'];
  const visitLoc = (id: string) => {
    if (seenLoc.has(id)) return; seenLoc.add(id);
    const l = content.locations[id]; if (!l) return;
    l.hotspots.forEach(h => q.push(h.target)); l.exits.forEach(e => q.push(e.target)); if (l.done) q.push(l.done.target); if (l.enter) q.push(l.enter);
    l.moves.forEach(m => visitLoc(m.to));
    l.persons.forEach(p => { const t = content.topics[p.topics]; if (!t) return; t.topics.forEach(x => q.push(x.target)); Object.values(t.presents).forEach(s => q.push(s)); if (t.presentDefault) q.push(t.presentDefault); });
  };
  while (q.length) {
    const id = q.pop()!; if (seen.has(id) || !content.scenes[id]) continue; seen.add(id);
    for (const ins of content.scenes[id].code as Instr[]) {
      if (ins.op === 'goto' || ins.op === 'call') q.push(ins.target);
      if (ins.op === 'choice') ins.options.forEach(o => q.push(o.target));
      if (ins.op === 'present' || ins.op === 'point') { q.push(ins.target); q.push(ins.wrong); }
      if (ins.op === 'investigate') visitLoc(ins.location);
      if (ins.op === 'testimony') { const t = content.testimonies[ins.id]; if (t) { q.push(t.wrong); if (t.hunch) q.push(t.hunch); t.statements.forEach(s => { if (s.press) q.push(s.press); Object.values(s.presents).forEach(x => q.push(x)); }); } }
    }
  }
  for (const id of sceneIds) if (!seen.has(id)) warnings.push(`unreachable scene ${id} (${content.scenes[id].file})`);

  return { content, errors, warnings, stats: { scenes: sceneIds.size, boxes, words, perChar } };
}

function assetManifest() {
  const dir = join(ROOT, 'public', 'assets');
  const files = walk(dir, '.png').map(f => relative(dir, f).replace(/\\/g, '/'));
  return files;
}

if (process.argv[1] && process.argv[1].endsWith('build.ts')) {
  const { content, errors, warnings, stats } = buildContent();
  for (const w of warnings) console.warn('warn:', w);
  if (errors.length) { for (const e of errors) console.error('ERROR:', e); console.error(`${errors.length} error(s)`); process.exit(1); }
  const out = join(ROOT, 'src', 'content'); if (!existsSync(out)) mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'content.json'), JSON.stringify(content));
  writeFileSync(join(out, 'assets.json'), JSON.stringify(assetManifest()));
  console.log(`content ok: ${stats.scenes} scenes, ${stats.boxes} boxes, ${stats.words} words, ${warnings.length} warning(s)`);
}
