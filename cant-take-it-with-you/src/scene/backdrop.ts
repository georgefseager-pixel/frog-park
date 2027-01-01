/**
 * A still picture of the room, to go behind an open drawer. Looking down from above the walls you'd otherwise have the whole
 * house to draw, and its shadows, at every frame, just to move a sock.
 */
import { FramebufferTexture, Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, type WebGLRenderer } from 'three';

export class Backdrop {
  #texture: FramebufferTexture | null = null;
  readonly #size = new Vector2();
  readonly #scene = new Scene();
  readonly #camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  // What's on the screen has been through everything already, so it goes back just as it was.
  readonly #material = new ShaderMaterial({
    uniforms: { map: { value: null } },
    vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D map; varying vec2 at; void main() { gl_FragColor = vec4(texture2D(map, at).rgb, 1.0); }',
    depthTest: false,
    depthWrite: false,
  });

  constructor() {
    const sheet = new Mesh(new PlaneGeometry(2, 2), this.#material);
    sheet.frustumCulled = false;
    this.#scene.add(sheet);
  }

  /** Whether there's one that fits the screen as it is now. */
  fits(renderer: WebGLRenderer): boolean {
    const { x, y } = renderer.getDrawingBufferSize(this.#size);
    return !!this.#texture && this.#texture.image.width === x && this.#texture.image.height === y;
  }

  /** Takes one of what has just been drawn. */
  take(renderer: WebGLRenderer): void {
    if (!this.fits(renderer)) {
      this.#texture?.dispose();
      this.#texture = new FramebufferTexture(this.#size.x, this.#size.y);
      this.#material.uniforms.map!.value = this.#texture;
    }
    renderer.copyFramebufferToTexture(this.#texture!);
  }

  show(renderer: WebGLRenderer): void {
    renderer.render(this.#scene, this.#camera);
  }

  /** It's as big as the screen, so it isn't kept once the drawer's shut. */
  drop(): void {
    this.#texture?.dispose();
    this.#texture = null;
  }
}
