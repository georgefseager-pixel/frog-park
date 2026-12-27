#!/usr/bin/env python3
"""Makes every sound and tune in the game out of plain maths. No recordings, no services.
Usage: tools/make_sounds.py [folder]   (needs numpy)
Not run when the game is built: the files it makes are kept in data/sounds."""
import os, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "data", "sounds")
RATE = 22050
rng = np.random.default_rng(7)


# --- Building blocks ---------------------------------------------------------
def t(s): return np.arange(int(s * RATE)) / RATE
def env(s, attack=0.004, power=3.0):
    x = t(s); return np.minimum(x / attack, 1.0) * (1 - x / s) ** power
def sweep(a, b, s, curve=1.0):
    """A sine that slides from a to b hertz."""
    k = (t(s) / s) ** curve
    return np.sin(2 * np.pi * np.cumsum(a + (b - a) * k) / RATE)
def buzz(f, s, parts=8):
    x = t(s); return sum(np.sin(2 * np.pi * f * k * x) / k for k in range(1, parts + 1))
def noise(s): return rng.uniform(-1, 1, int(s * RATE))
def band(x, low, high):
    """Keeps only the frequencies between low and high, with soft edges."""
    f = np.fft.rfftfreq(len(x), 1 / RATE)
    keep = 1 / (1 + (low / np.maximum(f, 1)) ** 4) / (1 + (f / high) ** 4)
    return np.fft.irfft(np.fft.rfft(x) * keep, len(x))
def mix(*layers):
    """Each layer is (sound, volume, starts at)."""
    n = max(int(at * RATE) + len(x) for x, v, at in layers)
    out = np.zeros(n)
    for x, v, at in layers:
        i = int(at * RATE); out[i:i + len(x)] += x * v
    return out
def pluck(f, s, bright=0.5):
    """A plucked string."""
    n = max(int(RATE / f), 2); out = np.zeros(int(s * RATE))
    ring = band(rng.uniform(-1, 1, n * 4), 20, 1500 + 7000 * bright)[:n]
    ring = ring - ring.mean()
    for k in range(0, len(out), n):
        m = min(n, len(out) - k); out[k:k + m] = ring[:m]
        ring = 0.4985 * (ring + np.roll(ring, 1))
    return out * np.minimum(1, (s - t(s)) / 0.03)
def bell(f, s, power=3.0):
    x = t(s)
    return sum(np.sin(2 * np.pi * f * m * x) * v * np.exp(-x * d) for m, v, d in
               [(1, 1, 3), (2.01, .5, 5), (2.76, .35, 7), (5.4, .2, 12)]) * env(s, 0.002, power)
def warm(x, drive=2.5):
    """Phone speakers can't play very low notes. This adds the higher ones that hint at them."""
    return np.tanh(x * drive)
def thud(f, s): return warm(sweep(f * 2.2, f * 0.6, s, 0.35) * env(s, 0.002, 3))
def flute(f, s):
    x = t(s); wob = 1 + 0.005 * np.sin(2 * np.pi * 5.2 * x) * np.minimum(x / 0.25, 1)
    p = 2 * np.pi * np.cumsum(f * wob) / RATE
    body = np.sin(p) + 0.28 * np.sin(2 * p) + 0.08 * np.sin(3 * p) + 0.05 * band(noise(s), f, f * 3)
    return body * np.minimum(x / 0.06, 1) * np.minimum((s - x) / 0.09, 1)
def sparkle(notes, gap, s, v=0.5): return mix(*[(bell(f, s), v, k * gap) for k, f in enumerate(notes)])


