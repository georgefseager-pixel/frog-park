"""Post-processing + QA gates for generated sprites (docs/05-art-bible.md §5.11, §6).

  python3 tools/pixellab/post.py approve <char> <expr> <raw.png> [--master]
      cleans alpha, baseline-aligns, palette-locks to the character's master palette, runs the gates,
      and writes public/assets/chars/<char>/<expr>.png (+ art/approved/manifest.json entry).
  python3 tools/pixellab/post.py qa <char> <raw.png>      gates only, no write
"""
import sys, os, json, datetime
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
BIBLE = json.load(open(os.path.join(ROOT, 'art', 'bible.json')))
OUT = os.path.join(ROOT, 'public', 'assets', 'chars')
APPROVED = os.path.join(ROOT, 'art', 'approved')
MANIFEST = os.path.join(APPROVED, 'manifest.json')

def load(p):
    return np.array(Image.open(p).convert('RGBA')).astype(np.int32)

def clean_alpha(a):
    a = a.copy(); a[..., 3] = np.where(a[..., 3] >= 128, 255, 0); a[a[..., 3] == 0] = 0; return a

def fit_canvas(a, W, H, margin=2):
    """Trim to content, then place bottom-centred on a WxH canvas (never rescales)."""
    ys, xs = np.where(a[..., 3] > 0)
    if not len(ys): return np.zeros((H, W, 4), np.int32)
    crop = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h, w = crop.shape[:2]
    if h > H - margin or w > W:  # too big: crop symmetrically from top/sides rather than scale
        crop = crop[max(0, h - (H - margin)):, max(0, (w - W) // 2): max(0, (w - W) // 2) + W]; h, w = crop.shape[:2]
    out = np.zeros((H, W, 4), np.int32)
    x0 = (W - w) // 2; y0 = H - margin - h
    out[y0:y0 + h, x0:x0 + w] = crop
    return out

def palette_of(a, max_colors=64):
    px = a[a[..., 3] > 0][:, :3]
    cols, counts = np.unique(px, axis=0, return_counts=True)
    if len(cols) <= max_colors: return cols
    # simple k-means on unique colours weighted by count
    rng = np.random.default_rng(0)
    centers = cols[rng.choice(len(cols), max_colors, replace=False, p=counts / counts.sum())].astype(float)
    for _ in range(12):
        d = ((cols[:, None, :] - centers[None]) ** 2).sum(-1); lab = d.argmin(1)
        for k in range(max_colors):
            m = lab == k
            if m.any(): centers[k] = (cols[m] * counts[m, None]).sum(0) / counts[m].sum()
    return np.round(centers).astype(np.int32)

def nearest(px, pal):
    d = ((px[:, None, :] - pal[None]) ** 2).sum(-1)
    return d.argmin(1), np.sqrt(d.min(1))

def lock(a, pal):
    a = a.copy(); m = a[..., 3] > 0
    idx, _ = nearest(a[m][:, :3], pal)
    rgb = a[..., :3]; rgb[m] = pal[idx]; a[..., :3] = rgb
    return a

def blobs(mask):
    """4-connected components: list of (area, cy, cx, h, w)."""
    H, W = mask.shape; seen = np.zeros_like(mask, bool); out = []
    for y in range(H):
        for x in range(W):
            if mask[y, x] and not seen[y, x]:
                st = [(y, x)]; seen[y, x] = True; pts = []
                while st:
                    cy, cx = st.pop(); pts.append((cy, cx))
                    for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
                        ny, nx = cy+dy, cx+dx
                        if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and not seen[ny, nx]: seen[ny, nx] = True; st.append((ny, nx))
                ys = [p[0] for p in pts]; xs = [p[1] for p in pts]
                out.append((len(pts), sum(ys)/len(ys), sum(xs)/len(xs), max(ys)-min(ys)+1, max(xs)-min(xs)+1))
    return out

def whites(a):
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    return (al > 0) & (r > 215) & (g > 215) & (b > 205)
def darks(a):
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    return (al > 0) & ((r + g + b) < 120)

def eye_line(master):
    """y of the master's real eyes: the two largest white blobs in the top half."""
    H = master.shape[0]
    bl = sorted([b for b in blobs(whites(master)) if b[1] < H * 0.45], reverse=True)[:2]
    return max(b[1] + b[3] / 2 for b in bl) if bl else None

def face_gate(a, master, fz=None):
    """G3: fail if eye-like shapes appear in the face zone below the real eyes (the 'eyes mid-face' failure).
    fz = [x0, y0, x1, y1] from bible.json (measured on the master): below the eye bumps, above the collar."""
    if not fz:
        ey = eye_line(master)
        if ey is None: return True, 'no eyes found on master'
        fz = [0, int(ey + 4), a.shape[1], int(a.shape[0] * 0.5)]
    zone = np.zeros(a.shape[:2], bool); zone[fz[1]:fz[3], fz[0]:fz[2]] = True
    wb = [b for b in blobs(whites(a) & zone) if 12 <= b[0] <= 140]
    if wb: return False, f'white blob(s) below the eyes {[(int(b[0]), int(b[1])) for b in wb]}'
    compact = lambda arr: [b for b in blobs(darks(arr) & zone) if 14 <= b[0] <= 60 and 0.4 <= b[3] / b[4] <= 2.5]
    known = compact(master)  # e.g. nostrils, already on the approved master
    db = [b for b in compact(a) if not any(abs(b[1] - k[1]) < 6 and abs(b[2] - k[2]) < 6 and b[0] < k[0] * 2.2 for k in known)]
    for i in range(len(db)):
        for j in range(i + 1, len(db)):
            A, B = db[i], db[j]
            if abs(A[1] - B[1]) < 4 and abs(A[0] - B[0]) < max(A[0], B[0]) * 0.6 and abs(A[2] - B[2]) > 12:
                return False, f'a pair of dark eye-like blobs at y~{int(A[1])}'
    return True, 'ok'

def band_gate(a, master, band):
    """G3c: the strip between the eyes and the mouth may hold only what the master has there (nostrils)."""
    x0, y0, x1, y1 = band
    def dark(arr):
        s = arr[y0:y1, x0:x1]; return int(((s[..., 3] > 0) & (s[..., :3].sum(-1) < 160)).sum())
    extra = dark(a) - dark(master)
    return (extra <= 10), f'{extra:+d} dark px between eyes and mouth'

def eye_gate(a, master, boxes):
    """G3b: each eye bump (box from bible.json) must still hold an eye, centred near the master's."""
    for (x0, y0, x1, y1) in boxes:
        def feat(arr):
            sub = arr[y0:y1, x0:x1]; r, g, b, al = [sub[..., i] for i in range(4)]
            m = (al > 0) & (((r + g + b) < 200) | ((r > 215) & (g > 215) & (b > 205)))
            ys, xs = np.where(m); return len(ys), (ys.mean() if len(ys) else 0), (xs.mean() if len(xs) else 0)
        nm, my, mx = feat(master); nc, cy, cx = feat(a)
        if nc < nm * 0.35: return False, f'eye missing from bump {x0},{y0} ({nc} vs {nm} px)'
        if abs(cy - my) > 6 or abs(cx - mx) > 7: return False, f'eye off-centre in bump {x0},{y0} (moved {cx - mx:+.0f},{cy - my:+.0f})'
    return True, 'ok'

def gates(a, char, master=None, pal=None, expr=None):
    W, H = BIBLE['characters'][char]['canvas']
    res = {}
    res['G1_size'] = list(a.shape[1::-1]) == [W, H] or 'resized later'
    if pal is not None:
        m = a[..., 3] > 0; _, dist = nearest(a[m][:, :3], pal)
        res['G2_drift'] = round(float((dist > 40).mean()), 4)
    if master is not None:
        def bbox_h(x): ys = np.where(x[..., 3] > 0)[0]; return (ys.max() - ys.min() + 1) if len(ys) else 0
        res['G4_height'] = round(bbox_h(a) / max(1, bbox_h(master)), 3)
    if master is not None and BIBLE['characters'][char].get('eyes_clause'):
        f_ok, why = face_gate(a, master, BIBLE['characters'][char].get('face_zone')); res['G3_face'] = why
        if f_ok and BIBLE['characters'][char].get('brow_band') and expr not in EYES_EXEMPT:
            f_ok, why = band_gate(a, master, BIBLE['characters'][char]['brow_band']); res['G3_band'] = why
        if f_ok and BIBLE['characters'][char].get('eye_boxes') and expr not in EYES_EXEMPT:
            f_ok, why = eye_gate(a, master, BIBLE['characters'][char]['eye_boxes']); res['G3_eyes'] = why
    else: f_ok = True
    ok = f_ok and (res.get('G2_drift', 0) < 0.03) and (0.85 <= res.get('G4_height', 1) <= 1.15 or (expr in POSE_EXEMPT))
    return ok, res

# Shared FX colours every character may use: mouth interior, tongue, tears/sweat, blush, highlights.
EXTRAS = np.array([[0x6b,0x1f,0x2a],[0xb3,0x40,0x4a],[0xe0,0x70,0x80],[0x9f,0xc4,0xd8],[0x5f,0x9f,0xd0],[0xe8,0x8a,0xa8],[0xff,0xff,0xff],[0x14,0x14,0x18]], np.int32)

EYES_EXEMPT = {'bow', 'still', 'break', 'break1', 'break2'}  # poses where the head tilts/moves

POSE_EXEMPT = {'bow', 'slam', 'point', 'excited', 'fib', 'present', 'laugh', 'still', 'break', 'break1', 'break2', 'unravel1', 'unravel2', 'sleepy', 'crying', 'shocked', 'surprised'}

def master_paths(char):
    return os.path.join(APPROVED, char, 'master.png'), os.path.join(APPROVED, char, 'palette.json')

def approve(char, expr, raw, is_master=False, force=False):
    W, H = BIBLE['characters'][char]['canvas']
    a = fit_canvas(clean_alpha(load(raw)), W, H)
    mp, pp = master_paths(char)
    os.makedirs(os.path.dirname(mp), exist_ok=True)
    if is_master:
        pal = palette_of(a, 48)
        json.dump(pal.tolist(), open(pp, 'w'))
        master = None
    else:
        pal = np.array(json.load(open(pp)), np.int32); master = load(mp)
    pal = np.vstack([pal, EXTRAS])
    ok, res = gates(a, char, master, pal, expr)
    print(f'{char}/{expr}: gates {res} -> {"PASS" if ok else "FAIL"}')
    if not ok and not force and not is_master: return False
    a = lock(a, pal)
    img = Image.fromarray(a.astype(np.uint8), 'RGBA')
    if is_master: img.save(mp)
    os.makedirs(os.path.join(OUT, char), exist_ok=True)
    img.save(os.path.join(OUT, char, f'{expr}.png'))
    man = json.load(open(MANIFEST)) if os.path.exists(MANIFEST) else {}
    man[f'chars/{char}/{expr}'] = {'source': os.path.relpath(raw, ROOT), 'gates': res, 'approved': datetime.date.today().isoformat(), 'forced': bool(force and not ok)}
    json.dump(man, open(MANIFEST, 'w'), indent=1, sort_keys=True)
    return True

if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'approve':
        approve(sys.argv[2], sys.argv[3], sys.argv[4], '--master' in sys.argv, '--force' in sys.argv)
    elif cmd == 'qa':
        char, raw = sys.argv[2], sys.argv[3]
        mp, pp = master_paths(char)
        pal = np.vstack([np.array(json.load(open(pp)), np.int32), EXTRAS])
        W, H = BIBLE['characters'][char]['canvas']
        print(gates(fit_canvas(clean_alpha(load(raw)), W, H), char, load(mp), pal))
