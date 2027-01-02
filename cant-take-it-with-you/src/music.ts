/**
 * What's on the records, and what's still coming out of the radio. Every tune is made up as it goes, a bar at a
 * time, and is the same each time it's played. Nothing here makes a sound: it's only what the notes are.
 */
import { makeRng, type Rng } from './rng';

export type Voice = 'horn' | 'tuba' | 'piano' | 'choir' | 'pluck' | 'reed' | 'vibes' | 'bass' | 'brush' | 'guitar' | 'kick' | 'snare' | 'strings' | 'keys' | 'bow';
/** `at` and `long` are in beats, `pitch` in semitones, where 69 is the A an orchestra tunes to. */
export type Note = { readonly at: number; readonly long: number; readonly pitch: number; readonly loud: number; readonly voice: Voice; /** How far out of tune, in hundredths of a semitone, and how badly it's played, from 0 to 1. */ readonly off?: number; readonly rough?: number };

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
const BLUE = [0, 2, 4, 5, 7, 9, 10];
const triad = (step: number): Chord => [step, step + 2, step + 4];
const seventh = (step: number): Chord => [step, step + 2, step + 4, step + 6];
const bars = (steps: string, of: (step: number) => Chord = triad) => [...steps].map((each) => of(Number(each) - 1));

/** A step of a scale, as a note. Steps go on up into the next octave, and down below. */
const noteOf = ({ key, scale }: Pick<Song, 'key' | 'scale'>, step: number) => key + scale[((step % scale.length) + scale.length) % scale.length]! + Math.floor(step / scale.length) * 12;

const hold = (voice: Voice, chord: readonly number[], at: number, long: number, loud: number, up = 0): Note[] => chord.map((pitch) => ({ at, long, pitch: pitch + up, loud, voice }));
const under = (pitch: number, top: number) => pitch - Math.max(Math.ceil((pitch - top) / 12), 0) * 12;

/** The first of each kind of music. */
const FIRST = {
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
  /** Twelve bars of it, and a bass that never gets anywhere. */
  blues: {
    beats: 4, pace: 84, key: 52, swing: 0.66, scale: BLUE, order: 'AA',
    parts: { A: [0, 3, 0, 0, 3, 3, 0, 0, 4, 3, 0, 4].map(seventh) },
    play: ({ chord, tune, song, n }) => [
      ...tune.filter(({ at }, i) => at < 2.5 || i % 2 === n % 2).map((note) => ({ ...note, voice: 'guitar' as const, pitch: note.pitch + 12, loud: note.loud * 0.34 })),
      ...[0, 1, 2, 3].flatMap((at) => [{ at, long: 0.6, pitch: under(chord[at % 2 ? 2 : 0]!, 50), loud: 0.5, voice: 'bass' as const }, { at: at + song.swing, long: 0.3, pitch: under(chord[at % 2 ? 3 : 1]!, 52), loud: 0.3, voice: 'bass' as const }]),
      ...hold('piano', chord.slice(1, 3), 1 + song.swing, 0.4, 0.2, 12), ...hold('piano', chord.slice(1, 3), 3 + song.swing, 0.3, 0.16, 12),
      ...[1, 3].map((at) => ({ at, long: 0.2, pitch: 50, loud: 0.2, voice: 'snare' as const })),
      ...[0, 1, 2, 3].map((at) => ({ at: at + (at % 2 ? song.swing : 0), long: 0.1, pitch: 72, loud: 0.13, voice: 'brush' as const })),
    ],
  },
  /** Everything's behind the beat but the drummer. */
  soul: {
    beats: 4, pace: 98, key: 57, swing: 0.54, scale: MAJOR, order: 'AABA',
    parts: { A: bars('16251625', seventh), B: bars('44332255', seventh) },
    play: ({ chord, tune, n }) => [
      ...tune.map((note) => ({ ...note, voice: 'vibes' as const, pitch: note.pitch + 12, loud: note.loud * 0.55 })),
      ...[0, 0.75, 1.5, 2.5, 3.5].map((at, i) => ({ at, long: 0.5, pitch: under(chord[[0, 0, 2, 3, 2][i]!]!, 46), loud: i % 2 ? 0.4 : 0.6, voice: 'bass' as const })),
      ...(n % 4 === 3 ? [1.5, 2, 3.5] : [2.5]).flatMap((at) => hold('horn', chord.slice(0, 3), at, 0.3, 0.2, 12)),
      ...hold('choir', chord.slice(1), 0, 3.6, 0.09, 12),
      ...[0, 1.5, 2].map((at) => ({ at, long: 0.3, pitch: 36, loud: 0.6, voice: 'kick' as const })),
      ...[1, 3].map((at) => ({ at, long: 0.2, pitch: 50, loud: 0.36, voice: 'snare' as const })),
      ...Array.from({ length: 8 }, (_, i) => ({ at: i / 2, long: 0.1, pitch: 72, loud: i % 2 ? 0.08 : 0.13, voice: 'brush' as const })),
    ],
  },
  /** Boom-chick, and somebody plucking away over the top of it. */
  country: {
    beats: 4, pace: 142, key: 55, swing: 0.52, scale: MAJOR, order: 'AABA',
    parts: { A: bars('11441151'), B: bars('44112255') },
    play: ({ chord, tune }) => [
      ...tune.map((note) => ({ ...note, voice: 'pluck' as const, pitch: note.pitch + 12, loud: note.loud * 0.85 })),
      ...tune.filter(({ long }) => long >= 1).map((note) => ({ ...note, at: note.at + 0.5, long: 0.5, voice: 'pluck' as const, pitch: note.pitch + 7, loud: note.loud * 0.3 })),
      ...[0, 2].map((at, i) => ({ at, long: 0.9, pitch: under(chord[i ? 2 : 0]!, 48), loud: 0.6, voice: 'bass' as const })),
      ...[1, 3].flatMap((at) => hold('pluck', chord, at, 0.3, 0.2)),
      ...[0, 1, 2, 3].map((at) => ({ at: at + 0.5, long: 0.1, pitch: 72, loud: 0.14, voice: 'brush' as const })),
    ],
  },
} as const satisfies Record<string, Song>;

