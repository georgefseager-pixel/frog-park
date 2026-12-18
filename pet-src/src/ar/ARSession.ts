import type { Quaternion, Ray, Vector3 } from 'three';

/**
 * One interface for every way of seeing the pet.
 *  - webxr:       full AR, the pet stands on the real floor (Android Chrome).
 *  - camera-gyro: camera video with motion sensors, for phones without WebXR.
 *  - mock:        a pretend room for developing on a desktop.
 *  - none:        no camera available; the pet is not shown.
 */
export type ARMode = 'webxr' | 'camera-gyro' | 'mock' | 'none';

export interface Pose {
  position: Vector3;
  quaternion: Quaternion;
}

export interface ARFrameState {
  /** Where the user is aiming on the floor, or null if no floor is found there. */
  reticle: Pose | null;
  /** Where the pet's spawn point is right now, or null if it has not been placed. */
  anchor: Pose | null;
  /** The viewer's position in the same space. */
  cameraPosition: Vector3;
}

/** A picture of how far away the real world is, for hiding the pet behind things. */
export interface DepthFrame {
  width: number;
  height: number;
  /** One value per pixel, row by row. Multiply by rawValueToMeters for metres; 0 means unknown. */
  data: Uint16Array | Float32Array;
  rawValueToMeters: number;
  /** 4x4 matrix from a position in the view (0..1, origin top left) to a position in this picture. */
  viewToDepth: ArrayLike<number>;
  /** Size of the drawn view in pixels. */
  viewWidth: number;
  viewHeight: number;
  /** Distance to whatever is in the middle of the view, for the diagnostics. */
  centreMeters: number;
}

export interface ARSession {
  readonly mode: ARMode;
  /** Must be called from a tap, because browsers only grant camera access on a user gesture. */
  start(): Promise<void>;
  /** Call once per rendered frame. */
  update(xrFrame?: XRFrame): ARFrameState;
  /** Pins the spawn point to where the reticle is now. Call during a frame. Returns false if there is no reticle. */
  placeAtReticle(): boolean;
  /** Outlines (in world space) of the level, upward-facing surfaces found so far. Empty if unknown. */
  surfaces(): Vector3[][];
  /** This frame's depth picture, or null if the device gives none. Only valid during the frame. */
  depth(): DepthFrame | null;
  /** Forgets the spawn point. */
  clearAnchor(): void;
  /** The user tapped the world (not a button). The ray runs from the eye through the tapped point. */
  onTap(callback: (ray: Ray) => void): void;
  onEnd(callback: () => void): void;
  /** Short facts for the on-screen diagnostics panel. */
  diagnostics(): Record<string, string>;
  end(): void;
}

export interface ModeDetection {
  mode: ARMode;
  /** Why this mode was chosen, in plain words, for the diagnostics panel. */
  reason: string;
}

/** Chooses the best mode by testing what the browser can do, never by guessing the device. */
export async function detectMode(): Promise<ModeDetection> {
  if (new URLSearchParams(location.search).has('mock')) {
    return { mode: 'mock', reason: 'mock requested in the address' };
  }
  if (!window.isSecureContext) {
    return { mode: 'none', reason: 'page is not on HTTPS, so the camera is blocked' };
  }
  let xrNote = 'no WebXR';
  if (navigator.xr) {
    try {
      if (await navigator.xr.isSessionSupported('immersive-ar')) {
        return { mode: 'webxr', reason: 'WebXR immersive-ar is supported' };
      }
      xrNote = 'WebXR has no immersive-ar';
    } catch (err) {
      xrNote = `WebXR check failed: ${(err as Error).message}`;
    }
  }
  if (typeof navigator.mediaDevices?.getUserMedia === 'function') {
    return { mode: 'camera-gyro', reason: `${xrNote}, so using camera with motion sensors` };
  }
  return { mode: 'none', reason: `${xrNote} and no camera access` };
}
