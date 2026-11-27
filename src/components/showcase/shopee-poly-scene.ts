import * as THREE from "three";
import type { Theme } from "./diorama-kit";
import { createStage } from "./diorama-stage";
import { buildRoom } from "./lebaran-room";
import { buildBoard } from "./shopee-poly-board";

// The ShopeePoly showcase: a front-on Lebaran room diorama, and beside it a
// phone mockup with the playable board rendered inside.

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