/** The others go about it the same way as the first, with a tune, a key and a pace of their own. */
const SONGS = {
  ...FIRST,
  brass2: { ...FIRST.brass, pace: 112, key: 56, order: 'ABAC', parts: { A: bars('1155'), B: bars('4125'), C: bars('4151') } },
  piano2: { ...FIRST.piano, pace: 138, key: 57, scale: MINOR, order: 'AABA', parts: { A: bars('17654651'), B: bars('36472511') } },
  choir2: { ...FIRST.choir, pace: 66, key: 53, scale: MAJOR, order: 'AAB', parts: { A: bars('14515641'), B: bars('62514551') } },
  folk2: { ...FIRST.folk, pace: 208, key: 64, scale: MINOR, order: 'AABB', parts: { A: bars('11771157'), B: bars('36773671') } },
  jazz2: { ...FIRST.jazz, pace: 176, key: 53, scale: DORIAN, order: 'AABA', parts: { A: bars('14147361', seventh), B: bars('44117755', seventh) } },
  rock2: { ...FIRST.rock, pace: 158, key: 50, scale: DORIAN, order: 'ABAB', parts: { A: bars('1144'), B: bars('7745') } },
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

/** A bar of a tune, before it's written out as notes: how long each is in half beats, and which step of the scale. */
type Phrase = readonly { readonly halves: number; readonly step: number }[];
const phrases = new Map<string, readonly Phrase[]>();

/** One part's tune. Each bar goes on from the last, and the third goes the way the first did, as a good tune will. */
function tuneOf(key: SongKey, part: string): readonly Phrase[] {
  const known = phrases.get(key + part);
  if (known) return known;
  const { parts, beats }: Song = SONGS[key];
  const chords = parts[part]!;
  const rng = makeRng([...(key + part)].reduce((sum, letter) => sum * 31 + letter.charCodeAt(0), 7) % 1e9);
  const shapes = SHAPES[beats]!;
  /** Whichever of a chord's notes is nearest, and better if it isn't the one just played. */
  const near = (chord: Chord, step: number, was: number) => {
    const far = (each: number) => Math.abs(each - step) + (each === was ? 2.2 : 0) + (each > 9 || each < -1 ? 4 : 0);
    return chord.flatMap((each) => [each - 7, each, each + 7]).reduce((best, each) => (far(each) < far(best) ? each : best));
  };
  const tune: Phrase[] = [];
  let step = 2 + Math.floor(rng() * 4);
  chords.forEach((chord, n) => {
    const last = n === chords.length - 1;
    const like = n % 4 === 2 ? tune[n - 2] : undefined;
    const shape = last ? [beats * 2 - 1] : (like?.map(({ halves }) => halves) ?? shapes[Math.floor(rng() * shapes.length)]!);
    // It wanders, but turns back before it gets too high or too low to sing.
    let way = step > 5 ? -1 : step < 2 ? 1 : rng() < 0.5 ? -1 : 1;
    let at = 0;
    const bar: { halves: number; step: number }[] = [];
    shape.forEach((halves, i) => {
      const was = step;
      if (like && i) step += like[i]!.step - like[i - 1]!.step;
      else if (i) {
        if (rng() < 0.28) way = -way;
        step += way * (rng() < 0.2 ? 2 : 1);
      }
      if (step > 9 || step < -1) {
        way = -way;
        step = step > 9 ? 8 : 0;
      }
      // On the beat it's one of the chord's own notes. The last of all is where it was always going.
      if (at % 2 === 0) step = last ? near([chord[0]], step, 99) : near(chord, step, was);
      bar.push({ halves, step });
      at += halves;
    });
    tune.push(bar);
  });
  phrases.set(key + part, tune);
  return tune;
}

/** One bar's chord and tune, before anybody's played it. */
function written(key: SongKey, bar: number): Bar {
  const song: Song = SONGS[key];
  let n = bar % barsIn(key);
  let part = '';
  for (part of song.order) {
    if (n < song.parts[part]!.length) break;
    n -= song.parts[part]!.length;
  }
  const chords = song.parts[part]!;
  let at = 0;
  const tune = tuneOf(key, part)[n]!.map(({ halves, step }): Note => {
    const strong = at % 2 === 0;
    const note: Note = { at: Math.floor(at / 2) + (strong ? 0 : song.swing), long: halves / 2, pitch: noteOf(song, step), loud: strong ? 0.62 : 0.48, voice: 'piano' };
    at += halves;
    return note;
  });
  return { chord: chords[n]!.map((step) => noteOf(song, step)), tune, n, song, last: n === chords.length - 1 };
}

/** Everything played in one bar. */
export function barOf(key: SongKey, bar: number): Note[] {
  const all = written(key, bar);
  return all.song.play(all);
}

/** What you'd play on each instrument, and how it sounds. */
const PIECES: Readonly<Record<string, { readonly voice: Voice; readonly songs: readonly SongKey[]; readonly up: number }>> = {
  guitar: { voice: 'strings', songs: ['folk', 'folk2', 'piano'], up: 0 },
  keyboard: { voice: 'keys', songs: ['piano', 'jazz', 'piano2'], up: 12 },
  violin: { voice: 'bow', songs: ['folk', 'choir2', 'folk2'], up: 12 },
};
/** How many of the notes come out wrong, how far behind the beat you get, and how slowly you have to take it: for each level from knowing nothing to being good. */
const PLAYING = [
  { wrong: 1, late: 0.5, pace: 0.5, off: 45, rough: 1 },
  { wrong: 0.14, late: 0.16, pace: 0.56, off: 22, rough: 0.6 },
  { wrong: 0.03, late: 0.05, pace: 0.8, off: 8, rough: 0.25 },
  { wrong: 0, late: 0.015, pace: 0.95, off: 0, rough: 0 },
] as const;

/** You, playing something as well as you can. Returns a bar of it, and how many seconds that takes. */
export function playedBar(instrument: string, level: number, which: number, bar: number, rng: Rng): { readonly notes: readonly Note[]; readonly seconds: number } {
  const { voice, songs, up } = PIECES[instrument]!;
  const key = songs[which % songs.length]!;
  const { wrong, late, pace, off, rough } = PLAYING[level]!;
  const beat = secondsABeat(key) / pace;
  const beats = beatsABar(key);
  const { chord, tune, n } = written(key, bar);
  const notes: Note[] = [];
  const play = (note: Pick<Note, 'at' | 'long' | 'pitch' | 'loud'>) => notes.push({ ...note, at: (note.at + rng() * late) * beat, long: note.long * beat, loud: note.loud * (1 - rng() * rough * 0.4), voice, off: (rng() * 2 - 1) * off, rough });
  if (!level) {
    // Not a tune. Feeling about for one, and stopping, and trying the same wrong thing again.
    const near = chord[0]! + up + Math.floor(rng() * 8);
    for (let at = rng() * 0.6; at < beats; at += 0.5 + rng() * 1.8) play({ at, long: 0.3 + rng(), pitch: near + [0, 0, 1, 2, -1, 5, 6][Math.floor(rng() * 7)]!, loud: 0.3 + rng() * 0.4 });
    return { notes, seconds: beats * beat };
  }
  for (const { at, long, pitch, loud } of tune) {
    const slip = rng() < wrong ? (rng() < 0.5 ? 1 : -1) : 0;
    play({ at, long: long * (level > 1 ? 1 : 0.8), pitch: pitch + up + slip, loud });
    // You hear it, and put it right.
    if (slip && level === 1) play({ at: at + Math.min(long * 0.55, 0.6), long: long * 0.45, pitch: pitch + up, loud: loud * 0.8 });
  }
  const low = under(chord[0]!, voice === 'bow' ? 70 : 57);
  if (voice === 'bow') {
    // Two strings at once, for the long ones.
    if (level > 2) for (const { at, long, pitch, loud } of tune) if (long >= 1) play({ at, long, pitch: pitch + up - ([0, 4, 7].includes((pitch - chord[0]! + 120) % 12) ? 12 : 5), loud: loud * 0.4 });
  } else if (level > 1) {
    play({ at: 0, long: beats * 0.9, pitch: low, loud: 0.5 });
    if (level > 2) for (let at = 0.5; at < beats; at += 0.5) play({ at, long: 0.9, pitch: under(chord[(Math.floor(at * 2) + n) % chord.length]!, 64), loud: at % 1 ? 0.2 : 0.3 });
  }
  return { notes, seconds: beats * beat };
}
