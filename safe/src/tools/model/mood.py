# What a painted face does when they aim, shout or get hurt (used by face.py). Nothing is drawn afresh except the inside of a mouth: lids, brows and lips are the approved picture's own, moved.
# All in the front picture's pixels, after face.py has bent it to the shape. For each eye: where the upper lashes end and the eye starts, and where the lower lid is, left to right. line: where the lips meet. brow: the four ends, and how far there is to go before they hit the eye
import numpy as np, cv2; from scipy.interpolate import PchipInterpolator
EYES = {
    'freddie': ([(492, 151), (496, 153), (500, 151.6), (505, 151.3), (510, 151.6), (514, 153), (517, 155.5), (519, 156.5)], [(492, 151.4), (496, 154), (500, 156.5), (505, 158.3), (508, 158.7), (512, 158), (516, 157), (519, 156.7)], [(541, 156.8), (543, 154.8), (546, 152.5), (550, 151.5), (555, 151.3), (560, 151.7), (562, 151.5), (564, 150.3)], [(541, 157), (544, 157.3), (548, 158.3), (552, 158.3), (556, 157.5), (560, 154.5), (562, 152.5), (564, 150.5)]),
    'beatrix': ([(480, 200), (484, 202.5), (487, 203.5), (490, 200.8), (495, 198.5), (500, 197.8), (505, 199.5), (510, 203.5), (514, 208.5), (518, 213.5), (520, 215)], [(480, 200.2), (484, 203), (487, 205), (490, 210), (495, 215.5), (498, 217.8), (505, 218), (511, 217), (516, 215.6), (520, 215.2)], [(547, 215), (551, 212), (555, 206.5), (560, 201), (565, 198.5), (570, 198), (575, 199.3), (580, 202), (582, 204), (588, 201)], [(547, 215.2), (551, 215.8), (556, 217.5), (562, 218), (569, 217.5), (574, 214), (578, 209), (581, 205.5), (588, 201.2)]),
    'doug': ([(470, 192.8), (473, 194.2), (476, 193), (479, 192.7), (484, 193.3), (488, 195), (491, 197), (493, 198.7)], [(470, 193), (473, 195.5), (477, 198), (481, 199.2), (485, 199.4), (489, 199.6), (491, 199.2), (493, 198.9)], [(514, 198), (516, 196.3), (519, 194.5), (523, 193.3), (527, 193.3), (531, 194), (533, 194.3), (536, 193.4)], [(514, 198.6), (516, 199), (520, 199.2), (525, 199.2), (528, 198), (531, 196), (533, 194.8), (536, 193.5)]),
    'robin': ([(510, 204), (513, 205), (518, 204), (523, 203.5), (528, 204.5), (533, 206.5), (538, 210), (541, 212), (542.5, 212.8)], [(510, 204.3), (513, 206.5), (515, 210), (519, 213.7), (525, 215), (532, 215), (537, 214), (541, 213.2), (542.5, 213)], [(566, 211.5), (568, 209.5), (572, 206.5), (576, 204.8), (581, 203.8), (586, 203.3), (590, 203.8), (592, 205), (596, 204.5)], [(566, 212), (568, 212.2), (572, 213.5), (577, 215), (583, 215.2), (588, 213.5), (591, 209.5), (592.5, 206), (596, 204.7)]),
    'jensen': ([(502, 172), (507, 173), (511, 171.5), (516, 171), (521, 171.5), (525, 173), (528, 175), (530, 177.5)], [(502, 172.2), (507, 174.5), (511, 178), (515, 180.2), (520, 180), (525, 179), (528, 178.4), (530, 178)], [(556, 178), (559, 175.5), (562, 173), (566, 171.3), (570, 170.7), (575, 171.2), (579, 172.5), (585, 169)], [(556, 178.3), (559, 178.7), (563, 179.8), (570, 180), (575, 178), (578, 175), (580, 172.8), (585, 169.2)]),
    'gregor': ([(481, 134.5), (485, 133.8), (488, 131.5), (492, 130), (497, 129.8), (500, 130.5), (503, 133), (506, 136)], [(481, 135), (485, 136), (487, 139), (491, 141.7), (495, 142.5), (500, 141.7), (504, 139), (506, 136.5)], [(530, 136), (532, 133), (535, 130.7), (540, 129.8), (544, 130.5), (548, 133.5), (549.5, 135), (552, 134)], [(530, 137.5), (531.5, 139.5), (534, 141.5), (540, 142.5), (545, 141), (548, 138), (549.5, 136), (552, 134.3)]),
    'willow': ([(484, 204), (489, 205), (492, 202.5), (497, 200), (502, 199.5), (507, 200.5), (511, 204), (513.5, 209), (515, 213.5)], [(484, 204.3), (489, 206.5), (491, 210.5), (495, 213.8), (500, 215.6), (506, 215.8), (511, 214.8), (515, 214)], [(542, 213), (544, 208), (547, 202.5), (551, 199.3), (556, 198), (560, 198), (564, 200.3), (568, 204), (572, 201.5)], [(542, 213.5), (545, 213.8), (550, 214.8), (556, 215), (561, 213), (565, 210), (568, 205.5), (572, 201.7)]),
}
LINE = {
    'freddie': [(510.5, 187.8), (514, 189.2), (518, 190), (525, 189.8), (530, 190), (536, 189.7), (542, 189.5), (546, 188.5), (549, 186.6)],
    'beatrix': [(513.5, 245.7), (517, 247.7), (522, 248.5), (528, 249.2), (533.5, 250), (539, 248.9), (545, 247.9), (548, 246.5), (550.5, 244.8)],
    'robin': [(537.5, 244), (541, 245), (547, 244.8), (551, 244.9), (554, 245.2), (558, 244.8), (564, 245.2), (566, 244.5), (569, 243.5)],
    'willow': [(511.5, 246.3), (514.5, 247.9), (520, 249.4), (526, 249.9), (530, 250.4), (535, 249.6), (541, 248.2), (545, 246.7), (548, 244.9)],
    'doug': [(481, 219), (487, 221.5), (489.5, 226.5), (492.5, 222.8), (495.2, 229.3), (497.8, 223.6), (500.2, 231), (503, 223.6), (505.7, 231), (508.3, 223.6), (511, 229.3), (513.7, 222.8), (516.5, 226.5), (519, 221.5), (525, 219.2)],     # between his teeth
}
BROW = {'freddie': ([(490, 141), (517, 146), (538, 146), (562, 137)], .5), 'beatrix': ([(492, 180), (516, 188), (551, 188), (573, 180)], 1), 'doug': ([(472, 183), (493, 192), (512, 192), (536, 184)], .3), 'robin': ([(518, 186), (540, 191), (567, 191), (589, 186)], 1), 'jensen': ([(509, 158), (531, 166), (555, 165), (582, 154)], .5), 'gregor': ([(490, 119), (508, 118), (529, 118), (545, 118)], 1.4), 'willow': ([(504, 184), (516, 189), (541, 186), (569, 179)], 1)}
#        lids: (upper down, lower up) for their right eye, then their left. brows: outer, inner, down in pixels. mouth: (upper lip up, lower lip down, narrower, corners down)
MOOD = {'aim': dict(lids=((.24, .08), (.78, .22)), brow=(.4, 2.2), mouth=None), 'shout': dict(lids=((.06, 0), (.06, 0)), brow=(-1.6, 2.6), mouth=(.06, .27, .24, 2.2)), 'hurt': dict(lids=((.36, .2), (.55, .45)), brow=(.6, 2.6), mouth=(.045, .075, .08, 2.2))}
SAD = {'freddie': 1.3, 'beatrix': 1.4, 'willow': 1.9, 'doug': 1}; TIGHT = {'doug': {'aim': ((.2, .1), (.42, .3)), 'hurt': ((.3, .25), (.42, .5))}}     # his brows sit right on his eyes, so his lids can't come down far
import faces_off; [t.update(u) for t, u in zip((EYES, LINE, BROW), faces_off.MOOD)]
for t in (SAD, TIGHT): t.update({k + '-off': v for k, v in list(t.items())})
smooth = lambda t: (lambda c: c * c * (3 - 2 * c))(np.clip(t, 0, 1))
SMILE = {'doug': [(481, 219.5), (490, 229), (503, 234), (516, 229), (525, 219.5)], 'doug-off': [faces_off.px('doug', p) for p in ((312, 520), (380, 580), (470, 612), (560, 580), (632, 520))]}      # the bottom of Doug's teeth
def curve(p, X, straight=False):
    p = np.array(p, float); c = np.clip(X, p[0, 0], p[-1, 0]); return np.interp(c, p[:, 0], p[:, 1]) if straight else PchipInterpolator(p[:, 0], p[:, 1])(c)
