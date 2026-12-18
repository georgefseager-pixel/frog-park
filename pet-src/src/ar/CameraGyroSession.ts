import { Euler, MathUtils, type PerspectiveCamera, Plane, Quaternion, Ray, Raycaster, Vector2, Vector3 } from 'three';
import { TUNING } from '../config/constants';
import type { ARFrameState, ARSession, Pose } from './ARSession';

/** iOS asks for motion access through this extra method. */
type OrientationPermission = { requestPermission?: () => Promise<'granted' | 'denied'> };

const Z_AXIS = new Vector3(0, 0, 1);
/** Turns the sensor's "phone lying flat" frame into a camera looking out of the back of the phone. */
const LOOK_OUT_OF_BACK = new Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));

/**
 * Fallback for phones without WebXR (for example iPhones): the live camera picture
 * sits behind a see-through 3D scene, and the phone's motion sensors turn the 3D camera.
 * The phone's position is not tracked: it is assumed to be held at a fixed height over
 * one spot, so the pet drifts if you walk about. That is expected in this mode.
 */
export class CameraGyroSession implements ARSession {
  readonly mode = 'camera-gyro' as const;

  private video: HTMLVideoElement | null = null;
  private stream: MediaStream | null = null;
  private readonly cleanup: Array<() => void> = [];

  private readonly floor = new Plane(new Vector3(0, 1, 0), 0);
  private readonly ray = new Ray();
  private readonly reticle: Pose = { position: new Vector3(), quaternion: new Quaternion() };
  private readonly spawn: Pose = { position: new Vector3(), quaternion: new Quaternion() };
  private hasReticle = false;
  private hasSpawn = false;

  private readonly target = new Quaternion();
  private readonly euler = new Euler();
  private readonly screenTwist = new Quaternion();
  private motionEvents = 0;
  private motionStatus = 'waiting for data';
  private cameraStatus = 'starting';

  private tapCallback: (ray: Ray) => void = () => {};
  private readonly raycaster = new Raycaster();
  private endCallback = () => {};

  constructor(
    private readonly container: HTMLElement,
    private readonly camera: PerspectiveCamera,
  ) {}

  async start(): Promise<void> {
    // Motion permission first: iOS only allows this request directly inside a tap.
    const permission = (window.DeviceOrientationEvent as unknown as OrientationPermission | undefined)
      ?.requestPermission;
    if (typeof permission === 'function') {
      try {
        const answer = await permission.call(window.DeviceOrientationEvent);
        if (answer !== 'granted') this.motionStatus = 'permission denied (view is fixed)';
      } catch (err) {
        this.motionStatus = `permission failed: ${(err as Error).message}`;
      }
    }

    // The back camera. If this is refused, start() fails and the "not here" screen shows.
    this.stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false,
    });
    const video = document.createElement('video');
    video.playsInline = true; // without this, iOS opens the video full screen
    video.muted = true;
    video.autoplay = true;
    video.srcObject = this.stream;
    this.container.prepend(video); // behind the 3D canvas
    this.video = video;
    await video.play();
    const settings = this.stream.getVideoTracks()[0]?.getSettings();
    this.cameraStatus = settings?.width ? `on (${settings.width}x${settings.height})` : 'on';

    // Until motion data arrives, look forward and down at the floor.
    this.camera.fov = TUNING.fallbackFov;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(0, TUNING.fallbackCameraHeight, 0);
    this.target.setFromEuler(new Euler(MathUtils.degToRad(-35), 0, 0));
    this.camera.quaternion.copy(this.target);

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha === null || e.beta === null || e.gamma === null) return;
      this.motionEvents++;
      this.motionStatus = 'ok';
      const screenAngle = screen.orientation?.angle ?? (window as { orientation?: number }).orientation ?? 0;
      // Standard conversion from the sensor's three angles to a camera rotation.
      this.euler.set(
        MathUtils.degToRad(e.beta),
        MathUtils.degToRad(e.alpha),
        -MathUtils.degToRad(e.gamma),
        'YXZ',
      );
      this.target
        .setFromEuler(this.euler)
        .multiply(LOOK_OUT_OF_BACK)
        .multiply(this.screenTwist.setFromAxisAngle(Z_AXIS, -MathUtils.degToRad(screenAngle)));
    };
    window.addEventListener('deviceorientation', onOrientation);

    // A touch that does not move is a tap on the world.
    let downX = 0;
    let downY = 0;
    const onDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) >= 10) return;
      const r = canvas.getBoundingClientRect();
      const point = new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.camera.updateMatrixWorld();
      this.raycaster.setFromCamera(point, this.camera);
      this.tapCallback(this.raycaster.ray.clone());
    };
    const canvas = this.container.querySelector('canvas')!;
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerup', onUp);

    const track = this.stream.getVideoTracks()[0];
    const onTrackEnded = () => this.end();
    track?.addEventListener('ended', onTrackEnded);

    this.cleanup.push(() => {
      window.removeEventListener('deviceorientation', onOrientation);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      track?.removeEventListener('ended', onTrackEnded);
    });
  }

  update(): ARFrameState {
    // Ease toward the sensor reading, to take the jitter out.
    this.camera.quaternion.slerp(this.target, 0.35);
    this.camera.updateMatrixWorld();

    // The reticle is where the middle of the screen meets the assumed floor.
    this.ray.origin.copy(this.camera.position);
    this.ray.direction.set(0, 0, -1).applyQuaternion(this.camera.quaternion);
    const hit = this.ray.intersectPlane(this.floor, this.reticle.position);
    this.hasReticle =
      hit !== null && Math.hypot(hit.x, hit.z) <= TUNING.fallbackMaxPlaceDistance;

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
    return []; // this mode cannot see surfaces
  }

  depth(): null {
    return null;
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
      camera: this.cameraStatus,
      motion: this.motionEvents > 0 ? `ok (${this.motionEvents} readings)` : this.motionStatus,
      floor: this.hasReticle ? 'assumed (aim point is on it)' : 'aim lower, nearer your feet',
      anchor: this.hasSpawn ? 'fixed to motion sensors (may drift)' : 'none',
    };
  }

  end(): void {
    if (!this.stream) return;
    this.cleanup.splice(0).forEach((fn) => fn());
    this.stream.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.video?.remove();
    this.video = null;
    this.hasSpawn = false;
    this.endCallback();
  }
}
