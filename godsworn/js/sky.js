// ============================================================
// sky.js — the sky, the sun and moon, and how the light changes with the hour
// ============================================================
// GW.sky.build(scene) sets up the lights and the dome.
// GW.sky.update(hours, focus, camera) moves everything to match the clock.
// GW.sky.night is 0 in daylight and 1 in the dead of night (other things,
// like windows and braziers, key off it).

GW.sky = (function () {
  const api = { night: 0, indoor: false };
  // hour, zenith colour, horizon / fog colour, sun colour, sun strength, sky-light strength, night
  const KEYS = [
    [0.0, 0x070916, 0x10121f, 0x7f97d6, 0.34, 0.42, 1],
    [4.6, 0x070916, 0x10121f, 0x7f97d6, 0.34, 0.42, 1],
    [5.6, 0x1f1d38, 0x4a3443, 0x8a8fc0, 0.12, 0.44, 0.75],
    [6.6, 0x4a4868, 0xa8746a, 0xffb48a, 0.55, 0.55, 0.25],
    [8.5, 0x64748e, 0x9aa0ac, 0xfff0e0, 0.9, 0.72, 0],
    [13.0, 0x6c7d98, 0xa3a9b3, 0xfff6ea, 1.0, 0.78, 0],
    [16.5, 0x66708e, 0xa89c94, 0xffd9a8, 0.92, 0.72, 0],
    [18.4, 0x4b4468, 0xb06c58, 0xff9a62, 0.62, 0.58, 0.3],
    [19.6, 0x221f3c, 0x4e3345, 0x9a86b0, 0.12, 0.46, 0.8],
    [20.6, 0x070916, 0x10121f, 0x7f97d6, 0.34, 0.42, 1],
    [24.0, 0x070916, 0x10121f, 0x7f97d6, 0.34, 0.42, 1],
  ];
  const cA = new THREE.Color(), cB = new THREE.Color();
  const mix = (a, b, t, out) => out.copy(cA.setHex(a)).lerp(cB.setHex(b), t);
  let scene, sun, hemi, dome, stars, moon;
  const sunDir = new THREE.Vector3();
  const moonDir = new THREE.Vector3(-0.42, 0.72, 0.5).normalize();

  api.build = function (sc) {
    scene = sc;
    scene.fog = new THREE.Fog(0x9aa0ac, 26, 165);
    hemi = new THREE.HemisphereLight(0xffffff, 0x2c2622, 0.7);
    scene.add(hemi);
    api.hemi = hemi;
    sun = new THREE.DirectionalLight(0xffffff, 1);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const sc2 = sun.shadow.camera;
    sc2.left = -17; sc2.right = 17; sc2.top = 17; sc2.bottom = -17; sc2.near = 1; sc2.far = 90;
    sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.04;
    scene.add(sun); scene.add(sun.target);
    api.sun = sun;

    dome = new THREE.Mesh(new THREE.SphereGeometry(300, 20, 12), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() } },
      vertexShader: "varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform vec3 top; uniform vec3 horizon; varying float h; void main(){ float t = pow(clamp(h * 1.25, 0.0, 1.0), 0.6); gl_FragColor = vec4(mix(horizon, top, t), 1.0); }",
    }));
    dome.renderOrder = -10;
    scene.add(dome);

    const rand = GW.rng(77);
    const sp = [];
    for (let i = 0; i < 420; i++) {
      const a = rand() * Math.PI * 2, y = 0.08 + rand() * 0.92, r = Math.sqrt(1 - y * y);
      sp.push(Math.cos(a) * r * 280, y * 280, Math.sin(a) * r * 280);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xdfe6ff, size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
    stars.renderOrder = -9;
    scene.add(stars);

    moon = new THREE.Mesh(new THREE.CircleGeometry(13, 20), new THREE.MeshBasicMaterial({ color: 0xe9ecf5, transparent: true, opacity: 0, fog: false, depthWrite: false }));
    moon.renderOrder = -8;
    scene.add(moon);
  };

  // for the weather, which greys the sky after each update
  api.domeColours = () => ({ top: dome.material.uniforms.top.value, horizon: dome.material.uniforms.horizon.value });
  api.stars = function (k) { stars.material.opacity *= k; moon.material.opacity *= Math.max(0.15, k); };

  // Indoors: no sky, no sun; a dim warm fill that still brightens by day
  // (through the windows), and the room's own candles and fires.
  api.setIndoor = function (on) {
    api.indoor = on;
    dome.visible = stars.visible = moon.visible = !on;
    // no sun indoors, so no need to draw its shadows each frame (the lights
    // themselves stay as they are, so no shaders need rebuilding)
    if (GW.renderer) { GW.renderer.shadowMap.autoUpdate = !on; GW.renderer.shadowMap.needsUpdate = true; }
  };

  // focus: the point the shadows should be centred on (the player)
  api.update = function (hours, focus, camera) {
    let i = 0;
    while (i < KEYS.length - 2 && hours >= KEYS[i + 1][0]) i++;
    const a = KEYS[i], b = KEYS[i + 1];
    const t = GW.smooth(GW.clamp((hours - a[0]) / (b[0] - a[0]), 0, 1));
    mix(a[1], b[1], t, dome.material.uniforms.top.value);
    mix(a[2], b[2], t, dome.material.uniforms.horizon.value);
    scene.fog.color.copy(dome.material.uniforms.horizon.value);
    mix(a[3], b[3], t, sun.color);
    sun.intensity = GW.lerp(a[4], b[4], t);
    hemi.intensity = GW.lerp(a[5], b[5], t);
    hemi.color.copy(dome.material.uniforms.top.value).lerp(cA.setHex(0xffffff), 0.45);
    api.night = GW.lerp(a[6], b[6], t);

    // The sun crosses from east to west, leaning south; at night the moon takes over
    const day = hours > 5.6 && hours < 19.6;
    if (day) {
      const d = (hours - 5.6) / 14;
      const el = Math.sin(d * Math.PI) * 1.0 + 0.12, az = Math.cos(d * Math.PI);
      sunDir.set(az * Math.cos(el) * 0.95, Math.sin(el), 0.5 * Math.cos(el)).normalize();
    } else sunDir.copy(moonDir);
    sun.position.copy(focus).addScaledVector(sunDir, 45);
    sun.target.position.copy(focus);

    dome.position.copy(camera.position);
    stars.position.copy(camera.position);
    stars.material.opacity = GW.clamp(api.night * 1.4 - 0.4, 0, 1);
    moon.position.copy(camera.position).addScaledVector(moonDir, 270);
    moon.lookAt(camera.position);
    moon.material.opacity = GW.clamp(api.night * 1.5 - 0.5, 0, 1);

    if (api.indoor) {
      const day = 1 - api.night;
      sun.intensity = 0;
      hemi.intensity = 0.4 + 0.24 * day;
      hemi.color.setHex(0xb8b4c0).lerp(cA.setHex(0x8a7a6a), api.night);
      hemi.groundColor.setHex(0x3a2c22);
      scene.fog.color.setHex(0x0c0a0d); scene.fog.near = 16; scene.fog.far = 60;
    } else {
      hemi.groundColor.setHex(0x2c2622);
      scene.fog.near = 26; scene.fog.far = 165;
    }
  };
  return api;
})();
