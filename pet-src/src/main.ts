import { Plane, type Ray, Sphere, Vector3 } from 'three';
import { type ARSession, detectMode, type ModeDetection } from './ar/ARSession';
import { CameraGyroSession } from './ar/CameraGyroSession';
import { MockSession } from './ar/MockSession';
import { WebXRSession } from './ar/WebXRSession';
import { leftToGrow, reachedStage } from './brain/growth';
import { NEED_NAMES } from './brain/needs';
import { SurfaceTerrain } from './brain/terrain';
import { PetBrain } from './brain/PetBrain';
import { STAGES_URL, TUNING } from './config/constants';
import { loadStages, type StageConfig } from './config/stages';
import { ItemView } from './render/ItemView';
import {
  isOcclusionEnabled,
  occlusionStatus,
  setOcclusionEnabled,
  toggleOcclusionFlip,
  updateOcclusion,
} from './render/Occlusion';
import { PetView } from './render/PetView';
import { SceneRenderer } from './render/SceneRenderer';
import { clearGame, loadGame, SAVE_VERSION, saveGame } from './storage/saveGame';
import { DebugPanel } from './ui/DebugPanel';
import { Overlay } from './ui/Overlay';

const MODE_LABELS = {
  webxr: 'Full AR (WebXR)',
  'camera-gyro': 'Camera + motion',
  mock: 'Desktop mock',
  none: 'No camera',
};

const view = new SceneRenderer(document.getElementById('stage')!);
const items = new ItemView(view.spawnRoot);
const brain = new PetBrain(TUNING);
/** The surfaces the phone has found, in the pet's own coordinates. */
const terrain = new SurfaceTerrain();
let terrainTimer = 0;
const overlay = new Overlay({
  onBegin: begin,
  onMove: startPlacing,
  onExit: () => session?.end(),
  onFeed: () => brain.feed(),
  onPlay: () => {
    // The button throws the toy to a random spot; tapping the floor chooses the spot.
    const distance = 0.4 + Math.random() * 0.6;
    const angle = Math.random() * Math.PI * 2;
    brain.play(Math.sin(angle) * distance, Math.cos(angle) * distance);
  },
  onPet: () => brain.pet(),
});

let detection: ModeDetection = { mode: 'none', reason: 'starting' };
let stages: StageConfig[] = [];
let stageIndex = 0;
let debug: DebugPanel | null = null;
let session: ARSession | null = null;
let pet: PetView | null = null;
/** placing: choosing a spot on the floor. live: the pet is out and about. */
let phase: 'placing' | 'live' = 'placing';
let pendingTap: Ray | null = null;
let smoothedDt = 1 / 60;
let diagTimer = 0;

// ---- Saved state ----
let bornAt = Date.now();
/** The last moment the pet was on screen. Time since then counts as "away". */
let lastSeenAt = Date.now();
let saveTimer = 0;
let saveStatus = 'new pet';
let awayNote = '';

init().catch((err: Error) => overlay.showNotHere(`Something went wrong: ${err.message}`));

async function init(): Promise<void> {
  stages = await loadStages(STAGES_URL);

  const saved = loadGame(localStorage);
  if (saved) {
    bornAt = saved.bornAt;
    lastSeenAt = saved.lastSeenAt;
    brain.needs = saved.needs;
    brain.carePoints = saved.carePoints;
    stageIndex = Math.max(0, stages.findIndex((st) => st.id === saved.stageId));
    saveStatus = 'loaded';
  }
  brain.behaviours = new Set(stages[stageIndex].behaviours);

  debug = new DebugPanel(
    stages.map((st) => st.displayName),
    {
      // Time warp: the pet gets older and its needs fall as if the game had been closed.
      onSkip: (hours) => {
        bornAt -= hours * 3600_000;
        brain.applyAway(hours * 3600);
        awayNote = `${formatDuration(hours * 3600)} (time warp)`;
        save();
      },
      onAddCare: (points) => {
        brain.carePoints += points;
        save();
      },
      // Makes the pet exactly old enough and cared-for enough to have just reached that stage.
      onSetStage: (index) => {
        bornAt = Date.now() - stages[index].minAgeHours * 3600_000;
        brain.carePoints = stages[index].carePointsRequired;
        setStage(index, false);
        save();
      },
      onReset: () => {
        clearGame(localStorage);
        bornAt = Date.now();
        brain.resetAll();
        setStage(0, false);
        awayNote = '';
        save();
      },
      onToggleOcclusion: () => {
        setOcclusionEnabled(!isOcclusionEnabled());
        return isOcclusionEnabled() ? 'Hiding: on' : 'Hiding: off';
      },
      onFlipDepth: () => (toggleOcclusionFlip() ? 'Depth: flipped' : 'Depth: normal'),
    },
  );

  // Save when the game is put away, and catch up when it comes back.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) save();
    else catchUp();
  });
  window.addEventListener('pagehide', save);

  detection = await detectMode();
  showStartScreen();
}

