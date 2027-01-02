/** The inside of the cab, from the driver's seat on the right. In the same place and the same way round as the van it's part of. */
import { BoxGeometry, type BufferGeometry, CylinderGeometry, DoubleSide, BackSide, ExtrudeGeometry, Group, type Material, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, type Scene, ShaderMaterial, Shape, SRGBColorSpace, TorusGeometry, Vector3, type WebGLRenderer, WebGLRenderTarget } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { weathered } from '../art/build';
import { DIAL, dials, PANEL, roadMap, stack, vinyl } from '../art/dashboard';
import { crackedScreen, dust } from '../art/livery';
import { VAN } from '../house/plan';
import { BATTERED, CAB } from '../tuning';
import { along, beside, type Body, type Flat, laid, over, rounded, halfOfScreen, onScreen, ROUND, SCREEN, SIDE_WINDOW, swept } from './bodywork';
import { Bent } from './dents';
import { box, gloss, joined, matt, type Spot } from './kit';
import { Wipers } from './wipers';

export type Cab = {
  readonly root: Group;
  /** Where your eyes are. */
  readonly eye: Vector3;
  /** Turns the steering wheel, lights the dashboard, and moves the needle. `wheels` is how far over the front ones are. */
  show(wheels: number, speed: number, running: boolean, /** How full the tank is. */ fuel: number): void;
  /** What swings about: `across` and `along` are how hard it's being thrown each way. */
  sway(dt: number, across: number, along: number): void;
  /** The windows at your side, with what has been done to them. 0 is whole, and 1 is gone. */
  hurt(side: -1 | 1, amount: number): void;
  /** Rain on the windscreen, and the wipers going if the engine is. `light` is how light it is outside. Returns whether they've just got to either end. */
  wipe(dt: number, rain: number, running: boolean, light: number): boolean;
  /** What you can see from here of how battered the front is, from 0 to 1. */
  batter(share: number): void;
  /** Hangs the mirror where you can see it, on a screen this shape. `big` is how far it has come up for reversing. */
  mirrorAt(big: number, aspect: number): void;
  /** What's looking back, for the mirror. */
  readonly back: PerspectiveCamera;
  /** Draws what's behind, in the mirror. */
  reflect(renderer: WebGLRenderer, scene: Scene): void;
  free(): void;
};

const WIDE = 384;
const TALL = 168;

