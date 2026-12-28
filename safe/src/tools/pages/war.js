// The seven pictures behind the opening, side by side.   ?t=seconds since each came on
import { ART } from '../../ui/war.js';
const q = new URLSearchParams(location.search), t = +(q.get('t') || 2), W = 390, H = 700, c = document.getElementById('c'), k = Object.keys(ART); c.width = W * 4; c.height = H * 2; const g = c.getContext('2d');
k.forEach((n, i) => { g.save(); g.translate((i % 4) * W, Math.floor(i / 4) * H); g.beginPath(); g.rect(0, 0, W - 4, H - 4); g.clip(); try { ART[n](g, W, H, t); } catch (e) { console.log(n, e.stack); } g.restore(); }); document.title = 'ready';
