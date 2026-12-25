import { CALLS, type Run } from './sim/run';
/** The city, from above. What you stopped is yours, what you didn't is his, and his tower gets a floor taller every day. */
const SPOTS: [number, number][][] = [[[38, 34], [158, 128]], [[30, 124], [166, 40]], [[62, 150], [140, 20]], [[22, 78], [180, 88]], [[66, 16], [128, 156]], [[24, 54], [176, 62]]];
const shade = (n: number) => ['#141d3d', '#182349', '#1c2954'][n % 3];
export function map(run: Run): string {
  const day = run.done.length, out: string[] = [], col = new Map<string, string>(), mark = (p: [number, number], c: string) => { for (let i = -1; i < 2; i++) for (let k = -1; k < 2; k++) if ((i + k + 4) % 3) col.set(`${Math.floor(p[0] / 14) + i},${Math.floor(p[1] / 14) + k}`, c); };
  run.done.slice(0, CALLS - 1).forEach((d, i) => { const at = d.at ?? 0; if (d.rest) SPOTS[i].forEach((p) => mark(p, '#7a2234')); else { mark(SPOTS[i][at], d.left ? '#3a4568' : '#1c7a70'); mark(SPOTS[i][1 - at], '#7a2234'); } });
  for (let x = 0; x < 15; x++) for (let y = 0; y < 13; y++) { const h = (x * 7 + y * 13 + x * y) % 11, river = Math.abs(y * 14 - 118 + Math.sin(x / 2.4) * 20) < 9; if (river || h === 4) continue; out.push(`<rect x="${x * 14 + 1}" y="${y * 14 + 1}" width="${h === 2 ? 5 : 11.5}" height="${h === 7 ? 6 : 11.5}" fill="${col.get(`${x},${y}`) ?? shade(h)}"/>`); }
  const tall = 16 + day * 6, last = day >= CALLS - 1, tower = `<g><rect x="89" y="${96 - tall}" width="22" height="${tall}" fill="#0a0e1c" stroke="${last ? '#ffd34d' : '#ff3b4e'}" stroke-width="2"/>${Array.from({ length: Math.floor(tall / 7) }, (_, i) => `<path d="M93 ${91 - i * 7}h4m3 0h7" stroke="${(i + day) % 3 ? '#ff3b4e' : '#ffd34d'}" stroke-width="2.500"/>`).join('')}</g>`;
  const pin = ([x, y]: [number, number], left: boolean) => `<path d="M${left ? 0 : 200} ${y}H${x}" stroke="#ffd34d" stroke-width="1.500" stroke-dasharray="3 3"/><circle class="ping" cx="${x}" cy="${y}" r="8" fill="none" stroke="#ffd34d" stroke-width="2"/><circle cx="${x}" cy="${y}" r="5.500" fill="#ffd34d" stroke="#070b18" stroke-width="2"/>`;
  return `<svg class="map" viewBox="0 0 200 178" aria-hidden="true"><g transform="rotate(-9 100 90) scale(1.12) translate(-11 -9)">${out.join('')}</g>${tower}${last ? '<circle class="ping" cx="100" cy="70" r="30" fill="none" stroke="#ffd34d" stroke-width="2"/>' : SPOTS[day].map((p, i) => pin(p, i === 0)).join('')}</svg>`;
}
