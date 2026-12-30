// The look. One toon material shared by nearly everything, with three additions painted in the shader:
//   - lamplight, from a map of every lamp in the street (so forty lights cost the same as one)
//   - the dark of places nobody can see into
//   - parts that glow by themselves (windows, visors, eyes), from a `glow` number on each corner
import * as THREE from 'three';

export const U = {
  uLight: { value: null }, uSpots: { value: null }, uWet: { value: null }, uSeen: { value: null },
  uArea: { value: new THREE.Vector4(-8, -8, 36, 44) },   // x0, z0, width, depth covered by the light map
  uDry: { value: new THREE.Vector4(0, 0, 0, 0) },   // x0, z0, x1, z1: under a roof, so no rain falls there
  uGrid: { value: new THREE.Vector2(20, 28) }, uTime: { value: 0 }, uLamp: { value: 1.5 }, uRain: { value: 1 }, uFine: { value: 1 }, uGuns: { value: null }, uDot: { value: 6 },   // uFine: thinner ink when the camera is close
};

const steps = (() => { const d = new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 4, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();

const VERT_HEAD = `attribute float glow; varying vec3 vL; varying vec3 vW; varying vec3 vWN; varying float vGlow;\n`;
const VERT = `#include <project_vertex>
  { vec4 q = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    q = instanceMatrix * q;
  #endif
  vW = (modelMatrix * q).xyz; vWN = inverseTransformDirection(transformedNormal, viewMatrix); vGlow = glow; vL = position; }`;
const FRAG_HEAD = `uniform sampler2D uLight, uSpots, uWet, uSeen; uniform vec4 uArea; uniform vec2 uGrid; uniform float uTime, uLamp, uRain, uDot;
  varying vec3 vL; varying vec3 vW; varying vec3 vWN; varying float vGlow;
  float hash21(vec2 p) { p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
  float dark(vec2 p) { return texture2D(uSeen, p / uGrid).r; }
  float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash21(i), hash21(i + vec2(1, 0)), f.x), mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), f.x), f.y); }
  vec2 ripple(vec2 p) {                       // rings spreading from raindrops
    vec2 sum = vec2(0.0);
    for (int k = 0; k < 2; k++) { vec2 q = p * (3.4 + float(k) * 1.3) + float(k) * 7.3, c = floor(q), f = fract(q) - 0.5; float h = hash21(c + float(k)), t = fract(uTime * 0.9 + h * 7.0); vec2 o = f - (vec2(h, fract(h * 13.1)) - 0.5) * 0.5; float d = length(o), r = t * 0.42; sum += o / (d + 0.001) * smoothstep(0.07, 0.0, abs(d - r)) * (1.0 - t) * step(0.45, h); }
    return sum; }\n`;
// anything to look down into. lit: what's under it, sea: black and moving, pond: still, with the sky on it
const WATER = {
  pool: `{ vec2 p = vW.xz; float a = vnoise(p * 1.5 + vec2(uTime * 0.33, uTime * 0.21)), b = vnoise(p * 1.7 + vec2(-uTime * 0.27, uTime * 0.18) + 9.0), ca = pow(clamp(1.0 - abs(a - b) * 3.4, 0.0, 1.0), 5.0); vec2 n = (vec2(a, b) - 0.5) * 0.3; vec2 away = -V.xz / max(V.y, 0.25); vec3 refl = vec3(0.0); for (int k = 0; k < 5; k++) { float h = float(k) * 0.7; refl += texture2D(uSpots, lu + (away * h + n * (0.8 + h)) / uArea.zw).rgb; }
    outgoingLight += vec3(0.42, 0.95, 1.0) * ca * (0.12 + 0.5 * vGlow) + refl * 0.34; }`,
  sea: `{ vec2 p = vW.xz; float t = uTime * 0.5, a = vnoise(p * vec2(0.55, 1.3) + vec2(t * 0.5, t)), b = vnoise(p * vec2(1.1, 2.4) + vec2(-t * 0.7, t * 1.2) + 5.0), h = a * 0.65 + b * 0.35; vec2 n = (vec2(a, b) - 0.5) * 0.9; vec2 away = -V.xz / max(V.y, 0.25); vec3 refl = vec3(0.0); for (int k = 0; k < 7; k++) { float q = float(k) * 0.7; refl += texture2D(uSpots, lu + (away * q + n * (0.5 + q * 0.6)) / uArea.zw).rgb; }
    outgoingLight = outgoingLight * (0.45 + h * 0.8) + vec3(0.16, 0.26, 0.42) * smoothstep(0.66, 0.72, h) * 0.5 + lamp * diffuseColor.rgb * 0.8 + refl * 0.42 + vec3(0.34, 0.42, 0.6) * smoothstep(0.80, 0.86, h) * 0.5; }`,
};
const FRAG = (o) => `
  { vec2 lu = (vW.xz - uArea.xy) / uArea.zw; vec3 lamp = texture2D(uLight, lu).rgb; lamp *= lamp;
    float up = vWN.y * 0.5 + 0.5, hf = exp(-max(vW.y - 1.6, 0.0) * 0.42);
    outgoingLight += diffuseColor.rgb * lamp * uLamp * 2.25 * mix(0.45, 1.0, up) * hf;
    vec3 V = normalize(cameraPosition - vW);
    ${o.ground ? `
      float wet = texture2D(uWet, lu).r + (vnoise(vW.xz * 1.9) - 0.5) * 0.22 + (vnoise(vW.xz * 5.0) - 0.5) * 0.08, pud = smoothstep(0.50, 0.60, wet), damp = smoothstep(0.1, 0.5, wet);
      vec2 n = ripple(vW.xz) * 0.055 * uRain * pud + (vec2(vnoise(vW.xz * 9.0), vnoise(vW.xz * 9.0 + 40.0)) - 0.5) * mix(0.42, 0.06, pud);
      vec2 away = -V.xz / max(V.y, 0.25); vec3 refl = vec3(0.0);
      for (int k = 0; k < 8; k++) { float h = float(k) * 0.52; refl += texture2D(uSpots, lu + (away * h + n * (0.6 + h)) / uArea.zw).rgb * (1.0 - float(k) * 0.07); }
      vec3 sky = mix(vec3(0.055, 0.075, 0.14), vec3(0.02, 0.03, 0.06), up) + lamp * 0.10;
      outgoingLight = mix(outgoingLight, outgoingLight * 0.42 + sky, pud); outgoingLight += refl * mix(${(o.gloss || 0.13).toFixed(2)} * damp, 0.72, pud);
      outgoingLight += (vec3(0.30, 0.38, 0.52) + lamp) * smoothstep(0.02, 0.06, length(ripple(vW.xz))) * 0.045 * pud * uRain;` : ''}
    ${o.water ? WATER[o.water] : ''}
    outgoingLight += diffuseColor.rgb * vGlow * 1.9;
    ${o.rim ? `outgoingLight += vec3(0.30, 0.42, 0.62) * ${o.rim.toFixed(2)} * smoothstep(0.55, 0.85, 1.0 - max(dot(V, vWN), 0.0)) * (0.35 + 0.65 * up);` : ''}
    ${o.noDark ? '' : `
      float s = dark(vW.xz + vWN.xz * 0.35); float g = dot(outgoingLight, vec3(0.3, 0.59, 0.11));
      outgoingLight = mix(vec3(g) * vec3(0.30, 0.38, 0.62) * (0.35 + s) + outgoingLight * 0.10 * vGlow, outgoingLight, smoothstep(0.25, 1.0, s));
      // printed dots: bigger the darker it is, and biggest of all where nobody can see
      float lum = dot(outgoingLight, vec3(0.3, 0.59, 0.11)), tone = max(smoothstep(0.17, 0.02, lum) * 0.75, 1.0 - smoothstep(0.12, 0.95, s)) * (1.0 - step(0.4, vGlow)); vec2 dq = fract(mat2(0.7071, -0.7071, 0.7071, 0.7071) * gl_FragCoord.xy / uDot) - 0.5;
      outgoingLight *= 1.0 - 0.62 * smoothstep(0.02, -0.07, length(dq) - 0.62 * sqrt(tone) * 0.8) * step(0.02, tone);`}
    ${o.melt ? `
    if (uHid > 0.01) {                        // slipped out of sight: a see-through, moonlit version of themselves
      if (mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.0) < 1.0) discard;
      outgoingLight = mix(outgoingLight, vec3(0.42, 0.62, 1.0) * (dot(outgoingLight, vec3(0.3, 0.59, 0.11)) * 1.3 + 0.22), 0.6);
    }
    if (uMelt < 0.995) {                      // going to pieces: into the dark (uBurn 0) or into dust (uBurn 1). The eyes go last.
      float n = vnoise(vL.xy * 15.0 + vL.z * 11.0) * 0.65 + vnoise(vL.zy * 34.0 + vL.x * 9.0) * 0.35, m = uMelt * 1.3 - 0.15, eye = step(0.9, vGlow) * step(0.06, uMelt);
      if (n > m && eye < 0.5) discard;
      outgoingLight *= mix(mix(0.10, 1.0, uMelt), 1.0, max(uBurn, eye)); outgoingLight += mix(vec3(0.10, 0.16, 0.34) * 0.8, vec3(1.0, 0.62, 1.0) * 1.7, uBurn) * smoothstep(0.13, 0.0, m - n) * (1.0 - eye);
    }` : ''}
  }
  #include <opaque_fragment>`;

const share = (sh) => { for (const k in U) sh.uniforms[k] = U[k]; };
export function toon(o = {}) {
  const m = new THREE.MeshToonMaterial({ vertexColors: o.map && !o.skin ? false : true, gradientMap: steps, map: o.map || null, side: o.side ?? THREE.FrontSide, transparent: !!o.transparent, opacity: o.opacity ?? 1 });
  if (o.melt) m.melt = { uMelt: { value: 1 }, uBurn: { value: 0 }, uHid: { value: 0 } };
  m.onBeforeCompile = sh => { share(sh); if (m.melt) Object.assign(sh.uniforms, m.melt); sh.vertexShader = (o.skin ? 'attribute float skin; varying float vSkin;\n' : '') + VERT_HEAD + sh.vertexShader.replace('#include <project_vertex>', VERT + (o.skin ? ' vSkin = skin;' : '')); sh.fragmentShader = (o.melt ? 'uniform float uMelt, uBurn, uHid;\n' : '') + (o.skin ? 'varying float vSkin; uniform float uFine; uniform sampler2D uGuns;\n' : '') + FRAG_HEAD + (o.skin ? sh.fragmentShader.replace('#include <map_fragment>', 'if (vSkin > 0.5) { vec3 c = vSkin > 1.5 ? texture2D(uGuns, vMapUv).rgb * 0.62 : texture2D(map, vMapUv).rgb; c *= mix(1.0, min(pow(max(dot(c, vec3(0.3, 0.59, 0.11)), 0.004), -0.34) * 1.12, 4.0), smoothstep(0.62, 1.0, uFine)); diffuseColor.rgb *= c; }') : sh.fragmentShader).replace('#include <opaque_fragment>', FRAG(o)); };
  m.customProgramCacheKey = () => 'toon' + JSON.stringify([!!o.ground, o.gloss, o.water, o.rim, o.noDark, !!o.map, !!o.melt, !!o.skin]);
  return m;
}
// The ink line: the same shape again, a little fatter, drawn inside out
export function ink(width = 0.016, color = 0x05060c, melt = null, gaps = !!melt) {      // gaps: leaves the line off wherever `fat` says 9 (see unpack() in models.js)
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = sh => { sh.uniforms.uInk = { value: width }; sh.uniforms.uFine = U.uFine; if (gaps) sh.fragmentShader = 'varying float vGone;\n' + sh.fragmentShader.replace('void main() {', 'void main() { if (vGone > 0.01) discard;'); if (melt) { sh.uniforms.uMelt = melt.uMelt; sh.uniforms.uHid = melt.uHid; sh.fragmentShader = 'uniform float uMelt, uHid;\n' + sh.fragmentShader.replace('void main() {', 'void main() { if (uMelt < 0.72 || (uHid > 0.01 && mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.0) < 1.0)) discard;'); } sh.vertexShader = 'attribute vec3 fat; uniform float uInk, uFine;\n' + (gaps ? 'varying float vGone;\n' : '') + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (gaps ? ' vGone = fat.x > 5.0 ? 1.0 : 0.0; if (vGone < 0.5)' : '') + ' transformed += fat * uInk * uFine;'); };
  m.customProgramCacheKey = () => 'ink' + !!melt + gaps; return m;
}
export const MAT = {};
export function materials() { MAT.city = toon({ rim: 0.12 }); MAT.body = toon({ rim: 0.75, noDark: true }); MAT.ground = null; MAT.ink = ink(0.014); MAT.inkBody = ink(0.017); MAT.inkFine = ink(0.0115, undefined, null, true); return MAT; }

