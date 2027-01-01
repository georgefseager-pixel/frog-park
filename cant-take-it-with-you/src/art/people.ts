/** The zombies on their own, for checking art: art.html?people=idle,chase&zoom=1&turn=0.4 */
import { ACESFilmicToneMapping, DirectionalLight, HemisphereLight, Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, Vector3, WebGLRenderer } from 'three';
import { Figure } from '../zombies/figure';
import { LOOKS } from '../zombies/horde';
import type { Mood } from '../zombies/mind';

export function showPeople(query: URLSearchParams): void {
  const moods = (query.get('people') || 'idle').split(',');
  const zoom = Number(query.get('zoom') ?? 1);
  const looks = query.get('looks')?.split(',').map(Number) ?? Array.from({ length: LOOKS }, (_, i) => i);
  const size = innerWidth / looks.length;
  const tall = zoom > 2 ? size : size * 1.55;
  const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.setPixelRatio(devicePixelRatio);
  renderer.setSize(innerWidth, tall * moods.length);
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
  const times: Partial<Record<Mood, number>> = { windup: 0.2, recover: 1.16, stagger: 0.9, thump: 0.05, down: 99 };
  let triangles = 0;
  moods.forEach((words, row) => {
    const [name, pace] = words.split(':') as [Mood, string | undefined];
    looks.forEach((look, col) => {
      const figure = new Figure(look);
      const walking = pace ? Number(pace) : { amble: 0.42, seek: 0.78, chase: 1.04 }[name as string] ?? 0;
      for (let i = 0; i < 60; i++) figure.step(1 / 30, look * 3 + i / 30, name, times[name] ?? 1, walking, name === 'thump');
      figure.root.rotation.y = Number(query.get('turn') ?? 0.45);
      scene.add(figure.root);
      triangles = renderer.info.render.triangles;
      figure.root.updateMatrixWorld(true);
      const head = figure.root.getObjectByName('head')!.localToWorld(new Vector3(0, 0.09, 0.03));
      const at = zoom > 2 ? head : new Vector3(0, name === 'down' ? 0.3 : 0.86, name === 'down' ? -0.5 : 0);
      camera.position.set(at.x, at.y + (zoom > 2 ? 0 : name === 'down' ? 2.2 : 0.35), at.z + 4.1 / zoom);
      camera.lookAt(at);
      renderer.setViewport(col * size, (moods.length - 1 - row) * tall, size, tall);
      renderer.setScissor(col * size, (moods.length - 1 - row) * tall, size, tall);
      renderer.setScissorTest(true);
      renderer.render(scene, camera);
      triangles = renderer.info.render.triangles;
      scene.remove(figure.root);
    });
  });
  Object.assign(window, { triangles });
  document.title = 'ready';
}
