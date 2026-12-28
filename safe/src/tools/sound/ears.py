"""What a sound is like, for somebody who can't hear it.   python ears.py <out.png> file.wav ...   several joined by + are played together
Says how loud, how it's spread from low to high (and through a phone's own speaker), how bad the join of a loop is, any clicks, and draws it."""
import sys, numpy as np, cv2, pyloudnorm
from scipy.io import wavfile
from scipy import signal
from kit import SR, hp, lp, bell, N
BANDS = [(40, 80), (80, 160), (160, 320), (320, 640), (640, 1280), (1280, 2560), (2560, 5120), (5120, 10240), (10240, 18000)]
NOTE = 'C C# D Eb E F F# G Ab A Bb B'.split()


def look(name, x):
    m = x if x.ndim == 1 else x.mean(1); f, p = signal.welch(m, SR, nperseg=8192); lv = [10 * np.log10(p[(f >= a) & (f < b)].sum() + 1e-15) for a, b in BANDS]; top = max(lv); meter = pyloudnorm.Meter(SR); phone = hp(hp(m, 380, 2), 250, 1)
    d = np.abs(np.diff(m, 2)); med = np.sqrt(signal.fftconvolve(d ** 2, np.ones(882) / 882, 'same')) + 1e-5; w = d / med; worst = np.argsort(w)[-3:][::-1]; seam = np.abs(np.diff(np.concatenate([m[-2:], m[:2]]), 2)).max() / (np.median(d) + 1e-9)
    wide = 0 if x.ndim == 1 else 1 - np.corrcoef(x[:, 0], x[:, 1])[0, 1]
    print(f'{name}: {len(m) / SR:.1f}s {meter.integrated_loudness(x) if len(m) > SR * .5 else 0:.1f} LUFS, on a phone speaker {meter.integrated_loudness(phone) if len(m) > SR * .5 else 0:.1f}, peak {np.abs(x).max():.2f}, wide {wide:.2f}, join {seam:.1f}x, sharpest {w.max():.0f}x at {worst[0] / SR:.2f}s'); print('   low to high dB:', ' '.join(f'{v - top:.0f}' for v in lv))


def draw(x, w=1500, h=300, fmin=40, fmax=16000):
    m = x if x.ndim == 1 else x.mean(1); n = 4096 if len(m) > SR * 4 else 1024; hop = max(1, len(m) // w); f, t, z = signal.stft(np.pad(m, (0, n)), SR, nperseg=n, noverlap=max(0, n - hop) if hop < n else 0); db = 20 * np.log10(np.abs(z) + 1e-7); y = np.geomspace(fmax, fmin, h); im = np.stack([np.interp(y, f, db[:, k]) for k in range(db.shape[1])], 1); im = np.clip((im + 95) / 75, 0, 1); im = cv2.applyColorMap((cv2.resize(im, (w, h)) * 255).astype(np.uint8), cv2.COLORMAP_INFERNO)
    for q in (100, 1000, 10000): r = int(np.log(fmax / q) / np.log(fmax / fmin) * h); cv2.putText(im, str(q), (2, r), 0, .4, (255, 255, 255), 1); im[r, ::8] = 160
    return im


def chords(x, secs, bars):
    """the strongest notes in each bar"""
    m = x if x.ndim == 1 else x.mean(1); out = []
    for b in range(bars):
        s = m[N(b * secs):N((b + 1) * secs)]; z = np.abs(np.fft.rfft(s * np.hanning(len(s)), 1 << 18)); f = np.fft.rfftfreq(1 << 18, 1 / SR); k = (f > 60) & (f < 1400); c = np.zeros(12); np.add.at(c, (np.round(12 * np.log2(f[k] / 440)) + 9).astype(int) % 12, z[k] ** 2); c /= c.max(); out.append(' '.join(NOTE[i] for i in np.argsort(c)[::-1][:5] if c[i] > .06))
    return out


if __name__ == '__main__':
    rows = []
    for a in sys.argv[2:]:
        xs = []
        for q in a.split('+'): sr, x = wavfile.read(q); xs.append(x.astype(float) / 32768)
        x = sum(xs); name = '+'.join(q.split('/')[-1][:-4] for q in a.split('+')); look(name, x); im = draw(x); cv2.putText(im, name, (60, 20), 0, .6, (255, 255, 255), 1, cv2.LINE_AA); rows.append(im)
    cv2.imwrite(sys.argv[1], np.vstack(rows))