// a soft ball of light round a lamp: a square that always faces the camera
export function halo(color, size, k) {
  const g = new THREE.PlaneGeometry(1, 1), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(color) }, uS: { value: size }, uK: { value: k } },
    vertexShader: 'uniform float uS; varying vec2 vU; void main() { vU = position.xy * 2.0; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy * uS; c.z += 0.5; gl_Position = projectionMatrix * c; }',
    fragmentShader: 'uniform vec3 uC; uniform float uK; varying vec2 vU; void main() { float d = length(vU), a = max(0.0, 1.0 - d); gl_FragColor = vec4(uC * (a * a * 0.7 + pow(a, 6.0) * 0.9), uK); }' });
  const h = new THREE.Mesh(g, m); h.frustumCulled = false; h.renderOrder = 5; return h;
}
// Anybody behind something solid shows through it as a striped shape in their own colour.
// Drawn after the street and before the people, so nobody shows through themselves.
const ghosts = {};
export function ghost(body, line, color) {
  const m = ghosts[color] ||= new THREE.MeshBasicMaterial({ color, depthFunc: THREE.GreaterDepth, depthWrite: false, fog: false, toneMapped: false });
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'void main() { if (mod(gl_FragCoord.x + gl_FragCoord.y, 7.0) > 3.6) discard;'); }; m.customProgramCacheKey = () => 'ghost';
  const g = body.clone(); g.material = m; g.castShadow = g.receiveShadow = false; g.frustumCulled = false; g.renderOrder = 1; body.renderOrder = line.renderOrder = 2; body.parent.add(g); if (body.isSkinnedMesh) g.bind(body.skeleton, body.bindMatrix); return g;
}
