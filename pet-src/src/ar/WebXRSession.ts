import { Quaternion, Ray, Vector3, type WebGLRenderer } from 'three';
import type { ARFrameState, ARSession, Pose } from './ARSession';

const UP = new Vector3(0, 1, 0);

function newPose(): Pose {
  return { position: new Vector3(), quaternion: new Quaternion() };
}

function copyTransform(target: Pose, t: XRRigidTransform): void {
  target.position.set(t.position.x, t.position.y, t.position.z);
  target.quaternion.set(t.orientation.x, t.orientation.y, t.orientation.z, t.orientation.w);
}

/** Full AR: WebXR immersive-ar with hit-testing against the real floor. */
export class WebXRSession implements ARSession {
  readonly mode = 'webxr' as const;

  private session: XRSession | null = null;
  private hitSource: XRHitTestSource | null = null;
  private lastHit: XRHitTestResult | null = null;
  private xrAnchor: XRAnchor | null = null;

  private readonly reticle = newPose();
  private hasReticle = false;
  /** The spawn pose. Kept up to date from the XR anchor when there is one. */
  private readonly spawn = newPose();
  private hasSpawn = false;
  private readonly cameraPosition = new Vector3();

  private tapCallback: (ray: Ray) => void = () => {};
  private endCallback = () => {};

  // For diagnostics
  private surface = 'searching';
  private anchorStatus = 'none';
  private tracking = 'starting';
  private overlayType = 'none';

  constructor(
    private readonly renderer: WebGLRenderer,
    private readonly overlayRoot: HTMLElement,
  ) {}

  async start(): Promise<void> {
    const session = await navigator.xr!.requestSession('immersive-ar', {
      requiredFeatures: ['hit-test'],
      optionalFeatures: ['dom-overlay', 'anchors'],
      domOverlay: { root: this.overlayRoot },
    });
    this.session = session;
    this.overlayType = session.domOverlayState?.type ?? 'not available';

    this.renderer.xr.enabled = true;
    this.renderer.xr.setReferenceSpaceType('local');
    await this.renderer.xr.setSession(session);

    const viewerSpace = await session.requestReferenceSpace('viewer');
    this.hitSource = (await session.requestHitTestSource?.({ space: viewerSpace })) ?? null;

    session.addEventListener('select', (event) => {
      // A screen tap arrives as a ray from the phone through the touched point.
      const refSpace = this.renderer.xr.getReferenceSpace();
      const pose = refSpace && event.frame.getPose(event.inputSource.targetRaySpace, refSpace);
      if (!pose) return;
      const aim = newPose();
      copyTransform(aim, pose.transform);
      this.tapCallback(new Ray(aim.position, new Vector3(0, 0, -1).applyQuaternion(aim.quaternion)));
    });
    session.addEventListener('end', () => {
      this.session = null;
      this.hitSource = null;
      this.lastHit = null;
      this.xrAnchor = null;
      this.hasSpawn = false;
      this.hasReticle = false;
      this.endCallback();
    });
  }

  update(xrFrame?: XRFrame): ARFrameState {
    const refSpace = this.renderer.xr.getReferenceSpace();
    this.hasReticle = false;
    this.lastHit = null;

    if (xrFrame && refSpace) {
      const viewer = xrFrame.getViewerPose(refSpace);
      if (viewer) {
        const p = viewer.transform.position;
        this.cameraPosition.set(p.x, p.y, p.z);
        this.tracking = viewer.emulatedPosition ? 'limited (move the phone slowly)' : 'ok';
      } else {
        this.tracking = 'lost';
      }

      if (this.hitSource) {
        this.surface = 'searching';
        for (const hit of xrFrame.getHitTestResults(this.hitSource)) {
          const pose = hit.getPose(refSpace);
          if (!pose) continue;
          copyTransform(this.reticle, pose.transform);
          // Only accept surfaces that face upward: floors and table tops, not walls.
          const normalY = UP.clone().applyQuaternion(this.reticle.quaternion).y;
          if (normalY < 0.9) {
            this.surface = 'wall or slope (ignored)';
            continue;
          }
          this.hasReticle = true;
          this.lastHit = hit;
          this.surface = 'detected';
          break;
        }
      } else {
        this.surface = 'hit-test not available';
      }

      // Follow the anchor as the phone refines its map of the room.
      if (this.xrAnchor) {
        if (xrFrame.trackedAnchors?.has(this.xrAnchor)) {
          const pose = xrFrame.getPose(this.xrAnchor.anchorSpace, refSpace);
          if (pose) {
            copyTransform(this.spawn, pose.transform);
            this.anchorStatus = 'tracked';
          } else {
            this.anchorStatus = 'paused (holding last position)';
          }
        } else {
          this.anchorStatus = 'lost (holding last position)';
        }
      }
    }

    return {
      reticle: this.hasReticle ? this.reticle : null,
      anchor: this.hasSpawn ? this.spawn : null,
      cameraPosition: this.cameraPosition,
    };
  }

  placeAtReticle(): boolean {
    if (!this.hasReticle) return false;
    this.clearAnchor();
    this.spawn.position.copy(this.reticle.position);
    this.spawn.quaternion.copy(this.reticle.quaternion);
    this.hasSpawn = true;

    // An anchor keeps the spot fixed even when the phone corrects its tracking.
    // Without one the spot is still fixed in the session's own coordinates.
    const hit = this.lastHit;
    if (hit?.createAnchor) {
      this.anchorStatus = 'creating';
      hit.createAnchor().then(
        (anchor) => {
          if (this.hasSpawn && !this.xrAnchor) this.xrAnchor = anchor;
          else anchor.delete();
        },
        (err: Error) => {
          this.anchorStatus = `not available (${err.message}); using fixed position`;
        },
      );
    } else {
      this.anchorStatus = 'not supported; using fixed position';
    }
    return true;
  }

  clearAnchor(): void {
    this.xrAnchor?.delete();
    this.xrAnchor = null;
    this.hasSpawn = false;
    this.anchorStatus = 'none';
  }

  onTap(callback: (ray: Ray) => void): void {
    this.tapCallback = callback;
  }

  onEnd(callback: () => void): void {
    this.endCallback = callback;
  }

  diagnostics(): Record<string, string> {
    return {
      floor: this.surface,
      tracking: this.tracking,
      anchor: this.anchorStatus,
      overlay: this.overlayType,
    };
  }

  end(): void {
    void this.session?.end();
  }
}
