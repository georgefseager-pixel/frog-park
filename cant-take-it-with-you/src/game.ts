/** Phase 1: a room, a chest of drawers, and a backpack. */
import { MathUtils, type PerspectiveCamera, Quaternion, Raycaster, type Scene, Vector2, Vector3 } from 'three';
import type { ItemStore } from './items/store';
import { floorAt, walkTo, type Ground } from './player/walk';
import { Thumbs } from './player/thumbs';
import { frameFor, RUMMAGE_FOV, type Frame } from './rummage/frame';
import { Rummage } from './rummage/rummage';
import { buildChest, CHEST, SHUT_Z } from './scene/chest';
import { ROOM, SKY, type Room } from './scene/room';
import { BODY, CHEST_FILL, DRAWER, RENDER, TOUCH } from './tuning';

const find = <T extends HTMLElement>(id: string) => document.querySelector<T>(id)!;
const ease = (t: number) => MathUtils.smootherstep(t, 0, 1);

/** The chest stands against the left-hand wall, under the marks where the pictures were. */
const CHEST_AT = { x: -ROOM.width / 2 + 0.012, z: -0.72 };

/** Over a drawer the light comes from higher up, still from the window's side. */
const DRAWER_LIGHT = { strength: 12, spread: 0.52, near: 0.35, from: new Vector3(0.7, 1.55, 0.22) };

export class Game {
  readonly rummage: Rummage;
  readonly #chest = buildChest(CHEST_FILL.drawers);
  readonly #ground: Ground;
  readonly #thumbs = new Thumbs((x, y) => this.#tap(x, y));
  readonly #action = find('#action');
  readonly #close = find('#close');
  readonly #words = find('#words');
  #frame!: Frame;

  /** Feet, and which way the head is turned. */
  readonly #at = { x: 0.35, z: 1.75 };
  readonly #speed = { x: 0, z: 0 };
  #yaw = 0.62;
  #pitch = -0.2;
  #height = 0;
  #stride = 0;
  #bob = 0;

  /** 0 standing in the room, 1 looking down into a drawer. */
  #lean = 0;
  #searching = false;
  #offered: number | null = null;
  #ajar: number[] = this.#chest.drawers.map(() => 0);
  #lastMove = 0;

