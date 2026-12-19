// The rest of London, hazy on the horizon: a band of silhouettes drawn on a huge cylinder that follows the camera, so it always
// sits beyond the fog. Landmarks are at their real compass bearings from Ealing Broadway (heights exaggerated a little so
// they read): the City and the Shard to the east, the BT Tower, Canary Wharf, Battersea, the Wembley arch to the north.
import * as THREE from 'three';

const R = 360, Y0 = -20, HGT = 140, PW = 4096, PH = 512;

export function createSkyline(scene) {
  const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
  const g = cv.getContext('2d');
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const px = m => m * PH / HGT, base = PH - px(-Y0);                 // metres to pixels; base = ground level
  const at = b => (((180 - b) / 360) % 1 + 1) % 1 * PW;           // compass bearing to canvas x (see CylinderGeometry's theta)
  const span = (b, fn) => { const x = at(b); fn(x); if (x < 300) fn(x + PW); if (x > PW - 300) fn(x - PW); };      // wrap round the seam
  const cityness = b => { const d = Math.abs(((b - 92 + 540) % 360) - 180); return Math.max(0, 1 - d / 60); };    // towers thicken towards central London, due east

  const layer = (col, minH, maxH, dense) => {
    g.fillStyle = col;
    let x = 0;
    while (x < PW) {
      const b = 180 - x / PW * 360, c = cityness(b), w = 10 + rnd() * 34 * (1 - c * 0.5);
      let h = minH + rnd() * (maxH - minH) * (0.35 + c);
      if (rnd() < 0.08 + c * 0.2) h *= 1.7 + rnd() * (0.6 + 1.4 * c);                 // the odd tower block
      if (rnd() < dense) {
        g.fillRect(x, base - px(h), w, px(h) + 4);
        if (rnd() < 0.25) g.fillRect(x + w * 0.4, base - px(h) - px(3 + rnd() * 5), 2, px(4));     // aerials and plant rooms
      }
      x += w * (0.6 + rnd() * 0.6);
    }
  };
  // far: paler, taller; near: low rooftops and trees, a touch darker
  layer('#b4c6d3', 14, 38, 0.9);
  // landmarks, far layer
  g.fillStyle = '#aabdcb';
  span(92, x => { g.beginPath(); g.moveTo(x - 28, base); g.lineTo(x - 3, base - px(112)); g.lineTo(x + 1, base - px(104)); g.lineTo(x + 4, base - px(116)); g.lineTo(x + 24, base); g.fill(); });          // the Shard
  span(88, x => { g.beginPath(); g.moveTo(x - 14, base); g.bezierCurveTo(x - 18, base - px(50), x - 6, base - px(72), x, base - px(76)); g.bezierCurveTo(x + 6, base - px(72), x + 18, base - px(50), x + 14, base); g.fill(); });   // the Gherkin
  span(89.5, x => { g.beginPath(); g.moveTo(x - 14, base); g.lineTo(x - 22, base - px(66)); g.lineTo(x + 20, base - px(70)); g.lineTo(x + 14, base); g.fill(); });     // the Walkie-Talkie
  span(86.5, x => { g.fillRect(x - 12, base - px(78), 24, px(78)); g.fillRect(x - 20, base - px(55), 40, px(55)); });     // City towers
  span(96.5, x => { g.fillRect(x - 13, base - px(86), 26, px(86)); g.beginPath(); g.moveTo(x - 13, base - px(86)); g.lineTo(x, base - px(96)); g.lineTo(x + 13, base - px(86)); g.fill(); g.fillRect(x - 40, base - px(66), 22, px(66)); g.fillRect(x + 20, base - px(70), 22, px(70)); });   // Canary Wharf
  span(78, x => { g.fillRect(x - 6, base - px(70), 12, px(70)); g.fillRect(x - 10, base - px(66), 20, px(10)); g.fillRect(x - 8, base - px(76), 16, px(6)); g.fillRect(x - 1, base - px(88), 2, px(14)); });   // the BT Tower
  span(108, x => { g.fillRect(x - 30, base - px(30), 60, px(30)); for (const o of [-28, -20, 20, 28]) g.fillRect(x + o - 3, base - px(56), 7, px(56)); });   // Battersea Power Station
  span(126, x => { g.beginPath(); g.moveTo(x - 9, base); g.lineTo(x, base - px(70)); g.lineTo(x + 9, base); g.lineTo(x + 6, base); g.lineTo(x, base - px(58)); g.lineTo(x - 6, base); g.fill(); });   // Crystal Palace mast
  span(22, x => { g.strokeStyle = '#aabdcb'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, base - px(8), 120, px(58), 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); g.fillRect(x - 70, base - px(16), 140, px(16)); });   // Wembley, the arch
  for (const b of [70, 84, 99, 104, 115]) span(b, x => { g.fillRect(x, base - px(60), 3, px(60)); g.fillRect(x - 30, base - px(60), 46, 3); });      // cranes
  layer('#93a8b8', 7, 20, 0.95);
  // trees along the near skyline
  g.fillStyle = '#9db3a8';
  for (let x = 0; x < PW; x += 6 + rnd() * 14) if (rnd() < 0.5) { g.beginPath(); g.ellipse(x, base - px(4), 8 + rnd() * 16, px(4 + rnd() * 6), 0, 0, 7); g.fill(); }
  // haze: fade everything towards the bottom, so it melts into the fog at ground level
  g.globalCompositeOperation = 'destination-out';
  const fade = g.createLinearGradient(0, base - px(28), 0, base);
  fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,0.45)');
  g.fillStyle = fade; g.fillRect(0, 0, PW, PH);
  g.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 4;
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(R, R, HGT, 96, 1, true),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.9, side: THREE.BackSide, fog: false, depthWrite: false }));
  mesh.position.y = Y0 + HGT / 2; mesh.renderOrder = -1; mesh.frustumCulled = false;
  scene.add(mesh);
  return { mesh, follow: cam => { mesh.position.x = cam.position.x; mesh.position.z = cam.position.z; } };
}
