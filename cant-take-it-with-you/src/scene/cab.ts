/** The inside of the cab, from the driver's seat on the right. In the same place and the same way round as the van it's part of. */
import { BoxGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, HalfFloatType, type Material, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, type Scene, Shape, TorusGeometry, Vector3, type WebGLRenderer, WebGLRenderTarget } from 'three';
import { shiny } from '../art/build';
import { VAN } from '../house/plan';
import { CAB } from '../tuning';
import { box, gloss, joined, matt, type Spot } from './kit';

export type Cab = {
  readonly root: Group;
  /** Where your eyes are. */
  readonly eye: Vector3;
  /** Turns the steering wheel, lights the dashboard, and moves the needle. `wheels` is how far over the front ones are. */
  show(wheels: number, speed: number, running: boolean): void;
  /** What swings about: `across` and `along` are how hard it's being thrown each way. */
  sway(dt: number, across: number, along: number): void;
  /** The windows at your side, with what has been done to them. 0 is whole, and 1 is gone. */
  hurt(side: -1 | 1, amount: number): void;
  /** Hangs the mirror where you can see it, on a screen this shape. `big` is how far it has come up for reversing. */
  mirrorAt(big: number, aspect: number): void;
  /** Draws what's behind, in the mirror. */
  reflect(renderer: WebGLRenderer, scene: Scene): void;
  free(): void;
};

const WIDE = 384;
const TALL = 168;