const ageHours = () => (Date.now() - bornAt) / 3600_000;

/** Switches to a growth stage, swapping the pet's look if it is out. */
function setStage(index: number, celebrate: boolean): void {
  stageIndex = index;
  brain.behaviours = new Set(stages[index].behaviours);
  if (pet) {
    pet.dispose();
    pet = new PetView(stages[index]);
    pet.playSpawn();
    view.spawnRoot.add(pet.group);
  }
  if (celebrate) {
    brain.celebrate(2.5);
    overlay.flashHint('Your pet has grown!', 5);
  }
}

/** Applies the gentle "away" decay for the time since the pet was last on screen. */
function catchUp(): void {
  const now = Date.now();
  const seconds = (now - lastSeenAt) / 1000;
  if (seconds >= TUNING.awayMinSeconds) {
    brain.applyAway(seconds);
    awayNote = `${formatDuration(seconds)} (applied)`;
  }
  lastSeenAt = now;
}

function save(): void {
  // Only move "last seen" forward while the pet is actually out.
  if (session && phase === 'live') lastSeenAt = Date.now();
  const ok = saveGame(localStorage, {
    version: SAVE_VERSION,
    bornAt,
    lastSeenAt,
    needs: brain.needs,
    carePoints: brain.carePoints,
    stageId: stages[stageIndex]?.id ?? null,
  });
  saveStatus = ok ? `saved ${new Date().toLocaleTimeString()}` : 'FAILED (storage blocked?)';
}

function formatDuration(seconds: number): string {
  if (seconds < 90) return `${Math.round(seconds)} s`;
  if (seconds < 5400) return `${Math.round(seconds / 60)} min`;
  if (seconds < 172800) return `${(seconds / 3600).toFixed(1)} h`;
  return `${(seconds / 86400).toFixed(1)} days`;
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
  s.onTap((ray) => (pendingTap = ray));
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
  if (phase === 'live') save();
  phase = 'placing';
  pendingTap = null;
  session?.clearAnchor();
  pet?.dispose();
  pet = null;
  view.setSpawn(null);
  overlay.setPetOut(false);
}

function endSession(): void {
  save();
  view.renderer.setAnimationLoop(null);
  pet?.dispose();
  pet = null;
  session = null;
  phase = 'placing';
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
    if (pendingTap && session.placeAtReticle()) {
      // Appear facing the person holding the phone.
      view.setSpawn(state.reticle);
      view.spawnRoot.updateMatrixWorld();
      const toCamera = view.spawnRoot.worldToLocal(state.cameraPosition.clone());
      brain.reset(Math.atan2(toCamera.x, toCamera.z));
      catchUp(); // everything since it was last on screen counts as time away
      pet = new PetView(stages[stageIndex]);
      pet.playSpawn();
      view.spawnRoot.add(pet.group);
      view.showReticle(null);
      overlay.flashHint('Tap the floor to throw a toy. Touch your pet to stroke it.', 6);
      overlay.setPetOut(true);
      phase = 'live';
    }
  } else if (pet) {
    view.setSpawn(state.anchor);
    updateTerrain(dt);
    if (pendingTap) handleTap(pendingTap, pet);
    brain.update(dt);
    // Grow when both the age and the care points for the next stage are reached.
    const grown = reachedStage(stageIndex, ageHours(), brain.carePoints, stages);
    if (grown !== stageIndex) {
      setStage(grown, true);
      save();
    }
    pet!.update(brain, dt);
    items.update(brain.item, dt);
    overlay.setNeeds(brain.needs, TUNING.sulkyBelow);

    lastSeenAt = Date.now();
    saveTimer += dt;
    if (saveTimer >= TUNING.saveEverySeconds) {
      saveTimer = 0;
      save();
    }
  }
  pendingTap = null;
  updateOcclusion(session.depth());

  // Refresh the diagnostics a few times a second, with a steadier frame rate reading.
  smoothedDt += (dt - smoothedDt) * 0.1;
  diagTimer -= dt;
  if (diagTimer <= 0) {
    diagTimer = 0.25;
    showDiagnostics();
  }
  view.render();
}

