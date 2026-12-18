import { Matrix4, Quaternion, Ray, Vector3, type WebGLRenderer } from 'three';
import type { ARFrameState, ARSession, DepthFrame, Pose } from './ARSession';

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
  private features = '';

  private surfaceList: Vector3[][] = [];
  private surfaceAge = 0;
  private depthFrame: DepthFrame | null = null;
  private depthEnabled = false;

  constructor(
    private readonly renderer: WebGLRenderer,
    private readonly overlayRoot: HTMLElement,
  ) {}

  async start(): Promise<void> {
    const session = await navigator.xr!.requestSession('immersive-ar', {
      requiredFeatures: ['hit-test'],
      // Everything optional is a bonus: the session still starts on phones without it.
      optionalFeatures: ['dom-overlay', 'anchors', 'plane-detection', 'depth-sensing', 'light-estimation'],
      domOverlay: { root: this.overlayRoot },
      depthSensing: { usagePreference: ['cpu-optimized'], dataFormatPreference: ['luminance-alpha', 'float32'] },
    });
    this.session = session;
    this.overlayType = session.domOverlayState?.type ?? 'not available';
    const granted = session.enabledFeatures ?? [];
    this.depthEnabled = granted.includes('depth-sensing') && session.depthUsage === 'cpu-optimized';
    this.features =
      ['plane-detection', 'depth-sensing', 'light-estimation', 'anchors']
        .filter((f) => granted.includes(f))
        .join(', ') || 'none of the extras';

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
      this.surfaceList = [];
      this.depthFrame = null;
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
      this.readDepth(xrFrame, viewer);
      this.readSurfaces(xrFrame, refSpace);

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

  /** Reads the phone's depth picture for this frame, if it offers one. */
  private readDepth(xrFrame: XRFrame, viewer: XRViewerPose | undefined): void {
    this.depthFrame = null;
    const view = viewer?.views[0];
    if (!this.depthEnabled || !view) return;
    try {
      const info = xrFrame.getDepthInformation?.(view);
      const viewport = this.session?.renderState.baseLayer?.getViewport(view);
      if (!info || !viewport) return;
      this.depthFrame = {
        width: info.width,
        height: info.height,
        data:
          this.session?.depthDataFormat === 'float32' ? new Float32Array(info.data) : new Uint16Array(info.data),
        rawValueToMeters: info.rawValueToMeters,
        viewToDepth: info.normDepthBufferFromNormView.matrix,
        viewWidth: viewport.width,
        viewHeight: viewport.height,
        centreMeters: info.getDepthInMeters(0.5, 0.5),
      };
    } catch {
      this.depthFrame = null; // depth is a bonus; never let it break the frame
    }
  }

  /** Collects the outlines of level surfaces (floor, table tops) the phone has found. */
  private readSurfaces(xrFrame: XRFrame, refSpace: XRReferenceSpace): void {
    if (this.surfaceAge++ % 6 !== 0) return; // a few times a second is plenty
    const planes = xrFrame.detectedPlanes;
    if (!planes) return;
    const list: Vector3[][] = [];
    const toWorld = new Matrix4();
    for (const plane of planes) {
      if (plane.orientation !== 'horizontal' || plane.polygon.length < 3) continue;
      const pose = xrFrame.getPose(plane.planeSpace, refSpace);
      if (!pose) continue;
      toWorld.fromArray(pose.transform.matrix);
      // Keep surfaces that face up (floors, table tops), not ones that face down (ceilings).
      if (toWorld.elements[5] < 0.9) continue;
      list.push(plane.polygon.map((p) => new Vector3(p.x, p.y, p.z).applyMatrix4(toWorld)));
    }
    this.surfaceList = list;
  }

  surfaces(): Vector3[][] {
    return this.surfaceList;
  }

  depth(): DepthFrame | null {
    return this.depthFrame;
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
      extras: this.features,
      surfaces: `${this.surfaceList.length} found`,
    };
  }

  end(): void {
    void this.session?.end();
  }
}