export function buildCab(): Cab {
  const root = new Group();
  const still = new Group();
  const { long, wide, floor, high, skin } = VAN;
  const nose = -long;
  const top = floor + high;
  const half = wide / 2 + skin;
  const grey = matt('#6f6b60');
  const dark = matt('#35322c');
  const black = matt('#211f1b');
  const roofing = matt('#a39d8d');
  const white = gloss('#cfcabd');
  const eye = new Vector3(CAB.seat, CAB.eye, nose - CAB.forward);
  const cloth = matt('#5a5f63');
  /** A bar from one place to another, square in section. */
  const bar = (from: Spot, to: Spot, thick: number, deep: number, material: Material) => {
    const [a, b] = [new Vector3(...from), new Vector3(...to)];
    const made = new Mesh(new BoxGeometry(thick, a.distanceTo(b), deep), material);
    made.position.copy(a).add(b).multiplyScalar(0.5);
    made.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), b.sub(a).normalize());
    still.add(made);
  };
  const solid = (points: readonly (readonly [number, number])[], across: number, x: number, material: Material) => {
    const outline = new Shape();
    points.forEach(([z, y], i) => (i ? outline.lineTo(z, y) : outline.moveTo(z, y)));
    const geometry = new ExtrudeGeometry(outline, { depth: across, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 });
    geometry.translate(0, 0, -across / 2);
    geometry.rotateY(Math.PI / 2);
    const made = new Mesh(geometry, material);
    made.position.set(x, 0, nose);
    still.add(made);
  };

  // The dashboard, all the way across, and what's under it.
  solid([[0.92, 1.31], [0.6, 1.3], [0.53, 1.22], [0.56, 1.02], [0.66, 0.9], [0.95, 0.9]], wide - 0.02, 0, dark);
  solid([[0.68, 1.37], [0.52, 1.405], [0.475, 1.39], [0.49, 1.16], [0.68, 1.16]], 0.42, CAB.seat, black);
  still.add(
    // A shelf with somebody's map on it, a radio, and the heater.
    box([0.52, 0.012, 0.2], [-0.56, 1.318, nose - 0.77], matt('#8d8674')),
    box([0.34, 0.006, 0.24], [-0.5, 1.33, nose - 0.76], gloss('#b9b39f')),
    box([0.17, 0.006, 0.24], [-0.31, 1.334, nose - 0.755], gloss('#a9ad93')),
    box([0.22, 0.07, 0.02], [0, 1.17, nose - 0.54], black),
    box([0.18, 0.025, 0.024], [0, 1.185, nose - 0.537], gloss('#7c7a5e')),
    box([0.22, 0.05, 0.02], [0, 1.08, nose - 0.545], black),
  );
  for (const x of [-0.09, 0.09]) {
    const knob = new Mesh(new CylinderGeometry(0.014, 0.014, 0.03, 12), grey);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(x, 1.15, nose - 0.525);
    still.add(knob);
  }
  for (const x of [-0.9, 0.9]) for (let i = 0; i < 4; i++) still.add(box([0.1, 0.007, 0.02], [x, 1.25 - i * 0.018, nose - 0.548], black));
  // The gear stick, and the two seats.
  bar([0.06, 0.78, nose - 0.32], [0.05, 1.0, nose - 0.36], 0.016, 0.016, black);
  const top0 = new Mesh(new CylinderGeometry(0.026, 0.02, 0.05, 14), black);
  top0.position.set(0.05, 1.02, nose - 0.363);
  still.add(top0);
  for (const [x, w] of [[CAB.seat, 0.5], [-0.42, 0.86]] as const) {
    still.add(box([w, 0.14, 0.5], [x, 0.94, nose - 0.24], cloth), box([w, 0.62, 0.1], [x, 1.3, nose + 0.03], cloth));
  }
  still.add(box([wide, 0.04, 1.2], [0, 0.6, nose - 0.5], black), box([wide, high, 0.03], [0, floor + high / 2, nose + 0.12], grey));

  // Roof, screen and pillars.
  still.add(box([wide + 0.04, 0.03, 0.5], [0, top - 0.02, nose - 0.06], roofing), box([wide, 0.07, 0.06], [0, top - 0.035, nose - 0.314], roofing));
  for (const x of [CAB.seat, -CAB.seat]) still.add(box([0.52, 0.016, 0.15], [x, top - 0.062, nose - 0.24], roofing));
  for (const side of [-1, 1]) {
    bar([side * (half - 0.06), top - 0.02, nose - 0.32], [side * (half - 0.05), 1.32, nose - 0.94], 0.075, 0.06, grey);
    still.add(
      // The door: a trim with a handle and a pocket, a sill to lean on, and the frame round the window.
      box([0.05, 0.86, 1.05], [side * (half - 0.045), 0.93, nose - 0.45], grey),
      box([0.075, 0.035, 0.94], [side * (half - 0.05), 1.372, nose - 0.5], dark),
      box([0.05, 0.05, 0.36], [side * (half - 0.09), 1.16, nose - 0.4], dark),
      box([0.02, 0.03, 0.1], [side * (half - 0.085), 1.28, nose - 0.62], gloss('#8a8c84')),
      box([0.05, 0.62, 0.07], [side * (half - 0.045), 1.69, nose - 0.02], grey),
      box([0.05, 0.05, 0.4], [side * (half - 0.045), top - 0.04, nose - 0.14], grey),
      // And the mirror on its arm, past the glass.
      box([0.05, 0.25, 0.17], [side * (half + 0.15), floor + 0.95, nose - 0.64], black),
      box([0.12, 0.03, 0.03], [side * (half + 0.07), floor + 0.9, nose - 0.64], black),
      box([0.14, 0.2, 0.006], [side * (half + 0.15), floor + 0.95, nose - 0.552], shiny('#8f9ca0', 0.08, 0.6, 1)),
    );
  }
  // The bonnet falls away in front, with the wipers lying at the bottom of the screen.
  solid([[0.96, 1.3], [1.42, 1.172], [1.53, 1.0], [0.96, 1]], half * 2 - 0.04, 0, white);
  for (const x of [-0.45, 0.35]) bar([x, 1.336, nose - 0.93], [x + 0.5, 1.345, nose - 0.915], 0.012, 0.012, black);
  const all = joined(still);
  all.traverse((each) => {
    // It's all in the shade of itself, and there's no sense in working that out.
    each.castShadow = false;
  });
  root.add(all);

  // The wheel, tipped towards you.
  const wheel = new Group();
  const rim = new Mesh(new TorusGeometry(0.19, 0.0135, 10, 44), black);
  const hub = new Mesh(new CylinderGeometry(0.036, 0.046, 0.03, 20), dark);
  hub.rotation.x = Math.PI / 2;
  wheel.add(rim, hub, box([0.36, 0.03, 0.014], [0, 0.0, -0.006], dark), box([0.03, 0.18, 0.014], [0, -0.1, -0.006], dark));
  const column = new Group();
  column.position.set(CAB.seat, 1.33, nose - 0.385);
  column.rotation.x = -0.72;
  column.add(wheel);
  root.add(column);
  const stalk = new Mesh(new CylinderGeometry(0.022, 0.022, 0.2, 12), black);
  stalk.rotation.x = Math.PI / 2;
  stalk.position.z = -0.1;
  column.add(stalk);

  // One dial that matters, with a needle.
  const face = new Mesh(new CylinderGeometry(0.052, 0.052, 0.006, 28), gloss('#d4cfc2'));
  face.rotation.x = Math.PI / 2 - 0.1;
  face.position.set(CAB.seat, 1.348, nose - 0.465);
  const needle = new Group();
  needle.add(box([0.004, 0.042, 0.002], [0, 0.018, 0], gloss('#8f2a1e')));
  needle.position.set(CAB.seat, 1.348, nose - 0.46);
  const glow = new MeshStandardMaterial({ color: '#2f1a12', roughness: 0.5, emissive: '#ff7a3a', emissiveIntensity: 0 });
  const lamp = new Mesh(new CylinderGeometry(0.008, 0.008, 0.006, 12), glow);
  lamp.rotation.x = Math.PI / 2;
  lamp.position.set(CAB.seat + 0.1, 1.362, nose - 0.462);
  root.add(face, needle, lamp);

  // The side windows, which are all there is between you and anybody outside.
  const glass = new MeshStandardMaterial({ color: '#cfdcd8', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.07, side: DoubleSide, depthWrite: false });
  const panes = ([-1, 1] as const).map((side) => {
    const outline = new Shape();
    ([[0.05, 1.39], [0.05, top - 0.07], [0.33, top - 0.07], [0.9, 1.39]] as const).forEach(([z, y], i) => (i ? outline.lineTo(z, y) : outline.moveTo(z, y)));
    const geometry = new ExtrudeGeometry(outline, { depth: 0.005, bevelEnabled: false });
    geometry.rotateY(Math.PI / 2);
    const pane = new Mesh(geometry, glass);
    pane.position.set(side * (half - 0.045), 0, nose);
    // Cracks run out from wherever it was hit.
    const cracks = new Group();
    const line = new MeshBasicMaterial({ color: '#e9ebe2', transparent: true, opacity: 0.75, toneMapped: false });
    for (let i = 0; i < 15; i++) {
      const way = (i / 15) * Math.PI * 2 + Math.sin(i * 7) * 0.16;
      const far = 0.09 + Math.abs(Math.sin(i * 3.7)) * 0.16;
      const crack = new Mesh(new BoxGeometry(0.002, far, 0.0025), line);
      crack.position.set(0, 1.66 + (Math.cos(way) * far) / 2, -0.33 + (Math.sin(way) * far) / 2);
      crack.rotation.x = way;
      cracks.add(crack);
    }
    cracks.position.copy(pane.position);
    cracks.visible = false;
    root.add(pane, cracks);
    return { pane, cracks };
  });

  // The mirror. What's in it is drawn separately, looking back out of the rear windows.
  const target = new WebGLRenderTarget(WIDE, TALL, { type: HalfFloatType });
  const back = new PerspectiveCamera(50, WIDE / TALL, 0.1, 60);
  const mirror = new Group();
  const shape = new PlaneGeometry(0.3, (0.3 * TALL) / WIDE);
  const uv = shape.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
  const reflection = new Mesh(shape, new MeshBasicMaterial({ map: target.texture, fog: false }));
  reflection.position.z = 0.012;
  mirror.add(reflection, box([0.325, (0.3 * TALL) / WIDE + 0.025, 0.02], [0, 0, 0], black));
  root.add(mirror);

  // Something to smell of pine, which it hasn't for a long time.
  const hanger = new Group();
  const fir = new Shape();
  ([[0, 0.055], [0.022, 0.02], [0.012, 0.02], [0.03, -0.012], [0.016, -0.012], [0.036, -0.045], [0.006, -0.045], [0.006, -0.06], [-0.006, -0.06], [-0.006, -0.045], [-0.036, -0.045], [-0.016, -0.012], [-0.03, -0.012], [-0.012, 0.02], [-0.022, 0.02]] as const).forEach(([x, y], i) => (i ? fir.lineTo(x, y) : fir.moveTo(x, y)));
  const tree = new Mesh(new ExtrudeGeometry(fir, { depth: 0.003, bevelEnabled: false }), matt('#566b48'));
  tree.position.y = -0.18;
  hanger.add(tree, box([0.0015, 0.13, 0.0015], [0, -0.063, 0.001], gloss('#b9b39f')));
  hanger.position.set(eye.x - 0.27, top - 0.09, nose - 0.5);
  root.add(hanger);
  const swing = { x: 0, z: 0, dx: 0, dz: 0 };

  return {
    root,
    eye,
    show: (wheels, speed, running) => {
      wheel.rotation.z = -wheels * CAB.turns;
      needle.rotation.z = 2.2 - Math.min(Math.abs(speed) / 9, 1) * 4;
      glow.emissiveIntensity = running ? 1.4 : 0;
    },
    sway: (dt, across, along) => {
      // A weight on a string, pulled back to hanging straight down.
      for (const [axis, d, push] of [['z', 'dz', across], ['x', 'dx', along]] as const) {
        swing[d] += (push * 5 - swing[axis] * 46 - swing[d] * 1.6) * Math.min(dt, 0.05);
        swing[axis] += swing[d] * Math.min(dt, 0.05);
      }
      hanger.rotation.set(Math.max(-0.9, Math.min(0.9, swing.x)), 0, Math.max(-0.9, Math.min(0.9, swing.z)));
    },
    hurt: (side, amount) => {
      const { pane, cracks } = panes[side < 0 ? 0 : 1]!;
      pane.visible = amount < 1;
      cracks.visible = amount > 0 && amount < 1;
      cracks.children.forEach((crack, i) => (crack.visible = i < 3 + amount * 13));
    },
    mirrorAt: (big, aspect) => {
      // It hangs in the middle, as near as leaves it in view, and comes down bigger when you need it.
      const t = big * big * (3 - 2 * big);
      const tall = aspect < 1;
      const [aside, up, size] = tall ? [0.03, 0.44 - t * 0.06, 0.44 + t * 0.28] : [-0.1 + t * 0.04, 0.38 - t * 0.05, 0.38 + t * 0.26];
      const away = 0.4;
      mirror.position.set(eye.x + Math.tan(aside) * away, eye.y + Math.tan(up) * away, eye.z - away);
      mirror.scale.setScalar((Math.tan(size / 2) * 2 * Math.hypot(away, Math.tan(up) * away)) / 0.3);
      mirror.up.set(0, 1, 0);
      root.updateWorldMatrix(true, false);
      mirror.lookAt(root.localToWorld(eye.clone()));
      // Further down, the closer you're looking.
      back.position.copy(root.localToWorld(new Vector3(0, top - 0.25, 0.1)));
      back.lookAt(root.localToWorld(new Vector3(0, top - 0.25 - 0.2 - t * 0.42, 1.1)));
      back.fov = 38 + t * 20;
      back.updateProjectionMatrix();
      back.updateMatrixWorld();
    },
    reflect: (renderer, scene) => {
      const [was, shadows] = [renderer.getRenderTarget(), renderer.shadowMap.autoUpdate];
      renderer.shadowMap.autoUpdate = false;
      root.visible = false;
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(scene, back);
      renderer.setRenderTarget(was);
      root.visible = true;
      renderer.shadowMap.autoUpdate = shadows;
    },
    free: () => target.dispose(),
  };
}
