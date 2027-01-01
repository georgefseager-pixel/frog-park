/** The zombies on their own, for checking art: art.html?people=idle,chase@0.5:1.2&zoom=1&turn=0.4, or a fall and getting up as a strip: art.html?people&strip=floored,rising */
import { ACESFilmicToneMapping, DirectionalLight, HemisphereLight, Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, Vector3, WebGLRenderer } from 'three';
import { Figure, type Ground, type Shown } from '../zombies/figure';
import { LOOKS } from '../zombies/horde';
import type { Mood } from '../zombies/mind';

export function showPeople(query: URLSearchParams): void {
  const moods = (query.get('people') || 'idle').split(',');
  const zoom = Number(query.get('zoom') ?? 1);
  const strip = query.get('strip');
  const looks = query.get('looks')?.split(',').map(Number) ?? Array.from({ length: LOOKS }, (_, i) => i);
  const columns = strip ? Number(query.get('cols') ?? 8) : looks.length;
  const rows = strip ? Number(query.get('rows') ?? 4) : moods.length;
  const size = innerWidth / columns;
  const tall = zoom > 2 || strip ? size : size * 1.55;
  const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.setPixelRatio(devicePixelRatio);
  renderer.setSize(innerWidth, tall * rows);
  renderer.autoClear = false;
  document.body.append(renderer.domElement);
  const scene = new Scene();
  const sky = new HemisphereLight('#c9ced0', '#978774', 1.5);
  const sun = new DirectionalLight('#f3ead8', 3);
  sun.position.set(1.6, 2.6, 2.2);
  const floor = new Mesh(new PlaneGeometry(9, 9), new MeshStandardMaterial({ color: '#8d8170', roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(sky, sun, floor);
  renderer.setClearColor('#a39c8c');
  renderer.clear();
  const camera = new PerspectiveCamera(30, size / tall, 0.1, 20);
  let triangles = 0;
  const flat: Ground = { floor: () => 0, near: () => [] };
  const draw = (figure: Figure, row: number, col: number, low: boolean) => {
    scene.add(figure.root);
    // `&far` is how they look from down the street.
    figure.from(query.has('far') ? 99 : 0);
    figure.root.updateMatrixWorld(true);
    const head = figure.root.getObjectByName('head')!.localToWorld(new Vector3(0, 0.09, 0.03));
    const at = query.has('head') ? head : new Vector3(0, low ? 0.6 : 0.86, 0);
    camera.position.set(at.x, at.y + (query.has('head') ? 0 : low ? 1.1 : 0.35), at.z + (low ? 4.9 : 4.1) / zoom);
    camera.lookAt(at);
    renderer.setViewport(col * size, (rows - 1 - row) * tall, size, tall);
    renderer.setScissor(col * size, (rows - 1 - row) * tall, size, tall);
    renderer.setScissorTest(true);
    renderer.render(scene, camera);
    triangles = renderer.info.render.triangles;
    scene.remove(figure.root);
  };
  const yaw = Number(query.get('turn') ?? 0.45);
  const shown = { x: 0, z: 0, yaw, lift: 0, glass: false, thumps: 0, struck: 0, blow: null, hunting: true, pace: 0, span: 1, time: 0 };
  if (strip) {
    // One row for each of them, hit a different way each time, and left to right through what happens.
    looks.slice(0, rows).forEach((look, row) => {
      const figure = new Figure(look);
      const side = [0.9, -0.9, 0.1, -0.4, 0.6, 0][row % 6]!;
      const way = { x: -Math.sin(yaw + side * 0.3), z: -Math.cos(yaw + side * 0.3) };
      const blow = { way, hard: [1, 0.9, 1.1, 0.8, 1, 0.7][row % 6]!, side, high: row % 3 !== 2 };
      const frame = 1 / 30;
      let clock = 0;
      const run = (seconds: number, what: Partial<Shown>) => {
        for (let t = 0; t < seconds; t += frame) figure.step(frame, (clock += frame), { ...shown, mood: 'chase', ...what, time: Math.max((what.span ?? 1) - t, 0) }, flat);
      };
      run(1, { pace: 1.5 });
      const moods = strip.split(',') as Mood[];
      let col = 0;
      for (const mood of moods) {
        const struck = mood === 'rising' ? {} : { struck: 1, blow };
        const long = Number(query.get('long') ?? (mood === 'rising' ? 2.3 : mood === 'clamber' ? 3.4 : 1.6));
        const count = Math.floor(columns / moods.length);
        for (let i = 0; i < count; i++) {
          const from = (i * long) / count;
          for (let t = 0; t < long / count; t += frame) figure.step(frame, (clock += frame), { ...shown, mood, pace: mood === 'rising' ? 0 : 1, span: long, ...struck, struck: 1, time: long - from - t, lift: mood === 'clamber' ? 0.16 * Math.min((from + t) / 1, 1) : 0 }, flat);
          draw(figure, row, col++, true);
        }
      }
    });
  } else
    moods.forEach((words, row) => {
      const [, name, done = '0.6', pace] = /^(\w+)(?:@([\d.]+))?(?::([\d.]+))?$/.exec(words)! as unknown as [string, Mood, string | undefined, string | undefined];
      looks.forEach((look, col) => {
        const figure = new Figure(look);
        const walking = pace ? Number(pace) : { amble: 0.42, seek: 1, chase: 1.58 }[name as string] ?? 0;
        for (let i = 0; i < 60; i++) figure.step(1 / 30, look * 3 + i / 30, { ...shown, mood: name, pace: walking, hunting: !['idle', 'amble', 'looking', 'startled', 'seek'].includes(name), span: 1, time: 1 - Number(done) }, flat);
        draw(figure, row, col, name === 'dead');
      });
    });
  Object.assign(window, { triangles });
  document.title = 'ready';
}
