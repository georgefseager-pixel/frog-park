/**
 * What's on the records, and what's still coming out of the radio. Every tune is made up as it goes, a bar at a
 * time, and is the same each time it's played. Nothing here makes a sound: it's only what the notes are.
 */
import { makeRng } from './rng';

export type Voice = 'horn' | 'tuba' | 'piano' | 'choir' | 'pluck' | 'reed' | 'vibes' | 'bass' | 'brush' | 'guitar' | 'kick' | 'snare';
/** `at` and `long` are in beats, `pitch` in semitones, where 69 is the A an orchestra tunes to. */
export type Note = { readonly at: number; readonly long: number; readonly pitch: number; readonly loud: number; readonly voice: Voice };

type Chord = readonly [root: number, ...rest: number[]];
type Song = {
  readonly beats: number;
  /** Beats a minute. */
  readonly pace: number;
  readonly key: number;
  /** How late every other half beat comes: 0.5 is straight, and 0.66 swings. */
  readonly swing: number;
  /** The notes of the tune's scale, in semitones above the key. */
  readonly scale: readonly number[];
  /** Each part's chords, a bar each, as steps of the scale. */
  readonly parts: Readonly<Record<string, readonly Chord[]>>;
  readonly order: string;
  readonly play: (bar: Bar) => Note[];
};
type Bar = { readonly chord: readonly number[]; readonly tune: readonly Note[]; readonly n: number; readonly song: Song; readonly last: boolean };

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];
const triad = (step: number): Chord => [step, step + 2, step + 4];
const seventh = (step: number): Chord => [step, step + 2, step + 4, step + 6];
const bars = (steps: string, of: (step: number) => Chord = triad) => [...steps].map((each) => of(Number(each) - 1));

/** A step of a scale, as a note. Steps go on up into the next octave, and down below. */
const noteOf = ({ key, scale }: Pick<Song, 'key' | 'scale'>, step: number) => key + scale[((step % scale.length) + scale.length) % scale.length]! + Math.floor(step / scale.length) * 12;

const hold = (voice: Voice, chord: readonly number[], at: number, long: number, loud: number, up = 0): Note[] => chord.map((pitch) => ({ at, long, pitch: pitch + up, loud, voice }));
const under = (pitch: number, top: number) => pitch - Math.max(Math.ceil((pitch - top) / 12), 0) * 12;

const SONGS = {
  /** A slow march, with the tune on top and the tuba on the beat. */
  brass: {
    beats: 4, pace: 92, key: 58, swing: 0.5, scale: MAJOR, order: 'AABA',
    parts: { A: bars('15461451'), B: bars('66442255') },
    play: ({ chord, tune }) => [
      ...tune.map((note) => ({ ...note, voice: 'horn' as const, loud: note.loud * 0.9 })),
      ...tune.filter(({ long }) => long >= 1).map((note) => ({ ...note, voice: 'horn' as const, pitch: note.pitch - 5 - (note.pitch % 2), loud: note.loud * 0.35 })).filter(({ pitch }) => chord.some((each) => (pitch - each) % 12 === 0)),
      ...[0, 2].map((at, i) => ({ at, long: 0.8, pitch: under(chord[i ? 2 : 0]!, 46), loud: 0.75, voice: 'tuba' as const })),
      ...[1, 3].flatMap((at) => hold('horn', chord, at, 0.4, 0.2)),
    ],
  },
  /** Broken chords in the left hand, and not much in the right. */
  piano: {
    beats: 3, pace: 76, key: 61, swing: 0.5, scale: MINOR, order: 'ABAC',
    parts: { A: bars('1164'), B: bars('3751'), C: bars('4515') },
    play: ({ chord, tune }) => [
      ...tune.map((note) => ({ ...note, voice: 'piano' as const, pitch: note.pitch + 12 })),
      { at: 0, long: 3, pitch: under(chord[0]!, 50), loud: 0.5, voice: 'piano' },
      ...[1, 2, 1, 2, 1].map((i, n) => ({ at: 0.5 + n * 0.5, long: 1.2, pitch: chord[n % 2 ? i : 0]! + (n % 2 ? 0 : 12) - 12, loud: 0.2 + (n === 1 ? 0.06 : 0), voice: 'piano' as const })),
    ],
  },
  /** Four parts, a long room, and no hurry at all. */
  choir: {
    beats: 4, pace: 58, key: 55, swing: 0.5, scale: DORIAN, order: 'ABAC',
    parts: { A: bars('1471'), B: bars('3475'), C: bars('4651') },
    play: ({ chord, tune }) => [
      ...tune.filter(({ at }) => at % 2 === 0).map((note) => ({ ...note, long: 2, pitch: note.pitch + 7 - (note.pitch % 12 > 6 ? 0 : 7), voice: 'choir' as const, loud: 0.5 })),
      ...hold('choir', [chord[0]! - 12, chord[2]! - 12, chord[1]!], 0, 4, 0.34),
    ],
  },
  /** One voice's worth of tune, plucked, over a drone. */
  folk: {
    beats: 6, pace: 168, key: 62, swing: 0.5, scale: DORIAN, order: 'AABB',
    parts: { A: bars('11741175'), B: bars('44714571') },
    play: ({ chord, tune, n }) => [
      ...tune.map((note) => ({ ...note, voice: 'reed' as const, loud: note.loud * 0.55 })),
      ...[0, 2, 3, 5].map((at, i) => ({ at, long: 1.4, pitch: chord[i % 3]! - (i ? 0 : 12), loud: i % 2 ? 0.26 : 0.42, voice: 'pluck' as const })),
      ...(n % 2 ? [] : [{ at: 0, long: 12, pitch: 38, loud: 0.16, voice: 'reed' as const }]),
    ],
  },
  /** The bass walks, the brushes swish, and somebody plays when they feel like it. */
  jazz: {
    beats: 4, pace: 104, key: 58, swing: 0.66, scale: MAJOR, order: 'AABA',
    parts: { A: bars('16252531', seventh), B: bars('36253625', seventh) },
    play: ({ chord, tune, n, song }) => [
      ...tune.map((note) => ({ ...note, voice: 'vibes' as const, pitch: note.pitch + 12, loud: note.loud * 0.7 })),
      ...[0, 1, 2, 3].map((at) => ({ at, long: 0.95, pitch: under(at === 3 ? noteOf(song, n) : chord[at]!, 50), loud: at % 2 ? 0.42 : 0.55, voice: 'bass' as const })),
      ...[0, 1, 1 + song.swing, 2, 3, 3 + song.swing].map((at) => ({ at, long: 0.25, pitch: 60, loud: at % 2 === 1 ? 0.3 : 0.16, voice: 'brush' as const })),
      ...(n % 2 ? hold('piano', chord.slice(1), song.swing, 0.5, 0.15) : hold('piano', chord.slice(1), 2 + song.swing, 0.9, 0.14)),
    ],
  },
  /** Three chords, played too loud for the microphone. */
  rock: {
    beats: 4, pace: 132, key: 52, swing: 0.5, scale: MINOR, order: 'AABA',
    parts: { A: bars('11671164'), B: bars('44116677') },
    play: ({ chord, tune, last }) => [
      ...tune.map((note) => ({ ...note, voice: 'guitar' as const, pitch: note.pitch + 12, loud: note.loud * 0.42 })),
      ...Array.from({ length: 8 }, (_, i) => [chord[0]! - 12, chord[2]! - 12].map((pitch) => ({ at: i / 2, long: i % 4 === 3 ? 0.5 : 0.34, pitch, loud: i % 2 ? 0.2 : 0.28, voice: 'guitar' as const }))).flat(),
      ...[0, 2, 2.5].map((at) => ({ at, long: 0.3, pitch: 36, loud: 0.7, voice: 'kick' as const })),
      ...[1, 3, ...(last ? [3.5, 3.75] : [])].map((at) => ({ at, long: 0.2, pitch: 50, loud: 0.5, voice: 'snare' as const })),
      ...Array.from({ length: 8 }, (_, i) => ({ at: i / 2, long: 0.1, pitch: 72, loud: i % 2 ? 0.1 : 0.16, voice: 'brush' as const })),
    ],
  },
} as const satisfies Record<string, Song>;
export type SongKey = keyof typeof SONGS;
export const SONG_KEYS = Object.keys(SONGS) as SongKey[];

