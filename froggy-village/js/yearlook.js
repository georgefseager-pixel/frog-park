// What the year does to things out in the open: snow settles on whatever faces the sky, and
// leaves turn gold, orange and red. It is done in the drawing itself, so it costs next to
// nothing, and every material that has been dressed shares the same two dials.
export const dials = { uSnow: { value: 0 }, uAutumn: { value: 0 } };

// Dresses a Lambert material. `leaves` turn colour in autumn, each tree a shade of its own;
// `snow` is how thickly snow lies on it, from 0 to 1.
export function dress(material, { leaves = false, snow = 0.9 } = {}) {
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, dials);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vUp;\nvarying float vTone;')
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        vec3 upN = objectNormal;
        vec3 spot = modelMatrix[3].xyz;
        #ifdef USE_INSTANCING
          upN = mat3(instanceMatrix) * upN;
          spot += instanceMatrix[3].xyz;
        #endif
        vUp = normalize(mat3(modelMatrix) * upN).y;
        vTone = fract(sin(dot(spot.xz, vec2(12.9898, 78.233))) * 43758.5453);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vUp;\nvarying float vTone;\nuniform float uSnow;\nuniform float uAutumn;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        ${leaves ? `vec3 turned = vTone < 0.4 ? mix(vec3(0.86, 0.48, 0.07), vec3(0.84, 0.30, 0.05), vTone / 0.4)
          : vTone < 0.75 ? mix(vec3(0.84, 0.30, 0.05), vec3(0.62, 0.11, 0.05), (vTone - 0.4) / 0.35) : vec3(0.62, 0.50, 0.10);
        diffuseColor.rgb = mix(diffuseColor.rgb, turned, uAutumn);` : ''}
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.91, 0.98), uSnow * ${snow.toFixed(2)} * smoothstep(0.74, 0.8, vUp));`);
  };
  material.customProgramCacheKey = () => `dressed-${leaves}-${snow}`;
  return material;
}
