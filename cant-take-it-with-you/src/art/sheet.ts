/**
 * Lays out every item and variation. Run `npm run dev` and open art.html.
 * `people=idle,chase` shows the zombies instead, and `travel=right` a picture for the drive. `only=jumper,sock`, `kind=furniture`, `cols=6`, `folded`, `torn`, `stand` for how they look in a room, `open` for furniture, and `state=1,4;2,4` for what's in it or whether it's on.
 */
import {
  type BufferGeometry,
  ACESFilmicToneMapping,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  WebGLRenderer,
} from 'three';
import { TYPE_KEYS, typeOf } from '../items/catalogue';
import { Look } from '../rummage/look';
import { Pile } from '../rummage/pile';
import { prepareReflections } from './build';
import { swing, UNITS } from '../scene/units';
import { showPeople } from './people';
import { showTravel } from './travel';
import { hangingPose, restingPose, solidOf } from './shapes';
import { restsOf } from '../items/catalogue';

const query = new URLSearchParams(location.search);
if (query.has('travel')) showTravel(query.get('travel')!);
else if (query.has('people')) showPeople(query);
else showItems();

function showItems(): void {
  const wanted = query.get('only')?.split(',');
  const kind = query.get('kind');
  const folded = query.has('folded');
  const stand = query.has('stand');
  // What it's doing: `state=1,0,2`.
  const states = query.get('state')?.split(';').map((each) => each.split(',').map(Number)) ?? [[]];
  const all = TYPE_KEYS.filter((type) => (wanted ? wanted.includes(type) : !kind || typeOf(type).kind === kind)).flatMap((type) =>
    typeOf(type).variations.flatMap((_, variation) => states.map((state) => ({ type, variation, state }))),
  );
  const gap = Number(query.get('gap') ?? 0.2);
  const cols = Math.min(Number(query.get('cols') ?? 8), all.length);
  const rows = Math.ceil(all.length / cols);

  const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.setPixelRatio(devicePixelRatio);
  renderer.setSize(innerWidth, (innerWidth * rows) / cols);
  document.body.append(renderer.domElement);
  prepareReflections(renderer);

  const scene = new Scene();
  scene.add(new HemisphereLight('#c9ced0', '#978774', 1.6));
  const key = new DirectionalLight('#f3ead8', 3.2);
  key.position.set(1.4, 2, stand ? 1.6 : -0.7);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(4096);
  Object.assign(key.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2 });
  scene.add(key);
  const table = new Mesh(new PlaneGeometry(9, 9), new MeshStandardMaterial({ color: '#a08763', roughness: 0.9 }));
  table.rotation.x = -Math.PI / 2;
  table.receiveShadow = true;

  const drawn = all.map(({ type, variation }, i) => {
    const look = new Look(`${i}`, type, variation, [], query.has('torn'));
    const { body } = look;
    if (body.cloth) {
      const pile = new Pile(0.6, 0.6, 0.3);
      pile.add(body);
      pile.settleNow();
      if (folded) body.points!.set(body.cloth.folded);
    }
    look.sync(null);
    return look.object;
  });

  if (stand) {
    // Each on its own, filling its square, three-quarters on.
    renderer.autoClear = false;
    const rest = Number(query.get('rest') ?? 0);
    const turned = Number(query.get('turn') ?? 0.5);
    scene.background = null;
    renderer.setClearColor('#8f897b');
    renderer.clear();
    const size = innerWidth / cols;
    scene.add(table);
    all.forEach(({ type, variation, state }, i) => {
      const hung = query.has('wall') ? hangingPose(type, variation) : null;
      const posed = hung ?? restingPose(type, variation, rest);
      const { meshes, rough } = solidOf(type, variation, (hung && typeOf(type).hung) || restsOf(type)[rest % restsOf(type).length]!.model, state);
      const holder = new Group();
      const inner = new Group();
      const shapes = query.has('rough') ? rough() : meshes.map(({ geometry }) => geometry);
      meshes.forEach(({ material }, k) => {
        const mesh = new Mesh(shapes[k], material);
        mesh.castShadow = mesh.receiveShadow = true;
        inner.add(mesh);
      });
      if (query.has('open') && UNITS[typeOf(type).model]) {
        const unit = UNITS[typeOf(type).model]!(typeOf(type).variations[variation]!.look);
        swing(unit, 1, []);
        unit.bays[Math.floor(unit.bays.length / 2)]!.group.position.z += unit.bays[0]!.travel * 0.6;
        inner.clear();
        inner.add(unit.group);
        unit.group.applyMatrix4(solidOf(type, variation).fit);
      }
      inner.quaternion.copy(posed.turn);
      inner.position.copy(posed.offset);
      holder.add(inner);
      holder.rotation.y = turned;
      const big = Math.max(posed.high.x - posed.low.x, posed.high.y - posed.low.y, posed.high.z - posed.low.z);
      holder.scale.setScalar(1 / big);
      if (hung) holder.position.y = 0.5;
      scene.add(holder);
      const middle = (posed.high.y - posed.low.y) / big / 2;
      const camera = new OrthographicCamera(-0.68, 0.68, 0.68, -0.68, 0.1, 9);
      camera.position.set(0, middle + 1.3, 3.4);
      camera.lookAt(0, hung ? 0.5 : middle, 0);
      renderer.setViewport((i % cols) * size, (rows - 1 - Math.floor(i / cols)) * size, size, size);
      renderer.setScissor((i % cols) * size, (rows - 1 - Math.floor(i / cols)) * size, size, size);
      renderer.setScissorTest(true);
      renderer.render(scene, camera);
      scene.remove(holder);
    });
  } else {
    drawn.forEach((object, i) => {
      object.position.set(((i % cols) - (cols - 1) / 2) * gap, 0, (Math.floor(i / cols) - (rows - 1) / 2) * gap);
      scene.add(object);
    });
    scene.add(table);
    const camera = new OrthographicCamera((-cols * gap) / 2, (cols * gap) / 2, (rows * gap) / 2, (-rows * gap) / 2, 0.1, 5);
    camera.position.set(0, 2, 0);
    camera.rotation.x = -Math.PI / 2;
    renderer.render(scene, camera);
  }
  const triangles = all.map(({ type, variation, state }) => {
    const count = (list: readonly BufferGeometry[]) => list.reduce((sum, g) => sum + (g.index ?? g.getAttribute('position')).count / 3, 0);
    if (typeOf(type).cloth) return `${type}: cloth`;
    const solid = solidOf(type, variation, undefined, state);
    return `${solid.key}: ${solid.meshes.length} parts, ${count(solid.meshes.map((m) => m.geometry))} near, ${count(solid.rough())} far`;
  });
  Object.assign(window, { triangles });
  document.title = 'ready';
}
