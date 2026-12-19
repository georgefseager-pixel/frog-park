// Rigging a single-piece Meshy model in code: give each vertex bones to follow.
// segs: [{ bone (index in the skeleton), part ('head', 'torso', 'armL', ...), a, b (bone segment,
// model space), r (how fat that part is) }]. Anything inside the head ellipsoid (HEAD_C, HEAD_R)
// follows the head only.
import * as THREE from 'three';

export function segDist(p, a, b) {
  const ab = _v2.copy(b).sub(a), t = Math.max(0, Math.min(1, _v3.copy(p).sub(a).dot(ab) / ab.lengthSq()));
  return _v3.copy(a).addScaledVector(ab, t).distanceTo(p);
}

// Which body part each vertex belongs to, measured along the surface rather than in a straight line,
// so an ear tip hanging next to a hand still belongs to the ear.
function surfaceParts(geo, segs) {
  const pos = geo.attributes.position, n = pos.count, idx = geo.index;
  // vertices split by UV seams share a position: join them
  const key = new Map(), root = new Int32Array(n);
  for (let i = 0; i < n; i++) { const k = Math.round(pos.getX(i) * 2e3) + ',' + Math.round(pos.getY(i) * 2e3) + ',' + Math.round(pos.getZ(i) * 2e3); if (!key.has(k)) key.set(k, i); root[i] = key.get(k); }
  const adj = Array.from({ length: n }, () => []);
  const P = i => _v4.fromBufferAttribute(pos, i);
  const link = (a, b) => { a = root[a]; b = root[b]; if (a === b) return; const d = P(a).distanceTo(_v1.fromBufferAttribute(pos, b)); adj[a].push(b, d); adj[b].push(a, d); };
  for (let t = 0; t < idx.count; t += 3) { const a = idx.getX(t), b = idx.getX(t + 1), c = idx.getX(t + 2); link(a, b); link(b, c); link(c, a); }
  // seeds: the core of each part, close to its bone
  const parts = [...new Set(segs.map(s => s.part))], dist = new Float32Array(n).fill(1e9), label = new Int16Array(n).fill(-1);
  const heap = [];
  const push = (d, i, l) => { heap.push([d, i, l]); let c = heap.length - 1; while (c) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { const l = 2 * c + 1, r = l + 1; let m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return top; };
  const p = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    if (root[i] !== i) continue;
    p.fromBufferAttribute(pos, i);
    let best = -1, bd = 1e9;
    for (const s of segs) { const d = segDist(p, s.a, s.b) / s.r; if (d < bd) { bd = d; best = s.part; } }
    if (bd < 1.15) push(0, i, parts.indexOf(best));
  }
  while (heap.length) {
    const [d, i, l] = pop();
    if (label[i] !== -1) continue;
    label[i] = l; dist[i] = d;
    const a = adj[i];
    for (let k = 0; k < a.length; k += 2) if (label[a[k]] === -1) push(d + a[k + 1], a[k], l);
  }
  const out = new Array(n);
  for (let i = 0; i < n; i++) out[i] = parts[label[root[i]]] ?? null;
  return out;
}

// Give every vertex up to four bones to follow, by how close it is to each bone of its own body part
// and of the parts next to it.
export function autoSkin(geo, segs, headIndex, HEAD_C, HEAD_R) {
  const pos = geo.attributes.position, n = pos.count;
  const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  const p = new THREE.Vector3(), w = new Float32Array(segs.length);
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const part = geo.userData.parts = surfaceParts(geo, segs);   // kept: the boss skins paint by body part
  const near = { earL: ['earL', 'head'], earR: ['earR', 'head'], head: ['head', 'torso', 'earL', 'earR'], torso: ['torso', 'head', 'armL', 'armR', 'legL', 'legR', 'tail1'], armL: ['armL', 'torso'], armR: ['armR', 'torso'], legL: ['legL', 'torso'], legR: ['legR', 'torso'],
    tail1: ['tail1', 'tail2', 'torso'], tail2: ['tail2', 'tail1'] };
  for (let i = 0; i < n; i++) {
    p.fromBufferAttribute(pos, i);
    const ok = part[i] ? near[part[i]] : null;
    for (let k = 0; k < segs.length; k++) w[k] = ok && !ok.includes(segs[k].part) ? 0 : Math.pow(segs[k].r / Math.max(0.008, segDist(p, segs[k].a, segs[k].b)), 5);
    // anything inside the head belongs to the head (but ears stay ears)
    const e = Math.hypot((p.x - HEAD_C[0]) / HEAD_R[0], (p.y - HEAD_C[1]) / HEAD_R[1], (p.z - HEAD_C[2]) / HEAD_R[2]);
    const keep = part[i] && part[i].startsWith('ear') ? 1 : ss(0.9, 1.12, e);
    let sum = 0; for (let k = 0; k < w.length; k++) sum += w[k];
    if (sum <= 0) { w.fill(0); w[segs.findIndex(s => s.bone === headIndex)] = 1; sum = 1; }
    for (let k = 0; k < w.length; k++) w[k] = w[k] / sum * keep + (segs[k].bone === headIndex ? 1 - keep : 0);
    // merge segments that share a bone, keep the four strongest
    const byBone = new Map();
    for (let k = 0; k < w.length; k++) byBone.set(segs[k].bone, (byBone.get(segs[k].bone) || 0) + w[k]);
    const top = [...byBone.entries()].sort((x, y) => y[1] - x[1]).slice(0, 4);
    const tot = top.reduce((s, x) => s + x[1], 0);
    top.forEach(([b, v], k) => { si[i * 4 + k] = b; sw[i * 4 + k] = v / tot; });
  }
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
}


const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3();
