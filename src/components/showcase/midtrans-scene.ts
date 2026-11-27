import * as THREE from "three";
import type { Theme } from "./diorama-kit";
import { createStage } from "./diorama-stage";
import { buildMidtransRoom } from "./midtrans-room";

// The Midtrans diorama: a merchant's back office and her coffee shop counter,
// torn apart and joined by the money flying between them.

export interface MidtransScene {
  setActive: (active: boolean) => void;
  setTheme: (theme: Theme) => void;
  dispose: () => void;
}

export function mountMidtransRoom(canvas: HTMLCanvasElement, options: { reducedMotion: boolean; theme: Theme }): MidtransScene {
  const stage = createStage(canvas, {
    reducedMotion: options.reducedMotion,
    view: { position: new THREE.Vector3(0, 7.6, 22.5), target: new THREE.Vector3(0, 2.0, -0.4) },
    fitAspect: 1.35,
  });
  stage.scene.add(buildMidtransRoom().group);
  const setTheme = (theme: Theme) => stage.setShadow(theme === "dark" ? 0.35 : 0.12);
  setTheme(options.theme);
  return { setActive: stage.setActive, setTheme, dispose: stage.dispose };
}