/** `body` is the van itself, which it's the inside of, and `paint` is what that's painted with. */
export function buildCab(body: Body, paint: MeshStandardMaterial): Cab {
  const root = new Group();
  const still = new Group();
  const { long, wide, floor, high, skin } = VAN;
  const nose = -long;
  const top = floor + high;
  const half = wide / 2 + skin;
  const grained = (color: string, roughness: number) => weathered(new MeshStandardMaterial({ color, map: vinyl(), roughness }), 0.3);
  const dark = grained('#3a362f', 0.72);
  const black = grained('#24221e', 0.66);
  const card = grained('#7d7464', 0.85);
  const rubber = matt('#191814');
  const metal = weathered(new MeshStandardMaterial({ color: '#b3b0a4', roughness: 0.28, metalness: 0.7 }), 0.9);
  const iron = weathered(new MeshStandardMaterial({ color: '#4c4a44', roughness: 0.42 }), 0.6);
  const cloth = matt('#5a5f63');
  const eye = new Vector3(CAB.seat, CAB.eye, nose - CAB.forward);
  const add = (geometry: BufferGeometry, material: Material, at: Spot = [0, 0, 0], lean = 0) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...at);
    mesh.rotation.x = lean;
    still.add(mesh);
    return mesh;
  };
  const soft = (size: Spot, round: number, at: Spot, material: Material, lean = 0) => add(new RoundedBoxGeometry(...size, 3, round), material, at, lean);
  /** One shape from the side, running across the cab. Given as forward from the bulkhead, and up. */
  const across = (shape: readonly Flat[], from: number, to: number, material: Material) => add(swept([[from, nose], [to, nose]], shape.map(([f, y]): Flat => [-f, y])), material);
  /** Something flat, leaning back to face whoever is driving. */
  const face = (w: number, h: number, at: Spot, lean: number, material: Material) => add(new PlaneGeometry(w, h), material, at, lean);

  // The inside of the bodywork, in its own shade.
  const inner = paint.clone();
  inner.color.set('#77726a');
  inner.side = BackSide;
  inner.envMapIntensity = 0.2;
  for (const part of [body.over, body.sides]) still.add(new Mesh(part, inner));

  // The dashboard, all the way across, with a shelf on top of it and a ledge along the front.
  const [h0, h1] = [CAB.seat - 0.205, CAB.seat + 0.205];
  const shelf = rounded([[1.02, 1.318], [0.62, 1.305], [0.55, 1.255], [0.575, 1.13], [0.62, 0.92], [1.02, 0.92]], [0, 0.07, 0.035, 0.03, 0.05, 0], 6);
  across(shelf, -0.985, h0, dark);
  across(shelf, h1, 0.985, dark);
  across(rounded([[1.02, 1.3175], [0.74, 1.309], [0.73, 1.19], [0.562, 1.19], [0.5765, 1.13], [0.622, 0.92], [1.02, 0.921]], [0, 0.01, 0.01, 0.012, 0.03, 0.05, 0], 5), h0 - 0.001, h1 + 0.001, dark);
  across(rounded([[0.6, 1.118], [0.532, 1.112], [0.532, 1.085], [0.6, 1.075]], 0.011, 4), -0.97, 0.97, black);
  // The hood over the dials, and the dials.
  across(rounded([[0.86, 1.3], [0.66, 1.405], [0.563, 1.407], [0.555, 1.389], [0.65, 1.383], [0.7, 1.3], [0.66, 1.2], [0.7, 1.15], [0.86, 1.15]], [0.01, 0.05, 0.012, 0.008, 0.02, 0.01, 0.01, 0.01, 0.01], 4), h0, h1, black);
  for (const x of [h0, h1]) across(rounded([[0.72, 1.405], [0.566, 1.4], [0.6, 1.24], [0.56, 1.19], [0.72, 1.17]], [0.02, 0.03, 0.04, 0.02, 0.01], 4), x - 0.011, x + 0.011, black);
  across(rounded([[0.7, 1.215], [0.566, 1.212], [0.56, 1.19], [0.7, 1.175]], 0.008, 3), h0, h1, black);
  const lean = -0.52;
  const panel: Spot = [CAB.seat, 1.266, nose - 0.622];
  face(PANEL.wide, PANEL.tall, panel, lean, new MeshStandardMaterial({ map: dials(), roughness: 0.34 }));

  // In the middle: a radio, and the heater. Vents either side of it, and at the ends.
  soft([0.25, 0.25, 0.05], 0.014, [-0.02, 1.15, nose - 0.57], black, -0.17);
  face(0.23, 0.23, [-0.02, 1.1535, nose - 0.5435], -0.17, new MeshStandardMaterial({ map: stack(), roughness: 0.45 }));
  for (const x of [-0.9, -0.235, 0.9]) {
    soft([0.13, 0.072, 0.02], 0.009, [x, 1.208, nose - 0.5565], black, -0.17);
    for (let i = 0; i < 4; i++) add(new BoxGeometry(0.112, 0.004, 0.014), rubber, [x, 1.228 - i * 0.0135, nose - 0.5445 - i * 0.0023], 0.5);
    add(new BoxGeometry(0.012, 0.03, 0.012), metal, [x, 1.208, nose - 0.5445], -0.17);
  }
  // A glove box that has never shut properly, and something for the passenger to hold.
  soft([0.47, 0.13, 0.02], 0.01, [-0.58, 1.01, nose - 0.583], dark, -0.24);
  soft([0.05, 0.018, 0.012], 0.005, [-0.58, 1.05, nose - 0.568], metal, -0.24);
  add(new CylinderGeometry(0.0095, 0.0095, 0.26, 10), rubber, [-0.58, 1.19, nose - 0.528]).rotation.z = Math.PI / 2;
  for (const x of [-0.7, -0.46]) add(new CylinderGeometry(0.008, 0.008, 0.05, 8), rubber, [x, 1.19, nose - 0.55], Math.PI / 2);

  // Left on the shelf: somebody's map, a tin, a pencil, and a parking ticket.
  const map = add(new PlaneGeometry(0.42, 0.3, 8, 1), new MeshStandardMaterial({ map: roadMap(), roughness: 0.9, side: DoubleSide }), [-0.5, 1.319, nose - 0.795]);
  const folds = map.geometry.getAttribute('position');
  for (let i = 0; i < folds.count; i++) folds.setZ(i, [0.004, 0.012, 0.005, 0.016, 0.004, 0.013, 0.004, 0.02, 0.008][i % 9]!);
  map.geometry.computeVertexNormals();
  map.rotation.set(-Math.PI / 2 + 0.03, 0, 0.16);
  add(new CylinderGeometry(0.045, 0.045, 0.024, 28), weathered(new MeshStandardMaterial({ color: '#9a7a34', roughness: 0.4, metalness: 0.4 }), 0.6), [-0.13, 1.326, nose - 0.77]);
  add(new CylinderGeometry(0.043, 0.043, 0.0255, 28), gloss('#7c3326'), [-0.13, 1.327, nose - 0.77]);
  add(new CylinderGeometry(0.0038, 0.0038, 0.17, 6), gloss('#b0862f'), [-0.36, 1.341, nose - 0.7]).rotation.set(Math.PI / 2, 0, 1.1);
  add(new BoxGeometry(0.11, 0.003, 0.07), gloss('#cfae4a'), [0.05, 1.323, nose - 0.93], 0.06).rotation.y = 0.3;

  // The gear stick, the two seats, and the floor.
  const stick = add(new CylinderGeometry(0.007, 0.009, 0.26, 10), metal, [0.07, 0.9, nose - 0.36], 0.16);
  stick.rotation.z = 0.04;
  add(new CylinderGeometry(0.03, 0.055, 0.07, 16), rubber, [0.075, 0.79, nose - 0.34]);
  soft([0.05, 0.055, 0.05], 0.022, [0.066, 1.04, nose - 0.382], black);
  for (const [x, w] of [[CAB.seat, 0.5], [-0.42, 0.86]] as const) {
    soft([w, 0.16, 0.5], 0.05, [x, 0.94, nose - 0.24], cloth);
    soft([w, 0.62, 0.11], 0.05, [x, 1.3, nose + 0.035], cloth);
  }
  still.add(box([wide, 0.04, 1.2], [0, 0.6, nose - 0.5], rubber), box([wide, high, 0.03], [0, floor + high / 2, nose + 0.12], matt('#6f6b60')));

  // Rubber round the glass, visors, and where the lining of the roof stops.
  const rim = new MeshStandardMaterial({ color: '#1d1c19', roughness: 0.75, side: DoubleSide });
  const inwards = (geometry: BufferGeometry, material: Material) => {
    // Made for the outside, so brought in a little to be seen from here.
    const p = geometry.getAttribute('position');
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * 0.988, p.getY(i) - 0.006, p.getZ(i) + 0.012);
    return add(geometry, material);
  };
  inwards(along(over, SCREEN, 0.05, 0.008, { closed: true, sides: 2 }), rim);
  for (const side of [-1, 1] as const) inwards(along(beside(side), SIDE_WINDOW, 0.04, 0.006, { closed: true, sides: 2 }), rim);
  for (const x of [CAB.seat, -CAB.seat]) soft([0.5, 0.02, 0.15], 0.009, [x, top - 0.062, nose - 0.25], card, 0.1);

  for (const side of [-1, 1]) {
    // The door: a card with a sill to lean on, a handle to pull, a winder, and a pocket full of receipts.
    const x = side * (half - 0.085);
    soft([0.03, 0.66, 0.92], 0.012, [x, 1.0, nose - 0.5], card);
    soft([0.07, 0.045, 0.94], 0.02, [side * (half - 0.078), 1.362, nose - 0.5], dark);
    soft([0.07, 0.05, 0.34], 0.022, [x - side * 0.03, 1.135, nose - 0.42], black);
    soft([0.014, 0.034, 0.13], 0.006, [x - side * 0.021, 1.262, nose - 0.24], metal);
    soft([0.02, 0.022, 0.085], 0.009, [x - side * 0.036, 1.262, nose - 0.25], metal);
    const spindle = add(new CylinderGeometry(0.019, 0.022, 0.03, 16), metal, [x - side * 0.03, 1.21, nose - 0.68]);
    spindle.rotation.z = Math.PI / 2;
    soft([0.012, 0.11, 0.018], 0.005, [x - side * 0.044, 1.165, nose - 0.655], metal, 0.5);
    add(new CylinderGeometry(0.011, 0.013, 0.036, 12), rubber, [x - side * 0.066, 1.12, nose - 0.63]).rotation.z = Math.PI / 2;
    soft([0.045, 0.15, 0.5], 0.015, [x - side * 0.02, 0.8, nose - 0.48], dark);
    // The mirror past the glass, on its two struts.
    const shell = soft([0.17, 0.27, 0.09], 0.032, [side * 1.235, 1.52, nose - 0.66], black);
    shell.rotation.y = side * 0.16;
    for (const y of [1.43, 1.6]) add(new CylinderGeometry(0.009, 0.009, 0.18, 8), rubber, [side * 1.125, y, nose - 0.68]).rotation.z = Math.PI / 2 + side * (y > 1.5 ? 0.1 : -0.06);
  }
  const all = joined(still);
  all.traverse((each) => {
    // It's all in the shade of itself, and there's no sense in working that out.
    each.castShadow = false;
  });
  // The bonnet falls away in front, with the wipers lying at the bottom of the screen.
  const bonnet = new Mesh(body.bonnet, paint);
  bonnet.receiveShadow = true;
  const wipers = new Group();
  for (const a of [-0.445, 0.22]) {
    for (const path of [[[ROUND.foot + 0.006, a], [ROUND.foot - 0.07, a + 0.34]], [[ROUND.foot - 0.055, a + 0.06], [ROUND.foot - 0.078, a + 0.6]]] as const) wipers.add(new Mesh(along(over, path, 0.014, 0.015), rim));
  }
  const grime = new Mesh(laid(over, SCREEN, { rise: -0.004, rings: 7, paint: onScreen }), new MeshBasicMaterial({ map: dust(), transparent: true, opacity: 0.42, depthWrite: false, side: BackSide, fog: false }));
  const parked = joined(wipers);
  const rained = new Wipers(laid(over, SCREEN, { rise: -0.0045, rings: 7, paint: onScreen }));
  const cracks = ([-1, 1] as const).map((side) => new Mesh(laid(over, halfOfScreen(side), { rise: -0.006, rings: 4, paint: onScreen }), new MeshBasicMaterial({ map: crackedScreen(), transparent: true, opacity: 0.8, depthWrite: false, side: BackSide, fog: false })));
  for (const crack of cracks) crack.visible = false;
  const bent = new Bent(new Group().add(bonnet, parked), paint);
  root.add(all, bonnet, parked, grime, rained.mesh, ...cracks);

  // The wheel, tipped towards you.
  const wheel = new Group();
  const turned = new Group();
  const grip = new Mesh(new TorusGeometry(0.19, 0.0135, 12, 56), black);
  const pad = new Mesh(new RoundedBoxGeometry(0.15, 0.085, 0.034, 4, 0.016), black);
  pad.position.set(0, -0.006, 0.002);
  turned.add(grip, pad);
  for (const [way, w] of [[0.16, 0.03], [Math.PI - 0.16, 0.03], [-Math.PI / 2 - 0.34, 0.024], [-Math.PI / 2 + 0.34, 0.024]] as const) {
    const spoke = new Mesh(new RoundedBoxGeometry(0.145, w, 0.011, 2, 0.005), iron);
    spoke.position.set(Math.cos(way) * 0.118, Math.sin(way) * 0.118, -0.007);
    spoke.rotation.z = way;
    turned.add(spoke);
  }
  const horn = new Mesh(new CylinderGeometry(0.018, 0.018, 0.006, 24), metal);
  horn.rotation.x = Math.PI / 2;
  horn.position.set(0, -0.006, 0.02);
  turned.add(horn);
  wheel.add(joined(turned));
  const column = new Group();
  column.position.set(CAB.seat, 1.36, nose - 0.385);
  column.rotation.x = -0.8;
  column.add(wheel);
  const fixed = new Group();
  const shroud = new Mesh(new CylinderGeometry(0.036, 0.055, 0.2, 20), black);
  shroud.rotation.x = -Math.PI / 2;
  shroud.position.z = -0.13;
  fixed.add(shroud);
  for (const side of [-1, 1]) {
    const stalk = new Mesh(new CylinderGeometry(0.0055, 0.0045, 0.13, 8), black);
    stalk.rotation.z = Math.PI / 2 + side * 0.16;
    stalk.position.set(side * 0.095, 0.006, -0.055);
    const tip = new Mesh(new RoundedBoxGeometry(0.03, 0.016, 0.012, 2, 0.005), black);
    tip.position.set(side * 0.163, 0.006 + 0.011, -0.055);
    fixed.add(stalk, tip);
  }
  column.add(joined(fixed));
  root.add(column);

  // Two needles, and the light that says it's running.
  const needles = new Group();
  needles.position.set(...panel);
  needles.rotation.x = lean;
  const needle = (at: readonly [number, number], tall: number) => {
    const one = new Group();
    const pin = new Mesh(new CylinderGeometry(0.0055, 0.0065, 0.004, 14), rubber);
    pin.rotation.x = Math.PI / 2;
    pin.position.z = 0.003;
    one.add(box([0.0028, tall, 0.0012], [0, tall / 2 - 0.008, 0.002], new MeshBasicMaterial({ color: '#d0482a' })), pin);
    one.position.set(at[0], at[1], 0.001);
    needles.add(one);
    return one;
  };
  const [speedo, gauge] = [needle(PANEL.speed, 0.056), needle(PANEL.fuel, 0.03)];
  const glow = new MeshStandardMaterial({ color: '#2f1a12', roughness: 0.5, emissive: '#ff7a3a', emissiveIntensity: 0 });
  const lamp = new Mesh(new CylinderGeometry(0.0058, 0.0058, 0.002, 18), glow);
  lamp.rotation.x = Math.PI / 2;
  lamp.position.set(PANEL.lamp[0], PANEL.lamp[1], 0.001);
  needles.add(lamp);
  root.add(needles);
  let level: number | null = null;

  // The side windows, which are all there is between you and anybody outside.
  const glass = new MeshStandardMaterial({ color: '#cfdcd8', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.07, side: DoubleSide, depthWrite: false });
  const panes = ([-1, 1] as const).map((side) => {
    const pane = new Mesh(laid(beside(side), SIDE_WINDOW, { rise: -0.006, rings: 2 }), glass);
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
    cracks.position.set(side * (half - 0.045), 0, nose);
    cracks.visible = false;
    root.add(pane, cracks);
    return { pane, cracks };
  });

  // The mirror. What's in it is drawn separately, looking back out of the rear windows.
  const target = new WebGLRenderTarget(WIDE, TALL, { colorSpace: SRGBColorSpace, internalFormat: 'RGBA8', samples: 4 });
  // It's drawn the way the screen is, colours and all, so it can use the same shaders. Drawn any other way, everything
  // in sight needs another one, and a phone stops for seconds while it makes them, the first time you sit down.
  Object.assign(target, { isXRRenderTarget: true });
  const shown = (tint: number) =>
    new ShaderMaterial({
      uniforms: { map: { value: target.texture }, tint: { value: tint } },
      vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform sampler2D map; uniform float tint; varying vec2 at; void main() { gl_FragColor = vec4(texture2D(map, at).rgb * tint, 1.0); }',
    });
  const back = new PerspectiveCamera(50, WIDE / TALL, 0.1, 60);
  const mirror = new Group();
  const shape = new PlaneGeometry(0.3, (0.3 * TALL) / WIDE);
  const uv = shape.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
  const reflection = new Mesh(shape, shown(1));
  reflection.position.z = 0.012;
  mirror.add(reflection, box([0.325, (0.3 * TALL) / WIDE + 0.025, 0.02], [0, 0, 0], black));
  root.add(mirror);
  // The ones on the doors show a piece of the same, each from its own side.
  const glimpsed = shown(0.93);
  for (const side of [-1, 1]) {
    const pane = new PlaneGeometry(0.14, 0.235);
    const spots = pane.getAttribute('uv');
    for (let i = 0; i < spots.count; i++) spots.setXY(i, 0.5 - side * 0.06 - side * 0.2 + (0.5 - spots.getX(i)) * 0.26, 0.04 + spots.getY(i) * 0.92);
    const glimpse = new Mesh(pane, glimpsed);
    glimpse.position.set(side * 1.243, 1.52, nose - 0.66 + 0.0465);
    glimpse.rotation.y = side * 0.16;
    root.add(glimpse);
  }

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
    back,
    show: (wheels, speed, running, fuel) => {
      wheel.rotation.z = -wheels * CAB.turns;
      speedo.rotation.z = DIAL.sweep - Math.min((Math.abs(speed) * 2.237) / DIAL.top, 1) * 2 * DIAL.sweep;
      // It takes its time, as they do.
      level = level === null ? fuel : level + (fuel - level) * 0.04;
      gauge.rotation.z = 0.95 - level * 1.9;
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
    wipe: (dt, rain, running, light) => {
      const turned = rained.step(dt, rain, running, light);
      parked.visible = !rained.shown;
      return turned;
    },
    batter: (share) => {
      bent.show(share);
      cracks.forEach((crack, i) => (crack.visible = share >= BATTERED.cracks[i]!));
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
