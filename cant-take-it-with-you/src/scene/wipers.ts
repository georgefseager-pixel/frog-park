/**
 * Rain on the windscreen, and the wipers going over it. Drawn on the glass from the driver's side, blades and all, and worked
 * out on the graphics chip: each drop knows when a blade last went over it, so there's nothing to keep track of here but where
 * the blades have got to. Without the engine they don't go, and it soon gets hard to see out.
 */
import { BackSide, type BufferGeometry, Mesh, ShaderMaterial } from 'three';
import { makeRng } from '../rng';

/** On the sheet the dust's painted on: where each blade turns, how far it reaches, and how far over it goes. */
const PIVOTS = [[262, 655], [636, 655]] as const;
const REACH = 490;
const SWEEP = { down: -0.05, up: 2.99 } as const;

const FRAGMENT = `
  varying vec2 on;
  uniform float much; uniform float light; uniform float at; uniform float takes; uniform float since; uniform float time;
  float dice(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  // How long it is since either blade was here, in seconds.
  float dry(vec2 p) {
    float ago = 30.0;
    for (int i = 0; i < 2; i++) {
      vec2 way = p - (i == 0 ? vec2(${PIVOTS[0].map((v) => v.toFixed(1)).join()}) : vec2(${PIVOTS[1].map((v) => v.toFixed(1)).join()}));
      float far = length(way);
      if (far > ${REACH.toFixed(1)} || far < ${(REACH * 0.24).toFixed(1)}) continue;
      float share = (atan(-way.y, way.x) - ${SWEEP.down.toFixed(3)}) / ${(SWEEP.up - SWEEP.down).toFixed(3)};
      if (share < 0.0 || share > 1.0) continue;
      float over = acos(1.0 - 2.0 * share) / 6.28319;
      ago = min(ago, min(fract(at - over), fract(at - 1.0 + over)) * takes + since);
    }
    return ago;
  }
  vec4 drops(vec2 p, float cell, float few, float from) {
    vec2 id = floor(p / cell);
    vec2 mid = (id + 0.3 + 0.4 * vec2(dice(id + from), dice(id + from + 7.3))) * cell;
    float size = cell * (0.14 + 0.2 * dice(id + from + 3.1));
    // It lands some time after the glass was wiped, and the ones nothing wipes come and go by themselves.
    float ago = min(dry(mid), fract(time * 0.07 + dice(id + from + 9.7)) * 14.0);
    float lands = dice(id + from + 5.9) * few / max(much, 0.05);
    float grown = smoothstep(0.0, 0.1, ago - lands);
    vec2 way = (p - mid) / size;
    way.y *= 0.86;
    float r = length(way);
    if (grown <= 0.0 || r > 1.0) return vec4(0.0);
    // The world's upside down in a drop: bright at the bottom, where the sky is, and dark on top.
    float glint = smoothstep(0.34, 0.0, length(way - vec2(-0.3, -0.42)));
    float tone = mix(0.34, 0.95, smoothstep(-0.7, 0.8, way.y)) + glint * 0.5;
    return vec4(vec3(tone) * vec3(0.94, 0.98, 1.0), grown * (0.24 + 0.4 * smoothstep(0.45, 1.0, r) + glint * 0.5) * smoothstep(1.0, 0.86, r));
  }
  void main() {
    vec2 p = vec2(on.x * 1024.0, (1.0 - on.y) * 640.0);
    vec4 seen = drops(p, 23.0, 3.4, 0.0);
    vec4 big = drops(p + 11.0, 47.0, 7.0, 40.0);
    if (big.a > seen.a) seen = big;
    seen.rgb *= light;
    seen.a *= smoothstep(0.0, 0.15, much + 0.1);
    // The blades, and the arms they're on.
    float angle = ${SWEEP.down.toFixed(3)} + ${(SWEEP.up - SWEEP.down).toFixed(3)} * (0.5 - 0.5 * cos(at * 6.28319));
    for (int i = 0; i < 2; i++) {
      vec2 way = p - (i == 0 ? vec2(${PIVOTS[0].map((v) => v.toFixed(1)).join()}) : vec2(${PIVOTS[1].map((v) => v.toFixed(1)).join()}));
      vec2 line = vec2(cos(angle), -sin(angle));
      float far = dot(way, line);
      float off = abs(way.x * line.y - way.y * line.x);
      float wide = far > ${(REACH * 0.24).toFixed(1)} ? 4.2 : 6.0;
      if (far > 0.0 && far < ${REACH.toFixed(1)}) seen = mix(seen, vec4(vec3(0.045) + 0.05 * light, 1.0), smoothstep(wide + 1.4, wide - 1.4, off));
    }
    if (seen.a < 0.004) discard;
    gl_FragColor = seen;
  }`;

export class Wipers {
  readonly mesh: Mesh<BufferGeometry, ShaderMaterial>;
  readonly #on = { much: { value: 0 }, light: { value: 1 }, at: { value: 0 }, takes: { value: 1.4 }, since: { value: 0 }, time: { value: makeRng(3)() } };

  constructor(glass: BufferGeometry) {
    this.mesh = new Mesh(
      glass,
      new ShaderMaterial({ uniforms: this.#on, vertexShader: 'varying vec2 on; void main() { on = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: FRAGMENT, transparent: true, depthWrite: false, side: BackSide }),
    );
    this.mesh.visible = false;
    this.mesh.renderOrder = 3;
  }

  /** Whether the ones lying at the bottom of the screen can be put away, because these are drawn instead. */
  get shown(): boolean {
    return this.mesh.visible;
  }

  /** Returns whether they've just got to either end. `light` is how much there is to see the drops by. */
  step(dt: number, rain: number, running: boolean, light: number): boolean {
    const { much, light: lit, at, takes, since, time } = this.#on;
    // What's landed goes on lying there for a bit.
    much.value = rain > much.value ? rain : Math.max(rain, much.value - dt * 0.1);
    this.mesh.visible = much.value > 0.02;
    if (!this.mesh.visible) return false;
    lit.value = 0.12 + 0.88 * light;
    time.value += dt;
    const going = running && rain > 0.05;
    // They always finish going over before they stop, and go faster the harder it's raining.
    if (going || at.value > 0) {
      if (at.value === 0) takes.value = 2.5 - 1.2 * rain;
      const next = at.value + dt / takes.value;
      const turned = next >= 1 || (next >= 0.5 && at.value < 0.5);
      at.value = next < 1 ? next : going ? next - 1 : 0;
      since.value = 0;
      return turned;
    }
    since.value += dt;
    return false;
  }
}
