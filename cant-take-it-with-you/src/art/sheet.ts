/** Lays out every item and variation from above. Run `npm run dev` and open art.html. */
import {
  ACESFilmicToneMapping,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import { CATALOGUE, TYPE_KEYS } from '../items/catalogue';
import { Look } from '../rummage/look';
import { Pile } from '../rummage/pile';
import { prepareReflections } from './build';

const query = new URLSearchParams(location.search);
const wanted = query.get('only')?.split(',');
const folded = query.has('folded');
const all = TYPE_KEYS.filter((type) => !wanted || wanted.includes(type)).flatMap((type) =>
  CATALOGUE[type].variations.map((_, variation) => ({ type, variation })),
);
const gap = Number(query.get('gap') ?? 0.2);
const cols = Number(query.get('cols') ?? 8);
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
key.position.set(1.4, 2, -0.7);
key.castShadow = true;
key.shadow.mapSize.setScalar(4096);
Object.assign(key.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2 });
scene.add(key);
const table = new Mesh(new PlaneGeometry(9, 9), new MeshStandardMaterial({ color: '#a08763', roughness: 0.9 }));
table.rotation.x = -Math.PI / 2;
table.receiveShadow = true;
scene.add(table);

all.forEach(({ type, variation }, i) => {
  const look = new Look(`${i}`, type, variation, i + 1);
  const { body } = look;
  const x = ((i % cols) - (cols - 1) / 2) * gap;
  const z = (Math.floor(i / cols) - (rows - 1) / 2) * gap;
  if (body.cloth) {
    const pile = new Pile(0.6, 0.6, 0.3);
    pile.add(body);
    pile.settleNow();
    if (folded) body.points!.set(body.cloth.folded);
    look.sync(null);
    look.object.position.set(x, 0, z);
  } else {
    look.sync(null);
    look.object.position.set(x, 0, z);
  }
  scene.add(look.object);
});

const camera = new OrthographicCamera((-cols * gap) / 2, (cols * gap) / 2, (rows * gap) / 2, (-rows * gap) / 2, 0.1, 5);
camera.position.set(0, 2, 0);
camera.rotation.x = -Math.PI / 2;
renderer.render(scene, camera);
document.title = 'ready';
