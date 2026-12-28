// What's left in your mind's eye when something slips out of sight: its shape, where you last saw it.
import * as THREE from 'three';
const V = new THREE.Vector3();
export class Echo {
  constructor(a, x, z, y) {
    const b = a.rig.body, src = b.geometry.attributes.position, out = new Float32Array(src.count * 3); a.g.updateMatrixWorld(true); const dx = x - a.g.position.x, dz = z - a.g.position.z, dy = y - a.y; for (let i = 0; i < src.count; i++) { b.isSkinnedMesh ? b.getVertexPosition(i, V) : V.fromBufferAttribute(src, i); V.applyMatrix4(b.matrixWorld); out[i * 3] = V.x + dx; out[i * 3 + 1] = V.y + dy; out[i * 3 + 2] = V.z + dz; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(out, 3)); if (b.geometry.index) g.setIndex(b.geometry.index.clone());
    this.u = { uK: { value: 0 }, uT: { value: 0 } }; this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: true, side: THREE.FrontSide, uniforms: this.u, vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', fragmentShader: `uniform float uK, uT; varying vec3 vP; void main() { vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); float r = 1.0 - abs(dot(n, normalize(cameraPosition - vP))), l = step(0.45, fract(vP.y * 11.0 - uT * 0.5)), f = 0.85 + 0.15 * sin(uT * 5.0 + vP.y * 3.0); gl_FragColor = vec4(mix(vec3(0.42, 0.30, 0.78), vec3(0.85, 0.72, 1.0), r), (0.16 + l * 0.30 + r * 0.35) * f * uK); }` }));
    this.m.frustumCulled = false; this.m.renderOrder = 4; this.x = x; this.z = z; this.k = 0; this.top = y + a.rig.top + 0.1; this.end = false;
  }
  tick(dt) { this.k = this.end ? Math.max(0, this.k - dt / 0.45) : Math.min(1, this.k + dt / 0.7); this.u.uK.value = this.k; this.u.uT.value += dt; }
}
