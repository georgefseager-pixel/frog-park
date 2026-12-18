import {
  BoxGeometry,
  Color,
  GridHelper,
  Mesh,
  MeshStandardMaterial,
  Plane,
  type PerspectiveCamera,
  Quaternion,
  type Ray,
  Raycaster,
  type Scene,
  Vector2,
  Vector3,
  type WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { ARFrameState, ARSession, DepthFrame, Pose } from './ARSession';

/** A pretend low step, so surface behaviour can be tried on a desktop. */
const STEP = { x: 0.9, z: -0.3, halfWidth: 0.3, halfDepth: 0.25, height: 0.2 };
/** The pretend "scanned" floor is a square this far each way; beyond it nothing is known. */
const FLOOR_HALF = 1.2;
const FAKE_DEPTH = new URLSearchParams(location.search).has('fakedepth');

/**
 * A pretend room for developing without a phone: a grid floor, a camera you
 * drag with the mouse, and the mouse pointer standing in for "where the phone aims".
 */
export class MockSession implements ARSession {
  readonly mode = 'mock' as const;

  private readonly floor = new Plane(new Vector3(0, 1, 0), 0);
  private readonly raycaster = new Raycaster();
  private readonly pointer = new Vector2(0, -0.3);
  private readonly reticle: Pose = { position: new Vector3(), quaternion: new Quaternion() };
  private readonly spawn: Pose = { position: new Vector3(), quaternion: new Quaternion() };
  private hasReticle = false;
  private hasSpawn = false;

  private grid: GridHelper | null = null;
  private step: Mesh | null = null;
  private controls: OrbitControls | null = null;
  private readonly cleanup: Array<() => void> = [];
  private tapCallback: (ray: Ray) => void = () => {};
  private endCallback = () => {};

  constructor(
    private readonly renderer: WebGLRenderer,
    private readonly scene: Scene,
    private readonly camera: PerspectiveCamera,
  ) {}

  async start(): Promise<void> {
    const canvas = this.renderer.domElement;
    this.scene.background = new Color('#2b2f3a');
    this.grid = new GridHelper(8, 16, '#8892a6', '#4a5162');
    this.scene.add(this.grid);
    this.step = new Mesh(
      new BoxGeometry(STEP.halfWidth * 2, STEP.height, STEP.halfDepth * 2),
      new MeshStandardMaterial({ color: '#6b7388' }),
    );
    this.step.position.set(STEP.x, STEP.height / 2, STEP.z);
    this.scene.add(this.step);

    this.camera.position.set(0, 1.4, 2.6);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.set(0, 0.1, 0);
    this.controls.maxPolarAngle = Math.PI / 2 - 0.05;
    this.controls.update();

    // A press that does not move is a tap; a press that moves is a camera drag.
    let downX = 0;
    let downY = 0;
    const setPointer = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    };
    const onDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
      setPointer(e);
    };
    const onUp = (e: PointerEvent) => {
      setPointer(e);
      if (Math.hypot(e.clientX - downX, e.clientY - downY) < 6) {
        this.aim(); // make sure the reticle is where the tap landed
        this.tapCallback(this.raycaster.ray.clone());
      }
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', setPointer);
    canvas.addEventListener('pointerup', onUp);
    this.cleanup.push(() => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', setPointer);
      canvas.removeEventListener('pointerup', onUp);
    });
  }

  private aim(): void {
    this.camera.updateMatrixWorld();
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.ray.intersectPlane(this.floor, this.reticle.position);
    this.hasReticle = hit !== null && Math.max(Math.abs(hit.x), Math.abs(hit.z)) < FLOOR_HALF;
  }

  update(): ARFrameState {
    this.aim();
    return {
      reticle: this.hasReticle ? this.reticle : null,
      anchor: this.hasSpawn ? this.spawn : null,
      cameraPosition: this.camera.position,
    };
  }

  placeAtReticle(): boolean {
    if (!this.hasReticle) return false;
    this.spawn.position.copy(this.reticle.position);
    this.hasSpawn = true;
    return true;
  }

  surfaces(): Vector3[][] {
    const rect = (cx: number, cz: number, hw: number, hd: number, y: number) => [
      new Vector3(cx - hw, y, cz - hd),
      new Vector3(cx + hw, y, cz - hd),
      new Vector3(cx + hw, y, cz + hd),
      new Vector3(cx - hw, y, cz + hd),
    ];
    return [
      rect(0, 0, FLOOR_HALF, FLOOR_HALF, 0),
      rect(STEP.x, STEP.z, STEP.halfWidth, STEP.halfDepth, STEP.height),
    ];
  }

  /** With ?fakedepth, pretends something 1 m away fills the left half of the view, to try out hiding. */
  depth(): DepthFrame | null {
    if (!FAKE_DEPTH) return null;
    const width = 16;
    const height = 9;
    const data = new Float32Array(width * height);
    for (let i = 0; i < data.length; i++) data[i] = i % width < width / 2 ? 1 : 20;
    const size = this.renderer.getDrawingBufferSize(new Vector2());
    return {
      width,
      height,
      data,
      rawValueToMeters: 1,
      viewToDepth: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
      viewWidth: size.x,
      viewHeight: size.y,
      centreMeters: 20,
    };
  }

  clearAnchor(): void {
    this.hasSpawn = false;
  }

  onTap(callback: (ray: Ray) => void): void {
    this.tapCallback = callback;
  }

  onEnd(callback: () => void): void {
    this.endCallback = callback;
  }

  diagnostics(): Record<string, string> {
    return {
      floor: this.hasReticle ? 'detected (mock grid)' : 'pointer is off the floor',
      tracking: 'mock',
      anchor: this.hasSpawn ? 'fixed (mock)' : 'none',
      surfaces: '2 found (mock floor and step)',
    };
  }

  end(): void {
    this.cleanup.splice(0).forEach((fn) => fn());
    this.controls?.dispose();
    this.controls = null;
    if (this.grid) this.scene.remove(this.grid);
    this.grid = null;
    if (this.step) this.scene.remove(this.step);
    this.step = null;
    this.scene.background = null;
    this.hasSpawn = false;
    this.endCallback();
  }
}