  constructor(
    readonly canvas: HTMLCanvasElement,
    readonly camera: PerspectiveCamera,
    scene: Scene,
    readonly room: Room,
    readonly store: ItemStore,
    seed: number,
  ) {
    const { group } = this.#chest;
    group.position.set(CHEST_AT.x, 0, CHEST_AT.z);
    group.rotation.y = Math.PI / 2;
    scene.add(group);
    this.#ground = {
      ...room.ground,
      blocks: [
        ...room.ground.blocks,
        {
          x0: CHEST_AT.x,
          x1: CHEST_AT.x + CHEST.depth + 0.03,
          z0: CHEST_AT.z - CHEST.width / 2,
          z1: CHEST_AT.z + CHEST.width / 2,
        },
      ],
    };
    group.updateMatrixWorld(true);
    this.rummage = new Rummage(store, this.#chest, seed, camera, (words) => this.#say(words));
    this.#frame = this.#measure();
    this.rummage.arrange(this.#frame);
    this.#listen();
  }

  resize(): void {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    if (!width || !height) return;
    this.#thumbs.clear();
    this.#frame = this.#measure();
    this.rummage.arrange(this.#frame);
  }

  /** Whether you're all the way into a drawer and can touch things. */
  get ready(): boolean {
    return this.#searching && this.#lean === 1;
  }

  step(dt: number): void {
    if (!this.#searching) this.#walk(dt);
    this.#leanTowards(this.#searching ? 1 : 0, dt);
    this.#offer(dt);
    this.#aimCamera();
    if (this.#lean > 0) {
      const moved = this.rummage.step(dt);
      if (moved || this.#lean < 1) this.#redrawShadows();
    }
  }

  /** Lets go of everything, as when a call comes in. Nothing is ever dropped by it. */
  interrupt(): void {
    this.#thumbs.clear();
    this.rummage.letGo();
  }

  open(drawer: number): void {
    if (this.#lean > 0) return;
    this.#searching = true;
    this.#thumbs.clear();
    this.#speed.x = this.#speed.z = 0;
    this.rummage.open(drawer);
    this.#close.hidden = false;
  }

  close(): void {
    this.rummage.letGo();
    this.#searching = false;
    this.#close.hidden = true;
    this.#say(null);
  }

  // Input -------------------------------------------------------------------------------

  #listen(): void {
    const { canvas } = this;
    canvas.addEventListener('pointerdown', (event) => {
      canvas.setPointerCapture(event.pointerId);
      if (!this.#searching) this.#thumbs.down(event.pointerId, event.clientX, event.clientY, canvas.clientWidth);
      else if (this.ready) this.rummage.down(event.pointerId, event.clientX, event.clientY);
    });
    canvas.addEventListener('pointermove', (event) => {
      if (!this.#searching) this.#thumbs.move(event.pointerId, event.clientX, event.clientY);
      else {
        const dt = Math.min((event.timeStamp - this.#lastMove) / 1000, 0.1);
        this.#lastMove = event.timeStamp;
        this.rummage.move(event.pointerId, event.clientX, event.clientY, dt);
      }
    });
    canvas.addEventListener('pointerup', (event) => {
      if (!this.#searching) this.#thumbs.up(event.pointerId);
      else this.rummage.up(event.pointerId);
    });
    canvas.addEventListener('pointercancel', () => this.interrupt());
    // Safari would otherwise treat a thumb near the edge as going back a page.
    canvas.addEventListener('touchstart', (event) => event.preventDefault(), { passive: false });
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
    document.addEventListener('visibilitychange', () => this.interrupt());
    window.addEventListener('blur', () => this.interrupt());
    this.#action.addEventListener('click', () => this.#offered !== null && this.open(this.#offered));
    this.#close.addEventListener('click', () => this.close());
  }

  /** Opens the drawer that was tapped, or the one just beside the tap. */
  #tap(x: number, y: number): void {
    const { clientWidth, clientHeight } = this.canvas;
    const ray = new Raycaster();
    const fronts = this.#chest.drawers.map((drawer) => drawer.front);
    for (const reach of [0, 14, 28]) {
      for (let i = 0; i < (reach ? 8 : 1); i++) {
        const px = x + Math.cos((i / 8) * Math.PI * 2) * reach;
        const py = y + Math.sin((i / 8) * Math.PI * 2) * reach;
        ray.setFromCamera(new Vector2((px / clientWidth) * 2 - 1, 1 - (py / clientHeight) * 2), this.camera);
        const [hit] = ray.intersectObjects(fronts, false);
        const drawer = hit ? fronts.indexOf(hit.object as (typeof fronts)[number]) : -1;
        if (drawer >= 0 && this.#withinReach()) return this.open(drawer);
      }
    }
  }

  // Moving ------------------------------------------------------------------------------

  #walk(dt: number): void {
    const turn = this.#thumbs.takeTurn();
    this.#yaw -= turn.x * TOUCH.lookRadiansPerPixel;
    this.#pitch = MathUtils.clamp(this.#pitch - turn.y * TOUCH.lookRadiansPerPixel, -1.35, 1.2);

    const { stick, running } = this.#thumbs;
    const pace = running ? BODY.runSpeed : BODY.walkSpeed;
    const sin = Math.sin(this.#yaw);
    const cos = Math.cos(this.#yaw);
    const wantX = (stick.x * cos - stick.y * sin) * pace;
    const wantZ = (-stick.x * sin - stick.y * cos) * pace;
    const share = 1 - Math.exp(-11 * dt);
    this.#speed.x += (wantX - this.#speed.x) * share;
    this.#speed.z += (wantZ - this.#speed.z) * share;

    const from = { ...this.#at };
    Object.assign(
      this.#at,
      walkTo(this.#ground, from.x + this.#speed.x * dt, from.z + this.#speed.z * dt, BODY.radius),
    );
    const gone = Math.hypot(this.#at.x - from.x, this.#at.z - from.z);
    const speed = dt > 0 ? gone / dt : 0;
    this.#stride += gone * (running ? 3.6 : 4.4);
    const bounce = Math.min(speed / BODY.walkSpeed, 1.7) * BODY.bobHeight;
    this.#bob += (bounce - this.#bob) * (1 - Math.exp(-8 * dt));
    const floor = floorAt(this.#ground, this.#at.x, this.#at.z);
    this.#height += (floor - this.#height) * (1 - Math.exp(-9 * dt));
  }

  #withinReach(): boolean {
    const { x, z } = this.#at;
    const front = CHEST_AT.x + CHEST.depth;
    const aside = Math.max(Math.abs(z - CHEST_AT.z) - CHEST.width / 2, 0);
    return x > front && Math.hypot(x - front, aside) < BODY.reach;
  }

  /** Works out which drawer you're looking at, and eases it out a finger's width. */
  #offer(dt: number): void {
    let offered: number | null = null;
    if (!this.#searching && this.#lean === 0 && this.#withinReach()) {
      const looking = this.camera.getWorldDirection(new Vector3());
      let nearest = 0.78;
      this.#chest.drawers.forEach(({ front }, i) => {
        const away = front.getWorldPosition(new Vector3()).sub(this.camera.position).angleTo(looking);
        if (away < nearest) {
          nearest = away;
          offered = i;
        }
      });
    }
    if (offered !== this.#offered) {
      this.#offered = offered;
      this.#action.hidden = offered === null;
      this.#action.textContent = 'Open';
    }
    if (this.#lean > 0) return;
    this.#chest.drawers.forEach(({ group }, i) => {
      const was = this.#ajar[i]!;
      const now = was + ((offered === i ? 1 : 0) - was) * (1 - Math.exp(-14 * dt));
      this.#ajar[i] = now;
      group.position.z = SHUT_Z + now * 0.014;
    });
  }

  // Looking -----------------------------------------------------------------------------

  #leanTowards(goal: 0 | 1, dt: number): void {
    if (this.#lean === goal) return;
    const step = dt / (goal ? DRAWER.openSeconds : DRAWER.closeSeconds);
    this.#lean = goal ? Math.min(1, this.#lean + step) : Math.max(0, this.#lean - step);
    this.rummage.slide(
      Math.max(ease(Math.min(1, this.#lean * 1.2)), goal ? 0.03 : 0),
      ease(MathUtils.clamp((this.#lean - 0.3) / 0.7, 0, 1)),
    );
    if (this.#lean === 0) {
      this.rummage.shut();
      this.#redrawShadows();
    }
  }

  #measure(): Frame {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    const safe = getComputedStyle(find('#safe'));
    const side = (name: 'Top' | 'Right' | 'Bottom' | 'Left') => parseFloat(safe[`padding${name}`]) || 0;
    const wide = width > height;
    return frameFor(width, height, {
      top: side('Top') + (wide ? 52 : 58),
      bottom: side('Bottom') + (wide ? 8 : 72),
      left: side('Left') + 6,
      right: side('Right') + 6,
    });
  }

  #aimCamera(): void {
    const { camera } = this;
    const { clientWidth: width, clientHeight: height } = this.canvas;
    camera.aspect = width / Math.max(height, 1);
    // Tall screens need a taller view, or the room turns into a slot.
    const tall = 1 - MathUtils.smoothstep(camera.aspect, 0.5, 1.5);
    let fov: number = MathUtils.lerp(RENDER.fovLandscape, RENDER.fovPortrait, tall);
    camera.position.set(
      this.#at.x,
      this.#height + BODY.eyeHeight + Math.sin(this.#stride * 2) * this.#bob,
      this.#at.z,
    );
    camera.rotation.set(this.#pitch, this.#yaw, Math.sin(this.#stride) * this.#bob * 0.12, 'YXZ');

    if (this.#lean > 0) {
      const t = ease(this.#lean);
      const frame = this.#frame;
      const { stage } = this.rummage;
      const over = stage.localToWorld(new Vector3(frame.x, DRAWER.height + frame.distance, frame.z));
      const down = stage
        .getWorldQuaternion(new Quaternion())
        .multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2));
      camera.position.lerp(over, t);
      camera.quaternion.slerp(down, t);
      fov = MathUtils.lerp(fov, RUMMAGE_FOV, t);
      this.#aimSky(t);
    }
    camera.fov = fov;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    // In portrait the view of a drawer is from higher than the ceiling.
    this.room.ceiling.visible = camera.position.y < ROOM.height - 0.06;
  }

  #aimSky(t: number): void {
    const { sky } = this.room;
    const { stage } = this.rummage;
    const { bagX, bagZ } = this.#frame;
    const middle = stage.localToWorld(new Vector3(bagX / 2, 0.05, bagZ / 2));
    const from = stage.localToWorld(DRAWER_LIGHT.from.clone().add(new Vector3(bagX / 2, 0, bagZ / 2)));
    sky.position.lerpVectors(SKY.from, from, t);
    sky.target.position.lerpVectors(SKY.to, middle, t);
    sky.target.updateMatrixWorld();
    sky.intensity = MathUtils.lerp(SKY.strength, DRAWER_LIGHT.strength, t);
    sky.angle = MathUtils.lerp(SKY.spread, DRAWER_LIGHT.spread, t);
    sky.shadow.camera.near = MathUtils.lerp(SKY.near, DRAWER_LIGHT.near, t);
    sky.shadow.camera.updateProjectionMatrix();
  }

  #redrawShadows(): void {
    if (this.#lean === 0) this.#aimSkyHome();
    this.room.sky.shadow.needsUpdate = true;
  }

  #aimSkyHome(): void {
    const { sky } = this.room;
    sky.position.copy(SKY.from);
    sky.target.position.copy(SKY.to);
    sky.target.updateMatrixWorld();
    sky.intensity = SKY.strength;
    sky.angle = SKY.spread;
    sky.shadow.camera.near = SKY.near;
    sky.shadow.camera.updateProjectionMatrix();
  }

  #say(words: { name: string; description: string } | null): void {
    this.#words.hidden = !words;
    if (!words) return;
    this.#words.querySelector('b')!.textContent = words.name;
    this.#words.querySelector('span')!.textContent = words.description;
  }

  /** For automated play. */
  get debug() {
    return { lean: this.#lean, offered: this.#offered, at: this.#at };
  }
}
