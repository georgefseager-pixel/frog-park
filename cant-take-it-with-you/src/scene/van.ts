/** The van: load space you can see into from behind, and a cab. Built with its back doors at z = 0, facing +z, on a road at y = 0. */
import { type BufferGeometry, CylinderGeometry, DataTexture, DoubleSide, ExtrudeGeometry, Group, LinearFilter, type Material, Mesh, MeshBasicMaterial, type MeshStandardMaterial, PlaneGeometry, Shape } from 'three';
import { shiny } from '../art/build';
import { wood } from '../art/surfaces';
import { VAN } from '../house/plan';
import { buildCab, type Cab } from './cab';
import { box, gloss, joined, matt } from './kit';

export type Van = {
  readonly root: Group;
  /** Cut away while you're packing it. */
  readonly roof: Group;
  /** Middle of the load floor. Columns run along x from the cab to the doors, rows along z. */
  readonly bay: Group;
  /** What you see from the seat. Only there while you're in it, when the outside isn't. */
  readonly cab: Cab;
  /** Opens the back doors: 0 is shut, and 1 is folded right back against the sides. */
  swing(open: number): void;
  /** Whether you're looking at it, or out of it. */
  seated(inside: boolean): void;
};

const WHITE = '#cfcabd';

export function buildVan(): Van {
  const root = new Group();
  const still = new Group();
  const { long, wide, floor, high, skin, cab } = VAN;
  // Its sides are thin, so shade starts from their outer faces, or the sun would creep in along the ribs.
  const thin = (material: MeshStandardMaterial) => Object.assign(material.clone(), { shadowSide: DoubleSide });
  const paint = thin(gloss(WHITE));
  const dirty = gloss('#b3ac9b');
  const black = matt('#24221e');
  const glass = shiny('#1f2424', 0.07, 0.2, 0.95);
  const ply = wood('pale');
  const lining = thin(matt('#8f8a7c'));
  const top = floor + high;
  const half = wide / 2;
  const out = half + skin;
  const nose = -long;
  const lens = (colour: string) => shiny(colour, 0.2, 0, 0.6);

  // Outer skin of the load space, with the bottom edge tucked in.
  for (const side of [-1, 1]) {
    still.add(
      box([skin * 0.6, high + 0.24, long + 0.02], [side * (out - skin * 0.3), top - (high + 0.24) / 2, nose / 2], paint),
      box([skin * 0.7, 0.16, long + 0.02], [side * (out - skin * 0.45), floor - 0.32, nose / 2], dirty),
      box([0.02, 0.06, long - 0.1], [side * (out + 0.006), floor + 0.3, nose / 2], black),
      // Ply lining, and the ribs above it.
      box([0.012, 0.85, long - 0.04], [side * (half - 0.006), floor + 0.43, nose / 2], ply),
      box([0.02, high, long], [side * (half + 0.012), floor + high / 2, nose / 2], lining),
    );
    for (let z = -0.35; z > nose; z -= 0.68) still.add(box([0.05, high - 0.88, 0.07], [side * (half - 0.024), floor + 0.86 + (high - 0.86) / 2, z], lining));
  }
  still.add(
    box([wide + 0.04, 0.05, long], [0, floor - 0.026, nose / 2], ply),
    box([wide + 0.06, 0.12, long], [0, floor - 0.112, nose / 2], black),
    box([wide - 0.006, high, 0.03], [0, floor + high / 2, nose + 0.014], lining),
    box([wide - 0.1, 0.85, 0.012], [0, floor + 0.43, nose + 0.036], ply),
  );
  // Battens across the floor, one every two squares, to judge by.
  for (let i = 1; i < 11; i += 2) still.add(box([wide - 0.03, 0.004, 0.006], [0, floor + 0.001, nose + i * VAN.square], matt('#6f5a3c')));

  // Round the back opening: frame, lights, step, number plate.
  still.add(box([out * 2, 0.09, 0.05], [0, top + 0.045 - 0.05, -0.02], paint));
  for (const side of [-1, 1]) {
    still.add(
      box([0.07, high + 0.1, 0.06], [side * (out - 0.035), floor + high / 2, -0.02], paint),
      // The lights are down in the bumper, clear of the doors.
      box([0.16, 0.09, 0.02], [side * (out - 0.12), floor - 0.13, 0.142], lens('#8f2a1e')),
      box([0.1, 0.09, 0.02], [side * (out - 0.265), floor - 0.13, 0.142], lens('#b8692a')),
    );
  }
  still.add(
    box([out * 2 + 0.02, 0.17, 0.2], [0, floor - 0.13, 0.04], black),
    box([out * 2 - 0.3, 0.012, 0.14], [0, floor - 0.04, 0.05], matt('#4a463e')),
    box([0.52, 0.11, 0.012], [0.3, floor - 0.13, 0.146], gloss('#b89a3a')),
  );
  for (let i = 0; i < 7; i++) if (i !== 4) still.add(box([0.034, 0.058, 0.004], [0.1 + i * 0.066, floor - 0.13, 0.153], black));

  // Its doors, each on its own hinges, and made shut: the outside is towards +z.
  const doors = ([-1, 1] as const).map((side) => {
    const made = new Group();
    const wide0 = out + 0.03;
    const middle = (-side * wide0) / 2;
    made.add(
      box([wide0, high + 0.02, 0.045], [middle, floor + high / 2, 0], paint),
      box([0.62, 0.44, 0.012], [middle, floor + high - 0.42, 0.02], glass),
      box([0.62, 0.44, 0.012], [middle, floor + high - 0.42, -0.02], glass),
      box([0.76, 0.6, 0.012], [middle, floor + 0.42, -0.024], lining),
      box([0.16, 0.05, 0.02], [-side * (wide0 - 0.14), floor + 0.86, -0.032], black),
      box([0.012, 0.03, 0.02], [-side * (wide0 - 0.08), floor + 0.72, 0.03], black),
    );
    if (side > 0) made.add(box([0.05, 0.2, 0.03], [-side * (wide0 - 0.06), floor + 0.72, 0.034], black));
    for (const y of [0.25, 0.8, 1.35]) made.add(box([0.05, 0.09, 0.06], [-side * 0.012, floor + y, 0.012], dirty));
    const leaf = new Group();
    leaf.add(joined(made));
    leaf.position.set(side * (out + 0.036), 0, 0.036);
    return leaf;
  });

  // The cab, cut from the side: roof, windscreen, bonnet, nose.
  const profile = new Shape();
  const side: [number, number][] = [
    [0, floor - 0.24],
    [0, top + 0.05],
    [0.32, top + 0.03],
    [0.95, floor + 0.78],
    [1.42, floor + 0.62],
    [cab, floor + 0.42],
    [cab, floor - 0.2],
    [cab - 0.1, floor - 0.26],
  ];
  side.forEach(([z, y], i) => (i ? profile.lineTo(z, y) : profile.moveTo(z, y)));
  const solid = (shape: Shape, across: number, material: Material, at: number, round = 0.03) => {
    const geometry: BufferGeometry = new ExtrudeGeometry(shape, { depth: across - round * 2, bevelEnabled: round > 0, bevelSize: round, bevelThickness: round, bevelSegments: 3, curveSegments: 6 });
    // Drawn as z along x, then turned to point forwards.
    geometry.translate(0, 0, -(across - round * 2) / 2);
    geometry.rotateY(Math.PI / 2);
    const mesh = new Mesh(geometry, material);
    mesh.position.set(at, 0, nose - round);
    mesh.castShadow = mesh.receiveShadow = true;
    still.add(mesh);
  };
  solid(profile, out * 2 - 0.02, paint, 0);
  const pane = new Shape();
  [[0.1, floor + 0.84], [0.1, top - 0.12], [0.3, top - 0.12], [0.76, floor + 0.84]].forEach(([z, y], i) => (i ? pane.lineTo(z!, y!) : pane.moveTo(z!, y!)));
  for (const way of [-1, 1]) solid(pane, 0.014, glass, way * (out - 0.004), 0);
  // The windscreen lies along the slope between the roof and the bonnet.
  {
    const [a, b] = [[0.32, top + 0.03], [0.95, floor + 0.78]] as const;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const screen = box([out * 2 - 0.26, length - 0.16, 0.012], [0, (a[1] + b[1]) / 2 + 0.012, nose - 0.03 - (a[0] + b[0]) / 2 - 0.026], glass);
    screen.rotation.x = Math.atan2(b[0] - a[0], a[1] - b[1]);
    still.add(screen);
  }
  const front = nose - cab - 0.06;
  still.add(
    box([out * 2 + 0.03, 0.2, 0.12], [0, floor - 0.1, front], black),
    box([1.2, 0.16, 0.02], [0, floor + 0.2, front + 0.02], black),
    box([0.52, 0.11, 0.012], [0, floor - 0.09, front - 0.066], gloss('#d4cfc2')),
  );
  for (const way of [-1, 1]) {
    still.add(
      box([0.3, 0.17, 0.03], [way * (out - 0.24), floor + 0.22, front + 0.018], lens('#d9d6cb')),
      box([0.04, 0.24, 0.16], [way * (out + 0.13), floor + 0.95, nose - 0.62], black),
      box([0.14, 0.03, 0.03], [way * (out + 0.06), floor + 0.9, nose - 0.62], black),
      box([0.012, 0.035, 0.14], [way * (out + 0.012), floor + 0.5, nose - 0.22], black),
      box([0.004, floor + 0.62, 0.01], [way * (out + 0.003), floor + 0.2, nose - 0.1], lining),
    );
  }
  // Wheels, each in a dark arch.
  for (const z of [-0.78, nose - 0.88]) {
    for (const way of [-1, 1]) {
      const round = (radius: number, thick: number, x: number, material: Material, y = 0.33) => {
        const wheel = new Mesh(new CylinderGeometry(radius, radius, thick, 28), material);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(way * x, y, z);
        wheel.castShadow = wheel.receiveShadow = true;
        still.add(wheel);
      };
      round(0.41, 0.02, out + 0.001, black, 0.36);
      // Only the outside of the tyre comes up past the load floor.
      round(0.33, 0.05, out - 0.015, matt('#1f1d1a'));
      const tyre = box([0.16, 0.46, 0.44], [way * (out - 0.12), 0.23, z], matt('#1f1d1a'));
      tyre.castShadow = false;
      still.add(tyre);
      round(0.2, 0.012, out + 0.02, dirty);
      round(0.06, 0.03, out + 0.026, black);
    }
  }
  still.add(box([1.4, 0.16, long + 1], [0, 0.26, nose / 2 - 0.5], black));

  const roof = new Group();
  roof.add(box([out * 2, skin, long + 0.02], [0, top + skin / 2, nose / 2], paint), box([wide, 0.02, long], [0, top - 0.012, nose / 2], lining));
  for (let i = 1; i < 6; i++) roof.add(box([wide * 0.92, 0.02, 0.05], [0, top + skin, (nose * i) / 6], paint));

  const lid = joined(roof);
  const shell = joined(still);
  root.rotation.order = 'YXZ';
  const shade = shadeUnder(wide + skin * 2, long + cab);
  shade.position.z = -(long + cab) / 2;
  root.add(shell, lid, ...doors, shade);
  const bay = new Group();
  bay.position.set(0, floor + 0.001, nose / 2);
  bay.rotation.y = -Math.PI / 2;
  root.add(bay);
  const inside = buildCab();
  inside.root.visible = false;
  root.add(inside.root);
  return {
    root,
    roof: lid,
    bay,
    cab: inside,
    swing: (open) => doors.forEach((leaf, i) => (leaf.rotation.y = (i ? 1 : -1) * open * Math.PI * 1.5)),
    seated: (sitting) => {
      for (const part of [shell, bay, shade, ...doors]) part.visible = !sitting;
      inside.root.visible = sitting;
    },
  };
}

/** The dark there always is underneath, sun or no sun. Without it, it looks as if it's floating. */
function shadeUnder(wide: number, long: number): Mesh {
  const [cols, rows, spill] = [48, 96, 0.5];
  const data = new Uint8Array(cols * rows * 4);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const out = (at: number, count: number, size: number) => Math.max((Math.abs((at + 0.5) / count - 0.5) * (size + spill * 2) - size / 2 + 0.22) / (spill + 0.22), 0);
      const away = Math.min(Math.hypot(out(i, cols, wide), out(j, rows, long)), 1);
      data[(j * cols + i) * 4 + 3] = 150 * (1 - away) ** 1.6;
    }
  }
  const map = new DataTexture(data, cols, rows);
  map.magFilter = map.minFilter = LinearFilter;
  map.needsUpdate = true;
  const made = new Mesh(new PlaneGeometry(wide + spill * 2, long + spill * 2), new MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  made.rotation.x = -Math.PI / 2;
  made.position.y = 0.012;
  return made;
}
