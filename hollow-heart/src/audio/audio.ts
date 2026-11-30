// Web Audio: text blips, synthesised sound effects and a small looping music sequencer.
// Everything is generated in code (Plan B in docs/06-audio.md), so it works offline.
import { CHARACTERS } from '../../content/characters.ts';
import { TRACKS, type Track } from './tracks.ts';

let ctx: AudioContext | null = null;
let master: GainNode, musicBus: GainNode, sfxBus: GainNode, blipBus: GainNode, reverb: ConvolverNode;
export const volumes = { music: 0.6, sfx: 0.8, blips: 0.6 };

export function unlock() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
  if (!AC) return;
  ctx = new AC() as AudioContext;
  master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
  reverb = ctx.createConvolver(); reverb.buffer = impulse(ctx, 1.6); const rv = ctx.createGain(); rv.gain.value = 0.22; reverb.connect(rv); rv.connect(master);
  musicBus = ctx.createGain(); musicBus.connect(master); musicBus.connect(reverb);
  sfxBus = ctx.createGain(); sfxBus.connect(master);
  blipBus = ctx.createGain(); blipBus.connect(master);
  applyVolumes();
  if (pendingMusic !== undefined) { const m = pendingMusic; pendingMusic = undefined; playMusic(m); }
}
export function applyVolumes() {
  if (!ctx) return;
  musicBus.gain.value = volumes.music * 0.5; sfxBus.gain.value = volumes.sfx; blipBus.gain.value = volumes.blips * 0.35;
}
function impulse(c: AudioContext, secs: number) {
  const len = Math.floor(c.sampleRate * secs); const b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  return b;
}
let noiseBuf: AudioBuffer | null = null;
function noise() {
  if (!noiseBuf && ctx) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx!.createBufferSource(); s.buffer = noiseBuf; s.loop = true; return s;
}