# --- Sounds -------------------------------------------------------------------
def effects():
    n = noise
    E = {}
    E["tap"] = mix((sweep(900, 600, .05) * env(.05), .6, 0), (band(n(.03), 1500, 6000) * env(.03), .5, 0))
    E["go"] = mix((bell(523, .3), .6, 0), (bell(784, .45), .7, .07))
    E["pause"] = mix((bell(784, .25), .5, 0), (bell(523, .4), .6, .07))
    E["signal"] = mix((bell(1046, .8), .8, 0), (bell(1568, .6), .3, .01))
    E["step"] = band(n(.07), 90, 700) * env(.07, .004, 3)
    E["creak"] = mix((band(buzz(1, .42, 1) * 0 + np.sign(np.sin(2 * np.pi * np.cumsum(38 + 26 * np.sin(t(.42) * 9)) / RATE)) * .6 + n(.42) * .25, 350, 1900) * env(.42, .05, 1.2), .9, 0), (thud(110, .16), .5, .34))
    E["kick"] = mix((thud(95, .3), 1, 0), (band(n(.22), 300, 2600) * env(.22, .001, 4), 1, 0), (band(n(.12), 700, 3500) * env(.12, .001, 3), .5, .09))
    E["boom"] = mix((warm(sweep(150, 38, 1.0, .4) * env(1.0, .002, 2.2), 4), .8, 0), (band(n(1.1), 90, 1500) * env(1.1, .002, 2.6), 2.0, 0), (band(n(.2), 800, 6000) * env(.2, .001, 4), .7, 0))
    E["smash"] = mix((thud(80, .4), 1, 0), *[(band(n(.1), 250, 2200) * env(.1, .001, 3), .8 * .85 ** k, .03 + k * .055 + .012 * (k % 3)) for k in range(9)])
    E["swing"] = band(n(.17), 500, 2400) * np.sin(np.pi * t(.17) / .17) ** 2
    E["bow"] = mix((pluck(196, .22, .9), .8, 0), (band(n(.18), 1200, 5000) * env(.18, .01, 2), .35, .02))
    E["hit"] = mix((thud(150, .13), 1, 0), (band(n(.09), 500, 3000) * env(.09, .001, 3), .9, 0))
    E["ouch"] = mix((thud(120, .2), 1, 0), (band(n(.1), 300, 1800) * env(.1, .001, 3), .7, 0), (buzz(210, .16, 4) * np.linspace(1, .5, int(.16 * RATE)) * env(.16, .01, 1.5), .22, .02))
    E["clank"] = mix(*[(np.sin(2 * np.pi * f * t(.32)) * env(.32, .001, 5), v, 0) for f, v in [(1210, .6), (1874, .45), (2930, .35), (4110, .2)]], (band(n(.04), 2000, 8000) * env(.04), .6, 0))
    E["poof"] = mix((sweep(620, 150, .24, .6) * env(.24, .004, 1.6), .55, 0), (band(n(.32), 300, 2600) * env(.32, .02, 2.4), .8, .04))
    E["toll"] = mix((bell(147, 2.4, 1.5), 1, 0), (bell(110, 2.4, 1.5), .8, .5))
    E["fire"] = mix((band(n(.7), 150, 1700) * env(.7, .05, 2), 1, 0), (sweep(220, 70, .5, .5) * env(.5, .01, 2), .5, 0), *[(band(n(.02), 1500, 7000) * env(.02), .5, .15 + .061 * k) for k in range(8)])
    E["frost"] = mix(*[(bell(f, .55, 4), .4, k * .035) for k, f in enumerate([2093, 2637, 3136, 2349, 3951, 3520])], (band(n(.4), 4000, 9500) * env(.4, .01, 3), .35, 0))
    E["bolt"] = mix((np.sign(sweep(1900, 90, .24, .4)) * n(.24) * env(.24, .001, 1.6), .8, 0), (band(n(.7), 60, 700) * env(.7, .01, 2.5), 1.1, .05))
    E["water"] = mix((band(n(.45), 400, 3200) * env(.45, .015, 2.6), .9, 0), *[(sweep(420 + 90 * k, 900 + 130 * k, .07) * env(.07, .01, 2), .3, .1 + .07 * k) for k in range(4)])
    E["wind"] = band(n(.75), 260, 1500) * np.sin(np.pi * t(.75) / .75) ** 1.5 * (1 + .35 * np.sin(t(.75) * 28))
    E["poison"] = mix(*[(sweep(170 + 45 * (k * 5 % 7), 420 + 60 * (k * 3 % 5), .09) * env(.09, .015, 1.5), .6, .055 * k) for k in range(8)], (band(n(.5), 900, 3800) * env(.5, .08, 2), .25, 0))
    E["ribbit"] = mix(*[(buzz(f, .11, 7) * (0.55 + .45 * np.sign(np.sin(2 * np.pi * 47 * t(.11)))) * env(.11, .01, .8), .5, at) for f, at in [(155, 0), (215, .13)]])
    E["heal"] = sparkle([659, 784, 988, 1319], .075, .7)
    E["magic"] = mix((sparkle([1175, 1568, 1760, 2349], .045, .45, .4), 1, 0), (sweep(300, 900, .3) * env(.3, .08, 1.5), .22, 0))
    E["shield"] = mix((bell(392, .5), .6, 0), (np.sin(2 * np.pi * 1210 * t(.3)) * env(.3, .001, 4), .3, 0))
    E["shout"] = mix((buzz(165, .45, 9) * (1 + .3 * np.sin(2 * np.pi * 31 * t(.45))) * env(.45, .03, .9), .4, 0), (band(n(.45), 400, 2200) * env(.45, .03, 1.2), .5, 0))
    E["chord"] = mix(*[(pluck(f, 1.0, 1.0), .6, k * .012) for k, f in enumerate([147, 220, 294, 370, 440])])
    E["squawk"] = mix(*[(buzz(1, .1, 1) * 0 + np.tanh(3 * sweep(a, b, .1)) * env(.1, .01, 1), .5, at) for a, b, at in [(700, 1150, 0), (650, 900, .13), (900, 1500, .24)]])
    E["heard"] = mix((bell(880, .22), .5, 0), (bell(831, .35), .5, .12))
    E["spotted"] = mix(*[(buzz(f, .3, 6) * env(.3, .004, 2), .3, 0) for f in (311, 370, 466)], (thud(90, .3), .8, 0))
    E["drum"] = mix((thud(70, .5), 1, 0), (band(n(.05), 200, 1200) * env(.05), .5, 0), (thud(70, .5), .8, .24))
    E["horn"] = mix(*[(buzz(f, .55, 9) * env(.55, .04, .9), .3, 0) for f in (147, 220)], (buzz(196, .7, 9) * env(.7, .04, 1), .35, .42))
    E["rattle"] = mix(*[(band(n(.03), 900, 4200) * env(.03, .001, 2), .9, .045 * k + .017 * (k * 7 % 3)) for k in range(9)])
    E["splat"] = mix((band(n(.2), 150, 1100) * env(.2, .002, 3), 1, 0), (sweep(300, 90, .14) * env(.14), .7, 0))
    E["fuse"] = band(n(.8), 2600, 8500) * np.minimum(t(.8) / .05, 1) * np.linspace(.4, 1, int(.8 * RATE)) * np.minimum((.8 - t(.8)) / .02, 1)
    E["chomp"] = mix((band(n(.06), 400, 3000) * env(.06), 1, 0), (thud(130, .15), 1, .05), (band(n(.06), 600, 4000) * env(.06), 1, .17), (thud(110, .18), .9, .18))
    E["box"] = mix((E["creak"][:int(.25 * RATE)], .6, 0), (sparkle([784, 988, 1175, 1568], .08, .8), 1, .18))
    E["card"] = mix((band(n(.12), 1500, 6500) * env(.12, .03, 2), .5, 0), (sparkle([988, 1319], .07, .6), .9, .06))
    E["stairs"] = mix(*[(thud(140 - 14 * k, .16), .8 * .9 ** k, .17 * k) for k in range(5)])
    E["roar"] = mix((buzz(62, 1.3, 14) * (1 + .5 * np.sin(2 * np.pi * 23 * t(1.3))) * env(1.3, .12, 1.1), .35, 0), (band(n(1.3), 120, 1300) * env(1.3, .1, 1.2), 1.1, 0))
    E["inhale"] = band(n(1.2), 300, 1900) * (t(1.2) / 1.2) ** 1.6 * (1 - np.maximum(t(1.2) - 1.12, 0) / .08)
    f = [(392, 0, .2), (523, .16, .2), (659, .32, .2), (784, .48, .7), (659, .48, .7), (1046, .8, 1.3), (784, .8, 1.3), (523, .8, 1.3)]
    E["win"] = mix(*[(buzz(a, d, 6) * env(d, .012, 1.3), .25, at) for a, at, d in f], (sparkle([1568, 2093, 2637, 3136], .09, .9, .35), 1, .9))
    E["lose"] = mix(*[(flute(a, d) , .5, at) for a, at, d in [(440, 0, .45), (392, .42, .45), (349, .84, .45), (294, 1.26, 1.3)]])
    E["level"] = mix(*[(pluck(a, .8, .8), .7, at) for a, at in [(392, 0), (494, .09), (587, .18), (784, .27)]], (bell(1568, .7), .3, .3))
    return E


