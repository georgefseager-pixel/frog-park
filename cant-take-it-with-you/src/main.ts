import { ACESFilmicToneMapping, Color, MathUtils, PCFShadowMap, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { buildRoom } from './scene/room';
import { makeStats } from './stats';
import { BODY, RENDER } from './tuning';

const canvas = document.querySelector<HTMLCanvasElement>('#view')!;

function tell(message: string) {
  const box = document.querySelector<HTMLElement>('#problem')!;
  box.textContent = message;
  box.hidden = false;
}

function start() {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = RENDER.exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  // Nothing in the room moves, so the sun's shadows are drawn once.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const scene = new Scene();
  scene.background = new Color('#d9cfb6');
  const room = buildRoom();
  scene.add(room.root);

  const camera = new PerspectiveCamera(RENDER.fovLandscape, 1, 0.05, 60);
  camera.position.set(-0.75, BODY.eyeHeight, 2.2);
  camera.rotation.order = 'YXZ';
  /** 0 on a wide screen, 1 on a tall one. */
  let tall = 0;

  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, RENDER.maxPixelRatio));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Tall screens need a taller view, or the room turns into a slot.
    tall = 1 - MathUtils.smoothstep(camera.aspect, 0.5, 1.5);
    camera.fov = MathUtils.lerp(RENDER.fovLandscape, RENDER.fovPortrait, tall);
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  canvas.addEventListener('webglcontextrestored', () => (renderer.shadowMap.needsUpdate = true));

  const stats = makeStats(
    () => `${canvas.width} x ${canvas.height}, ${renderer.info.render.calls} draws, ${renderer.info.render.triangles} triangles`,
  );

  renderer.setAnimationLoop((now: number) => {
    const seconds = now / 1000;
    // Someone standing still and looking about. Real looking arrives in Phase 1.
    // A tall screen sees less at once, so it starts nearer the mattress and turns further.
    camera.rotation.y = MathUtils.lerp(-0.2, -0.36, tall) + Math.sin(seconds * 0.16) * MathUtils.lerp(0.17, 0.26, tall);
    camera.rotation.x = -0.17 + Math.sin(seconds * 0.11) * 0.025;
    room.update(seconds);
    renderer.render(scene, camera);
    canvas.classList.add('ready');
    stats(now);
  });
}

try {
  start();
} catch (error) {
  console.error(error);
  tell('This phone or browser couldn’t start the 3D view.');
}
