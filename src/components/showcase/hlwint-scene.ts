import * as THREE from "three";
import type { Theme } from "./diorama-kit";
import { createStage } from "./diorama-stage";
import { tornCorner } from "./torn-diorama";
import { buildHlwintRoom } from "./hlwint-room";

// The HlwintLive diorama: a streamer's bedroom and a teashop full of viewers,
// torn apart and joined by the hearts crossing between them.

export interface HlwintScene {
  // Canvas x (CSS px) of the top of the back-left wall corner.
  cornerX: () => number;
  setActive: (active: boolean) => void;
  setTheme: (theme: Theme) => void;
  dispose: () => void;
}

export function mountHlwintRoom(canvas: HTMLCanvasElement, options: { reducedMotion: boolean; theme: Theme }): HlwintScene {
  const stage = createStage(canvas, {
    reducedMotion: options.reducedMotion,
    view: { position: new THREE.Vector3(0, 7.6, 22.5), target: new THREE.Vector3(0, 2.0, -0.4) },
    fitAspect: 1.35,
  });
  stage.scene.add(buildHlwintRoom().group);
  const setTheme = (theme: Theme) => stage.setShadow(theme === "dark" ? 0.35 : 0.12);
  setTheme(options.theme);
  const cornerX = () => stage.project(tornCorner()).x;
  return { cornerX, setActive: stage.setActive, setTheme, dispose: stage.dispose };
}