# --- Tunes --------------------------------------------------------------------
NOTES = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def hz(name):
    """"D4", "F#3" and so on."""
    k = NOTES[name[0]] + ("#" in name) - ("b" in name)
    return 440 * 2 ** ((k - 9) / 12 + int(name[-1]) - 4)
class Loop:
    """A tune whose tails wrap round to the start, so it repeats without a gap."""
    def __init__(self, beats, bpm): self.beat = 60 / bpm; self.x = np.zeros(int(beats * self.beat * RATE))
    def add(self, sound, volume, beat):
        i = (int(beat * self.beat * RATE) + np.arange(len(sound))) % len(self.x)
        np.add.at(self.x, i, sound * volume)

CHORDS = dict(Dm=["D3", "A3", "D4", "F4"], C=["C3", "G3", "C4", "E4"], G=["G2", "D3", "G3", "B3"], F=["F2", "C3", "F3", "A3"], Am=["A2", "E3", "A3", "C4"], Bb=["Bb2", "F3", "Bb3", "D4"],
              GM=["G2", "D3", "G3", "B3"], Em=["E3", "B3", "E4", "G4"], CM=["C3", "G3", "C4", "E4"], D=["D3", "A3", "D4", "F#4"])
def melody(loop, line, volume, voice):
    beat = 0.0
    for part in line.split():
        note, length = part.split(":"); length = float(length)
        if note != "-": loop.add(voice(hz(note), length * loop.beat * 0.96), volume, beat)
        beat += length
    return beat

