import { useEffect, useState } from 'preact/hooks';
import { Game, newState, SAVE_VERSION } from '../engine/game.ts';
import type { Content, GameState } from '../engine/types.ts';
import contentJson from '../content/content.json';
import { EVIDENCE } from '../../content/evidence.ts';
import { PUZZLES } from '../../content/puzzles.ts';
import { volumes, applyVolumes } from '../audio/audio.ts';

export const SAVE_KEY = 'hh.save.auto';
const SETTINGS_KEY = 'hh.settings';

export const puzzleInfo = Object.fromEntries(Object.values(PUZZLES).map(p => [p.id, { id: p.id, ribbits: p.ribbits, required: p.required, title: p.title }]));
export const game = new Game({ content: contentJson as unknown as Content, evidence: EVIDENCE, puzzles: puzzleInfo });
(window as any).__game = game; // for tests and debugging

export interface Settings { textSpeed: number; textSize: 'normal' | 'large' | 'xl'; reduceMotion: boolean; music: number; sfx: number; blips: number; auto: boolean; contrast: boolean }
export const settings: Settings = { textSpeed: 1, textSize: 'normal', reduceMotion: false, music: 0.6, sfx: 0.8, blips: 0.6, auto: false, contrast: false };
try { Object.assign(settings, JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')); } catch { /* private mode */ }
export function saveSettings() {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* ignore */ }
  volumes.music = settings.music; volumes.sfx = settings.sfx; volumes.blips = settings.blips; applyVolumes();
  document.documentElement.dataset.textsize = settings.textSize;
  document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion);
  document.documentElement.classList.toggle('contrast', settings.contrast);
  bump();
}

export function writeSave() {
  if (game.s.mode === 'title') return;
  try { localStorage.setItem(SAVE_KEY, game.serialise()); } catch { /* ignore */ }
}
export function readSave(): GameState | null {
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return s && s.v === SAVE_VERSION ? s : null; } catch { return null; }
}
export function newGame() { game.s = newState(); game.pending = null; game.start('start'); }
export function continueGame() {
  const s = readSave(); if (!s) return newGame();
  game.s = s; game.pending = null; game.talking = null;
  if (s.stack.length === 0 && s.mode === 'investigate') { game.resume(); return; }
  if (s.stack.length === 0 && s.mode === 'trial') { game.retry(); return; }
  game.resume();
}
export function exportSave() { return btoa(unescape(encodeURIComponent(game.serialise()))); }
export function importSave(code: string) {
  const s = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
  if (s.v !== SAVE_VERSION) throw new Error('That save code is from a different version.');
  localStorage.setItem(SAVE_KEY, JSON.stringify(s));
}

// ---- tiny reactive glue ----
let ver = 0; const subs = new Set<() => void>();
export function bump() { ver++; subs.forEach(f => f()); }
game.subscribe(bump);
export function useVersion() {
  const [, set] = useState(0);
  useEffect(() => { const f = () => set(v => v + 1); subs.add(f); return () => { subs.delete(f); }; }, []);
  return ver;
}
export function totalRibbits() { return Object.values(game.s.puzzles).reduce((a, p) => a + (p.ribbits || 0), 0); }
