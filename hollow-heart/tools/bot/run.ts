// Golden-path playthrough bot: drives the real engine headlessly from "start" to the end.
// It examines every hotspot, exhausts every topic, solves every puzzle, presses every statement,
// then presents the right evidence. A second mode (--wrong) also tries one wrong answer per testimony.
// Usage: tsx tools/bot/run.ts [--wrong] [--verbose]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Game } from '../../src/engine/game.ts';
import type { Content } from '../../src/engine/types.ts';
import { EVIDENCE } from '../../content/evidence.ts';
import { PUZZLES } from '../../content/puzzles.ts';
import { checkPuzzle } from '../../src/puzzles/check.ts';

const ROOT = join(import.meta.dirname, '..', '..');
const WRONG = process.argv.includes('--wrong');
const VERBOSE = process.argv.includes('--verbose');

export function makeGame() {
  const content: Content = JSON.parse(readFileSync(join(ROOT, 'src', 'content', 'content.json'), 'utf8'));
  const puzzles = Object.fromEntries(Object.values(PUZZLES).map(p => [p.id, { id: p.id, ribbits: p.ribbits, required: p.required, title: p.title }]));
  return new Game({ content, evidence: EVIDENCE, puzzles });
}

export function playthrough(opts: { wrong?: boolean; verbose?: boolean } = {}) {
  const g = makeGame();
  g.start('start');
  const report = { steps: 0, lines: 0, puzzles: [] as string[], testimonies: [] as string[], gameovers: 0, ended: false, caseEnds: [] as number[] };
  const triedWrong = new Set<string>();
  const doneHot = new Set<string>(); const doneTopic = new Set<string>(); const visited = new Set<string>();
  let lastProgress = 0;
  const log = (...a: any[]) => { if (opts.verbose) console.log(...a); };

  for (let step = 0; step < 50000; step++) {
    report.steps = step;
    const p = g.pending;
    if (!p) throw new Error('No pending state');
    if (g.s.mode === 'gameover') { report.gameovers++; g.retry(); continue; }
    switch (p.kind) {
      case 'say': report.lines++; if (p.data?.who !== undefined) log(`${p.data.who ?? '>'}: ${p.data.text ?? '[item ' + p.data.gotItem + ']'}`); g.advance(); break;
      case 'title': log(`== ${p.data.text} ==`); g.advanceTitle(); break;
      case 'wait': g.advance(); break;
      case 'case_end': report.caseEnds.push(p.data.n); g.advance(); break;
      case 'choice': {
        const f = g.s.stack[g.s.stack.length - 1];
        const ins: any = g.d.content.scenes[f.scene].code[f.pc];
        const ok = p.data.options.find((o: any) => !ins.options[o.i].wrong) || p.data.options[0];
        g.choose(ok.i); break;
      }
      case 'puzzle': {
        const def = PUZZLES[p.data.id];
        if (!checkPuzzle(def, def.solution)) throw new Error(`Puzzle ${def.id}: its own solution fails its checker`);
        report.puzzles.push(def.id); log(`[puzzle ${def.id} solved]`);
        g.puzzleDone(true); break;
      }
      case 'present': {
        const f = g.s.stack[g.s.stack.length - 1]; const ins: any = g.d.content.scenes[f.scene].code[f.pc];
        const have = ins.accept.find((a: string) => g.s.evidence.includes(a));
        if (!have) throw new Error(`Present prompt in ${f.scene} needs one of ${ins.accept} but the player has none`);
        g.present(have); break;
      }
      case 'point': {
        const f = g.s.stack[g.s.stack.length - 1]; const ins: any = g.d.content.scenes[f.scene].code[f.pc];
        g.point(ins.rect[0] + ins.rect[2] / 2, ins.rect[1] + ins.rect[3] / 2); break;
      }
      case 'cross': {
        const tr = g.s.trial!; const t = g.d.content.testimonies[tr.testimony];
        const sts = g.visibleStatements(t);
        if (!report.testimonies.includes(t.id)) report.testimonies.push(t.id);
        // press everything once
        const unpressed = sts.findIndex(s => !tr.seen.includes(s.n));
        if (unpressed >= 0) { while (g.s.trial!.idx !== unpressed) g.crossStep(1); g.press(); break; }
        if (opts.wrong && !triedWrong.has(t.id)) {
          triedWrong.add(t.id);
          const bad = g.s.evidence.find(e => !sts[g.s.trial!.idx].presents[e]);
          if (bad) { g.present(bad); break; }
        }
        const target = sts.findIndex(s => Object.keys(s.presents).some(e => g.s.evidence.includes(e)));
        if (target < 0) throw new Error(`Testimony ${t.id}: no statement can be broken with the evidence held (${g.s.evidence.join(',')})`);
        while (g.s.trial!.idx !== target) g.crossStep(1);
        const ev = Object.keys(sts[target].presents).find(e => g.s.evidence.includes(e))!;
        log(`[present ${ev} at ${t.id}.${sts[target].n}]`);
        g.present(ev); break;
      }
      case 'investigate': {
        const loc = g.location()!; visited.add(loc.id);
        const h = g.hotspots().find(h => !doneHot.has(`${loc.id}.${h.id}`) || !g.isExamined(h.id));
        if (h) { doneHot.add(`${loc.id}.${h.id}`); g.examine(h.rect[0] + h.rect[2] / 2, h.rect[1] + h.rect[3] / 2); lastProgress = step; break; }
        const b = loc.buttons.find(b => !g.s.foundButtons.includes(b.id));
        if (b) { g.examine(b.rect[0] + b.rect[2] / 2, b.rect[1] + b.rect[3] / 2); break; }
        let talked = false;
        for (const per of g.persons()) {
          const t = g.topicsFor(per.who).find(t => !t.seen && !doneTopic.has(`${loc.id}.${per.who}.${t.i}.${JSON.stringify(g.s.flags).length}`));
          if (t) { doneTopic.add(`${loc.id}.${per.who}.${t.i}.${JSON.stringify(g.s.flags).length}`); g.talkTo(per.who); g.topic(per.who, t.i); talked = true; lastProgress = step; break; }
        }
        if (talked) break;
        g.talkTo(null);
        const ex = g.exits()[0];
        if (ex) { g.takeExit(ex.i); break; }
        // newly available hotspots (conditions) reset: re-check all; then move on
        const moves = g.moves().map(m => m.to);
        const next = moves.find(m => !visited.has(m)) || moves[(step >> 3) % Math.max(1, moves.length)];
        if (step - lastProgress > 400) throw new Error(`Stuck in investigation at ${loc.id}. Evidence: ${g.s.evidence.join(',')}. Flags: ${Object.keys(g.s.flags).filter(k => g.s.flags[k]).join(',')}`);
        if (!next) throw new Error(`Dead end at ${loc.id}: nothing left and nowhere to go`);
        g.moveTo(next); break;
      }
      case 'end': report.ended = true; return { g, report };
      default: throw new Error(`Unhandled pending ${p.kind}`);
    }
  }
  throw new Error('Bot did not finish within the step limit');
}

if (process.argv[1]?.endsWith('run.ts')) {
  try {
    const { g, report } = playthrough({ wrong: WRONG, verbose: VERBOSE });
    console.log(`bot ok: ${report.lines} lines, puzzles [${report.puzzles.join(' ')}], testimonies [${report.testimonies.join(' ')}], game overs ${report.gameovers}, cases ended [${report.caseEnds}]`);
    console.log(`evidence: ${g.s.evidence.length} items; buttons ${g.s.buttons}; ribbits ${Object.values(g.s.puzzles).reduce((a, p) => a + p.ribbits, 0)}`);
  } catch (e) { console.error('BOT FAILED:', (e as Error).message); process.exit(1); }
}