// ---------- primitive voices ----------
type Voice = 'pluck' | 'box' | 'soft' | 'brass' | 'toy' | 'strings' | 'pad' | 'bass' | 'clar';
function tone(freq: number, t: number, dur: number, voice: Voice, vol: number, out: AudioNode, detune = 0) {
  const c = ctx!;
  const o = c.createOscillator(); const g = c.createGain(); const f = c.createBiquadFilter();
  const wave: Record<Voice, OscillatorType> = { pluck: 'square', box: 'sine', soft: 'triangle', brass: 'sawtooth', toy: 'triangle', strings: 'sawtooth', pad: 'triangle', bass: 'triangle', clar: 'square' };
  o.type = wave[voice]; o.frequency.value = freq; o.detune.value = detune;
  f.type = 'lowpass'; f.frequency.value = { pluck: 2400, box: 8000, soft: 3000, brass: 1600, toy: 5000, strings: 1800, pad: 1200, bass: 900, clar: 1300 }[voice];
  const atk = { pluck: 0.004, box: 0.002, soft: 0.02, brass: 0.04, toy: 0.003, strings: 0.12, pad: 0.25, bass: 0.01, clar: 0.03 }[voice];
  const decaying = voice === 'pluck' || voice === 'box' || voice === 'toy';
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + atk);
  if (decaying) g.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(dur, 0.25) + (voice === 'box' ? 0.9 : 0.25));
  else { g.gain.setValueAtTime(vol, t + Math.max(atk, dur - 0.06)); g.gain.linearRampToValueAtTime(0, t + dur + (voice === 'pad' || voice === 'strings' ? 0.3 : 0.05)); }
  o.connect(f); f.connect(g); g.connect(out);
  if (voice === 'box') { const o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = freq * 4.01; const g2 = c.createGain(); g2.gain.value = 0.18; o2.connect(g2); g2.connect(g); o2.start(t); o2.stop(t + dur + 1.2); }
  o.start(t); o.stop(t + dur + (decaying ? 1.3 : 0.5));
}
const NOTE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function noteFreq(n: string): number {
  const m = n.match(/^([A-G])([#b]?)(\d)$/); if (!m) return 0;
  const semi = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
  return 440 * Math.pow(2, (semi - 69) / 12);
}

// ---------- blips ----------
let lastBlip = 0;
export function blip(who: string | null) {
  if (!ctx) return;
  const now = ctx.currentTime; if (now - lastBlip < 0.045) return; lastBlip = now;
  const ch = who ? CHARACTERS[who] : null;
  const b = ch?.blip ?? { freq: 1100, wave: 'square' as OscillatorType, dur: 0.02 };
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = b.wave; o.frequency.value = b.freq * (0.94 + Math.random() * 0.12);
  g.gain.setValueAtTime(0.5, now); g.gain.exponentialRampToValueAtTime(0.001, now + (b.dur ?? 0.045));
  o.connect(g); g.connect(blipBus); o.start(now); o.stop(now + 0.1);
}

// ---------- sound effects ----------
export function sfx(id: string) {
  if (!ctx) return;
  const t = ctx.currentTime; const out = sfxBus;
  const nz = (dur: number, freq: number, q = 1, vol = 0.5, type: BiquadFilterType = 'bandpass', sweepTo?: number, at = t) => {
    const s = noise(); const f = ctx!.createBiquadFilter(); const g = ctx!.createGain();
    f.type = type; f.frequency.setValueAtTime(freq, at); if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, at + dur); f.Q.value = q;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(at); s.stop(at + dur + 0.05);
  };
  const arp = (notes: string[], step: number, voice: Voice, vol = 0.3) => notes.forEach((n, i) => tone(noteFreq(n), t + i * step, step * 1.5, voice, vol, out));
  switch (id) {
    case 'gavel': nz(0.12, 300, 1, 0.9, 'lowpass'); tone(90, t, 0.1, 'bass', 0.6, out); break;
    case 'gavel3': for (let i = 0; i < 3; i++) { nz(0.1, 300, 1, 0.9, 'lowpass', undefined, t + i * 0.28); tone(90, t + i * 0.28, 0.08, 'bass', 0.6, out); } break;
    case 'gasp': nz(1.2, 600, 0.6, 0.35, 'bandpass', 1400); break;
    case 'door': nz(0.5, 200, 4, 0.4, 'bandpass', 500); tone(70, t + 0.3, 0.15, 'bass', 0.4, out); break;
    case 'door_bang': nz(0.25, 150, 1, 0.9, 'lowpass'); tone(55, t, 0.2, 'bass', 0.8, out); break;
    case 'item': arp(['C6', 'E6', 'G6', 'C7'], 0.07, 'box', 0.35); break;
    case 'button': tone(880, t, 0.05, 'toy', 0.4, out); arp(['E7', 'G7', 'B7'], 0.05, 'box', 0.15); break;
    case 'teacup': nz(0.3, 4000, 2, 0.6, 'highpass'); tone(2200, t, 0.08, 'box', 0.3, out); tone(3100, t + 0.04, 0.08, 'box', 0.2, out); break;
    case 'isay': nz(0.35, 400, 0.7, 0.5, 'bandpass', 3000); ['A3', 'E4', 'A4', 'C#5'].forEach(n => tone(noteFreq(n), t + 0.1, 0.35, 'brass', 0.18, out)); break;
    case 'pardon': nz(0.2, 800, 0.7, 0.35, 'bandpass', 2400); tone(noteFreq('E5'), t + 0.05, 0.12, 'toy', 0.25, out); break;
    case 'correct': arp(['C5', 'E5', 'G5', 'C6', 'E6'], 0.09, 'box', 0.4); break;
    case 'wrong': arp(['E4', 'Eb4', 'D4'], 0.16, 'clar', 0.25); break;
    case 'page': nz(0.18, 2500, 0.8, 0.25, 'highpass'); break;
    case 'select': tone(noteFreq('G5'), t, 0.05, 'toy', 0.25, out); break;
    case 'back': tone(noteFreq('D5'), t, 0.05, 'toy', 0.2, out); break;
    case 'spring': { const o = ctx.createOscillator(); const g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(200, t); for (let i = 0; i < 8; i++) o.frequency.linearRampToValueAtTime(i % 2 ? 260 : 500 - i * 30, t + i * 0.05); g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.55); break; }
    case 'fire': for (let i = 0; i < 10; i++) nz(0.05, 1500 + Math.random() * 2000, 3, 0.25, 'bandpass', undefined, t + Math.random() * 0.8); nz(1, 300, 0.5, 0.2, 'lowpass'); break;
    case 'feathers': for (let i = 0; i < 6; i++) nz(0.15, 3000, 1, 0.15, 'highpass', 800, t + i * 0.12); break;
    case 'confetti': arp(['G5', 'C6', 'E6', 'G6', 'C7'], 0.06, 'toy', 0.3); for (let i = 0; i < 8; i++) nz(0.05, 5000, 2, 0.1, 'highpass', undefined, t + i * 0.05); break;
    case 'climb': for (let i = 0; i < 4; i++) nz(0.06, 600, 2, 0.4, 'bandpass', undefined, t + i * 0.15); break;
    case 'flash': nz(0.4, 6000, 0.5, 0.25, 'highpass', 1500); break;
    case 'shake': tone(60, t, 0.25, 'bass', 0.7, out); nz(0.2, 120, 1, 0.5, 'lowpass'); break;
    case 'mystery': arp(['D5', 'A5', 'F5'], 0.12, 'box', 0.3); break;
    case 'hint': arp(['A5', 'D6'], 0.1, 'box', 0.25); break;
    case 'tick': for (let i = 0; i < 6; i++) tone(i % 2 ? 1800 : 1500, t + i * 0.5, 0.02, 'box', 0.15, out); break;
    case 'unravel': for (let i = 0; i < 12; i++) { nz(0.08, 900 + i * 200, 3, 0.3, 'bandpass', undefined, t + i * 0.06); } tone(noteFreq('E4'), t, 0.6, 'strings', 0.12, out); break;
    case 'ding': arp(['E6', 'B6'], 0.12, 'box', 0.35); break;
    case 'move': tone(noteFreq('C5'), t, 0.04, 'toy', 0.15, out); tone(noteFreq('G5'), t + 0.05, 0.04, 'toy', 0.15, out); break;
    default: tone(noteFreq('A5'), t, 0.05, 'toy', 0.2, out);
  }
}

// ---------- music sequencer ----------
let current: string | null = null; let pendingMusic: string | null | undefined;
let timer: number | null = null; let nextTime = 0; let step = 0; let track: Track | null = null; let parsed: ParsedTrack | null = null;
interface ParsedEv { at: number; dur: number; freq: number }
interface ParsedTrack { lengthSteps: number; melody: ParsedEv[]; harmony: ParsedEv[][]; chordsPerStep: (string[] | null)[] }

function parseLine(s: string): { evs: ParsedEv[]; len: number } {
  const evs: ParsedEv[] = []; let at = 0;
  for (const tok of s.trim().split(/\s+/)) {
    const [n, d] = tok.split(':'); const dur = Number(d || 1);
    if (n !== '-') evs.push({ at, dur, freq: noteFreq(n) });
    at += dur;
  }
  return { evs, len: at };
}
const CHORD_TONES: Record<string, number[]> = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], dim: [0, 3, 6], maj7: [0, 4, 7, 11] };
function chordNotes(name: string): number[] {
  const m = name.match(/^([A-G][#b]?)(m7|maj7|m|7|dim)?$/); if (!m) return [];
  const root = noteFreq(m[1] + '3');
  return (CHORD_TONES[m[2] || ''] || [0, 4, 7]).map(s => root * Math.pow(2, s / 12));
}
function prepare(t: Track): ParsedTrack {
  const mel = parseLine(t.melody);
  const harm = (t.counter ? [t.counter] : []).map(parseLine).map(p => p.evs);
  const bar = t.bar ?? 8; const len = mel.len;
  const chordsPerStep: (string[] | null)[] = Array(len).fill(null);
  (t.chords || []).forEach((c, bi) => {
    const parts = c.split('|'); const each = bar / parts.length;
    parts.forEach((p, pi) => { const at = bi * bar + pi * each; if (at < len) chordsPerStep[at] = [p, String(each)]; });
  });
  return { lengthSteps: len, melody: mel.evs, harmony: harm, chordsPerStep };
}
function schedule() {
  if (!ctx || !track || !parsed) return;
  const spb = 60 / track.bpm / 2; // seconds per step (eighth note)
  while (nextTime < ctx.currentTime + 0.25) {
    const s = step % parsed.lengthSteps;
    let slow = 1;
    if (track.ritard) slow = 1 + (s / parsed.lengthSteps) * track.ritard;
    for (const e of parsed.melody) if (e.at === s) tone(e.freq, nextTime, e.dur * spb * slow * 0.95, track.lead, track.leadVol ?? 0.22, musicBus, track.detune ? (Math.random() - 0.5) * track.detune : 0);
    for (const h of parsed.harmony) for (const e of h) if (e.at === s) tone(e.freq, nextTime, e.dur * spb * slow * 0.95, track.counterVoice ?? 'soft', 0.1, musicBus);
    const ch = parsed.chordsPerStep[s];
    if (ch) {
      const notes = chordNotes(ch[0]); const dur = Number(ch[1]) * spb * slow;
      if (track.pad !== false) notes.forEach(f => tone(f, nextTime, dur, track!.padVoice ?? 'pad', 0.045, musicBus));
      if (notes[0] && track.bass !== false) {
        const style = track.bassStyle ?? 'root';
        if (style === 'walk') for (let i = 0; i < Number(ch[1]); i += 2) tone(notes[(i / 2) % notes.length] / 2, nextTime + i * spb, spb * 1.8, 'bass', 0.22, musicBus);
        else if (style === 'eighths') for (let i = 0; i < Number(ch[1]); i++) tone(notes[0] / 2, nextTime + i * spb, spb * 0.8, 'bass', 0.18, musicBus);
        else if (style === 'oompah') for (let i = 0; i < Number(ch[1]); i += 2) { if (i % 4 === 0) tone(notes[0] / 2, nextTime + i * spb, spb, 'bass', 0.24, musicBus); else notes.slice(1).forEach(f => tone(f, nextTime + i * spb, spb * 0.8, 'pluck', 0.04, musicBus)); }
        else tone(notes[0] / 2, nextTime, dur * 0.9, 'bass', 0.22, musicBus);
      }
    }
    if (track.tick && s % 2 === 0) { const s2 = noise(); const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; const g = ctx.createGain(); g.gain.setValueAtTime(s % 4 === 0 ? 0.06 : 0.03, nextTime); g.gain.exponentialRampToValueAtTime(0.001, nextTime + 0.04); s2.connect(f); f.connect(g); g.connect(musicBus); s2.start(nextTime); s2.stop(nextTime + 0.05); }
    nextTime += spb * slow; step++;
  }
}
export function playMusic(id: string | null) {
  if (id === current) return;
  if (!ctx) { pendingMusic = id; current = null; return; }
  current = id;
  if (timer) { clearInterval(timer); timer = null; }
  musicBus.gain.cancelScheduledValues(ctx.currentTime);
  musicBus.gain.setValueAtTime(0, ctx.currentTime); musicBus.gain.linearRampToValueAtTime(volumes.music * 0.5, ctx.currentTime + 0.3);
  if (!id || !TRACKS[id]) { track = null; return; }
  track = TRACKS[id]; parsed = prepare(track); step = 0; nextTime = ctx.currentTime + 0.1;
  timer = window.setInterval(schedule, 60); schedule();
}
export function musicNow() { return current; }
