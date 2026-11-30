import type { CharacterDef } from '../src/engine/types.ts';

const c = (id: string, name: string, freq: number, wave: OscillatorType, canvas: [number, number], color: string, dur = 0.045): CharacterDef =>
  ({ id, name, blip: { freq, wave, dur }, canvas, color });

/** Every speaking character. Canvas sizes match art/bible.json. */
export const CHARACTERS: Record<string, CharacterDef> = Object.fromEntries([
  c('friggle', 'Friggle', 330, 'square', [160, 192], '#93b77d'),
  c('tiggle', 'Tiggle', 620, 'triangle', [128, 160], '#a3dc5a', 0.035),
  c('percival', 'Sir Percival', 220, 'sawtooth', [160, 192], '#8a5a3b'),
  c('hootleby', 'Judge', 150, 'sine', [160, 192], '#a77b52', 0.06),
  c('basset', 'Inspector Basset', 120, 'triangle', [160, 192], '#c99a63', 0.06),
  c('wadding', 'Dr. Wadding', 280, 'sine', [160, 192], '#e2dccf'),
  c('wolstan', 'Wolstan', 140, 'sawtooth', [160, 192], '#8d8f99'),
  c('crumpet', 'Mrs. Crumpet', 250, 'triangle', [160, 192], '#c8904f'),
  c('pip', 'Pip', 700, 'square', [128, 160], '#9a9aa3', 0.03),
  c('montague', 'Montague', 400, 'sawtooth', [192, 192], '#2f6db5'),
  c('colonel', 'Colonel Ruffleton', 110, 'square', [160, 192], '#8e7a6b'),
  c('marvello', 'Marvello', 360, 'square', [160, 192], '#e07a35'),
  c('tortle', 'Prof. Tortle', 180, 'sine', [160, 192], '#7f8a4a'),
  c('quill', 'Mr. Quill', 450, 'square', [160, 192], '#2b2f3d'),
  c('loftwick', 'Lady Loftwick', 520, 'sine', [160, 192], '#f7f3f0'),
  c('cogwell', 'Mr. Cogwell', 160, 'sawtooth', [160, 192], '#b8bcc4'),
  c('nell', 'Nell', 480, 'triangle', [160, 192], '#c9452f'),
  c('pinch', 'Miss Pinch', 420, 'sine', [160, 192], '#2a2830'),
  c('satin', 'Satin', 460, 'sine', [160, 192], '#e8e4dc'),
  c('tock', 'Tock', 900, 'square', [160, 192], '#c9a24a', 0.02),
  c('gerald', 'Gerald', 200, 'triangle', [160, 240], '#e8b964'),
  c('agatha', 'Agatha', 300, 'sine', [160, 192], '#d98a8a'),
  c('young_friggle', 'Friggle', 360, 'square', [160, 192], '#93b77d'),
  c('constable', 'Constable', 260, 'square', [160, 192], '#34416e'),
  c('crowd', 'Gallery', 300, 'triangle', [160, 192], '#888'),
].map(x => [x.id, x]));
