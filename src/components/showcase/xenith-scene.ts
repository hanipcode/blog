import * as THREE from "three";
import type { Theme } from "./diorama-kit";
import { createStage } from "./diorama-stage";
import { buildXenithRooms, overlayAnchors, type Country, type Landmark } from "./xenith-room";

// The Xenith diorama: four country scenes on one table. The flow lines, flags
// and Xenith logo live in an HTML overlay, so the scene reports where its
// anchor points land on screen.

export type AnchorName = Country | "hub" | Landmark;
export type ScreenAnchors = Record<AnchorName, { x: number; y: number }>;

export interface XenithScene {
  anchors: () => ScreenAnchors;
  setActive: (active: boolean) => void;
  setTheme: (theme: Theme) => void;
  dispose: () => void;
}

export function mountXenithRooms(canvas: HTMLCanvasElement, options: { reducedMotion: boolean; theme: Theme }): XenithScene {
  const stage = createStage(canvas, {
    reducedMotion: options.reducedMotion,
    view: { position: new THREE.Vector3(0, 14.5, 16.5), target: new THREE.Vector3(0, 0.9, 0) },
    fitAspect: 1.6,
  });
  stage.scene.add(buildXenithRooms().group);
  const points = overlayAnchors();

  function anchors() {
    const result = {} as ScreenAnchors;
    for (const [name, point] of Object.entries(points) as [AnchorName, THREE.Vector3][]) {
      const ndc = point.clone().project(stage.camera);
      result[name] = { x: ((ndc.x + 1) / 2) * canvas.clientWidth, y: ((1 - ndc.y) / 2) * canvas.clientHeight };
    }
    return result;
  }

  const setTheme = (theme: Theme) => stage.setShadow(theme === "dark" ? 0.35 : 0.12);
  setTheme(options.theme);
  return { anchors, setActive: stage.setActive, setTheme, dispose: stage.dispose };
}
