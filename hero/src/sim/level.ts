export interface Rect { x0: number; y0: number; x1: number; y1: number }
export interface Room extends Rect { name: string; on: boolean; sw: number; style: string }
export interface Pane extends Rect { flat: boolean }
export interface DoorDef { x: number; y: number; h: number }
export interface Stair { x0: number; y0: number; x1: number; y1: number }
export interface Span { y: number; x0: number; x1: number }
export interface Pipe { x: number; y0: number; y1: number; side: number }
export interface GuardDef { x: number; y: number; f: number; a: number; b: number; wait: number }
export interface Level {
  name: string; solids: Rect[]; rooms: Room[]; panes: Pane[]; doors: DoorDef[]; stairs: Stair[];
  spans: Span[]; pipes: Pipe[]; guards: GuardDef[]; start: { x: number; y: number }; bounds: Rect;
  building: Rect; props: { k: string; x: number; y: number; f?: number }[];
}

// Metres. y grows downwards; a floor's y is the surface you stand on.
export const H = 3.4, SLAB = 0.3, WALL = 0.3;
const W = 26;
export const F = [0, -H, -2 * H, -3 * H, -4 * H];
const r = (x0: number, y0: number, x1: number, y1: number): Rect => ({ x0, y0, x1, y1 });

/** Four storeys of hand-made trouble: 14 Mercer Street. */
export function mercer(): Level {
  const solids: Rect[] = [], panes: Pane[] = [], doors: DoorDef[] = [];
  const top = (i: number) => F[i] - H + SLAB; // ceiling height of storey i
  const DOOR = 2.3;
  /** A wall with a door in it. */
  const doorWall = (x: number, i: number) => {
    solids.push(r(x, top(i), x + WALL, F[i] - DOOR));
    doors.push({ x: x + WALL / 2, y: F[i], h: DOOR });
  };
  /** An outside wall with a big window in it. */
  const windowWall = (x: number, i: number) => {
    solids.push(r(x, top(i), x + WALL, F[i] - 2.65), r(x, F[i] - 0.3, x + WALL, F[i]));
    panes.push({ ...r(x + 0.1, F[i] - 2.65, x + 0.2, F[i] - 0.3), flat: false });
  };
  // street and the two neighbours
  solids.push(r(-40, 0, 70, 6));
  solids.push(r(-20, -8.3, -6, 0));
  solids.push(r(-20, -11.4, -15, -8.3));
  solids.push(r(36, -9, 50, 0));
  // floor slabs (floor 2 has a gallery opening, the roof has a skylight)
  solids.push(r(0, F[1], W, F[1] + SLAB));
  solids.push(r(0, F[2], 10, F[2] + SLAB), r(13.2, F[2], 29, F[2] + SLAB));
  solids.push(r(0, F[3], 29, F[3] + SLAB));
  solids.push(r(0, F[4], 13, F[4] + SLAB), r(16, F[4], W, F[4] + SLAB));
  panes.push({ ...r(13, F[4] + 0.08, 16, F[4] + 0.2), flat: true });
  // rooftop: stair hut and water tank
  solids.push(r(20.5, F[4] - 2.4, 24, F[4]));
  // ground floor
  doorWall(0, 0); doorWall(9.5, 0); doorWall(17, 0); doorWall(W - WALL, 0);
  // first floor
  windowWall(0, 1); doorWall(16.5, 1); windowWall(W - WALL, 1);
  // second floor
  windowWall(0, 2); doorWall(9.7, 2); doorWall(W - WALL, 2);
  // third floor
  windowWall(0, 3); doorWall(8.2, 3); doorWall(W - WALL, 3);
  // skip in the alley
  solids.push(r(31.5, -1.3, 34, 0));

  const room = (name: string, i: number, x0: number, x1: number, sw: number, on: boolean, style: string): Room =>
    ({ name, x0, x1, y0: top(i), y1: F[i], sw, on, style });
  return {
    name: '14 Mercer Street', solids, panes, doors,
    rooms: [
      room('Lobby', 0, WALL, 9.5, 8.9, true, 'lobby'),
      room('Storage', 0, 9.8, 17, 10.4, false, 'store'),
      room('Loading bay', 0, 17.3, W - WALL, 17.9, true, 'bay'),
      room('Office', 1, WALL, 16.5, 15.9, true, 'office'),
      room('Archive', 1, 16.8, W - WALL, 17.4, false, 'store'),
      room('Study', 2, WALL, 9.7, 9.1, true, 'gallery'),
      room('Gallery', 2, 10, W - WALL, 14, true, 'gallery'),
      room('Bedroom', 3, WALL, 8.2, 7.6, false, 'bed'),
      room('Penthouse', 3, 8.5, W - WALL, 9.1, true, 'pent'),
    ],
    stairs: [
      { x0: 4.4, y0: F[0], x1: 7, y1: F[1] },
      { x0: 4.4, y0: F[1], x1: 7, y1: F[2] },
      { x0: 22.6, y0: F[1], x1: 20, y1: F[2] },
      { x0: 6.4, y0: F[2], x1: 3.8, y1: F[3] },
    ],
    spans: [
      { y: F[0], x0: -5.6, x1: 31.2 }, { y: F[1], x0: 0.6, x1: W - 0.6 },
      { y: F[2], x0: 0.6, x1: 9.3 }, { y: F[2], x0: 13.5, x1: 28.7 }, { y: F[3], x0: 0.6, x1: 28.7 },
    ],
    pipes: [{ x: 29.32, y0: F[3], y1: 0, side: -1 }, { x: -5.69, y0: -8.3, y1: 0, side: -1 }],
    guards: [
      { x: 7.6, y: F[0], f: -1, a: 3, b: 7.8, wait: 3.2 },
      { x: 23, y: F[0], f: -1, a: 18.8, b: 24.4, wait: 2 },
      { x: 9, y: F[1], f: 1, a: 2.2, b: 14.6, wait: 1.6 },
      { x: 6.5, y: F[2], f: 1, a: 1.7, b: 8.6, wait: 2.2 },
      { x: 19, y: F[2], f: 1, a: 14.6, b: 24.4, wait: 2 },
      { x: 14.6, y: F[3], f: 1, a: 10.6, b: 23.5, wait: 2.6 },
    ],
    start: { x: -10, y: -8.3 },
    bounds: r(-19, -24, 40, 3),
    building: r(0, F[4], W, 0),
    props: [
      { k: 'desk', x: 2.6, y: F[0] }, { k: 'plant', x: 1.1, y: F[0] }, { k: 'crates', x: 13.6, y: F[0] }, { k: 'crates', x: 16, y: F[0] },
      { k: 'van', x: 21.6, y: F[0] }, { k: 'desk', x: 3.2, y: F[1] }, { k: 'desk', x: 9.6, y: F[1] }, { k: 'desk', x: 12.8, y: F[1] },
      { k: 'plant', x: 15, y: F[1] }, { k: 'shelf', x: 18.8, y: F[1] }, { k: 'shelf', x: 24.4, y: F[1] },
      { k: 'art', x: 2, y: F[2] }, { k: 'art', x: 15.2, y: F[2] }, { k: 'statue', x: 17.2, y: F[2] }, { k: 'art', x: 23.2, y: F[2] },
      { k: 'plant', x: 25, y: F[2] }, { k: 'bed', x: 5.9, y: F[3] }, { k: 'sofa', x: 12, y: F[3] }, { k: 'safe', x: 21.4, y: F[3] }, { k: 'plant', x: 25, y: F[3] },
      { k: 'art', x: 17.6, y: F[3] },
    ],
  };
}
