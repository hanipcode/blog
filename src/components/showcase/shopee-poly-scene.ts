import * as THREE from "three";
import type { Animate, Theme } from "./diorama-kit";
import { buildRoom } from "./lebaran-room";
import { buildBoard } from "./shopee-poly-board";

// The ShopeePoly showcase: a front-on Lebaran room diorama, and beside it a
// phone mockup with the playable board rendered inside.

interface View {
  position: THREE.Vector3;
  target: THREE.Vector3;
}

interface StageOptions {
  reducedMotion: boolean;
  view: View;
  // Narrow canvases pull the camera back so the whole scene stays in frame.
  fitAspect: number;
}

// A renderer, daylight, a shadow-catching ground, and an on-demand render loop.
function createStage(canvas: HTMLCanvasElement, options: StageOptions) {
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
  key.position.set(5, 15, 9);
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

  // Draws only while something animates, and only while on screen.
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
    const { position, target } = options.view;
    const distance = camera.aspect < options.fitAspect ? options.fitAspect / Math.max(camera.aspect, 0.45) : 1;
    camera.position.copy(target).add(position.clone().sub(target).multiplyScalar(distance));
    camera.lookAt(target);
    requestRender();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  return {
    scene,
    camera,
    animate,
    requestRender,
    setShadow(opacity: number) {
      (ground.material as THREE.ShadowMaterial).opacity = opacity;
      requestRender();
    },
    setActive(next: boolean) {
      active = next;
      if (active) requestRender();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    dispose() {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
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

export interface RoomScene {
  setActive: (active: boolean) => void;
  setTheme: (theme: Theme) => void;
  dispose: () => void;
}

export function mountRoom(canvas: HTMLCanvasElement, options: { reducedMotion: boolean; theme: Theme }): RoomScene {
  const stage = createStage(canvas, {
    reducedMotion: options.reducedMotion,
    // Straight on, like looking into a dollhouse with the front wall removed.
    view: { position: new THREE.Vector3(0, 9.5, 25.5), target: new THREE.Vector3(0, 2.2, -0.4) },
    fitAspect: 1.3,
  });
  stage.scene.add(buildRoom().group);
  const setTheme = (theme: Theme) => stage.setShadow(theme === "dark" ? 0.35 : 0.12);
  setTheme(options.theme);
  return { setActive: stage.setActive, setTheme, dispose: stage.dispose };
}

export interface BoardScene {
  roll: () => Promise<[number, number] | undefined>;
  setActive: (active: boolean) => void;
  dispose: () => void;
}

export function mountBoard(
  canvas: HTMLCanvasElement,
  options: { reducedMotion: boolean; onRolled?: (values: [number, number]) => void },
): BoardScene {
  const stage = createStage(canvas, {
    reducedMotion: options.reducedMotion,
    view: { position: new THREE.Vector3(0, 21, 9.5), target: new THREE.Vector3(0, 0, 0.2) },
    fitAspect: 1.05,
  });
  stage.setShadow(0.18);
  const board = buildBoard(stage.animate, stage.camera);
  stage.scene.add(board.group);

  async function roll() {
    const values = await board.roll();
    if (values) options.onRolled?.(values);
    return values;
  }

  // Tapping the dice or Choki rolls too.
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const hit = (event: MouseEvent) => {
    const bounds = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
    raycaster.setFromCamera(pointer, stage.camera);
    return raycaster.intersectObjects(board.pickables, true).length > 0;
  };
  const onPointerMove = (event: PointerEvent) => {
    canvas.style.cursor = hit(event) ? "pointer" : "";
  };
  const onClick = (event: MouseEvent) => {
    if (hit(event)) void roll();
  };
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("click", onClick);

  return {
    roll,
    setActive: stage.setActive,
    dispose() {
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("click", onClick);
      stage.dispose();
    },
  };
}
