import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  canvasTexture,
  cardboardSurface,
  corrugatedEdge,
  cutout,
  easeInOut,
  easeOutCubic,
  font,
  paperGrain,
  shadows,
  standee,
  type Animate,
} from "./diorama-kit";

// The ShopeePoly Lebaran board as a cardboard toy: die-cut tiles, a pop-up
// logo, and Choki as a paper standee hopping toward the THR box.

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
const BASE_HEIGHT = 0;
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

export function drawKetupat(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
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

export function drawChoki(ctx: CanvasRenderingContext2D) {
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

export function drawLeaf(ctx: CanvasRenderingContext2D) {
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


const tileColor: Record<Tile["kind"], string> = {
  plus: color.cream,
  minus: color.salmon,
  ketupat: color.tealTile,
  thr: color.navy,
  jam: color.maroon,
  ride: color.cream,
  start: color.cream,
};

// A flat, phone-sized drawing of the board for the tablet screen in the room.
export function drawMiniBoard(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = color.orange;
  ctx.fillRect(0, 0, width, height);
  const size = Math.min(width, height) * 0.86;
  const left = (width - size) / 2;
  const top = (height - size) / 2;
  ctx.fillStyle = color.teal;
  ctx.fillRect(left, top, size, size);
  const cell = (size * 0.92) / 5;
  const inset = size * 0.04;
  for (const { row, col, tile } of ring) {
    ctx.fillStyle = tileColor[tile.kind];
    ctx.fillRect(left + inset + col * cell + 2, top + inset + row * cell + 2, cell - 4, cell - 4);
  }
  ctx.fillStyle = "#f6eedb";
  ctx.fillRect(left + inset + cell + 2, top + inset + cell + 2, cell * 3 - 4, cell * 3 - 4);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color.orange;
  ctx.font = font(900, cell * 0.55);
  ctx.fillText("SHOPEE", width / 2, height / 2 - cell * 0.32);
  ctx.fillText("POLY", width / 2, height / 2 + cell * 0.32);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(left + inset + cell * 0.5, top + inset + cell * 3.5, cell * 0.28, 0, Math.PI * 2);
  ctx.fill();
}

export interface ShopeePolyBoard {
  group: THREE.Group;
  pickables: THREE.Object3D[];
  roll: () => Promise<[number, number] | undefined>;
}

export function buildBoard(animate: Animate, camera: THREE.Camera): ShopeePolyBoard {
  const group = new THREE.Group();
  const cardboardTop = cardboardSurface();
  const footMaterial = new THREE.MeshStandardMaterial({ map: cardboardTop, roughness: 0.95 });

  // Teal board frame, printed on thinner cardboard
  const frameEdge = corrugatedEdge(8);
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
  group.add(shadows(boardFrame));

  // Die-cut tiles
  const tileEdgeMaterial = new THREE.MeshStandardMaterial({ map: corrugatedEdge(1), roughness: 0.95 });
  const tileGeometry = new RoundedBoxGeometry(CELL, TILE_HEIGHT, CELL, 2, 0.025);
  const tileMeshes = ring.map(({ row, col, tile }) => {
    const face = new THREE.MeshStandardMaterial({ map: tileFace(tile), roughness: 0.8 });
    const mesh = new THREE.Mesh(tileGeometry, [tileEdgeMaterial, tileEdgeMaterial, face, tileEdgeMaterial, tileEdgeMaterial, tileEdgeMaterial]);
    const at = cellPosition(row, col);
    mesh.position.set(at.x + jitter(0.03), FRAME_TOP + TILE_HEIGHT / 2, at.z + jitter(0.03));
    mesh.rotation.y = jitter(0.025);
    group.add(shadows(mesh));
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
  group.add(shadows(center));

  const logo = standee(cutout(520, 330, drawLogo), 3.0, 1.9, footMaterial);
  logo.position.set(0, TILE_TOP, -0.7);
  group.add(logo);

  for (const [x, z, flip] of [[-1.85, 1.5, 1], [1.95, 1.3, -1]] as const) {
    const leaf = standee(cutout(180, 190, drawLeaf), 0.9, 0.95, footMaterial);
    leaf.position.set(x, TILE_TOP, z);
    leaf.scale.x = flip;
    group.add(leaf);
  }

  // Kotak THR, the gift box Choki is racing toward
  const giftBox = new THREE.Group();
  const ribbonMaterial = new THREE.MeshStandardMaterial({ color: color.orange, roughness: 0.6 });
  const boxBody = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.6, 0.8, 2, 0.03), footMaterial);
  boxBody.position.y = 0.3;
  const lid = new THREE.Mesh(new RoundedBoxGeometry(0.88, 0.14, 0.88, 2, 0.03), footMaterial);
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
  group.add(shadows(giftBox));

  // Choki, the pawn
  const choki = standee(cutout(280, 340, drawChoki), 1.35, 1.64, footMaterial);
  group.add(choki);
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
    die.position.set(-0.55 + i * 1.0, TILE_TOP + DIE / 2, 1.05 + i * 0.25);
    die.quaternion.setFromEuler(new THREE.Euler(0, 0.4 + i * 0.7, 0)).multiply(new THREE.Quaternion().setFromEuler(faceUp[i === 0 ? 5 : 3]));
    group.add(shadows(die));
    return die;
  });

  function floatPoints(text: string, positive: boolean, at: THREE.Vector3) {
    const texture = pointsCard(text, positive);
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), material);
    card.position.copy(at).setY(TILE_TOP + 1.9);
    card.quaternion.copy(camera.quaternion);
    group.add(card);
    void animate(1100, (t) => {
      card.position.y = TILE_TOP + 1.9 + easeOutCubic(t) * 0.7;
      material.opacity = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
      if (t === 1) {
        group.remove(card);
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
    return values;
  }

  return { group, pickables: [...dice, choki], roll };
}
