// Music written as note data. Steps are eighth notes ("C5:2" = a quarter note). Bars are 8 steps
// (or 6 for 6/8 tunes). Chords: one per bar, "A|B" splits a bar. See docs/06-audio.md.

export interface Track {
  bpm: number; bar?: number; melody: string; chords?: string[]; counter?: string;
  lead: 'pluck' | 'box' | 'soft' | 'brass' | 'toy' | 'strings' | 'clar'; leadVol?: number;
  counterVoice?: 'pluck' | 'box' | 'soft' | 'strings';
  padVoice?: 'pad' | 'strings'; pad?: boolean; bass?: boolean; bassStyle?: 'root' | 'walk' | 'eighths' | 'oompah';
  tick?: boolean; detune?: number; ritard?: number;
}

// "Pop Goes the Weasel" (traditional), 6/8, C major — the game's secret motif.
const WEASEL = 'C5:2 C5:1 D5:2 D5:1 E5:1 G5:1 E5:1 C5:3 C5:2 C5:1 D5:2 D5:1 E5:3 C5:3 C5:2 C5:1 D5:2 D5:1 E5:1 G5:1 E5:1 C5:3 A5:3 D5:2 F5:1 E5:3 C5:3';

const FRIGGLE = [
  'C4:1 F4:1 A4:2 G4:1 F4:1 A4:2', 'G4:2 E4:1 G4:1 C5:2 Bb4:2', 'A4:1 G4:1 F4:2 A4:1 C5:1 F5:2', 'D5:2 C5:1 Bb4:1 A4:2 G4:2',
  'C4:1 F4:1 A4:2 G4:1 F4:1 A4:2', 'G4:2 E4:1 G4:1 C5:2 Bb4:2', 'A4:1 C5:1 F5:2 D5:1 C5:1 Bb4:1 G4:1', 'A4:2 G4:2 F4:4',
].join(' ');
const FRIGGLE_CH = ['F', 'C7', 'F', 'Bb|C7', 'F', 'C7', 'F|Bb', 'C7|F'];

