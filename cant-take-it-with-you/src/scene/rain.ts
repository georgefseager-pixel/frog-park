/**
 * Rain. One lot of streaks that goes about with you, each falling in a place of its own, and the splashes where they land.
 * Worked out on the graphics chip, which also leaves out any that would be indoors, so it's two things to draw and no work.
 */
import { BufferAttribute, BufferGeometry, Color, Group, Mesh, ShaderMaterial, Vector3, Vector4 } from 'three';
import { OUTHOUSES, outhousesOf, outhouseWalls, topOf, YARD, type Plan } from '../house/plan';

/** How many, how far round you they go and how far up, in metres, and how fast they come down. */
const STREAKS = 2600;
const SPLASHES = 420;
const ACROSS = 24;
const HIGH = 9;
const SPEED = 8.5;
/** The most houses and sheds there ever are. */
const HOUSES = 12;

const SHARED = `
  uniform vec3 eye; uniform float time; uniform float much; uniform vec4 houses[${HOUSES}]; uniform float tops[${HOUSES}];
  attribute vec4 seed; varying float shown;
  bool under(vec3 at) {
    for (int i = 0; i < ${HOUSES}; i++) {
      vec4 h = houses[i];
      if (at.x > h.x && at.x < h.y && at.z > h.z && at.z < h.w && at.y < tops[i]) return true;
    }
    return false;
  }
  vec2 about(vec2 where, float across) { return eye.xz + (fract(where - eye.xz / across) - 0.5) * across; }`;

export class Rain {
  readonly root = new Group();
  readonly #uniforms = {
    eye: { value: new Vector3() },
    time: { value: 0 },
    much: { value: 0 },
    colour: { value: new Color('#c3ccd2') },
    houses: { value: Array.from({ length: HOUSES }, () => new Vector4()) },
    tops: { value: new Array<number>(HOUSES).fill(-1) },
  };
  readonly #parts: readonly Mesh[];

  constructor(plan: Plan) {
    const dry = [
      ...plan.houses.map((house) => ({ ...house.outer, out: 0.3, top: topOf(house) + 0.4 })),
      ...outhousesOf(plan).map((lump) => ({ ...outhouseWalls(lump), out: 0.06, top: YARD.ground + OUTHOUSES[lump.kind].eaves + 0.2 })),
    ];
    dry.slice(0, HOUSES).forEach(({ x0, x1, z0, z1, out, top }, i) => {
      this.#uniforms.houses.value[i]!.set(x0 - out, x1 + out, z0 - out, z1 + out);
      this.#uniforms.tops.value[i] = top;
    });
    const fragment = `uniform vec3 colour; varying float shown; varying vec2 on;
      void main() { float a = FADE; if (a < 0.004) discard; gl_FragColor = vec4(colour, a); }`;
    const streaks = this.#make(STREAKS, `${SHARED} varying vec2 on;
      void main() {
        on = position.xy;
        float fall = ${SPEED.toFixed(1)} * (0.85 + seed.w * 0.3);
        vec3 at = vec3(0.0);
        at.xz = about(seed.xy, ${ACROSS.toFixed(1)});
        at.y = eye.y - ${(HIGH * 0.45).toFixed(2)} + fract(seed.z - time * fall / ${HIGH.toFixed(1)} - eye.y / ${HIGH.toFixed(1)}) * ${HIGH.toFixed(1)};
        bool out_ = !under(at) && at.y > -0.15 && seed.w < 0.25 + much * 0.75;
        vec3 down = normalize(vec3(0.07, -1.0, 0.03));
        vec4 mid = viewMatrix * vec4(at, 1.0);
        vec3 along = mat3(viewMatrix) * down;
        vec3 side = normalize(cross(along, mid.xyz));
        float away = -mid.z;
        mid.xyz += along * position.y * (0.14 + seed.w * 0.16) + side * position.x * max(0.0018, away * 0.00095);
        shown = out_ ? smoothstep(0.7, 2.2, away) * (1.0 - smoothstep(${(ACROSS * 0.36).toFixed(1)}, ${(ACROSS * 0.5).toFixed(1)}, away)) : 0.0;
        gl_Position = out_ ? projectionMatrix * mid : vec4(2.0, 2.0, 2.0, 1.0);
      }`, fragment.replace('FADE', 'shown * 0.5 * (1.0 - on.x * on.x) * (1.0 - abs(on.y))'));
    // Little rings, each in a new place every time it comes round.
    const splashes = this.#make(SPLASHES, `${SHARED} varying vec2 on;
      void main() {
        on = position.xy;
        float turn = time * (1.6 + seed.w) + seed.z * 7.0;
        float age = fract(turn);
        vec2 where = fract(seed.xy + floor(turn) * vec2(0.317, 0.619));
        vec3 at = vec3(0.0, 0.012, 0.0);
        at.xz = about(where, 12.0);
        bool out_ = !under(at) && seed.w < 0.2 + much * 0.8;
        float size = 0.012 + age * 0.035;
        vec4 mid = viewMatrix * vec4(at + vec3(position.x, 0.0, position.y) * size, 1.0);
        shown = out_ ? (1.0 - age) * (1.0 - smoothstep(3.0, 6.0, length(mid.xyz))) : 0.0;
        gl_Position = out_ ? projectionMatrix * mid : vec4(2.0, 2.0, 2.0, 1.0);
      }`, fragment.replace('FADE', 'shown * 0.7 * smoothstep(0.45, 0.75, length(on)) * (1.0 - smoothstep(0.8, 1.0, length(on)))'));
    this.#parts = [streaks, splashes];
    this.root.add(streaks, splashes);
    this.root.visible = false;
  }

  #make(count: number, vertexShader: string, fragmentShader: string): Mesh {
    const [corners, seeds, index] = [new Float32Array(count * 12), new Float32Array(count * 16), new Uint16Array(count * 6)];
    for (let i = 0; i < count; i++) {
      const seed = [Math.random(), Math.random(), Math.random(), Math.random()];
      for (let k = 0; k < 4; k++) {
        corners.set([k & 1 ? 1 : -1, k & 2 ? 1 : -1, 0], (i * 4 + k) * 3);
        seeds.set(seed, (i * 4 + k) * 4);
      }
      index.set([0, 1, 2, 2, 1, 3].map((k) => i * 4 + k), i * 6);
    }
    const geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(corners, 3)).setAttribute('seed', new BufferAttribute(seeds, 4));
    geometry.setIndex(new BufferAttribute(index, 1));
    const mesh = new Mesh(geometry, new ShaderMaterial({ uniforms: this.#uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, side: 2 }));
    mesh.frustumCulled = false;
    mesh.renderOrder = 2;
    return mesh;
  }

  /** `much` is how hard it's raining, and `light` how much light there is to see it by. */
  step(dt: number, much: number, eye: Vector3, light: number): void {
    this.root.visible = much > 0.01;
    if (!this.root.visible) return;
    const { time, eye: from, colour, much: hard } = this.#uniforms;
    time.value = (time.value + dt) % 1000;
    from.value.copy(eye);
    hard.value = much;
    colour.value.set('#c3ccd2').multiplyScalar(0.16 + 0.84 * light);
  }

  free(): void {
    this.root.removeFromParent();
    for (const mesh of this.#parts) {
      mesh.geometry.dispose();
      (mesh.material as ShaderMaterial).dispose();
    }
  }
}
