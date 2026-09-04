import {
  AmbientLight,
  BoxGeometry,
  Color,
  DirectionalLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';

/** Scène de validation de la phase 0 : un cube qui tourne. */
export interface DemoScene {
  start(): void;
  stop(): void;
  dispose(): void;
  /** Images par seconde, moyennées sur la dernière demi-seconde. */
  readonly fps: number;
}

export function createDemoScene(canvas: HTMLCanvasElement): DemoScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new Scene();
  scene.background = new Color(0x1b2430);

  const camera = new PerspectiveCamera(70, 1, 0.1, 100);
  camera.position.set(0, 0.6, 4);
  camera.lookAt(0, 0, 0);

  const geometry = new BoxGeometry(1.4, 1.4, 1.4);
  const material = new MeshStandardMaterial({ color: 0x6fbf73, flatShading: true });
  const cube = new Mesh(geometry, material);
  scene.add(cube);

  scene.add(new AmbientLight(0xffffff, 0.5));
  const sun = new DirectionalLight(0xfff2d0, 2);
  sun.position.set(3, 5, 2);
  scene.add(sun);

  const resize = (): void => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  let frameHandle = 0;
  let lastTime = 0;
  let frames = 0;
  let elapsed = 0;
  let fps = 0;

  const frame = (time: number): void => {
    frameHandle = requestAnimationFrame(frame);
    const dt = lastTime === 0 ? 0 : (time - lastTime) / 1000;
    lastTime = time;

    cube.rotation.x += dt * 0.7;
    cube.rotation.y += dt * 1.1;
    renderer.render(scene, camera);

    frames += 1;
    elapsed += dt;
    if (elapsed >= 0.5) {
      fps = frames / elapsed;
      frames = 0;
      elapsed = 0;
    }
  };

  return {
    get fps() {
      return fps;
    },
    start() {
      if (frameHandle === 0) frameHandle = requestAnimationFrame(frame);
    },
    stop() {
      cancelAnimationFrame(frameHandle);
      frameHandle = 0;
      lastTime = 0;
    },
    dispose() {
      this.stop();
      observer.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
