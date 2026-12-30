"""Spot checks against places anyone who knows London can judge."""
import pickle, numpy as np
from common import KINDS, p, to_m
D = pickle.load(open(p('buildings.pkl'), 'rb')); W = np.load(p('walk.npz'))['count'] if __import__('os').path.exists(p('walk.npz')) else None
S = [('Buckingham Palace', -.1419, 51.5014), ('Tower of London', -.0761, 51.5081), ("St Paul's", -.0984, 51.5138), ('Southwark Cathedral', -.0897, 51.5061), ("Guy's Hospital", -.0872, 51.5033),
     ('Battersea Power Station', -.1446, 51.4820), ('Wembley Stadium', -.2796, 51.5560), ('Westfield White City', -.2212, 51.5075), ('Wandsworth Prison', -.1777, 51.4502),
     ('Harrods', -.1633, 51.4994), ('Brixton Tube', -.1146, 51.4627), ('British Museum', -.1270, 51.5194), ('Kings Cross', -.1233, 51.5310), ('IKEA Croydon', -.1258, 51.3790),
     ('Wood Green mall', -.1075, 51.5945), ('Alexandra Palace', -.1305, 51.5942), ('Wellington Barracks', -.1375, 51.5002), ('Heathrow T5', -.4880, 51.4720), ('The Shard', -.0865, 51.5045)]
for n, x, y in S:
    q = to_m(np.array([[x, y]]))[0]; d = np.hypot(*(D['xy'] - q).T); c = np.flatnonzero(d < 130)
    j = c[np.argmax(D['area'][c])] if len(c) else np.argmin(d)
    print(f"{n:24s}→ {D['what'][j]} | {D['name'][j]} | {D['street'][j]} | also: {D['also'][j][:60]} | {D['area'][j]:.0f} m² ×{D['floors'][j]} str {D['strong'][j]} open {D['open'][j]:.2f} roads {D['roads'][j]} src {D['src'][j]}" + (f' walk {W[j].tolist()}' if W is not None else ''))
