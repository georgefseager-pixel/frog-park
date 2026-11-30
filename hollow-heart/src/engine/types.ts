// Core content + state types shared by the engine, the UI, the compiler and the bot.

export type Pos = 'left' | 'center' | 'right' | 'farleft' | 'farright';

/** Condition expressions are compiled to a tiny AST. */
export type Cond =
  | { k: 'flag'; name: string }
  | { k: 'has'; id: string }
  | { k: 'solved'; id: string }
  | { k: 'examined'; id: string }
  | { k: 'true' }
  | { k: 'not'; a: Cond }
  | { k: 'and'; a: Cond; b: Cond }
  | { k: 'or'; a: Cond; b: Cond };

export type Instr =
  | { op: 'say'; who: string | null; expr?: string; text: string; line: number }
  | { op: 'bg'; id: string | null; variant?: string; trans?: string }
  | { op: 'court'; pos: 'defence' | 'prosecution' | 'witness' | 'judge' | 'wide' | 'lobby'; who?: string; expr?: string }
  | { op: 'show'; who: string; expr: string; pos: Pos; anim?: string }
  | { op: 'hide'; who: string }
  | { op: 'hideall' }
  | { op: 'move'; who: string; pos: Pos }
  | { op: 'face'; who: string; expr: string }
  | { op: 'music'; id: string | null }
  | { op: 'sfx'; id: string }
  | { op: 'fx'; kind: string }
  | { op: 'bubble'; who: string; kind: string }
  | { op: 'cg'; id: string | null }
  | { op: 'item'; id: string | null }
  | { op: 'evidence'; action: 'add' | 'update' | 'remove'; id: string }
  | { op: 'profile'; id: string }
  | { op: 'mystery'; action: 'open' | 'solve'; n: number }
  | { op: 'flag'; set: boolean; name: string }
  | { op: 'jz'; cond: Cond; to: number } // jump if condition false
  | { op: 'jmp'; to: number }
  | { op: 'choice'; options: { text: string; target: string; wrong?: boolean; cond?: Cond }[]; court?: boolean }
  | { op: 'goto'; target: string }
  | { op: 'call'; target: string }
  | { op: 'return' }
  | { op: 'puzzle'; id: string }
  | { op: 'investigate'; location: string }
  | { op: 'testimony'; id: string }
  | { op: 'present'; prompt: string; accept: string[]; target: string; wrong: string; profiles?: boolean }
  | { op: 'point'; picture: string; prompt: string; rect: [number, number, number, number]; target: string; wrong: string }
  | { op: 'teacups'; delta: number | 'refill' }
  | { op: 'penalty'; n: number }
  | { op: 'buttons'; delta: number }
  | { op: 'save' }
  | { op: 'title'; text: string; sub?: string }
  | { op: 'wait'; ms: number }
  | { op: 'case_end'; n: number }
  | { op: 'end' };

export interface Scene { id: string; file: string; code: Instr[] }

export interface Hotspot { id: string; rect: [number, number, number, number]; target: string; cond?: Cond }
export interface ButtonSpot { id: string; rect: [number, number, number, number] }
export interface Person { who: string; expr: string; topics: string; cond?: Cond }
export interface Exit { to: string; cond?: Cond }
export interface Location {
  id: string; name: string; bg: string; variant?: string; music?: string;
  hotspots: Hotspot[]; buttons: ButtonSpot[]; persons: Person[]; moves: Exit[];
  done?: { cond: Cond; target: string };
  exits: { label: string; cond: Cond; target: string }[];
  enter?: string; // scene run every time you arrive (once-only handled by flags)
}
export interface Topic { text: string; target: string; cond?: Cond; once?: boolean }
export interface TopicSet { id: string; topics: Topic[]; presents: Record<string, string>; presentDefault?: string }

export interface Statement { n: string; text: string; press?: string; presents: Record<string, string>; cond?: Cond }
export interface Testimony {
  id: string; witness: string; expr: string; title: string; statements: Statement[];
  wrong: string; hunch?: string; pos?: string;
  /** Can only be escaped by pressing (a hidden statement leads out). */
  unbreakable?: boolean;
}

export interface Content {
  scenes: Record<string, Scene>;
  locations: Record<string, Location>;
  topics: Record<string, TopicSet>;
  testimonies: Record<string, Testimony>;
}

export interface EvidenceDef {
  id: string; name: string; short: string; desc: string; icon?: string;
  kind?: 'evidence' | 'profile';
  doc?: string; // document page HTML-ish text (rendered as paper)
  updates?: Record<string, { short?: string; desc?: string; doc?: string }>;
}

export interface CharacterDef {
  id: string; name: string; blip: { freq: number; wave: OscillatorType; dur?: number; vol?: number };
  canvas: [number, number]; color: string;
}

export interface StageChar { who: string; expr: string; pos: Pos; anim?: string; key: number }
export interface StageState {
  bg: string | null; variant?: string; fg?: string | null;
  chars: StageChar[]; cg: string | null; item: string | null; music: string | null;
}

export type Mode = 'story' | 'investigate' | 'trial' | 'puzzle' | 'title' | 'gameover';

export interface Frame { scene: string; pc: number }

export interface Pending {
  kind: 'say' | 'choice' | 'puzzle' | 'present' | 'point' | 'investigate' | 'cross' | 'title' | 'wait' | 'case_end' | 'end';
  data?: any;
}

export interface TrialState {
  testimony: string; idx: number; phase: 'testimony' | 'cross'; snapshot: string; seen: string[];
}

export interface GameState {
  v: number;
  stack: Frame[];
  mode: Mode;
  stage: StageState;
  flags: Record<string, boolean>;
  evidence: string[]; // ordered, includes profiles
  updated: Record<string, string>; // evidence id -> update key applied
  newItems: string[];
  mysteries: Record<number, 'open' | 'solved'>;
  puzzles: Record<string, { found: boolean; solved: boolean; ribbits: number; wrong: number; hints: number }>;
  buttons: number;
  foundButtons: string[];
  examined: string[];
  readLines: string[];
  teacups: number;
  location: string | null;
  trial: TrialState | null;
  caseNo: number;
  log: { who: string | null; text: string }[];
  checkpoint?: string;
}