EXPLORE = "Dm Dm C C Dm Dm G G F C Dm Dm Bb C Dm Dm".split()
def explore():
    m = Loop(64, 92)
    for bar, c in enumerate(EXPLORE):
        notes = CHORDS[c]
        for k, n in enumerate([0, 1, 2, 3, 2, 1, 2, 1]):
            m.add(pluck(hz(notes[n]), 1.5, .35), .34 if k else .5, bar * 4 + k * .5)
        for n in notes[1:]:
            x = t(4 * m.beat + .6); f = hz(n)
            m.add(np.sin(2 * np.pi * f * x + .6 * np.sin(2 * np.pi * f * 1.003 * x)) * np.minimum(x / .9, 1) * np.minimum((x[-1] - x) / .9, 1), .045, bar * 4)
    end = melody(m, "-:4 A4:1.5 F4:.5 D4:2 E4:1 G4:1 C5:2 E4:4 "
        "D4:1 F4:1 A4:1 D5:1 C5:1.5 A4:.5 A4:2 B4:1.5 A4:.5 G4:1 B4:1 D5:4 "
        "C5:1.5 A4:.5 F4:2 E4:1 G4:1 C5:2 D5:1.5 C5:.5 A4:1 F4:1 D4:4 "
        "F4:1 D4:1 F4:1 Bb4:1 G4:1 E4:1 G4:1 C5:1 A4:4 D4:2 -:2", .15, flute)
    assert abs(end - 64) < .01, end
    return m.x
def fight():
    """Goes on top of the exploring tune: same speed, same length."""
    m = Loop(64, 92)
    low = lambda: mix((thud(62, .4), 1, 0), (band(noise(.04), 200, 900) * env(.04), .4, 0))
    mid = lambda: mix((thud(105, .25), 1, 0), (band(noise(.05), 300, 1800) * env(.05), .5, 0))
    tick = lambda: band(noise(.05), 3500, 9000) * env(.05, .002, 3)
    for bar, c in enumerate(EXPLORE):
        for at in (0, 1.5, 2): m.add(low(), .75, bar * 4 + at)
        for at in ((1, 3, 3.5) if bar % 4 != 3 else (1, 2.5, 3, 3.25, 3.5, 3.75)): m.add(mid(), .5, bar * 4 + at)
        for k in range(8): m.add(tick(), .3 if k % 2 else .16, bar * 4 + k * .5)
        root = hz(CHORDS[c][0]) / (2 if hz(CHORDS[c][0]) > 120 else 1)
        for k in range(8):
            f = root * (1 if k % 4 != 3 else 1.5)
            m.add(buzz(f, .24, 7) * env(.24, .006, 1.4), .17, bar * 4 + k * .5)
    return m.x
def camp():
    m = Loop(48, 84)
    bars = "GM GM CM GM Em CM D D GM GM CM GM CM D GM GM".split()
    for bar, c in enumerate(bars):
        n = CHORDS[c]
        m.add(pluck(hz(n[0]), 2.0, .3), .55, bar * 3)
        for k, i in [(1, 2), (1.5, 3), (2, 1), (2.5, 2)]: m.add(pluck(hz(n[i]), 1.3, .4), .33, bar * 3 + k)
    end = melody(m, "B4:1.5 A4:.5 G4:1 D4:2 G4:1 E4:1 G4:1 C5:1 B4:3 G4:1.5 A4:.5 B4:1 C5:1 B4:1 G4:1 A4:3 -:3 "
        "B4:1.5 C5:.5 D5:1 B4:2 G4:1 E4:1 G4:1 C5:1 B4:2 G4:1 C5:1 B4:1 A4:1 F#4:1 A4:1 D4:1 G4:3 -:3", .16, flute)
    assert abs(end - 48) < .01, end
    # The fire.
    for k in range(150):
        m.add(band(noise(.02), 1200, 7000) * env(.02, .001, 2), rng.uniform(.05, .3), rng.uniform(0, 48))
    return m.x


def loudness(x):
    """How loud the loudest twentieth of a second is on a small speaker."""
    y = band(x, 250, 9000) ** 2; w = RATE // 20
    return np.sqrt(np.convolve(y, np.ones(w) / w).max())
def save(name, x, loud):
    x = x * loud / loudness(x)
    x = np.tanh(x * 1.1) / 1.1 if np.max(np.abs(x)) > .95 else x
    x = x / max(1, np.max(np.abs(x)) / .97)
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE)
        f.writeframes((x * 32767).astype("<i2").tobytes())

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for name, x in effects().items(): save(name, x, 0.24)
    for name, x in dict(tune_explore=explore(), tune_fight=fight(), tune_camp=camp()).items(): save(name, x, 0.24)
