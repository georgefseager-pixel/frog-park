/** Finds places where two surfaces face the same way in the same spot. They flicker, because neither is in front. */
import { Box3, type BufferGeometry, type Material, type Mesh, type Object3D, Vector3 } from 'three';

type Face = { readonly a: Vector3; readonly b: Vector3; readonly c: Vector3; readonly n: Vector3; readonly d: number; readonly box: Box3; readonly owner: string };

/** Nearer than this, in metres, and a phone can't tell which is in front. */
const SAME = 0.00005;

function faces(root: Object3D, pictures: boolean): Face[] {
  const out: Face[] = [];
  root.updateMatrixWorld(true);
  root.traverse((object) => {
    const mesh = object as Mesh;
    if (!mesh.isMesh) return;
    const geometry = mesh.geometry as BufferGeometry;
    const material = mesh.material as Material & { depthWrite: boolean };
    if (material.transparent || !material.depthWrite) return;
    const p = geometry.getAttribute('position');
    const { index } = geometry;
    const colour = geometry.getAttribute('color');
    const count = index ? index.count : p.count;
    for (let i = 0; i < count; i += 3) {
      const at = [0, 1, 2].map((k) => (index ? index.getX(i + k) : i + k));
      const [a, b, c] = at.map((k) => new Vector3().fromBufferAttribute(p, k).applyMatrix4(mesh.matrixWorld)) as [Vector3, Vector3, Vector3];
      const n = b.clone().sub(a).cross(c.clone().sub(a));
      const size = n.length();
      if (size < 1e-7) continue;
      n.divideScalar(size);
      const shade = colour ? [0, 1, 2].map((k) => colour.getComponent(at[0]!, k).toFixed(2)).join() : '';
      out.push({ a, b, c, n, d: n.dot(a), box: new Box3().setFromPoints([a, b, c]).expandByScalar(SAME), owner: `${pictures ? mesh.uuid : material.uuid}/${shade}` });
    }
  });
  return out;
}

/** The part of one triangle that's inside another, both flat in the same plane. */
function shared(f: Face, g: Face): Vector3[] {
  let shape = [f.a, f.b, f.c];
  const corners = [g.a, g.b, g.c];
  for (let i = 0; i < 3 && shape.length; i++) {
    const [p, q] = [corners[i]!, corners[(i + 1) % 3]!];
    const inward = g.n.clone().cross(q.clone().sub(p)).normalize();
    const side = (v: Vector3) => inward.dot(v) - inward.dot(p);
    const next: Vector3[] = [];
    shape.forEach((v, k) => {
      const w = shape[(k + 1) % shape.length]!;
      const [s, t] = [side(v), side(w)];
      if (s >= 0) next.push(v);
      if (s > 0 !== t > 0 && s !== t) next.push(v.clone().lerp(w, s / (s - t)));
    });
    shape = next;
  }
  return shape;
}

function area(shape: readonly Vector3[], n: Vector3): number {
  const sum = new Vector3();
  for (let i = 1; i + 1 < shape.length; i++) sum.add(shape[i]!.clone().sub(shape[0]!).cross(shape[i + 1]!.clone().sub(shape[0]!)));
  return Math.abs(sum.dot(n)) / 2;
}

function hits(from: Vector3, way: Vector3, { a, b, c }: Face, reach: number): boolean {
  const [e, f] = [b.clone().sub(a), c.clone().sub(a)];
  const p = way.clone().cross(f);
  const det = e.dot(p);
  if (Math.abs(det) < 1e-12) return false;
  const s = from.clone().sub(a);
  const u = s.dot(p) / det;
  if (u < 0 || u > 1) return false;
  const q = s.cross(e);
  const v = way.dot(q) / det;
  if (v < 0 || u + v > 1) return false;
  const t = f.dot(q) / det;
  return t > 1e-6 && t < reach;
}

export type Clash = { readonly at: readonly number[]; readonly facing: readonly number[]; readonly area: number };

/**
 * `open` is how far you have to be able to see out from a surface for it to count, in metres.
 * `pictures` counts two of the same material too, for when what matters is which bit of it shows.
 */
export function clashes(root: Object3D, { least = 0.0002, open = 0.04, pictures = false } = {}): Clash[] {
  const all = faces(root, pictures);
  const bins = new Map<string, Face[]>();
  const key = (n: Vector3, d: number) => `${n.x.toFixed(2)},${n.y.toFixed(2)},${n.z.toFixed(2)},${Math.round(d * 500)}`.replace(/-0\.00/g, '0.00');
  for (const face of all) {
    const name = key(face.n, face.d);
    (bins.get(name) ?? bins.set(name, []).get(name)!).push(face);
  }
  const found: Clash[] = [];
  for (const face of all) {
    for (const off of [0, 0.002]) {
      for (const other of bins.get(key(face.n, face.d + off)) ?? []) {
        if (other === face || other.owner === face.owner || (off === 0 && other.owner < face.owner)) continue;
        if (face.n.dot(other.n) < 0.9999 || Math.abs(face.d - other.d) > SAME) continue;
        if (!face.box.intersectsBox(other.box)) continue;
        const shape = shared(face, other);
        if (shape.length < 3) continue;
        const size = area(shape, face.n);
        if (size < least) continue;
        const middle = shape.reduce((sum, v) => sum.add(v), new Vector3()).divideScalar(shape.length);
        const from = middle.clone().addScaledVector(face.n, 0.0006);
        const across = new Vector3(face.n.y, face.n.z, face.n.x).cross(face.n).normalize();
        const up = face.n.clone().cross(across);
        const ways = [face.n.clone()];
        for (let i = 0; i < 8; i++) for (const lean of [0.6, 1.8]) ways.push(face.n.clone().addScaledVector(across, Math.cos(i * 0.785) * lean).addScaledVector(up, Math.sin(i * 0.785) * lean).normalize());
        const close = new Box3(from, from).expandByScalar(open);
        const near = all.filter((f) => f.box.intersectsBox(close));
        if (!ways.some((way) => !near.some((f) => hits(from, way, f, open)))) continue;
        found.push({ at: middle.toArray().map((v) => +v.toFixed(3)), facing: face.n.toArray().map((v) => +v.toFixed(2)), area: +(size * 1e4).toFixed(1) });
      }
    }
  }
  return found;
}