/** How a bar's tune is broken up, in halves of a beat, for each number of beats. */
const SHAPES: Readonly<Record<number, readonly (readonly number[])[]>> = {
  3: [[4, 2], [2, 1, 1, 2], [6], [3, 1, 2]],
  4: [[2, 2, 4], [3, 1, 2, 2], [2, 1, 1, 4], [4, 2, 2], [1, 1, 2, 4]],
  6: [[4, 2, 4, 2], [2, 2, 2, 4, 2], [2, 2, 2, 2, 2, 2], [6, 4, 2]],
};

export const secondsABeat = (key: SongKey) => 60 / SONGS[key].pace;
export const beatsABar = (key: SongKey) => SONGS[key].beats;
/** How many bars there are before it comes round again. */
export const barsIn = (key: SongKey): number => {
  const { order, parts } = SONGS[key] as Song;
  return [...order].reduce((sum, part) => sum + parts[part]!.length, 0);
};

/** Everything played in one bar. */
export function barOf(key: SongKey, bar: number): Note[] {
  const song: Song = SONGS[key];
  let n = bar % barsIn(key);
  let part = '';
  for (part of song.order) {
    if (n < song.parts[part]!.length) break;
    n -= song.parts[part]!.length;
  }
  const chords = song.parts[part]!;
  const last = n === chords.length - 1;
  const chord = chords[n]!.map((step) => noteOf(song, step));
  // The same part has the same tune wherever it comes, which is what makes it one.
  const rng = makeRng(part.charCodeAt(0) * 131 + n * 17 + key.length * 1009 + key.charCodeAt(0));
  const shapes = SHAPES[song.beats]!;
  // Bars answer each other: the third goes like the first.
  const shape = last ? [song.beats * 2 - 1] : shapes[Math.floor(makeRng(part.charCodeAt(0) * 7 + (n % 2) * 31 + key.length)() * shapes.length)]!;
  const tune: Note[] = [];
  let step = chords[n]![0] + [0, 2, 4][Math.floor(rng() * 3)]! + (n % 4 === 2 ? 2 : 0);
  let at = 0;
  for (const halves of shape) {
    const strong = at % 2 === 0;
    if (strong) {
      // On the beat it's one of the chord's own notes, whichever's nearest.
      const own = chords[n]!.flatMap((each) => [each - 7, each, each + 7]);
      step = own.reduce((best, each) => (Math.abs(each - step) < Math.abs(best - step) ? each : best));
    }
    const beat = Math.floor(at / 2) + (at % 2 ? song.swing : 0);
    tune.push({ at: beat, long: halves / 2, pitch: noteOf(song, step), loud: strong ? 0.62 : 0.48, voice: 'piano' });
    at += halves;
    step += [-1, 1, 1, -1, 2, -2][Math.floor(rng() * 6)]!;
    step = Math.min(Math.max(step, 0), 9);
  }
  return song.play({ chord, tune, n, song, last });
}