def mood(who, name, im, x0, y0, w, lid=None):     # lid: plain skin, for the off-duty faces. Their eyelids come down over the eye like a blind, and nothing above the lashes moves
    Q = im.shape[0]; m = MOOD[name]; Y, X = np.mgrid[:Q, :Q].astype(np.float32); X = x0 + (X + .5) / Q * w; Y = y0 + (Y + .5) / Q * w; col = X[0]; gap = None
    if m['mouth'] and who in LINE:
        p = LINE[who]; wide = p[-1][0] - p[0][0]; cx, cy = (p[0][0] + p[-1][0]) / 2, np.mean([v[1] for v in p]); up, dn, thin, sad = m['mouth']; toothy = who.startswith('doug')
        sad *= SAD.get(who, 1)
        if toothy and name == 'hurt': up = dn = 0; thin = .1; sad = 5
        far = np.hypot((X - cx) / (wide * .95), (Y - cy) / (wide * .8)); near = smooth((1 - far) / .55); X = cx + (X - cx) * (1 + thin * near); Y = Y - sad * near * np.clip(np.abs(X - cx) / (wide / 2), 0, 1.3) ** 2
        if up or dn:
            L = curve(p, X, toothy); t = np.clip((X - cx) / (wide / 2), -1, 1); o = np.sqrt(np.clip(1 - np.abs(t) ** 2.6, 0, 1)); a = up * wide * o; b = dn * wide * o * (.8 if toothy else 1); hi, lo = L - a, L + b; hold = 1.5 if not toothy else 2.5; R = wide * .55
            f = lambda s, d: d * np.clip(1 - np.maximum(s - hold, 0) / R, 0, 1); inside = (Y > hi) & (Y < lo); gap = (inside, (Y - hi) / np.maximum(lo - hi, 1e-3), t, lo - hi, Y - hi, lo - Y); Y = np.where(Y <= hi, Y + f(hi - Y, a), np.where(Y >= lo, Y - f(Y - lo if not toothy else Y - b - curve(SMILE[who], X), b), L))
    ends, room = BROW[who]; blind = np.zeros_like(X); deep_ = np.zeros_like(X); lash = np.zeros_like(X)
    for (T, B), (c, e), br in zip((EYES[who][:2], EYES[who][2:]), TIGHT.get(who, {}).get(name, m['lids']), (ends[:2], ends[2:])):
        end = smooth(np.minimum(X - T[0][0], T[-1][0] - X) / 3) * (.9 if c + e > .9 else 0); t, b = curve(T, X) - end, curve(B, X) + end; hold = 3.4 if not who.startswith('doug') else 1.2; yb = np.interp(X, [br[0][0], br[1][0]], [br[0][1], br[1][1]]) + 2.6; o = np.maximum(b - t, 0) * ((X > T[0][0]) & (X < T[-1][0])); a, u = o * c, o * e; s = t + a - Y; r = a + np.maximum(t - hold - yb, 1); v = Y - (b - u); q = np.maximum(u.max() * 1.8, 4)
        if lid is not None:
            on = (X > T[0][0]) & (X < T[-1][0]) & (a > .3); band = np.clip((s - hold + .5) / 1., 0, 1) * np.clip((Y - (t - hold)) / 1. + .5, 0, 1) * on; blind = np.maximum(blind, band); lash = np.maximum(lash, np.where(on & (c + e > .8), np.clip(1.25 * np.sqrt(np.clip((X - T[0][0]) * (T[-1][0] - X) / ((T[-1][0] - T[0][0]) / 2) ** 2, 0, 1)) + .3 - np.abs(Y - (t + a) + .3), 0, .7) / .7, 0)); deep_ = np.where(on, np.clip((Y - (t - hold)) / np.maximum(a, 1), 0, 1), deep_)
            Y = np.where((s >= 0) & (s < hold + .5) & on, Y - a, np.where((v >= 0) & (Y > t), Y + u * np.clip(1 - np.maximum(v - 1, 0) / q, 0, 1), Y)); continue
        Y = np.where(s >= 0, Y - a * np.clip(1 - np.maximum(s - hold, 0) / r, 0, 1), np.where(v >= 0, Y + u * np.clip(1 - np.maximum(v - 1, 0) / q, 0, 1), Y))
    out, inn = m['brow']; d = 0
    for (x, y), k in zip(ends, (out, inn, inn, out)): d = d + k * room * np.exp(-((X - x) / 11) ** 2 - ((Y + k * room * .5 - y) / 7.5) ** 2)
    Y = Y - d; f = lambda v: v.astype(np.float32); new = cv2.remap(im.astype(np.float32), f((X - x0) / w * Q - .5), f((Y - y0) / w * Q - .5), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    if lid is not None: g = cv2.GaussianBlur(blind.astype(np.float32), (0, 0), 1.6)[..., None]; k_ = deep_[..., None]; new = new * (1 - g) + lid * (.86 + .1 * np.sin(np.pi * np.clip(k_, 0, 1)) - .04 * k_) * g; e_ = cv2.GaussianBlur(lash.astype(np.float32), (0, 0), 1.4)[..., None] * .9; new = new * (1 - e_) + lid * np.array([.22, .2, .24], np.float32) * e_
    if gap:     # the inside of the mouth: dark, darker at the top, with teeth behind the upper lip and a tongue
        ins, k, t, tall, below, above = gap; c = lambda h: np.array([int(h[i:i + 2], 16) for i in (5, 3, 1)], np.float32); k = np.clip(k, 0, 1)[..., None]; fill = c('#2c0a12') * (1 - k) + c('#4d1620') * k; toothy = who.startswith('doug'); px = lambda v: np.clip(v, 0, 1)[..., None]
        if name == 'hurt': fill = c('#ece2da') * ((.7 + .3 * smooth(np.minimum(below, above) / 1.5)) * (1 - .16 * smooth((k[..., 0] - .5) * tall / .5)))[..., None]; lines = np.clip(1 - np.abs((np.abs(t) * 3.2 + .5) % 1 - .5) / .05, 0, 1) * (np.abs(t) < .8) * smooth(1.2 - np.abs(k[..., 0] - .4) * 2); fill = fill * (1 - .22 * lines[..., None])
        else:
            tongue = px(1.4 - np.hypot(t / .62, (1 - k[..., 0]) / .42) * 1.4) * (0 if toothy else 1); fill = fill * (1 - tongue) + c('#a5414b') * tongue
            if not toothy: deep = np.minimum(tall * .34, 3.1); teeth = px((deep - below) / .35) * px((1 - np.abs(t) / .86) * 6); fill = fill * (1 - teeth) + c('#efe6df') * (.74 + .26 * smooth(below / 1.5))[..., None] * teeth
        a = cv2.GaussianBlur(ins.astype(np.float32), (0, 0), 1.3)[..., None]; new = new * (1 - a) + fill * a
    return np.clip(new, 0, 255)
