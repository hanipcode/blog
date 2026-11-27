import * as THREE from "three";
import type { Animate } from "./diorama-kit";

export interface View {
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
export function createStage(canvas: HTMLCanvasElement, options: StageOptions) {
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

  // Where a world point lands on the canvas, in CSS pixels from its top-left.
  function project(point: THREE.Vector3) {
    camera.updateMatrixWorld();
    const ndc = point.clone().project(camera);
    return { x: ((ndc.x + 1) / 2) * canvas.clientWidth, y: ((1 - ndc.y) / 2) * canvas.clientHeight };
  }

  return {
    scene,
    camera,
    animate,
    requestRender,
    project,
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