export const TRACKS: Record<string, Track> = {
  friggle: { bpm: 112, melody: FRIGGLE, chords: FRIGGLE_CH, lead: 'clar', leadVol: 0.18, bassStyle: 'oompah', pad: false },
  // Tiggle: the same tune an octave up (the octave digit is the one before ":"), faster, on toy piano.
  tiggle: { bpm: 138, melody: FRIGGLE.replace(/(\d)(?=:)/g, (d) => String(Number(d) + 1)), chords: FRIGGLE_CH, lead: 'toy', leadVol: 0.2, bassStyle: 'oompah', pad: false },
  investigate_night: {
    bpm: 76, lead: 'soft', leadVol: 0.12, bassStyle: 'root', padVoice: 'pad', tick: true,
    melody: 'D4:1 F4:1 A4:1 F4:1 D5:2 A4:2 C#5:1 A4:1 E4:1 A4:1 G4:2 E4:2 F4:1 A4:1 D5:1 A4:1 F5:2 D5:2 Bb4:1 D5:1 G5:1 D5:1 Bb4:2 G4:2 D4:1 F4:1 A4:1 F4:1 D5:2 A4:2 E5:1 C#5:1 A4:1 G4:1 E4:2 A4:2 G4:1 Bb4:1 D5:1 G5:1 F5:1 E5:1 D5:1 C#5:1 D5:4 -:4',
    chords: ['Dm', 'A7', 'Dm', 'Gm', 'Dm', 'A7', 'Gm', 'Dm'],
  },
  // The museum: a slow music-box waltz in 3/4 (bars of 6 eighths).
  museum: {
    bpm: 84, bar: 6, lead: 'box', leadVol: 0.14, bassStyle: 'root', padVoice: 'pad',
    melody: 'G5:2 E5:2 C5:2 D5:4 B4:2 C5:2 A4:2 F4:2 G4:6 A4:2 C5:2 F5:2 E5:4 C5:2 D5:2 B4:2 G4:2 C5:6',
    chords: ['C', 'G', 'F', 'C', 'F', 'C', 'G', 'C'],
  },
  // Epilogue: Friggle's theme, slowed right down on strings.
  epilogue: { bpm: 72, melody: FRIGGLE, chords: FRIGGLE_CH, lead: 'strings', leadVol: 0.14, bassStyle: 'root', padVoice: 'strings' },
  investigate: {
    bpm: 100, lead: 'pluck', leadVol: 0.12, bassStyle: 'walk', padVoice: 'pad',
    melody: 'D4:1 F4:1 A4:1 F4:1 D5:2 A4:2 C#5:1 A4:1 E4:1 A4:1 G4:2 E4:2 F4:1 A4:1 D5:1 A4:1 F5:2 D5:2 Bb4:1 D5:1 G5:1 D5:1 Bb4:2 G4:2 D4:1 F4:1 A4:1 F4:1 D5:2 A4:2 E5:1 C#5:1 A4:1 G4:1 E4:2 A4:2 G4:1 Bb4:1 D5:1 G5:1 F5:1 E5:1 D5:1 C#5:1 D5:4 -:4',
    chords: ['Dm', 'A7', 'Dm', 'Gm', 'Dm', 'A7', 'Gm', 'Dm'],
  },
  tension: {
    bpm: 70, lead: 'strings', leadVol: 0.12, bassStyle: 'root', padVoice: 'strings',
    melody: '-:4 G4:2 Ab4:2 G4:8 -:4 Eb5:2 D5:2 B4:8 -:4 G4:2 Ab4:2 G4:6 F4:2 Eb4:4 D4:4 B3:8',
    chords: ['Cm', 'Cm', 'Ab', 'G', 'Cm', 'Cm', 'Fm|G', 'G'],
  },
  court_lobby: {
    bpm: 96, lead: 'clar', leadVol: 0.14, bassStyle: 'root', tick: true,
    melody: 'E4:2 G4:2 B4:2 G4:2 A4:2 C5:2 E5:4 D#5:2 B4:2 F#4:2 A4:2 G4:4 E4:4 E4:2 G4:2 B4:2 E5:2 C5:2 A4:2 F#4:2 A4:2 B4:2 A4:2 G4:2 F#4:2 E4:8',
    chords: ['Em', 'Am', 'B7', 'Em', 'Em', 'Am', 'B7', 'Em'],
  },
  court_open: {
    bpm: 84, lead: 'brass', leadVol: 0.14, bassStyle: 'root', padVoice: 'strings',
    melody: 'C5:4 G4:2 C5:2 E5:4 D5:4 C5:2 B4:2 A4:2 B4:2 E4:8 F4:2 A4:2 C5:2 F5:2 E5:4 C5:4 D5:2 C5:2 B4:2 A4:2 G4:8',
    chords: ['C', 'G', 'Am', 'Em', 'F', 'C', 'Dm', 'G'],
  },
  cross_moderate: {
    bpm: 128, lead: 'strings', leadVol: 0.14, bassStyle: 'eighths', padVoice: 'pad',
    melody: 'A4:2 C5:2 E5:2 C5:1 A4:1 F5:2 E5:1 D5:1 C5:2 A4:2 B4:2 D5:2 G5:2 F5:1 D5:1 E5:4 G#4:2 B4:2 A4:2 C5:2 E5:2 A5:2 F5:2 E5:1 F5:1 A5:2 F5:2 G5:2 F5:1 E5:1 D5:2 B4:2 E5:2 D5:2 C5:2 B4:2',
    chords: ['Am', 'F', 'G', 'E', 'Am', 'F', 'G', 'E'],
  },
  pursuit: {
    bpm: 150, lead: 'brass', leadVol: 0.16, bassStyle: 'eighths', padVoice: 'strings',
    melody: 'E5:1 E5:1 A5:2 G5:1 F5:1 E5:2 D5:1 E5:1 F5:2 E5:2 C5:2 D5:1 D5:1 G5:2 F5:1 E5:1 D5:2 E5:4 B4:4 E5:1 E5:1 A5:2 G5:1 F5:1 E5:2 F5:1 G5:1 A5:2 C6:2 A5:2 B5:2 A5:1 G5:1 F5:2 D5:2 E5:4 A4:4',
    chords: ['Am', 'F', 'G', 'E', 'Am', 'F', 'G', 'E|Am'],
  },
  wadding: { bpm: 66, bar: 6, melody: WEASEL, chords: ['C', 'C|G7', 'C', 'G7|C', 'C', 'C|G7', 'Dm|F', 'G7|C'], lead: 'strings', leadVol: 0.13, padVoice: 'strings', bassStyle: 'root' },
  jack_box: { bpm: 100, bar: 6, melody: WEASEL, lead: 'box', leadVol: 0.3, pad: false, bass: false, detune: 60, ritard: 0.6 },
  sad: {
    bpm: 60, lead: 'box', leadVol: 0.25, padVoice: 'strings', bassStyle: 'root',
    melody: 'E5:4 C5:2 A4:2 F5:4 E5:2 D5:2 E5:3 D5:1 C5:2 B4:2 B4:8 A4:4 C5:2 E5:2 F5:4 A5:2 F5:2 E5:2 D5:2 C5:2 B4:2 A4:8',
    chords: ['Am', 'F', 'C', 'E', 'Am', 'F', 'E', 'Am'],
  },
  victory: {
    bpm: 140, lead: 'brass', leadVol: 0.15, bassStyle: 'oompah', padVoice: 'strings',
    melody: 'C5:1 E5:1 G5:2 C6:4 A5:2 F5:2 C5:2 F5:2 G5:2 B5:2 D6:2 B5:2 C6:4 G5:2 E5:2 C5:1 E5:1 G5:2 C6:4 A5:2 C6:2 F6:2 C6:2 B5:2 G5:2 D6:2 B5:2 C6:8',
    chords: ['C', 'F', 'G', 'C', 'C', 'F', 'G', 'C'],
  },
  puzzle: {
    bpm: 92, lead: 'box', leadVol: 0.18, bassStyle: 'root', padVoice: 'pad',
    melody: 'A4:2 C5:2 F5:2 E5:2 D5:2 F5:2 A5:4 Bb4:2 D5:2 F5:2 D5:2 C5:2 E5:2 G5:4 A4:2 C5:2 F5:2 A5:2 G5:2 F5:2 D5:4 C5:2 E5:2 G5:2 E5:2 F5:8',
    chords: ['F', 'Dm', 'Bb', 'C', 'F', 'Dm', 'Bb', 'C|F'],
  },
  title: {
    bpm: 120, bar: 6, lead: 'box', leadVol: 0.22, padVoice: 'strings', bassStyle: 'root',
    melody: 'C5:4 A4:2 F5:4 C5:2 Bb4:3 A4:1 G4:2 A4:6 C5:4 A4:2 G5:4 F5:2 E5:3 D5:1 E5:2 F5:6 F5:4 E5:2 D5:4 C5:2 Bb4:3 C5:1 D5:2 C5:6 A4:2 Bb4:2 C5:2 D5:3 E5:1 F5:2 E5:4 G4:2 F4:6',
    chords: ['F', 'Bb', 'C7', 'F', 'F', 'C', 'C7', 'F', 'Dm', 'Bb', 'Gm', 'C', 'F', 'Bb', 'C7', 'F'],
  },
};
// Aliases used by scripts.
TRACKS.cross_allegro = TRACKS.pursuit;
