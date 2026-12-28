import type { Cmd } from './sim';
import { POWERS, type PowerId } from './powers';
import type { City } from './run';
import type { Twist } from './level';
import { TITLES, type TitleId } from './titles';
import { FULL, isUp } from './ups';
import { DEFAULTS, T, type Tuning } from './tuning';
import { isWoe, type WoeId } from './woes';
/** A whole attempt: every input, squeezed by run-length, plus any tuning that differed from the defaults. */
export class Recorder {
  private runs: [number, number, number][] = []; private marks: [number, ...unknown[]][] = []; n = 0; /** How much of the start of it was spent looking at the plan. */ private plan = 0;
  constructor(private lv = 'mercer', private kit: PowerId[] = [], private ups: string[] = FULL, private city: City[] = [], private again = false, private rep = 0, private titles: TitleId[] = [], private wounds = 0, private twist: Twist[] = [], private woes: WoeId[] = [], private heard: string[] = []) {}
  /** Pick up a half-finished attempt where it stopped. */
  static from(s: string): Recorder { const d = JSON.parse(s), r = new Recorder(d.lv, d.kit, d.ups, d.city, d.again, d.rep, d.titles, d.wounds, d.twist, d.woes, d.heard); r.runs = d.runs; r.marks = d.marks; r.n = d.n; r.plan = d.plan ?? 0; return r; }
  push(c: Cmd) {
    const a = Math.round(c.mx * 20), b = Math.round(c.my * 20), l = this.runs[this.runs.length - 1];
    if (l && l[1] === a && l[2] === b) l[0]++; else this.runs.push([1, a, b]);
    if (c.leap) this.marks.push([this.n, 'l', ...c.leap]); if (c.use) this.marks.push([this.n, 'u', ...c.use]); if (c.hit) this.marks.push([this.n, 'h']); if (c.draw) this.marks.push([this.n, 'g']); if (c.shoot) this.marks.push([this.n, 's', ...c.shoot]); if (c.pick) this.marks.push([this.n, 'p', c.pick]); if (c.cast) this.marks.push([this.n, 'c', ...c.cast]);
    this.n++; if (c.plan) this.plan = this.n;
  }
  save(): string {
    const tune: Partial<Tuning> = {}; for (const k of Object.keys(DEFAULTS) as (keyof Tuning)[]) if (T[k] !== DEFAULTS[k]) tune[k] = T[k];
    return JSON.stringify({ v: 4, lv: this.lv, kit: this.kit, ups: this.ups, city: this.city, again: this.again, rep: this.rep, titles: this.titles, wounds: this.wounds, twist: this.twist, woes: this.woes, heard: this.heard, n: this.n, plan: this.plan, tune, runs: this.runs, marks: this.marks });
  }
}
/** Inputs are rounded before use, so what is recorded is exactly what was played. */
export const quantise = (c: Cmd): Cmd => ({ ...c, mx: Math.round(c.mx * 20) / 20, my: Math.round(c.my * 20) / 20 });
export function load(s: string): { lv: string; kit: PowerId[]; ups: string[]; city: City[]; again: boolean; rep: number; titles: TitleId[]; wounds: number; twist: Twist[]; woes: WoeId[]; heard: string[]; cmds: Cmd[]; tune: Partial<Tuning> } {
  const d = JSON.parse(s) as { lv?: string; kit?: PowerId[]; ups?: string[]; city?: City[]; again?: boolean; rep?: number; titles?: TitleId[]; wounds?: number; twist?: Twist[]; woes?: string[]; heard?: string[]; n: number; plan?: number; tune: Partial<Tuning>; runs: [number, number, number][]; marks: [number, string, ...unknown[]][] };
  const cmds: Cmd[] = []; for (const [n, a, b] of d.runs) for (let i = 0; i < n; i++) cmds.push({ mx: a / 20, my: b / 20 }); for (let i = 0; i < (d.plan ?? 0) && i < cmds.length; i++) cmds[i].plan = true;
  for (const [i, k, ...r] of d.marks) { if (k === 'l') cmds[i].leap = r as [number, number]; if (k === 'u') cmds[i].use = r as Cmd['use']; if (k === 'h') cmds[i].hit = true; if (k === 'g') cmds[i].draw = true; if (k === 's') cmds[i].shoot = r as [number, number]; if (k === 'p') cmds[i].pick = r[0] as PowerId; if (k === 'c') cmds[i].cast = r as [number, number]; }
  return { lv: d.lv ?? 'mercer', kit: (d.kit ?? []).filter((k) => k in POWERS), ups: (d.ups ?? FULL).filter(isUp), city: d.city ?? [], again: !!d.again, rep: d.rep ?? 0, titles: (d.titles ?? []).filter((t) => t in TITLES), wounds: d.wounds ?? 0, twist: d.twist ?? [], woes: (d.woes ?? []).filter(isWoe), heard: d.heard ?? [], cmds, tune: d.tune };
}
