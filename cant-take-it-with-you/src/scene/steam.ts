/** Steam, drifting up and off and thinning out. One lot of soft spots, each facing you, so it costs next to nothing. */
import { BufferAttribute, BufferGeometry, Points, ShaderMaterial, type Vector3 } from 'three';

const MOST = 44;
const LASTS = 2.1;

type Puff = { x: number; y: number; z: number; dx: number; dy: number; dz: number; age: number; lasts: number; big: number };

export class Steam {
  readonly #place = new BufferAttribute(new Float32Array(MOST * 3), 3);
  readonly #look = new BufferAttribute(new Float32Array(MOST * 2), 2);
  readonly #material = new ShaderMaterial({
    uniforms: { tall: { value: 800 }, light: { value: 1 } },
    vertexShader: `attribute vec2 look; uniform float tall; varying float thick;
      void main() { thick = look.y; vec4 at = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * at; gl_PointSize = min(look.x * tall * projectionMatrix[1][1] * 0.5 / max(-at.z, 0.2), 420.0); }`,
    fragmentShader: `uniform float light; varying float thick;
      void main() { vec2 off = gl_PointCoord * 2.0 - 1.0; float soft = max(1.0 - dot(off, off), 0.0); gl_FragColor = vec4(vec3(0.83, 0.84, 0.82) * light, soft * soft * thick); }`,
    transparent: true,
    depthWrite: false,
  });
  readonly root = new Points(new BufferGeometry().setAttribute('position', this.#place).setAttribute('look', this.#look), this.#material);
  readonly #puffs: Puff[] = [];
  #due = 0;

  constructor() {
    this.root.frustumCulled = false;
    this.root.visible = false;
    this.root.renderOrder = 3;
  }

  /** `much` is how hard it's coming out, from 0 to 1, from any of these places. `tall` is how many pixels high the picture is. */
  step(dt: number, much: number, from: () => Vector3, tall: number, light: number): void {
    const puffs = this.#puffs;
    if (!much && !puffs.length) return;
    this.#due += dt * much * 15;
    while (this.#due > 1) {
      this.#due--;
      if (puffs.length >= MOST) continue;
      const { x, y, z } = from();
      const any = (most: number) => (Math.random() * 2 - 1) * most;
      puffs.push({ x, y, z, dx: any(0.12) + 0.1, dy: 0.5 + Math.random() * 0.5, dz: any(0.12), age: 0, lasts: LASTS * (0.6 + Math.random() * 0.4), big: 0.16 + Math.random() * 0.14 });
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const puff = puffs[i]!;
      puff.age += dt;
      if (puff.age > puff.lasts) puffs.splice(i, 1);
      puff.x += puff.dx * dt;
      puff.y += puff.dy * dt;
      puff.z += puff.dz * dt;
      puff.dy *= 1 - 0.5 * dt;
    }
    puffs.forEach(({ x, y, z, age, lasts, big }, i) => {
      const t = age / lasts;
      this.#place.setXYZ(i, x, y, z);
      this.#look.setXY(i, big + t * 0.75, 0.44 * Math.min(t * 7, 1) * (1 - t) ** 1.4);
    });
    this.root.geometry.setDrawRange(0, puffs.length);
    this.root.visible = puffs.length > 0;
    this.#material.uniforms.tall!.value = tall;
    this.#material.uniforms.light!.value = light;
    this.#place.needsUpdate = this.#look.needsUpdate = true;
  }

  dispose(): void {
    this.root.removeFromParent();
    this.root.geometry.dispose();
    this.#material.dispose();
  }
}
