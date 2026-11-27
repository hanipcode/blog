import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// A cardboard diorama of the ShopeePoly board: die-cut tiles on a corrugated
// base, a pop-up logo card, and Choki as a paper standee that hops around the
// ring when the dice are rolled.

type Theme = "light" | "dark";

export interface ShopeePolyScene {
  roll: () => Promise<[number, number] | undefined>;
  setActive: (active: boolean) => void;
  setTheme: (theme: Theme) => void;
  dispose: () => void;
}

interface Options {
  onRolled?: (values: [number, number]) => void;
  reducedMotion: boolean;
  theme: Theme;
}

const color = {
  orange: "#ee4d2d",
  teal: "#2a8c84",
  tealDark: "#1d6c66",
  tealTile: "#2b857c",
  cream: "#f2f1dc",
  creamText: "#3d9a6e",
  salmon: "#df6b64",
  navy: "#26395a",
  maroon: "#883634",
  ketupat: "#9bc23c",
  ketupatDark: "#5e8f22",
  card: "#c69a62",
  cardDark: "#a87c47",
  cardLight: "#ddb984",
};

const font = (weight: number, px: number) => `${weight} ${px}px "Inter Variable", Inter, system-ui, sans-serif`;

type Tile =
  | { kind: "plus"; value: number }
  | { kind: "minus"; value: number }
  | { kind: "ketupat" }
  | { kind: "thr" }
  | { kind: "jam" }
  | { kind: "ride" }
  | { kind: "start" };

// The ring in the order Choki walks it, starting from the bottom-right corner
// and heading left, as on the real board.
const ring: { row: number; col: number; tile: Tile }[] = [
  { row: 4, col: 4, tile: { kind: "start" } },
  { row: 4, col: 3, tile: { kind: "minus", value: 10 } },
  { row: 4, col: 2, tile: { kind: "ketupat" } },
  { row: 4, col: 1, tile: { kind: "plus", value: 15 } },
  { row: 4, col: 0, tile: { kind: "ride" } },
  { row: 3, col: 0, tile: { kind: "plus", value: 10 } },
  { row: 2, col: 0, tile: { kind: "ketupat" } },
  { row: 1, col: 0, tile: { kind: "plus", value: 20 } },
  { row: 0, col: 0, tile: { kind: "thr" } },
  { row: 0, col: 1, tile: { kind: "minus", value: 50 } },
  { row: 0, col: 2, tile: { kind: "ketupat" } },
  { row: 0, col: 3, tile: { kind: "minus", value: 30 } },
  { row: 0, col: 4, tile: { kind: "jam" } },
  { row: 1, col: 4, tile: { kind: "plus", value: 100 } },
  { row: 2, col: 4, tile: { kind: "ketupat" } },
  { row: 3, col: 4, tile: { kind: "plus", value: 200 } },
];

const CELL = 1.6;
const GAP = 0.1;
const STEP = CELL + GAP;
const FRAME = 0.42;
const BOARD = STEP * 5 - GAP + FRAME * 2;
const BASE_HEIGHT = 0.5;
const FRAME_HEIGHT = 0.16;
const TILE_HEIGHT = 0.14;
const FRAME_TOP = BASE_HEIGHT + FRAME_HEIGHT;
const TILE_TOP = FRAME_TOP + TILE_HEIGHT;

const cellPosition = (row: number, col: number) => new THREE.Vector3((col - 2) * STEP, 0, (row - 2) * STEP);

// Deterministic jitter so the cardboard looks hand-placed but never shifts between reloads.
let seed = 7;
const jitter = (amount: number) => {
  seed = (seed * 16807) % 2147483647;
  return ((seed / 2147483647) * 2 - 1) * amount;
};

function canvasTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function paperGrain(ctx: CanvasRenderingContext2D, width: number, height: number, strength: number) {
  for (let i = 0; i < (width * height) / 30; i++) {
    const shade = Math.random() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${shade},${shade},${shade},${Math.random() * strength})`;
    ctx.fillRect(Math.random() * width, Math.random() * height, 1.5, 1.5);
  }
}

// Cross-section of corrugated cardboard: two liners with a wavy flute between.
function corrugatedEdge(repeat: number) {
  const texture = canvasTexture(256, 64, (ctx) => {
    ctx.fillStyle = color.cardDark;
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = color.card;
    ctx.fillRect(0, 0, 256, 10);
    ctx.fillRect(0, 54, 256, 10);
    ctx.strokeStyle = color.cardLight;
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

function cardboardSurface() {
  return canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = color.card;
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

function drawKetupat(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color.ketupatDark;
  ctx.lineWidth = size * 0.05;
  ctx.lineCap = "round";
  for (const offset of [-0.07, 0.07]) {
    ctx.beginPath();
    ctx.moveTo(0, size * 0.4);
    ctx.quadraticCurveTo(offset * size, size * 0.48, offset * size * 1.8, size * 0.56);
    ctx.stroke();
  }
  ctx.rotate(Math.PI / 4);
  const half = size * 0.3;
  ctx.fillStyle = color.ketupat;
  ctx.fillRect(-half, -half, half * 2, half * 2);
  ctx.strokeStyle = color.ketupatDark;
  ctx.lineWidth = size * 0.035;
  for (let i = 1; i < 4; i++) {
    const at = -half + (half * 2 * i) / 4;
    ctx.beginPath();
    ctx.moveTo(at, -half);
    ctx.lineTo(at, half);
    ctx.moveTo(-half, at);
    ctx.lineTo(half, at);
    ctx.stroke();
  }
  ctx.strokeRect(-half, -half, half * 2, half * 2);
  ctx.restore();
}

function tileFace(tile: Tile) {
  const s = 256;
  return canvasTexture(s, s, (ctx) => {
    const background = {
      plus: color.cream,
      minus: color.salmon,
      ketupat: color.tealTile,
      thr: color.navy,
      jam: color.maroon,
      ride: color.cream,
      start: color.cream,
    }[tile.kind];
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, s, s);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (tile.kind === "plus" || tile.kind === "minus") {
      ctx.fillStyle = tile.kind === "plus" ? color.creamText : "#ffffff";
      ctx.font = font(800, 58);
      ctx.fillText(`${tile.kind === "plus" ? "+" : "-"}${tile.value}`, s / 2, s / 2 + 4);
    }

    if (tile.kind === "ketupat") drawKetupat(ctx, s / 2, s / 2 - 10, s * 0.78);

    if (tile.kind === "thr") {
      ctx.save();
      ctx.translate(s / 2, s / 2);
      ctx.rotate(-0.5);
      ctx.fillStyle = "#3aa76d";
      ctx.fillRect(-82, -44, 164, 88);
      ctx.strokeStyle = "#c8f0d4";
      ctx.lineWidth = 5;
      ctx.strokeRect(-70, -32, 140, 64);
      ctx.fillStyle = "#ffffff";
      ctx.font = font(900, 52);
      ctx.fillText("THR", 0, 4);
      ctx.restore();
    }

    if (tile.kind === "jam") {
      ctx.fillStyle = "#ffffff";
      ctx.font = font(800, 36);
      ctx.save();
      ctx.translate(s / 2, s / 2);
      ctx.rotate(0.6);
      ctx.fillText("TERJEBAK", 0, -22);
      ctx.fillText("MACET", 0, 22);
      ctx.restore();
    }

    if (tile.kind === "ride") {
      ctx.fillStyle = color.navy;
      ctx.fillRect(64, 20, 172, 172);
      ctx.fillStyle = color.salmon;
      ctx.beginPath();
      ctx.roundRect(98, 86, 104, 50, 12);
      ctx.fill();
      ctx.fillRect(116, 66, 64, 30);
      ctx.fillStyle = "#1a1a1a";
      for (const x of [120, 180]) {
        ctx.beginPath();
        ctx.arc(x, 140, 13, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#ffffff";
      ctx.font = font(800, 30);
      ctx.fillText("MACET", 150, 172);
      ctx.fillStyle = color.navy;
      ctx.font = font(800, 24);
      ctx.fillText("LEWAT", 150, 222);
      ctx.save();
      ctx.translate(34, 120);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("MENUMPANG", 0, 0);
      ctx.restore();
    }

    if (tile.kind === "start") {
      ctx.fillStyle = color.navy;
      ctx.font = font(700, 26);
      ctx.fillText("Lewati untuk", s / 2, 50);
      ctx.fillText("dapatkan", s / 2, 82);
      ctx.font = font(900, 50);
      ctx.fillText("10 POIN", s / 2, 132);
      ctx.fillStyle = "#d8402f";
      ctx.beginPath();
      ctx.moveTo(40, 200);
      ctx.lineTo(84, 172);
      ctx.lineTo(84, 190);
      ctx.lineTo(216, 190);
      ctx.lineTo(216, 210);
      ctx.lineTo(84, 210);
      ctx.lineTo(84, 228);
      ctx.closePath();
      ctx.fill();
    }

    // Printed-on-cardboard look: soft grain and a faint inset edge.
    paperGrain(ctx, s, s, 0.06);
    ctx.strokeStyle = "rgba(0,0,0,0.08)";
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, s - 6, s - 6);
  });
}

function centerFace() {
  const s = 1024;
  return canvasTexture(s, s, (ctx) => {
    const sky = ctx.createLinearGradient(0, 0, 0, s);
    sky.addColorStop(0, "#f6eedb");
    sky.addColorStop(1, "#ead9b8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#fffaf0";
    for (const [x, y, r] of [[200, 210, 90], [300, 180, 110], [410, 220, 80], [700, 260, 80], [800, 230, 100], [890, 270, 70]]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#d9c49b";
    ctx.beginPath();
    ctx.ellipse(s / 2, s * 0.9, s * 0.6, s * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    paperGrain(ctx, s, s, 0.05);
  });
}

// Sticker-style cut-out: artwork with a thick paper border, plus a cardboard back.
function cutout(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const front = document.createElement("canvas");
  front.width = width;
  front.height = height;
  const ctx = front.getContext("2d")!;
  draw(ctx);

  const bordered = document.createElement("canvas");
  bordered.width = width;
  bordered.height = height;
  const b = bordered.getContext("2d")!;
  const border = Math.round(Math.min(width, height) * 0.035);
  for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 12) {
    b.drawImage(front, Math.cos(angle) * border, Math.sin(angle) * border);
  }
  b.globalCompositeOperation = "source-in";
  b.fillStyle = "#fffdf6";
  b.fillRect(0, 0, width, height);
  b.globalCompositeOperation = "source-over";
  b.drawImage(front, 0, 0);

  const back = document.createElement("canvas");
  back.width = width;
  back.height = height;
  const k = back.getContext("2d")!;
  k.drawImage(bordered, 0, 0);
  k.globalCompositeOperation = "source-in";
  k.fillStyle = color.card;
  k.fillRect(0, 0, width, height);

  const toTexture = (canvas: HTMLCanvasElement) => {
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  };
  return { front: toTexture(bordered), back: toTexture(back) };
}

const skylineBuildings = [
  [0, 150, 70], [64, 110, 56], [116, 175, 80], [190, 125, 60], [246, 200, 66], [306, 140, 90],
  [392, 95, 54], [442, 165, 74], [512, 120, 62], [570, 185, 84], [650, 135, 58], [704, 160, 76],
  [776, 105, 60], [832, 150, 70], [898, 120, 64], [958, 175, 66],
] as const;

function backdropFace(theme: Theme) {
  return canvasTexture(1024, 512, (ctx) => {
    const evening = theme === "dark";
    const sky = ctx.createLinearGradient(0, 0, 0, 512);
    if (evening) {
      sky.addColorStop(0, "#1d2340");
      sky.addColorStop(0.65, "#3e3456");
      sky.addColorStop(1, "#9a5a4e");
    } else {
      sky.addColorStop(0, "#f27c56");
      sky.addColorStop(1, "#f8b993");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1024, 512);
    if (evening) {
      for (let i = 0; i < 70; i++) {
        ctx.fillStyle = `rgba(255, 244, 220, ${0.3 + Math.random() * 0.5})`;
        ctx.fillRect(Math.random() * 1024, Math.random() * 300, 2, 2);
      }
    }
    paperGrain(ctx, 1024, 512, 0.07);
  });
}

function drawSkyline(theme: Theme) {
  return (ctx: CanvasRenderingContext2D) => {
    const evening = theme === "dark";
    const height = 260;
    for (const [x, h, w] of skylineBuildings) {
      ctx.fillStyle = evening ? "#2a2e44" : "#d9603f";
      ctx.fillRect(x + 20, height - h, w - 6, h);
      for (let wy = height - h + 14; wy < height - 16; wy += 22) {
        for (let wx = x + 30; wx < x + w + 4; wx += 18) {
          const lit = evening ? (wx * 7 + wy * 13) % 5 < 3 : (wx * 7 + wy * 13) % 5 < 1;
          ctx.fillStyle = lit ? (evening ? "#ffcf7a" : "#ffe3cc") : evening ? "#363b55" : "#e3704f";
          ctx.fillRect(wx, wy, 8, 11);
        }
      }
    }
  };
}

function drawCloud(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#fffaf2";
  for (const [x, y, r] of [[70, 90, 46], [125, 70, 58], [185, 92, 42], [130, 105, 40]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawChoki(ctx: CanvasRenderingContext2D) {
  const outline = "#3b2a22";
  ctx.lineJoin = "round";
  ctx.lineWidth = 7;
  ctx.strokeStyle = outline;

  // Feet
  ctx.fillStyle = "#f59e0b";
  for (const x of [118, 158]) {
    ctx.beginPath();
    ctx.roundRect(x - 16, 300, 32, 26, 8);
    ctx.fill();
    ctx.stroke();
  }
  // Comb
  ctx.fillStyle = "#e5484d";
  for (const [x, y, r] of [[118, 58, 20], [142, 46, 24], [166, 60, 18]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Body
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(140, 190, 92, 120, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Wings
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(140 + dir * 92, 210, 26, 44, dir * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Shopee shirt
  ctx.fillStyle = color.orange;
  ctx.beginPath();
  ctx.moveTo(64, 200);
  ctx.quadraticCurveTo(140, 180, 216, 200);
  ctx.quadraticCurveTo(220, 290, 140, 306);
  ctx.quadraticCurveTo(60, 290, 64, 200);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = font(900, 54);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("S", 140, 248);
  // Face
  ctx.fillStyle = outline;
  for (const x of [112, 168]) {
    ctx.beginPath();
    ctx.ellipse(x, 130, 9, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#ffb3a7";
  for (const x of [96, 184]) {
    ctx.beginPath();
    ctx.ellipse(x, 158, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.moveTo(126, 150);
  ctx.lineTo(154, 150);
  ctx.lineTo(140, 172);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawLogo(ctx: CanvasRenderingContext2D) {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  for (const [word, y, size] of [["SHOPEE", 120, 120], ["POLY", 250, 150]] as const) {
    ctx.font = font(900, size);
    ctx.lineWidth = 34;
    ctx.strokeStyle = "#8c2a14";
    ctx.strokeText(word, 260, y + 10);
    ctx.lineWidth = 22;
    ctx.strokeStyle = "#ffffff";
    ctx.strokeText(word, 260, y);
    ctx.fillStyle = color.orange;
    ctx.fillText(word, 260, y);
  }
}

function drawLeaf(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#4f7a33";
  for (const [angle, length] of [[-0.5, 120], [0, 150], [0.55, 110]]) {
    ctx.save();
    ctx.translate(90, 175);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-26, -length / 2, 0, -length);
    ctx.quadraticCurveTo(26, -length / 2, 0, 0);
    ctx.fill();
    ctx.restore();
  }
}

function dieFace(value: number) {
  return canvasTexture(128, 128, (ctx) => {
    ctx.fillStyle = "#fbf8f1";
    ctx.fillRect(0, 0, 128, 128);
    const pips: Record<number, [number, number][]> = {
      1: [[0.5, 0.5]],
      2: [[0.3, 0.3], [0.7, 0.7]],
      3: [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]],
      4: [[0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7]],
      5: [[0.28, 0.28], [0.72, 0.28], [0.5, 0.5], [0.28, 0.72], [0.72, 0.72]],
      6: [[0.3, 0.26], [0.7, 0.26], [0.3, 0.5], [0.7, 0.5], [0.3, 0.74], [0.7, 0.74]],
    };
    ctx.fillStyle = "#26201c";
    for (const [x, y] of pips[value]) {
      ctx.beginPath();
      ctx.arc(x * 128, y * 128, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function pointsCard(text: string, positive: boolean) {
  return canvasTexture(256, 128, (ctx) => {
    ctx.fillStyle = "#fffdf6";
    ctx.beginPath();
    ctx.roundRect(8, 8, 240, 112, 28);
    ctx.fill();
    ctx.fillStyle = positive ? color.creamText : color.salmon;
    ctx.font = font(900, 64);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 128, 68);
  });
}

// Box face order is +x, -x, +y, -y, +z, -z.
const dieFaceValues = [3, 4, 1, 6, 2, 5];
const faceUp: Record<number, THREE.Euler> = {
  1: new THREE.Euler(0, 0, 0),
  6: new THREE.Euler(Math.PI, 0, 0),
  2: new THREE.Euler(-Math.PI / 2, 0, 0),
  5: new THREE.Euler(Math.PI / 2, 0, 0),
  3: new THREE.Euler(0, 0, Math.PI / 2),
  4: new THREE.Euler(0, 0, -Math.PI / 2),
};

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export function mountShopeePoly(canvas: HTMLCanvasElement, options: Options): ShopeePolyScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
  const cameraHome = new THREE.Vector3(0, 10.5, 21);

  const diorama = new THREE.Group();
  scene.add(diorama);

  // Lighting: a warm key from the upper left, like a desk lamp over a craft table.
  const hemisphere = new THREE.HemisphereLight("#ffffff", "#e8d8bf", 1.6);
  scene.add(hemisphere);
  const ambient = new THREE.AmbientLight("#ffffff", 0.6);
  scene.add(ambient);
  const key = new THREE.DirectionalLight("#fff1dc", 2.2);
  key.position.set(-8, 15, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 });
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 5;
  scene.add(key);
  const fill = new THREE.DirectionalLight("#fff4e6", 0.9);
  fill.position.set(9, 6, -4);
  scene.add(fill);
  const lantern = new THREE.PointLight("#ffb366", 0, 16, 1.4);
  lantern.position.set(0, 4.5, 1.5);
  scene.add(lantern);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), new THREE.ShadowMaterial({ opacity: 0.12 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const shadows = (object: THREE.Object3D) => {
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return object;
  };

  // Plinth in the page color, so the diorama sits in the page rather than on it
  const cardboardTop = cardboardSurface();
  const plinthTop = new THREE.MeshStandardMaterial({ roughness: 0.95 });
  const plinthEdge = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  const BACK_DEPTH = 1.6;
  const baseWidth = BOARD + 2.4;
  const baseDepth = BOARD + 1.2 + BACK_DEPTH;
  const base = new THREE.Mesh(new RoundedBoxGeometry(baseWidth, BASE_HEIGHT, baseDepth, 2, 0.05), [
    plinthEdge,
    plinthEdge,
    plinthTop,
    plinthTop,
    plinthEdge,
    plinthEdge,
  ]);
  base.position.set(0, BASE_HEIGHT / 2, -BACK_DEPTH / 2);
  base.receiveShadow = true;
  diorama.add(base);

  // Teal board frame, printed on thinner cardboard
  const frameEdge = corrugatedEdge(8);
  frameEdge.repeat.set(8, 1);
  const frameEdgeMaterial = new THREE.MeshStandardMaterial({ map: frameEdge, roughness: 0.95 });
  const frameTop = canvasTexture(512, 512, (ctx) => {
    ctx.fillStyle = color.teal;
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = color.tealDark;
    ctx.lineWidth = 6;
    const inset = (FRAME / BOARD) * 512 - 6;
    ctx.strokeRect(inset, inset, 512 - inset * 2, 512 - inset * 2);
    paperGrain(ctx, 512, 512, 0.06);
  });
  const boardFrame = new THREE.Mesh(new RoundedBoxGeometry(BOARD, FRAME_HEIGHT, BOARD, 2, 0.03), [
    frameEdgeMaterial,
    frameEdgeMaterial,
    new THREE.MeshStandardMaterial({ map: frameTop, roughness: 0.85 }),
    frameEdgeMaterial,
    frameEdgeMaterial,
    frameEdgeMaterial,
  ]);
  boardFrame.position.y = BASE_HEIGHT + FRAME_HEIGHT / 2;
  diorama.add(shadows(boardFrame));

  // Die-cut tiles
  const tileEdge = corrugatedEdge(1);
  const tileEdgeMaterial = new THREE.MeshStandardMaterial({ map: tileEdge, roughness: 0.95 });
  const tileGeometry = new RoundedBoxGeometry(CELL, TILE_HEIGHT, CELL, 2, 0.025);
  const tileMeshes = ring.map(({ row, col, tile }) => {
    const face = new THREE.MeshStandardMaterial({ map: tileFace(tile), roughness: 0.8 });
    const mesh = new THREE.Mesh(tileGeometry, [tileEdgeMaterial, tileEdgeMaterial, face, tileEdgeMaterial, tileEdgeMaterial, tileEdgeMaterial]);
    const at = cellPosition(row, col);
    mesh.position.set(at.x + jitter(0.03), FRAME_TOP + TILE_HEIGHT / 2, at.z + jitter(0.03));
    mesh.rotation.y = jitter(0.025);
    diorama.add(shadows(mesh));
    return mesh;
  });

  // Center panel with the pop-up logo
  const centerSize = STEP * 3 - GAP;
  const center = new THREE.Mesh(new RoundedBoxGeometry(centerSize, TILE_HEIGHT, centerSize, 2, 0.03), [
    tileEdgeMaterial,
    tileEdgeMaterial,
    new THREE.MeshStandardMaterial({ map: centerFace(), roughness: 0.85 }),
    tileEdgeMaterial,
    tileEdgeMaterial,
    tileEdgeMaterial,
  ]);
  center.position.y = FRAME_TOP + TILE_HEIGHT / 2;
  diorama.add(shadows(center));

  function standee(textures: { front: THREE.Texture; back: THREE.Texture }, width: number, height: number) {
    const group = new THREE.Group();
    const geometry = new THREE.PlaneGeometry(width, height);
    geometry.translate(0, height / 2, 0);
    const front = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map: textures.front, alphaTest: 0.5, roughness: 0.8 }));
    const back = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map: textures.back, alphaTest: 0.5, roughness: 0.95 }));
    front.position.z = 0.012;
    back.rotation.y = Math.PI;
    back.position.z = -0.012;
    // Card thickness: a slightly larger cardboard silhouette sandwiched between.
    const core = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map: textures.back, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 }));
    core.scale.set(1.006, 1.004, 1);
    for (const mesh of [front, back, core]) {
      mesh.castShadow = true;
      mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: textures.front, alphaTest: 0.5 });
    }
    group.add(front, back, core);
    const foot = new THREE.Mesh(
      new RoundedBoxGeometry(width * 0.5, 0.08, 0.32, 2, 0.02),
      new THREE.MeshStandardMaterial({ map: cardboardTop, roughness: 0.95 }),
    );
    foot.position.y = 0.04;
    group.add(shadows(foot));
    return group;
  }

  // Pop-up backdrop behind the board
  const WALL_HEIGHT = 4.6;
  const wallZ = -BOARD / 2 - BACK_DEPTH + 0.15;
  const wallFace = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  const wall = new THREE.Mesh(new RoundedBoxGeometry(baseWidth - 0.4, WALL_HEIGHT, 0.12, 2, 0.03), [
    tileEdgeMaterial,
    tileEdgeMaterial,
    tileEdgeMaterial,
    tileEdgeMaterial,
    wallFace,
    tileEdgeMaterial,
  ]);
  wall.position.set(0, BASE_HEIGHT + WALL_HEIGHT / 2, wallZ);
  diorama.add(shadows(wall));

  const skylineCutouts = { light: cutout(1024, 260, drawSkyline("light")), dark: cutout(1024, 260, drawSkyline("dark")) };
  const skyline = standee(skylineCutouts.light, baseWidth - 0.8, 1.9);
  skyline.position.set(0, BASE_HEIGHT, wallZ + 0.75);
  diorama.add(skyline);
  const skylineFront = (skyline.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;

  for (const [x, y, z, size] of [[-4.2, 3.9, 0.12, 1.4], [3.9, 4.2, 0.12, 1.1], [-2.2, 2.7, 0.35, 0.8]] as const) {
    const cloud = standee(cutout(256, 160, drawCloud), size * 1.6, size);
    cloud.children[3].visible = false;
    cloud.position.set(x, BASE_HEIGHT + y - size / 2, wallZ + z);
    diorama.add(cloud);
  }

  const logo = standee(cutout(520, 330, drawLogo), 3.1, 1.97);
  logo.children[3].visible = false;
  logo.position.set(0, BASE_HEIGHT + 2.25, wallZ + 0.2);
  diorama.add(logo);

  for (const [x, z, flip] of [[-1.85, 1.6, 1], [1.95, 1.4, -1]] as const) {
    const leaf = standee(cutout(180, 190, drawLeaf), 0.9, 0.95);
    leaf.position.set(x, TILE_TOP, z);
    leaf.scale.x = flip;
    leaf.rotation.y = flip * 0.25;
    diorama.add(leaf);
  }

  // Kotak THR, the gift box Choki is racing toward
  const giftBox = new THREE.Group();
  const boxMaterial = new THREE.MeshStandardMaterial({ map: cardboardTop, roughness: 0.95 });
  const ribbonMaterial = new THREE.MeshStandardMaterial({ color: color.orange, roughness: 0.6 });
  const boxBody = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.6, 0.8, 2, 0.03), boxMaterial);
  boxBody.position.y = 0.3;
  const lid = new THREE.Mesh(new RoundedBoxGeometry(0.88, 0.14, 0.88, 2, 0.03), boxMaterial);
  lid.position.y = 0.66;
  const ribbonA = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.75, 0.13), ribbonMaterial);
  ribbonA.position.y = 0.37;
  const ribbonB = ribbonA.clone();
  ribbonB.rotation.y = Math.PI / 2;
  giftBox.add(boxBody, lid, ribbonA, ribbonB);
  for (const dir of [-1, 1]) {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.045, 8, 20), ribbonMaterial);
    bow.position.set(dir * 0.12, 0.84, 0);
    bow.rotation.set(0, Math.PI / 2, dir * 0.6);
    giftBox.add(bow);
  }
  const thrSpot = cellPosition(0, 0);
  giftBox.position.set(thrSpot.x - 0.5, TILE_TOP, thrSpot.z - 0.48);
  giftBox.rotation.y = 0.35;
  giftBox.scale.setScalar(0.62);
  diorama.add(shadows(giftBox));

  // Choki, the pawn
  const choki = standee(cutout(280, 340, drawChoki), 1.35, 1.64);
  diorama.add(choki);
  let chokiIndex = 5;
  const chokiSpot = (index: number) => {
    const { row, col } = ring[index];
    return cellPosition(row, col).add(new THREE.Vector3(0.1, TILE_TOP, -0.2));
  };
  choki.position.copy(chokiSpot(chokiIndex));

  // Dice
  const dieMaterials = dieFaceValues.map((value) => new THREE.MeshStandardMaterial({ map: dieFace(value), roughness: 0.55 }));
  const DIE = 0.5;
  const dice = [0, 1].map((i) => {
    const die = new THREE.Mesh(new RoundedBoxGeometry(DIE, DIE, DIE, 3, 0.07), dieMaterials);
    die.position.set(-0.55 + i * 1.0, TILE_TOP + DIE / 2, 1.55 + i * 0.25);
    die.quaternion.setFromEuler(new THREE.Euler(0, 0.4 + i * 0.7, 0)).multiply(new THREE.Quaternion().setFromEuler(faceUp[i === 0 ? 5 : 3]));
    diorama.add(shadows(die));
    return die;
  });

  // Themes
  const backdrops = { light: backdropFace("light"), dark: backdropFace("dark") };
  function setTheme(theme: Theme) {
    const evening = theme === "dark";
    plinthTop.color.set(evening ? "#1b1b1b" : "#f1f1f0");
    plinthEdge.color.set(evening ? "#4d5573" : "#dcdde3");
    wallFace.map = backdrops[theme];
    wallFace.needsUpdate = true;
    skylineFront.map = skylineCutouts[theme].front;
    skylineFront.needsUpdate = true;
    hemisphere.color.set(evening ? "#c9d2ff" : "#ffffff");
    hemisphere.groundColor.set(evening ? "#5a4a3a" : "#e8d8bf");
    hemisphere.intensity = evening ? 1.1 : 1.6;
    ambient.intensity = evening ? 0.45 : 0.6;
    key.color.set(evening ? "#ffe2bf" : "#fff6ea");
    key.intensity = evening ? 1.5 : 2.4;
    fill.intensity = evening ? 0.5 : 0.9;
    lantern.intensity = evening ? 10 : 0;
    (ground.material as THREE.ShadowMaterial).opacity = evening ? 0.3 : 0.12;
    requestRender();
  }

  // Animation
  const animations = new Set<(now: number) => boolean>();
  const animate = (duration: number, step: (t: number) => void) =>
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

  function floatPoints(text: string, positive: boolean, at: THREE.Vector3) {
    const texture = pointsCard(text, positive);
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), material);
    card.position.copy(at).setY(TILE_TOP + 1.5);
    diorama.add(card);
    void animate(1100, (t) => {
      card.quaternion.copy(camera.quaternion).premultiply(diorama.quaternion.clone().invert());
      card.position.y = TILE_TOP + 1.5 + easeOutCubic(t) * 0.7;
      material.opacity = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
      if (t === 1) {
        diorama.remove(card);
        card.geometry.dispose();
        material.dispose();
        texture.dispose();
      }
    });
  }

  function landingPoints(tile: Tile): [string, boolean] | undefined {
    if (tile.kind === "plus") return [`+${tile.value}`, true];
    if (tile.kind === "minus") return [`-${tile.value}`, false];
    if (tile.kind === "thr") return ["THR!", true];
    if (tile.kind === "jam") return ["Macet", false];
    return undefined;
  }

  let rolling = false;

  async function roll(): Promise<[number, number] | undefined> {
    if (rolling) return undefined;
    rolling = true;
    const values: [number, number] = [1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)];

    await Promise.all(
      dice.map((die, i) => {
        const start = die.quaternion.clone();
        const end = new THREE.Quaternion()
          .setFromEuler(new THREE.Euler(0, Math.random() * Math.PI * 2, 0))
          .multiply(new THREE.Quaternion().setFromEuler(faceUp[values[i]]));
        const axis = new THREE.Vector3(Math.random() - 0.5, 0.4, Math.random() - 0.5).normalize();
        const spins = Math.PI * 2 * (2 + i);
        const spin = new THREE.Quaternion();
        const restY = TILE_TOP + DIE / 2;
        return animate(820 + i * 110, (t) => {
          const eased = easeOutCubic(t);
          spin.setFromAxisAngle(axis, spins * (1 - eased));
          die.quaternion.copy(start).slerp(end, eased).premultiply(spin);
          // One big hop, then a small bounce.
          const hop = t < 0.7 ? Math.sin((t / 0.7) * Math.PI) * 1.3 : Math.sin(((t - 0.7) / 0.3) * Math.PI) * 0.15;
          die.position.y = restY + hop;
        });
      }),
    );

    const steps = values[0] + values[1];
    for (let i = 0; i < steps; i++) {
      const from = chokiSpot(chokiIndex);
      chokiIndex = (chokiIndex + 1) % ring.length;
      const to = chokiSpot(chokiIndex);
      if (chokiIndex === 0) floatPoints("+10", true, to);
      const tile = tileMeshes[chokiIndex];
      await animate(200, (t) => {
        choki.position.lerpVectors(from, to, easeInOut(t));
        choki.position.y = TILE_TOP + Math.sin(Math.PI * t) * 0.55;
        const stretch = 1 + Math.sin(Math.PI * t) * 0.1;
        choki.scale.set(1 / Math.sqrt(stretch), stretch, 1);
        // The tile dips a little as Choki lands on it.
        tile.position.y = FRAME_TOP + TILE_HEIGHT / 2 - (t > 0.85 ? Math.sin(((t - 0.85) / 0.15) * Math.PI) * 0.04 : 0);
      });
    }
    choki.scale.set(1, 1, 1);
    const points = landingPoints(ring[chokiIndex].tile);
    if (points) floatPoints(points[0], points[1], choki.position);
    rolling = false;
    options.onRolled?.(values);
    return values;
  }

  // Dice picking
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const hitsDice = () => {
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObjects([...dice, choki], true).length > 0;
  };
  const onPointerMove = (event: PointerEvent) => {
    const bounds = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
    canvas.style.cursor = hitsDice() ? "pointer" : "";
  };
  const onPointerLeave = () => {
    canvas.style.cursor = "";
  };
  const onClick = (event: MouseEvent) => {
    onPointerMove(event as PointerEvent);
    if (hitsDice()) void roll();
  };
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerleave", onPointerLeave);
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
    // Pull back on narrow screens so the whole base stays in frame.
    const distance = (camera.aspect < 1.25 ? 1.25 / Math.max(camera.aspect, 0.65) : 1) * 1.16;
    camera.position.copy(cameraHome).multiplyScalar(distance);
    camera.lookAt(0, 1.75, -0.8);
    camera.updateProjectionMatrix();
    requestRender();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  setTheme(options.theme);
  resize();

  return {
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
      canvas.removeEventListener("pointerleave", onPointerLeave);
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
