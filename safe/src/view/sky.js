// What's above the rooftops: cloud lit from below by the city, a moon, and a skyline. Only seen when the camera comes down to the street.
import * as THREE from 'three';
import { U } from './shade.js';
export const HAZE = 0x1b1a33;
export function sky() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTime: U.uTime, uHaze: { value: new THREE.Color(HAZE) } }, vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uTime; uniform vec3 uHaze; varying vec3 vD;
      float h2(vec2 p) { p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p) { return vn(p) * 0.5 + vn(p * 2.1 + 3.0) * 0.27 + vn(p * 4.3 + 9.0) * 0.15 + vn(p * 9.0) * 0.08; }
      void main() {
        vec3 d = normalize(vD); float y = d.y, a = atan(d.x, d.z);
        vec3 c = mix(uHaze * 1.35 + vec3(0.05, 0.02, 0.02), vec3(0.018, 0.026, 0.065), smoothstep(-0.02, 0.55, y));
        vec2 q = d.xz / max(y + 0.12, 0.08); float cl = smoothstep(0.42, 0.78, fbm(q * 0.9 + uTime * 0.012)); c = mix(c, mix(vec3(0.17, 0.12, 0.20), vec3(0.05, 0.06, 0.12), smoothstep(0.05, 0.6, y)), cl * 0.75 * smoothstep(0.0, 0.12, y));
        vec3 md = normalize(vec3(-0.45, 0.36, -0.82)); float mo = dot(d, md); c += vec3(0.75, 0.82, 1.0) * (smoothstep(0.9982, 0.9986, mo) * 0.95 + pow(max(mo, 0.0), 260.0) * 0.35 + pow(max(mo, 0.0), 30.0) * 0.10) * (1.0 - cl * 0.6);
        for (int k = 0; k < 2; k++) {                       // two rows of rooftops, the near one darker
          float n = k == 0 ? 46.0 : 30.0, u = (a / 6.28318 + 0.5) * n + float(k) * 7.3, i = floor(u), f = fract(u), r = h2(vec2(i, float(k) + 2.0)), top = (k == 0 ? 0.10 : 0.045) + r * r * (k == 0 ? 0.17 : 0.09); if (r > 0.6 && abs(f - 0.5) < 0.16) top += 0.03; if (r > 0.86 && abs(f - 0.5) < 0.018) top += 0.10;
          if (y < top && f > 0.03) { vec3 b = k == 0 ? uHaze * 0.82 : uHaze * 0.5; vec2 w = vec2(f * 9.0, y * 95.0), wi = floor(w), wf = fract(w); float on = step(0.80, h2(wi + i * 17.0 + float(k) * 5.0)) * step(0.25, wf.x) * step(wf.x, 0.75) * step(0.3, wf.y) * step(wf.y, 0.8); c = b + mix(vec3(1.0, 0.72, 0.36), vec3(0.55, 0.75, 1.0), step(0.75, h2(wi + 3.0))) * on * (k == 0 ? 0.30 : 0.45) * smoothstep(0.0, 0.03, y); }
        }
        gl_FragColor = vec4(c, 1.0); #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`.replace('; #include <tonemapping', ';\n#include <tonemapping') });
  const s = new THREE.Mesh(new THREE.SphereGeometry(90, 40, 24), m); s.frustumCulled = false; s.renderOrder = -5; s.visible = false; return s;
}
