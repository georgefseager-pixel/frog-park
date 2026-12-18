import {
  DataTexture,
  DataUtils,
  HalfFloatType,
  LinearFilter,
  type Material,
  Matrix4,
  RedFormat,
  Vector2,
} from 'three';
import type { DepthFrame } from '../ar/ARSession';
import { TUNING } from '../config/constants';

/**
 * Hides the pet behind real things. The phone supplies a small picture of how far
 * away everything in view is; every material that opts in checks, pixel by pixel,
 * whether something real is nearer than the pet there, and if so draws nothing.
 */
const uniforms = {
  uOccOn: { value: 0 },
  uOccTex: { value: null as DataTexture | null },
  /** Turns a position in the view (0..1, origin top left) into a position in the depth picture. */
  uOccUv: { value: new Matrix4() },
  /** Size of the drawn view in pixels. */
  uOccRes: { value: new Vector2(1, 1) },
  uOccTol: { value: TUNING.occlusionTolerance },
  uOccFlip: { value: 0 },
};

let enabled = true;
let halfFloats = new Uint16Array(0);
let status = 'no depth data';

/** Makes a material disappear behind real objects. Call once per material. */
export function occludable<T extends Material>(material: T): T {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = `varying float vOccDepth;\n${shader.vertexShader}`.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n  vOccDepth = -mvPosition.z;', // distance in front of the camera
    );
    shader.fragmentShader = `
      varying float vOccDepth;
      uniform float uOccOn;
      uniform sampler2D uOccTex;
      uniform mat4 uOccUv;
      uniform vec2 uOccRes;
      uniform float uOccTol;
      uniform float uOccFlip;
      ${shader.fragmentShader}`.replace(
      'void main() {',
      `void main() {
        if (uOccOn > 0.5) {
          vec2 inView = gl_FragCoord.xy / uOccRes;
          inView.y = mix(1.0 - inView.y, inView.y, uOccFlip);
          vec2 inDepth = (uOccUv * vec4(inView, 0.0, 1.0)).xy;
          float real = texture2D(uOccTex, inDepth).r; // metres; 0 means unknown
          // A margin, growing with distance, stops the floor from swallowing the pet's feet.
          if (real > 0.1 && real < vOccDepth - (uOccTol + 0.04 * vOccDepth)) discard;
        }`,
    );
  };
  material.customProgramCacheKey = () => 'occludable';
  return material;
}

/** Call every frame with the latest depth picture, or null when there is none. */
export function updateOcclusion(depth: DepthFrame | null): void {
  if (!depth || !enabled) {
    uniforms.uOccOn.value = 0;
    if (!depth) status = 'no depth data';
    return;
  }
  const { width, height, data, rawValueToMeters } = depth;
  const count = width * height;
  let texture = uniforms.uOccTex.value;
  if (!texture || texture.image.width !== width || texture.image.height !== height) {
    texture?.dispose();
    halfFloats = new Uint16Array(count);
    texture = new DataTexture(halfFloats, width, height, RedFormat, HalfFloatType);
    texture.magFilter = texture.minFilter = LinearFilter;
    uniforms.uOccTex.value = texture;
  }
  // Convert to metres. Smooth blending between neighbours then softens the edges a little.
  for (let i = 0; i < count; i++) halfFloats[i] = DataUtils.toHalfFloat(Math.min(data[i] * rawValueToMeters, 60));
  texture.needsUpdate = true;
  uniforms.uOccUv.value.fromArray(depth.viewToDepth);
  uniforms.uOccRes.value.set(depth.viewWidth, depth.viewHeight);
  uniforms.uOccOn.value = 1;
  status = `on (${width}x${height}, centre ${depth.centreMeters.toFixed(2)} m)`;
}

export function setOcclusionEnabled(on: boolean): void {
  enabled = on;
}
export function isOcclusionEnabled(): boolean {
  return enabled;
}
/** For testing on a new phone: if hiding looks upside down, this turns the depth picture over. */
export function toggleOcclusionFlip(): boolean {
  uniforms.uOccFlip.value = 1 - uniforms.uOccFlip.value;
  return uniforms.uOccFlip.value === 1;
}
export function occlusionStatus(): string {
  return enabled ? status : 'switched off';
}
