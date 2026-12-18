import {
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  RingGeometry,
  Scene,
  WebGLRenderer,
} from 'three';
import { XREstimatedLight } from 'three/addons/webxr/XREstimatedLight.js';
import type { Pose } from '../ar/ARSession';

/** The three.js scene: renderer, camera, lights, the floor reticle and the pet's spawn-point group. */
export class SceneRenderer {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(60, 1, 0.01, 30);
  /** Everything that lives at the pet's spawn point goes in here. It follows the AR anchor. */
  readonly spawnRoot = new Group();
  private readonly reticle: Mesh;
  /** Whether the lighting currently comes from the phone's reading of the room. */
  lightStatus = 'default';

  constructor(container: HTMLElement) {
    // alpha: the camera picture shows through wherever nothing is drawn.
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);

    // Soft light from above. Matching the real room's light is a later polish step.
    const sky = new HemisphereLight('#ffffff', '#8a8378', 2.2);
    const sun = new DirectionalLight('#ffffff', 1.4);
    sun.position.set(0.5, 2, 1);
    this.scene.add(sky, sun);

    // In full AR, phones that can measure the room's light replace the default lights,
    // so the pet is bright by a window and dim in the evening.
    const roomLight = new XREstimatedLight(this.renderer, false);
    roomLight.addEventListener('estimationstart', () => {
      this.scene.add(roomLight);
      this.scene.remove(sky, sun);
      this.lightStatus = 'matched to the room';
    });
    roomLight.addEventListener('estimationend', () => {
      this.scene.remove(roomLight);
      this.scene.add(sky, sun);
      this.lightStatus = 'default';
    });

    const ring = new RingGeometry(0.07, 0.09, 40);
    ring.rotateX(-Math.PI / 2); // lie flat on the floor
    this.reticle = new Mesh(ring, new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 }));
    this.reticle.visible = false;
    this.scene.add(this.reticle);

    this.spawnRoot.visible = false;
    this.scene.add(this.spawnRoot);

    const resize = () => {
      if (this.renderer.xr.isPresenting) return; // WebXR sizes the view itself
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', resize);
    resize();
  }

  showReticle(pose: Pose | null): void {
    this.reticle.visible = pose !== null;
    if (pose) {
      this.reticle.position.copy(pose.position);
      this.reticle.quaternion.copy(pose.quaternion);
    }
  }

  setSpawn(pose: Pose | null): void {
    this.spawnRoot.visible = pose !== null;
    if (pose) {
      this.spawnRoot.position.copy(pose.position);
      this.spawnRoot.quaternion.copy(pose.quaternion);
    }
  }

  render(): void {
    this.renderer.render(this.scene, this.camera);
  }
}
