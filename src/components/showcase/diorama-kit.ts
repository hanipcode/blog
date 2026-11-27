import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Shared pieces for cardboard dioramas: canvas textures, paper grain,
// corrugated edges, and sticker-style paper standees.

export type Theme = "light" | "dark";

export const font = (weight: number, px: number) =>
  `${weight} ${px}px "Inter Variable", Inter, system-ui, sans-serif`;

export const inkOutline = "#3b2a22";

export const cardboard = {
  base: "#c69a62",
  dark: "#a87c47",
  light: "#ddb984",
};

export function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  return toTexture(canvas);
}

function toTexture(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function paperGrain(ctx: CanvasRenderingContext2D, width: number, height: number, strength: number) {
  for (let i = 0; i < (width * height) / 30; i++) {
    const shade = Math.random() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${shade},${shade},${shade},${Math.random() * strength})`;
    ctx.fillRect(Math.random() * width, Math.random() * height, 1.5, 1.5);
  }
}

// Cross-section of corrugated cardboard: two liners with a wavy flute between.
export function corrugatedEdge(repeat: number) {
  const texture = canvasTexture(256, 64, (ctx) => {
    ctx.fillStyle = cardboard.dark;
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = cardboard.base;
    ctx.fillRect(0, 0, 256, 10);
    ctx.fillRect(0, 54, 256, 10);
    ctx.strokeStyle = cardboard.light;
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let x = 0; x <= 256; x += 2) {
      const y = 32 + Math.sin((x / 256) * Math.PI * 2 * 8) * 19;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    paperGrain(ctx, 256, 64, 0.08);
  });
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.set(repeat, 1);
  return texture;
}

export function cardboardSurface() {
  return canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = cardboard.base;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(120, 80, 40, 0.08)";
    ctx.lineWidth = 6;
    for (let x = 0; x < 256; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    paperGrain(ctx, 256, 256, 0.1);
  });
}

export interface Cutout {
  front: THREE.Texture;
  back: THREE.Texture;
}

// Sticker-style cut-out: artwork with a paper border, plus a cardboard back.
export function cutout(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void): Cutout {
  const art = document.createElement("canvas");
  art.width = width;
  art.height = height;
  draw(art.getContext("2d")!);

  const front = document.createElement("canvas");
  front.width = width;
  front.height = height;
  const f = front.getContext("2d")!;
  const border = Math.max(4, Math.round(Math.min(width, height) * 0.03));
  for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 12) {
    f.drawImage(art, Math.cos(angle) * border, Math.sin(angle) * border);
  }
  f.globalCompositeOperation = "source-in";
  f.fillStyle = "#fffdf6";
  f.fillRect(0, 0, width, height);
  f.globalCompositeOperation = "source-over";
  f.drawImage(art, 0, 0);

  const back = document.createElement("canvas");
  back.width = width;
  back.height = height;
  const b = back.getContext("2d")!;
  b.drawImage(front, 0, 0);
  b.globalCompositeOperation = "source-in";
  b.fillStyle = cardboard.base;
  b.fillRect(0, 0, width, height);

  return { front: toTexture(front), back: toTexture(back) };
}

// Cartoon drawing helpers for paper cut-outs: a dark outline on every shape.
export function outline(ctx: CanvasRenderingContext2D) {
  ctx.lineWidth = 6;
  ctx.strokeStyle = inkOutline;
  ctx.stroke();
}

// A thick cartoon limb: dark outline first, then the fill on top.
export function limb(ctx: CanvasRenderingContext2D, points: [number, number][], color: string, width: number) {
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.strokeStyle = inkOutline;
  ctx.lineWidth = width + 12;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, outlined = true) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  if (outlined) outline(ctx);
}

export function shadows<T extends THREE.Object3D>(object: T): T {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return object;
}

// A paper standee: front art, cardboard back, and an optional little foot.
export function standee(textures: Cutout, width: number, height: number, foot?: THREE.Material) {
  const group = new THREE.Group();
  const geometry = new THREE.PlaneGeometry(width, height);
  geometry.translate(0, height / 2, 0);
  const depthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: textures.front,
    alphaTest: 0.5,
  });
  const front = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map: textures.front, alphaTest: 0.5, roughness: 0.8 }));
  front.position.z = 0.01;
  const back = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map: textures.back, alphaTest: 0.5, roughness: 0.95 }));
  back.rotation.y = Math.PI;
  back.position.z = -0.01;
  for (const mesh of [front, back]) {
    mesh.castShadow = true;
    mesh.customDepthMaterial = depthMaterial;
  }
  group.add(front, back);
  if (foot) {
    const base = new THREE.Mesh(new RoundedBoxGeometry(width * 0.5, 0.08, 0.32, 2, 0.02), foot);
    base.position.y = 0.04;
    group.add(shadows(base));
  }
  return group;
}

export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export type Animate = (duration: number, step: (t: number) => void) => Promise<void>;
