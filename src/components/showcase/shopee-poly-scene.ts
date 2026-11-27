import * as THREE from "three";
import { easeInOut, type Animate, type Theme } from "./diorama-kit";
import { buildRoom } from "./lebaran-room";
import { buildBoard } from "./shopee-poly-board";

// The ShopeePoly showcase: a Lebaran living room where two kids play the game
// on a phone. Peeking at their game dives into the playable board.

export type ShowcaseMode = "room" | "game";

export interface ShopeePolyScene {
  peek: () => Promise<void>;
  leave: () => Promise<void>;
  roll: () => Promise<[number, number] | undefined>;
  setActive: (active: boolean) => void;
  setTheme: (theme: Theme) => void;
  dispose: () => void;
}

interface Options {
  onModeChange?: (mode: ShowcaseMode) => void;
  onRolled?: (values: [number, number]) => void;
  reducedMotion: boolean;
  theme: Theme;
}

interface View {
  position: THREE.Vector3;
  target: THREE.Vector3;
}

const views: Record<ShowcaseMode, View> = {
  room: { position: new THREE.Vector3(15.5, 12.6, 15.5), target: new THREE.Vector3(0, 1.85, -0.2) },
  game: { position: new THREE.Vector3(0, 17, 14.5), target: new THREE.Vector3(0, 0.4, 0.2) },
};

const sleep = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export function mountShopeePoly(canvas: HTMLCanvasElement, options: Options): ShopeePolyScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);

  // Bright daylight in both themes: it's a toy, not a mood piece.
  scene.add(new THREE.HemisphereLight("#ffffff", "#e8d8bf", 1.6));
  scene.add(new THREE.AmbientLight("#ffffff", 0.6));
  const key = new THREE.DirectionalLight("#fff6ea", 2.4);
  key.position.set(8, 15, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 });
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 5;
  scene.add(key);
  const fill = new THREE.DirectionalLight("#fff4e6", 0.9);
  fill.position.set(-6, 6, 10);
  scene.add(fill);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.12 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Animation: a small set of tweens driven by an on-demand render loop.
  const animations = new Set<(now: number) => boolean>();
  const animate: Animate = (duration, step) =>
    new Promise<void>((resolve) => {
      if (options.reducedMotion) {
        step(1);
        requestRender();
        resolve();
        return;
      }
      const start = performance.now();
      animations.add((now) => {
        const t = Math.min(1, (now - start) / duration);
        step(t);
        if (t === 1) resolve();
        return t < 1;
      });
      requestRender();
    });

  const room = buildRoom();
  scene.add(room.group);
  const board = buildBoard(animate, camera);
  board.group.visible = false;
  scene.add(board.group);

  let mode: ShowcaseMode = "room";
  let transitioning = false;
  const lookTarget = new THREE.Vector3();

  function frameView(view: View) {
    // Pull back on narrow screens so the whole diorama stays in frame.
    const distance = camera.aspect < 1.25 ? 1.25 / Math.max(camera.aspect, 0.65) : 1;
    camera.position.copy(view.target).add(view.position.clone().sub(view.target).multiplyScalar(distance));
    lookTarget.copy(view.target);
    camera.lookAt(lookTarget);
  }

  async function fade(to: 0 | 1) {
    canvas.style.opacity = String(to);
    if (!options.reducedMotion) await sleep(220);
  }

  async function peek() {
    if (mode === "game" || transitioning) return;
    transitioning = true;
    // Dive into the thought bubble, then cut to the board as if we fell into their game.
    const bubble = new THREE.Vector3();
    room.game.getWorldPosition(bubble);
    bubble.y += 0.75;
    const fromPosition = camera.position.clone();
    const fromTarget = lookTarget.clone();
    const toPosition = bubble.clone().add(new THREE.Vector3(1.4, 2.2, 1.4));
    await animate(700, (t) => {
      const eased = easeInOut(t);
      camera.position.lerpVectors(fromPosition, toPosition, eased);
      lookTarget.lerpVectors(fromTarget, bubble, eased);
      camera.lookAt(lookTarget);
    });
    await fade(0);
    room.group.visible = false;
    board.group.visible = true;
    mode = "game";
    frameView(views.game);
    options.onModeChange?.(mode);
    requestRender();
    await fade(1);
    transitioning = false;
  }

  async function leave() {
    if (mode === "room" || transitioning) return;
    transitioning = true;
    await fade(0);
    board.group.visible = false;
    room.group.visible = true;
    mode = "room";
    frameView(views.room);
    options.onModeChange?.(mode);
    requestRender();
    await fade(1);
    transitioning = false;
  }

  async function roll() {
    if (mode !== "game") return undefined;
    const values = await board.roll();
    if (values) options.onRolled?.(values);
    return values;
  }

  // Picking: the kids and their game bubble in the room, the dice or Choki on the board.
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const hit = () => {
    raycaster.setFromCamera(pointer, camera);
    const targets = mode === "room" ? [room.gameHit] : board.pickables;
    return raycaster.intersectObjects(targets, true).length > 0;
  };
  const onPointerMove = (event: PointerEvent) => {
    const bounds = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
    canvas.style.cursor = !transitioning && hit() ? "pointer" : "";
  };
  const onClick = (event: MouseEvent) => {
    onPointerMove(event as PointerEvent);
    if (transitioning || !hit()) return;
    if (mode === "room") void peek();
    else void roll();
  };
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("click", onClick);

  // Render loop: draws only while something animates, and only on screen.
  let frame = 0;
  let active = true;
  function requestRender() {
    if (active && !frame) frame = requestAnimationFrame(render);
  }
  function render(now: number) {
    frame = 0;
    for (const animation of animations) {
      if (!animation(now)) animations.delete(animation);
    }
    renderer.render(scene, camera);
    if (animations.size > 0) requestRender();
  }

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    if (!transitioning) frameView(views[mode]);
    requestRender();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  function setTheme(theme: Theme) {
    (ground.material as THREE.ShadowMaterial).opacity = theme === "dark" ? 0.35 : 0.12;
    requestRender();
  }

  setTheme(options.theme);
  resize();

  return {
    peek,
    leave,
    roll,
    setActive(next) {
      active = next;
      if (active) requestRender();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    setTheme,
    dispose() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("click", onClick);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          for (const material of materials) {
            (material as THREE.MeshStandardMaterial).map?.dispose();
            material.dispose();
          }
        }
      });
      renderer.dispose();
    },
  };
}
