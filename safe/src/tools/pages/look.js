import { Stage } from '../../view/stage.js'; import { buildCity } from '../../view/city.js'; import { STREET } from '../../data/street.js';
await document.fonts.load('700 20px "Barlow Condensed"'); await document.fonts.load('20px "Saira Stencil One"');
const q = new URLSearchParams(location.search), s = new Stage(document.getElementById('c')), city = buildCity(STREET); s.setLevel(STREET, city); s.see(new Array(STREET.w * STREET.h).fill(1), [], true);
s.look(+(q.get('x') || 9), +(q.get('z') || 20), { dist: +(q.get('d') || 26), yaw: +(q.get('yaw') || 0.42), now: true }); if (q.get('tilt')) s.view.tilt = s.goal.tilt = +q.get('tilt');
for (let i = 0; i < 4; i++) s.tick(0.033); console.log('draws', s.r.info.render.calls, 'tris', s.r.info.render.triangles); document.title = 'ready';
