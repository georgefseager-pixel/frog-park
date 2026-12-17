import { type ARSession, detectMode, type ModeDetection } from './ar/ARSession';
import { CameraGyroSession } from './ar/CameraGyroSession';
import { MockSession } from './ar/MockSession';
import { WebXRSession } from './ar/WebXRSession';
import { PetBrain } from './brain/PetBrain';
import { STAGES_URL, TUNING } from './config/constants';
import { loadStages, type StageConfig } from './config/stages';
import { PetView } from './render/PetView';
import { SceneRenderer } from './render/SceneRenderer';
import { Overlay } from './ui/Overlay';

const MODE_LABELS = {
  webxr: 'Full AR (WebXR)',
  'camera-gyro': 'Camera + motion',
  mock: 'Desktop mock',
  none: 'No camera',
};

const view = new SceneRenderer(document.getElementById('stage')!);
const brain = new PetBrain(TUNING);
const overlay = new Overlay({ onBegin: begin, onMove: startPlacing, onExit: () => session?.end() });

let detection: ModeDetection = { mode: 'none', reason: 'starting' };
let stage: StageConfig;
let session: ARSession | null = null;
let pet: PetView | null = null;
/** placing: choosing a spot on the floor. live: the pet is out and about. */
let phase: 'placing' | 'live' = 'placing';
let tapped = false;
let smoothedDt = 1 / 60;
let diagTimer = 0;

init().catch((err: Error) => overlay.showNotHere(`Something went wrong: ${err.message}`));

async function init(): Promise<void> {
  const stages = await loadStages(STAGES_URL);
  // Until growth arrives (milestone 4), ?stage=2 or ?stage=<id> previews a stage.
  const wanted = new URLSearchParams(location.search).get('stage');
  stage = stages.find((s, i) => s.id === wanted || String(i + 1) === wanted) ?? stages[0];

  detection = await detectMode();
  showStartScreen();
}

function showStartScreen(): void {
  const detail = `${MODE_LABELS[detection.mode]}: ${detection.reason}`;
  if (detection.mode === 'none') overlay.showNotHere(detail);
  else overlay.showBegin(detail);
}

/** Runs from the "Tap to begin" button, so the browser allows the camera request. */
async function begin(): Promise<void> {
  overlay.setBusy(true);
  const s =
    detection.mode === 'webxr'
      ? new WebXRSession(view.renderer, overlay.root)
      : detection.mode === 'camera-gyro'
        ? new CameraGyroSession(document.getElementById('stage')!, view.camera)
        : new MockSession(view.renderer, view.scene, view.camera);
  try {
    await s.start();
  } catch (err) {
    overlay.showNotHere(`The camera could not start: ${(err as Error).message}`);
    return;
  }
  session = s;
  s.onTap(() => (tapped = true));
  s.onEnd(endSession);
  overlay.showSession();
  startPlacing();

  let last = performance.now();
  view.renderer.setAnimationLoop((now: number, xrFrame?: XRFrame) => {
    const dt = Math.min((now - last) / 1000, 1);
    last = now;
    frame(dt, xrFrame);
  });
}

function startPlacing(): void {
  phase = 'placing';
  tapped = false;
  session?.clearAnchor();
  pet?.dispose();
  pet = null;
  view.setSpawn(null);
  overlay.setMoveVisible(false);
}

function endSession(): void {
  view.renderer.setAnimationLoop(null);
  pet?.dispose();
  pet = null;
  session = null;
  view.showReticle(null);
  view.setSpawn(null);
  showStartScreen();
}

function frame(dt: number, xrFrame?: XRFrame): void {
  if (!session) return;
  const state = session.update(xrFrame);

  if (phase === 'placing') {
    view.showReticle(state.reticle);
    overlay.setHint(state.reticle ? 'Tap to put your pet here' : 'Point at the floor and move slowly');
    if (tapped && session.placeAtReticle()) {
      // Appear facing the person holding the phone.
      view.setSpawn(state.reticle);
      view.spawnRoot.updateMatrixWorld();
      const toCamera = view.spawnRoot.worldToLocal(state.cameraPosition.clone());
      brain.reset(Math.atan2(toCamera.x, toCamera.z));
      pet = new PetView(stage);
      pet.playSpawn();
      view.spawnRoot.add(pet.group);
      view.showReticle(null);
      overlay.setHint('');
      overlay.setMoveVisible(true);
      phase = 'live';
    }
  } else if (pet) {
    view.setSpawn(state.anchor);
    brain.update(dt);
    pet.update(brain, dt);
  }
  tapped = false;

  // Refresh the diagnostics a few times a second, with a steadier frame rate reading.
  smoothedDt += (dt - smoothedDt) * 0.1;
  diagTimer -= dt;
  if (diagTimer <= 0) {
    diagTimer = 0.25;
    showDiagnostics();
  }
  view.render();
}

function showDiagnostics(): void {
  if (!session) return;
  overlay.setDiagnostics({
    mode: MODE_LABELS[session.mode],
    ...session.diagnostics(),
    pet:
      phase === 'live'
        ? `${stage.displayName}, ${brain.state}, ${Math.hypot(brain.x, brain.z).toFixed(2)} m from spawn`
        : 'not placed',
    fps: String(Math.round(1 / smoothedDt)),
  });
}
