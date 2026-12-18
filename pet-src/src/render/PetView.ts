import {
  BoxGeometry,
  type BufferGeometry,
  CanvasTexture,
  CapsuleGeometry,
  ConeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
} from 'three';
import { type ClipName, resolveClip, type StageConfig } from '../config/stages';
import { occludable } from './Occlusion';

/** What the view needs to know about the pet each frame. */
export interface PetSnapshot {
  x: number;
  /** Height of the surface under its feet. */
  y: number;
  z: number;
  /** Extra height while hopping between surfaces. */
  lift: number;
  heading: number;
  clip: ClipName;
}

/**
 * Procedural stand-ins for animation clips. Each sets the body's lift (metres, as a
 * fraction of height) and squash (1 = normal) from a running time in seconds.
 * Clips not listed here fall back to idle, exactly as missing GLB clips will.
 */
type Motion = (t: number) => { lift: number; squash: number; eyes?: number };
const PLACEHOLDER_CLIPS: Partial<Record<ClipName, Motion>> = {
  idle: (t) => ({ lift: 0, squash: 1 + Math.sin(t * 2.4) * 0.04 }),
  walk: (t) => {
    const hop = Math.abs(Math.sin(t * 7));
    return { lift: hop * 0.25, squash: 0.9 + hop * 0.2 };
  },
  // Quick little dips toward the food.
  eat: (t) => ({ lift: 0, squash: 0.88 + Math.abs(Math.sin(t * 9)) * 0.14 }),
  // Big bouncy jumps.
  play: (t) => {
    const hop = Math.abs(Math.sin(t * 6));
    return { lift: hop * 0.7, squash: 0.85 + hop * 0.35 };
  },
  // Quick, light hops.
  happy: (t) => {
    const hop = Math.abs(Math.sin(t * 10));
    return { lift: hop * 0.4, squash: 0.92 + hop * 0.2 };
  },
  // Slumped, breathing slowly, eyes half shut.
  sad: (t) => ({ lift: 0, squash: 0.86 + Math.sin(t * 1.2) * 0.02, eyes: 0.5 }),
  // Flattened, slow deep breaths, eyes shut.
  sleep: (t) => ({ lift: 0, squash: 0.72 + Math.sin(t * 1.1) * 0.05, eyes: 0.12 }),
};
const AVAILABLE = Object.keys(PLACEHOLDER_CLIPS) as ClipName[];

/**
 * Draws the pet for one growth stage. For now this is a coloured shape built in code;
 * milestone 5 loads the GLB named in stages.json instead. Origin at the feet, facing +Z.
 */
export class PetView {
  readonly group = new Group();
  private readonly body = new Group();
  private readonly shadow: Mesh;
  /** Height in metres. */
  readonly height: number;
  private readonly eyes: Mesh[] = [];
  private time = 0;
  private sinceSpawn = 0;

  constructor(stage: StageConfig) {
    const { shape, color, height } = stage.placeholder;
    this.height = height * stage.scale;
    const h = this.height;

    const mesh = new Mesh(makeShape(shape, h), occludable(new MeshStandardMaterial({ color, roughness: 0.6 })));
    mesh.position.y = h / 2;
    this.body.add(mesh);

    // Two dots on the front, only so you can see which way it faces.
    const eyeMaterial = occludable(new MeshStandardMaterial({ color: '#222222', roughness: 0.3 }));
    for (const side of [-1, 1]) {
      const eye = new Mesh(new SphereGeometry(h * 0.06, 12, 8), eyeMaterial);
      const forward = shape === 'box' ? 0.36 : shape === 'cone' ? 0.3 : shape === 'capsule' ? 0.26 : 0.44;
      eye.position.set(side * h * 0.13, h * (shape === 'cone' ? 0.4 : 0.62), h * forward);
      this.body.add(eye);
      this.eyes.push(eye);
    }

    this.shadow = new Mesh(
      new PlaneGeometry(h * 1.5, h * 1.5).rotateX(-Math.PI / 2),
      occludable(new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false })),
    );
    this.shadow.position.y = 0.003; // just above the floor, to avoid flicker

    this.group.add(this.shadow, this.body);
  }

  /** Restarts the little pop-in shown when the pet appears. */
  playSpawn(): void {
    this.sinceSpawn = 0;
  }

  update(pet: PetSnapshot, dt: number): void {
    this.time += dt;
    this.sinceSpawn += dt;
    this.group.position.set(pet.x, pet.y + pet.lift, pet.z);
    this.group.rotation.y = pet.heading;

    const clip = resolveClip(pet.clip, AVAILABLE) ?? 'idle';
    const { lift, squash, eyes = 1 } = PLACEHOLDER_CLIPS[clip]!(this.time);
    for (const eye of this.eyes) eye.scale.y = eyes;

    // Pop in: grow from nothing with a small overshoot.
    const k = Math.min(this.sinceSpawn / 0.5, 1);
    const pop = k < 1 ? 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 : 1;

    // Squashing keeps the volume roughly the same: shorter means wider.
    const wide = 1 / Math.sqrt(squash);
    this.body.scale.set(wide * pop, squash * pop, wide * pop);
    this.body.position.y = lift * this.height;

    // The shadow shrinks and fades as the pet leaves the ground.
    const air = Math.min(1, lift + pet.lift * 4);
    const s = pop * (1 - air * 0.8);
    this.shadow.scale.set(s, 1, s);
    this.shadow.position.y = 0.003 - pet.lift; // stays on the surface while the pet is in the air
    (this.shadow.material as MeshBasicMaterial).opacity = 0.55 * (1 - air);
  }

  dispose(): void {
    this.group.traverse((o) => {
      if (o instanceof Mesh) {
        o.geometry.dispose();
        (o.material as MeshBasicMaterial).dispose();
      }
    });
    this.group.removeFromParent();
  }
}

function makeShape(shape: StageConfig['placeholder']['shape'], h: number): BufferGeometry {
  switch (shape) {
    case 'box':
      return new BoxGeometry(h * 0.7, h, h * 0.7);
    case 'cone':
      return new ConeGeometry(h * 0.4, h, 24);
    case 'capsule':
      return new CapsuleGeometry(h * 0.28, h * 0.44, 8, 20);
    default:
      return new SphereGeometry(h / 2, 28, 20);
  }
}

let cachedShadow: CanvasTexture | null = null;
/** A soft round blob, dark in the middle and fading to nothing. */
function shadowTexture(): CanvasTexture {
  if (cachedShadow) return cachedShadow;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(0,0,0,0.75)');
  gradient.addColorStop(0.5, 'rgba(0,0,0,0.35)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  cachedShadow = new CanvasTexture(canvas);
  return cachedShadow;
}
