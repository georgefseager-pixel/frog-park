// Pictures drawn in code: Inspector Basset's pencil sketches and other in-world documents.
// Each renders at 320x240 stage pixels. Point-at-picture rects in the scripts refer to these coordinates.

const pencil = { fill: 'none', stroke: '#3a3346', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' } as const;
const label = (x: number, y: number, t: string, size = 10) => <text x={x} y={y} font-family="Patrick Hand, cursive" font-size={size} fill="#3a3346">{t}</text>;

export const PICTURES: Record<string, () => any> = {
  pz_triangles: () => (
    <svg viewBox="0 0 320 200" width="320" height="200" class="sketch">
      <rect width="320" height="200" fill="#f3ead4" />
      <path d="M160 14 L30 186 L290 186 Z" fill="none" stroke="#3a3346" stroke-width="3" stroke-linejoin="round" />
      <line x1="160" y1="14" x2="117" y2="186" stroke="#3a3346" stroke-width="3" />
      <line x1="160" y1="14" x2="203" y2="186" stroke="#3a3346" stroke-width="3" />
      <line x1="95" y1="100" x2="225" y2="100" stroke="#3a3346" stroke-width="3" />
    </svg>
  ),
  sketch_c1: () => (
    <svg viewBox="0 0 320 240" width="320" height="240" class="sketch">
      <rect x="0" y="0" width="320" height="240" fill="#f3ead4" />
      {[...Array(24)].map((_, i) => <line x1="0" x2="320" y1={10 + i * 10} y2={10 + i * 10} stroke="#c8d6e6" stroke-width="0.5" />)}
      <line x1="16" y1="0" x2="16" y2="240" stroke="#e6a0a0" stroke-width="0.8" />
      {/* room */}
      <path d="M24 18 L300 18 L300 212 L24 212 Z" {...pencil} />
      {/* bay window with curtains drawn */}
      <path d="M118 18 L212 18 L212 128 L118 128 Z" {...pencil} />
      <path d="M120 20 q6 20 0 40 q-6 20 0 40 q6 20 0 26" {...pencil} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => <path d={`M${126 + i * 11} 20 q4 18 0 36 q-4 18 0 36 q4 18 0 34`} {...pencil} stroke-width="1.2" />)}
      {label(132, 142, 'curtains (shut)')}
      {/* counter + teapot */}
      <path d="M30 120 L100 120 L100 160 L30 160 Z" {...pencil} />
      <path d="M50 108 q10 -14 22 0 q3 12 -22 12 q-6 -4 0 -12" {...pencil} />
      {label(36, 176, 'counter · teapot (warm)')}
      {/* gas lamps */}
      <path d="M70 30 l0 26 M62 56 l16 0 l-3 10 l-10 0 Z" {...pencil} />
      <path d="M250 30 l0 26 M242 56 l16 0 l-3 10 l-10 0 Z" {...pencil} />
      {label(56, 82, 'lamps — out')}
      {/* booth + colonel */}
      <path d="M226 128 L296 128 L296 206 L226 206 Z" {...pencil} />
      <ellipse cx="262" cy="160" rx="18" ry="16" {...pencil} />
      <path d="M252 166 q10 8 20 0 M256 168 l-2 8 M268 168 l2 8" {...pencil} />
      <path d="M236 150 l18 0 l-2 6 l-14 0 Z" {...pencil} />
      <line x1="290" y1="140" x2="290" y2="152" {...pencil} />
      {label(232, 222, 'Colonel · cup · candle (out)')}
      {/* cupboard */}
      <path d="M110 150 L142 150 L142 206 L110 206 Z" {...pencil} />
      <circle cx="137" cy="178" r="2" {...pencil} />
      {label(104, 222, 'coal cupboard')}
      {/* mouse */}
      <path d="M196 196 q6 -10 12 0 q-6 4 -12 0 M198 190 a3 3 0 1 1 1 0 M206 190 a3 3 0 1 1 1 0" {...pencil} />
      {label(176, 212, 'mouse found here')}
      {label(206, 236, '— B. Basset, 9.15 pm', 9)}
    </svg>
  ),
};