/** Refreshes what the pet knows about surfaces, a few times a second. */
function updateTerrain(dt: number): void {
  terrainTimer -= dt;
  if (terrainTimer > 0 || !session) return;
  terrainTimer = 0.2;
  // Convert each outline from world space into the pet's coordinates (spawn point at the origin).
  view.spawnRoot.updateMatrixWorld();
  const toLocal = view.spawnRoot.matrixWorld.clone().invert();
  terrain.surfaces = session.surfaces().map((outline) => {
    const points = outline.map((p) => p.clone().applyMatrix4(toLocal));
    return { y: points.reduce((sum, p) => sum + p.y, 0) / points.length, polygon: points };
  });
  brain.terrain = terrain.surfaces.length > 0 ? terrain : null;
}

/** A tap on the pet strokes it; a tap on the floor drops a toy there. */
function handleTap(worldRay: Ray, petView: PetView): void {
  // Work in the spawn point's own coordinates.
  view.spawnRoot.updateMatrixWorld();
  const ray = worldRay.clone().applyMatrix4(view.spawnRoot.matrixWorld.clone().invert());

  // A generous target, because the pet is small and fingers are not.
  const centre = new Vector3(brain.x, brain.y + petView.height / 2, brain.z);
  if (ray.intersectsSphere(new Sphere(centre, Math.max(petView.height * 0.9, 0.12)))) {
    brain.pet();
    return;
  }
  // The toy lands on whichever known surface was tapped, else on the level the pet is standing on.
  const point =
    terrain.raycast(ray.origin, ray.direction) ??
    ray.intersectPlane(new Plane(new Vector3(0, 1, 0), -brain.y), new Vector3());
  if (point) brain.play(point.x, point.z, point.y);
}

function showDiagnostics(): void {
  if (!session) return;
  const left = leftToGrow(stageIndex, ageHours(), brain.carePoints, stages);
  const growth = left
    ? `needs ${formatDuration(left.hours * 3600)} more age and ${Math.ceil(left.carePoints)} more care`
    : 'final stage';
  debug?.setInfo(
    `stage ${stageIndex + 1} of ${stages.length}: ${stages[stageIndex].displayName}\n` +
      `age ${formatDuration(ageHours() * 3600)}, care ${Math.floor(brain.carePoints)}\n` +
      `next: ${growth}\n` +
      NEED_NAMES.map((n) => `${n} ${Math.round(brain.needs[n])}`).join('  '),
  );
  overlay.setDiagnostics({
    mode: MODE_LABELS[session.mode],
    ...session.diagnostics(),
    pet:
      phase === 'live'
        ? `${stages[stageIndex].displayName}, ${brain.state}, ${Math.hypot(brain.x, brain.z).toFixed(2)} m from spawn`
        : 'not placed',
    standing: brain.terrain
      ? `height ${brain.y.toFixed(2)} m, ${terrain.heightAt(brain.x, brain.z, brain.y + TUNING.stepHeight) === null ? 'unknown ground' : 'known surface'}`
      : 'flat floor assumed',
    hiding: occlusionStatus(),
    light: view.lightStatus,
    mood: brain.mood,
    needs: NEED_NAMES.map((n) => `${n.slice(0, 3)} ${Math.round(brain.needs[n])}`).join('  '),
    care: `${Math.floor(brain.carePoints)} points`,
    age: formatDuration(ageHours() * 3600),
    next: growth,
    away: awayNote || 'none this visit',
    save: saveStatus,
    fps: String(Math.round(1 / smoothedDt)),
  });
}
