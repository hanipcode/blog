import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { canvasTexture, cutout, font, paperGrain, shadows, standee } from "./diorama-kit";
import { drawKetupat, drawLeaf, drawMiniBoard } from "./shopee-poly-board";

// A cutaway living room at Lebaran: two kids on the sofa playing ShopeePoly on
// a tablet while their mother cooks opor in the kitchen.

const ROOM = 10;
const FLOOR_HEIGHT = 0.5;
const FLOOR_TOP = FLOOR_HEIGHT;
const WALL_HEIGHT = 5;
const WALL_THICKNESS = 0.3;
const INNER = -ROOM / 2 + WALL_THICKNESS;

const palette = {
  outline: "#3b2a22",
  paint: "#f6ead6",
  wainscot: "#a9c49d",
  trim: "#87a87c",
  sofa: "#e3a83b",
  sofaShade: "#c98f2a",
  green: "#3e8e5e",
  gold: "#e8b93c",
  skin: "#e9b98f",
  skinDeep: "#c98f66",
};

const WALL_PX = 1024;
const WALL_PY = 512;
const wallY = (y: number) => (1 - y / WALL_HEIGHT) * WALL_PY;

function wallBase(ctx: CanvasRenderingContext2D, wainscotTo: number) {
  ctx.fillStyle = palette.paint;
  ctx.fillRect(0, 0, WALL_PX, WALL_PY);
  ctx.fillStyle = palette.wainscot;
  ctx.fillRect(0, wallY(1.5), wainscotTo, WALL_PY);
  ctx.fillStyle = palette.trim;
  ctx.fillRect(0, wallY(1.5) - 6, wainscotTo, 10);
  ctx.fillStyle = "rgba(0,0,0,0.05)";
  for (let x = 24; x < wainscotTo; x += 48) ctx.fillRect(x, wallY(1.5) + 6, 3, WALL_PY);
}

function drawWindow(ctx: CanvasRenderingContext2D, left: number, top: number, width: number, height: number) {
  const sky = ctx.createLinearGradient(0, top, 0, top + height);
  sky.addColorStop(0, "#8fd0f2");
  sky.addColorStop(1, "#d8f0fb");
  ctx.fillStyle = sky;
  ctx.fillRect(left, top, width, height);
  ctx.fillStyle = "#6fb36b";
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(left + (width / 4) * i, top + height * 0.95, width * 0.18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(left + width * 0.3, top + height * 0.3, width * 0.14, height * 0.06, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fbf7ef";
  ctx.lineWidth = 12;
  ctx.strokeRect(left, top, width, height);
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(left + width / 2, top);
  ctx.lineTo(left + width / 2, top + height);
  ctx.moveTo(left, top + height / 2);
  ctx.lineTo(left + width, top + height / 2);
  ctx.stroke();
  // Curtains
  ctx.fillStyle = "#e9877a";
  for (const side of [-1, 1]) {
    const x = side < 0 ? left - 26 : left + width - 10;
    ctx.beginPath();
    ctx.moveTo(x, top - 14);
    ctx.lineTo(x + 36, top - 14);
    ctx.quadraticCurveTo(x + 18 + side * -10, top + height * 0.6, x + 30, top + height + 10);
    ctx.lineTo(x + 4, top + height + 10);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#b9805a";
  ctx.fillRect(left - 34, top - 20, width + 68, 8);
}

function drawBunting(ctx: CanvasRenderingContext2D, from: number, to: number, y: number) {
  const colors = [palette.green, palette.gold, "#fbf3e2"];
  ctx.strokeStyle = "#7a5a3a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(from, y);
  ctx.quadraticCurveTo((from + to) / 2, y + 36, to, y);
  ctx.stroke();
  const count = Math.floor(Math.abs(to - from) / 46);
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = from + (to - from) * t;
    const sag = y + 72 * t * (1 - t);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(x - 17, sag);
    ctx.lineTo(x + 17, sag);
    ctx.lineTo(x, sag + 40);
    ctx.closePath();
    ctx.fill();
  }
}

// Left wall, living room side. Its inner face maps z = +5 (front) to the left of the canvas.
function leftWallFace() {
  return canvasTexture(WALL_PX, WALL_PY, (ctx) => {
    const z = (value: number) => ((ROOM / 2 - value) / ROOM) * WALL_PX;
    wallBase(ctx, WALL_PX);
    drawWindow(ctx, z(4.4), wallY(4.0), z(2.9) - z(4.4), wallY(2.0) - wallY(4.0));
    drawBunting(ctx, z(2.2), z(-4.6), wallY(4.75));
    paperGrain(ctx, WALL_PX, WALL_PY, 0.05);
  });
}

// Back wall: living room on the left, kitchen on the right.
function backWallFace() {
  return canvasTexture(WALL_PX, WALL_PY, (ctx) => {
    const x = (value: number) => ((value - INNER) / (ROOM / 2 - INNER)) * WALL_PX;
    wallBase(ctx, x(0.25));

    // Selamat Hari Raya banner
    const left = x(-4.3);
    const right = x(-0.6);
    const top = wallY(4.45);
    const bottom = wallY(3.55);
    ctx.fillStyle = palette.green;
    ctx.beginPath();
    ctx.roundRect(left, top, right - left, bottom - top, 10);
    ctx.fill();
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 5;
    ctx.strokeRect(left + 8, top + 8, right - left - 16, bottom - top - 16);
    ctx.fillStyle = "#fbf3e2";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = font(800, 40);
    ctx.fillText("Selamat Hari Raya", (left + right) / 2, (top + bottom) / 2 + 2);

    // Framed mosque picture
    const fx = x(-2.45);
    const fy = wallY(2.95);
    ctx.fillStyle = palette.gold;
    ctx.fillRect(fx - 52, fy, 104, 78);
    ctx.fillStyle = "#24543d";
    ctx.fillRect(fx - 44, fy + 8, 88, 62);
    ctx.fillStyle = "#fbf3e2";
    ctx.beginPath();
    ctx.arc(fx, fy + 46, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(fx - 22, fy + 46, 44, 18);
    ctx.fillRect(fx - 34, fy + 30, 6, 34);
    ctx.fillRect(fx + 28, fy + 30, 6, 34);
    ctx.beginPath();
    ctx.arc(fx + 26, fy + 20, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#24543d";
    ctx.beginPath();
    ctx.arc(fx + 29, fy + 18, 6, 0, Math.PI * 2);
    ctx.fill();

    // Kitchen backsplash
    const tileTop = wallY(2.65);
    const tileBottom = wallY(1.45);
    ctx.fillStyle = "#f4f7f6";
    ctx.fillRect(x(0.35), tileTop, x(4.95) - x(0.35), tileBottom - tileTop);
    ctx.strokeStyle = "#cfdcd8";
    ctx.lineWidth = 2;
    for (let tx = x(0.35); tx < x(4.95); tx += 22) {
      ctx.beginPath();
      ctx.moveTo(tx, tileTop);
      ctx.lineTo(tx, tileBottom);
      ctx.stroke();
    }
    for (let ty = tileTop; ty < tileBottom; ty += 22) {
      ctx.beginPath();
      ctx.moveTo(x(0.35), ty);
      ctx.lineTo(x(4.95), ty);
      ctx.stroke();
    }
    drawWindow(ctx, x(1.2), wallY(4.3), x(3.2) - x(1.2), wallY(2.95) - wallY(4.3));
    paperGrain(ctx, WALL_PX, WALL_PY, 0.05);
  });
}

function floorFace() {
  return canvasTexture(1024, 1024, (ctx) => {
    const tones = ["#c8925a", "#bd8650", "#d19c63", "#c48d57"];
    const row = 64;
    for (let y = 0, r = 0; y < 1024; y += row, r++) {
      let x = -((r * 173) % 300);
      while (x < 1024) {
        const length = 220 + ((x * 31 + r * 97) % 260);
        ctx.fillStyle = tones[(r + Math.floor(x / 97)) % tones.length];
        ctx.fillRect(x, y, length, row);
        ctx.strokeStyle = "rgba(90, 55, 25, 0.35)";
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, length, row);
        ctx.strokeStyle = "rgba(90, 55, 25, 0.1)";
        ctx.lineWidth = 2;
        for (let g = 1; g < 3; g++) {
          ctx.beginPath();
          ctx.moveTo(x + 10, y + (row / 3) * g);
          ctx.bezierCurveTo(x + length * 0.3, y + (row / 3) * g - 6, x + length * 0.6, y + (row / 3) * g + 6, x + length - 10, y + (row / 3) * g);
          ctx.stroke();
        }
        x += length;
      }
    }
    paperGrain(ctx, 1024, 1024, 0.05);
  });
}

function floorEdge() {
  return canvasTexture(512, 64, (ctx) => {
    ctx.fillStyle = "#a8743f";
    ctx.fillRect(0, 0, 512, 64);
    ctx.fillStyle = "#c8925a";
    ctx.fillRect(0, 0, 512, 16);
    ctx.fillStyle = "rgba(60, 35, 15, 0.25)";
    ctx.fillRect(0, 16, 512, 3);
    paperGrain(ctx, 512, 64, 0.08);
  });
}

function rugFace() {
  return canvasTexture(512, 512, (ctx) => {
    ctx.fillStyle = "#b94a3c";
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = "#f3e3c3";
    ctx.fillRect(28, 28, 456, 456);
    ctx.fillStyle = "#2f7f78";
    ctx.fillRect(48, 48, 416, 416);
    ctx.fillStyle = "#f3e3c3";
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        ctx.save();
        ctx.translate(112 + i * 96, 112 + j * 96);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-18, -18, 36, 36);
        ctx.restore();
      }
    }
    paperGrain(ctx, 512, 512, 0.08);
  });
}

function cabinetFront() {
  return canvasTexture(512, 192, (ctx) => {
    ctx.fillStyle = "#d9b48a";
    ctx.fillRect(0, 0, 512, 192);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = "#9fd3c7";
      ctx.fillRect(12 + i * 125, 14, 113, 164);
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.lineWidth = 3;
      ctx.strokeRect(22 + i * 125, 24, 93, 144);
      ctx.fillStyle = "#6b5a48";
      ctx.fillRect(i % 2 === 0 ? 100 + i * 125 : 26 + i * 125, 80, 6, 30);
    }
    paperGrain(ctx, 512, 192, 0.06);
  });
}

function stroke(ctx: CanvasRenderingContext2D) {
  ctx.lineWidth = 6;
  ctx.strokeStyle = palette.outline;
  ctx.stroke();
}

interface KidStyle {
  skin: string;
  outfit: string;
  trim: string;
  legs: string;
  headwear: "peci" | "hijab";
  // Which side the tablet is on, so the arms reach toward it.
  reach: -1 | 1;
}

function drawKid(style: KidStyle) {
  return (ctx: CanvasRenderingContext2D) => {
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    // Shins and shoes, dangling over the sofa edge
    for (const x of [124, 176]) {
      ctx.fillStyle = style.legs;
      ctx.beginPath();
      ctx.roundRect(x - 17, 250, 34, 96, 12);
      ctx.fill();
      stroke(ctx);
      ctx.fillStyle = "#4a3a32";
      ctx.beginPath();
      ctx.ellipse(x, 352, 22, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      stroke(ctx);
    }
    // Lap
    ctx.fillStyle = style.legs;
    ctx.beginPath();
    ctx.roundRect(88, 222, 124, 44, 20);
    ctx.fill();
    stroke(ctx);
    // Body
    ctx.fillStyle = style.outfit;
    ctx.beginPath();
    ctx.roundRect(96, 138, 108, 106, 30);
    ctx.fill();
    stroke(ctx);
    ctx.strokeStyle = style.trim;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(150, 146);
    ctx.lineTo(150, 196);
    ctx.stroke();
    // Arms reaching toward the tablet on the lap
    const hand = 150 + style.reach * 52;
    for (const side of [-1, 1]) {
      ctx.strokeStyle = palette.outline;
      ctx.lineWidth = 30;
      ctx.beginPath();
      ctx.moveTo(150 + side * 50, 160);
      ctx.quadraticCurveTo(150 + side * 62, 210, hand + side * 14, 232);
      ctx.stroke();
      ctx.strokeStyle = style.outfit;
      ctx.lineWidth = 18;
      ctx.stroke();
      ctx.fillStyle = style.skin;
      ctx.beginPath();
      ctx.arc(hand + side * 14, 234, 12, 0, Math.PI * 2);
      ctx.fill();
      stroke(ctx);
    }
    // Hijab drapes behind the head and over the shoulders
    if (style.headwear === "hijab") {
      ctx.fillStyle = "#f2a7b8";
      ctx.beginPath();
      ctx.moveTo(84, 160);
      ctx.quadraticCurveTo(84, 30, 150, 30);
      ctx.quadraticCurveTo(216, 30, 216, 160);
      ctx.quadraticCurveTo(150, 184, 84, 160);
      ctx.fill();
      stroke(ctx);
    }
    // Head
    ctx.fillStyle = style.skin;
    ctx.beginPath();
    ctx.ellipse(150, 98, style.headwear === "hijab" ? 40 : 48, style.headwear === "hijab" ? 44 : 50, 0, 0, Math.PI * 2);
    ctx.fill();
    stroke(ctx);
    if (style.headwear === "peci") {
      ctx.fillStyle = "#2b2b2f";
      ctx.beginPath();
      ctx.moveTo(108, 70);
      ctx.lineTo(114, 36);
      ctx.lineTo(186, 36);
      ctx.lineTo(192, 70);
      ctx.closePath();
      ctx.fill();
      stroke(ctx);
      ctx.fillStyle = "#2b2b2f";
      ctx.fillRect(100, 74, 10, 22);
      ctx.fillRect(190, 74, 10, 22);
    }
    // Face, looking down at the game
    ctx.strokeStyle = palette.outline;
    ctx.lineWidth = 5;
    for (const x of [132, 168]) {
      ctx.beginPath();
      ctx.arc(x, 104, 7, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    ctx.fillStyle = "#f4a09a";
    for (const x of [122, 178]) {
      ctx.beginPath();
      ctx.ellipse(x, 120, 9, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(150, 122, 9, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  };
}

// Mother at the stove, seen from behind
function drawMother(ctx: CanvasRenderingContext2D) {
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  // Gamis
  ctx.fillStyle = "#8f3b4a";
  ctx.beginPath();
  ctx.moveTo(92, 190);
  ctx.lineTo(208, 190);
  ctx.quadraticCurveTo(236, 380, 246, 532);
  ctx.lineTo(54, 532);
  ctx.quadraticCurveTo(64, 380, 92, 190);
  ctx.fill();
  stroke(ctx);
  ctx.strokeStyle = "rgba(0,0,0,0.15)";
  ctx.lineWidth = 4;
  for (const x of [120, 180]) {
    ctx.beginPath();
    ctx.moveTo(x, 300);
    ctx.lineTo(x + (x < 150 ? -16 : 16), 520);
    ctx.stroke();
  }
  // Left arm hanging, right elbow out while stirring
  ctx.strokeStyle = palette.outline;
  ctx.lineWidth = 40;
  ctx.beginPath();
  ctx.moveTo(98, 210);
  ctx.quadraticCurveTo(80, 300, 88, 360);
  ctx.moveTo(202, 210);
  ctx.lineTo(250, 286);
  ctx.lineTo(214, 318);
  ctx.stroke();
  ctx.strokeStyle = "#8f3b4a";
  ctx.lineWidth = 28;
  ctx.stroke();
  ctx.fillStyle = palette.skinDeep;
  ctx.beginPath();
  ctx.arc(88, 368, 13, 0, Math.PI * 2);
  ctx.fill();
  stroke(ctx);
  // Hijab, draped over the shoulders and back
  ctx.fillStyle = "#5f9e8f";
  ctx.beginPath();
  ctx.moveTo(150, 34);
  ctx.quadraticCurveTo(222, 34, 226, 120);
  ctx.quadraticCurveTo(236, 220, 210, 268);
  ctx.quadraticCurveTo(150, 290, 90, 268);
  ctx.quadraticCurveTo(64, 220, 74, 120);
  ctx.quadraticCurveTo(78, 34, 150, 34);
  ctx.fill();
  stroke(ctx);
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(150, 60);
  ctx.quadraticCurveTo(140, 180, 150, 270);
  ctx.stroke();
  // Sandals
  ctx.fillStyle = "#4a3a32";
  for (const x of [118, 182]) {
    ctx.beginPath();
    ctx.ellipse(x, 540, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSteam(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#ffffff";
  for (const [x, y, r] of [[60, 150, 34], [90, 110, 40], [70, 62, 30], [100, 34, 22]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCat(ctx: CanvasRenderingContext2D) {
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  // Tail curled around the front
  ctx.strokeStyle = palette.outline;
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo(236, 128);
  ctx.quadraticCurveTo(250, 170, 160, 166);
  ctx.stroke();
  ctx.strokeStyle = "#f0a04b";
  ctx.lineWidth = 18;
  ctx.stroke();
  // Body
  ctx.fillStyle = "#f0a04b";
  ctx.beginPath();
  ctx.ellipse(170, 116, 84, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  stroke(ctx);
  ctx.strokeStyle = "#c97a2c";
  ctx.lineWidth = 7;
  for (const x of [150, 178, 206]) {
    ctx.beginPath();
    ctx.moveTo(x, 72);
    ctx.quadraticCurveTo(x + 8, 92, x, 110);
    ctx.stroke();
  }
  // Head with ears, eyes shut
  ctx.fillStyle = "#f0a04b";
  for (const [x1, x2] of [[52, 78], [94, 120]]) {
    ctx.beginPath();
    ctx.moveTo(x1, 84);
    ctx.lineTo((x1 + x2) / 2, 46);
    ctx.lineTo(x2, 84);
    ctx.closePath();
    ctx.fill();
    stroke(ctx);
  }
  ctx.beginPath();
  ctx.ellipse(86, 112, 48, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  stroke(ctx);
  ctx.strokeStyle = palette.outline;
  ctx.lineWidth = 5;
  for (const x of [70, 102]) {
    ctx.beginPath();
    ctx.arc(x, 108, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = "#f4a09a";
  ctx.beginPath();
  ctx.arc(86, 124, 5, 0, Math.PI * 2);
  ctx.fill();
}

function hangingKetupat(ctx: CanvasRenderingContext2D) {
  drawKetupat(ctx, 80, 92, 140);
}

export interface LebaranRoom {
  group: THREE.Group;
  tablet: THREE.Object3D;
  tabletHit: THREE.Object3D;
}

export function buildRoom(): LebaranRoom {
  const group = new THREE.Group();
  const mat = (color: string, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
  const box = (w: number, h: number, d: number, material: THREE.Material | THREE.Material[], radius = 0.03) =>
    shadows(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, radius), material));
  const facing = Math.PI / 4;

  // Floor slab: the room's own base
  const edge = new THREE.MeshStandardMaterial({ map: floorEdge(), roughness: 0.9 });
  const floor = box(ROOM, FLOOR_HEIGHT, ROOM, [edge, edge, new THREE.MeshStandardMaterial({ map: floorFace(), roughness: 0.8 }), edge, edge, edge], 0.05);
  floor.position.y = FLOOR_HEIGHT / 2;
  floor.castShadow = false;
  group.add(floor);

  // Walls
  const wallEdge = mat("#efe3cf", 0.9);
  const leftWall = box(WALL_THICKNESS, WALL_HEIGHT, ROOM, [
    new THREE.MeshStandardMaterial({ map: leftWallFace(), roughness: 0.9 }),
    wallEdge, wallEdge, wallEdge, wallEdge, wallEdge,
  ]);
  leftWall.position.set(-ROOM / 2 + WALL_THICKNESS / 2, FLOOR_TOP + WALL_HEIGHT / 2, 0);
  const backWall = box(ROOM - WALL_THICKNESS, WALL_HEIGHT, WALL_THICKNESS, [
    wallEdge, wallEdge, wallEdge, wallEdge,
    new THREE.MeshStandardMaterial({ map: backWallFace(), roughness: 0.9 }),
    wallEdge,
  ]);
  backWall.position.set(WALL_THICKNESS / 2, FLOOR_TOP + WALL_HEIGHT / 2, -ROOM / 2 + WALL_THICKNESS / 2);
  group.add(leftWall, backWall);

  // Rug and low table
  const rug = box(2.8, 0.04, 3.8, [mat("#b94a3c"), mat("#b94a3c"), new THREE.MeshStandardMaterial({ map: rugFace(), roughness: 1 }), mat("#b94a3c"), mat("#b94a3c"), mat("#b94a3c")], 0.015);
  rug.position.set(-1.9, FLOOR_TOP + 0.02, -0.85);
  rug.castShadow = false;
  group.add(rug);

  const wood = mat("#a8743f", 0.7);
  const tableTop = box(1.15, 0.1, 1.9, wood);
  tableTop.position.set(-1.9, FLOOR_TOP + 0.6, -0.85);
  group.add(tableTop);
  for (const [dx, dz] of [[-0.45, -0.8], [0.45, -0.8], [-0.45, 0.8], [0.45, 0.8]]) {
    const leg = box(0.1, 0.55, 0.1, wood, 0.02);
    leg.position.set(-1.9 + dx, FLOOR_TOP + 0.28, -0.85 + dz);
    group.add(leg);
  }
  // Toples of nastar and a glass of sirup
  const tableY = FLOOR_TOP + 0.65;
  for (const dz of [-0.45, 0.15]) {
    const cookies = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 20), mat("#e9a93a", 0.6)));
    cookies.position.set(-1.9, tableY + 0.11, -0.85 + dz);
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.32, 24),
      new THREE.MeshStandardMaterial({ color: "#dff1f2", transparent: true, opacity: 0.45, roughness: 0.15 }),
    );
    glass.position.set(-1.9, tableY + 0.16, -0.85 + dz);
    const lid = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.07, 24), mat("#c0392b", 0.5)));
    lid.position.set(-1.9, tableY + 0.35, -0.85 + dz);
    group.add(cookies, glass, lid);
  }
  const sirup = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.3, 16), mat("#e5484d", 0.3)));
  sirup.position.set(-1.75, tableY + 0.15, -0.85 + 0.7);
  group.add(sirup);

  // Sofa against the left wall
  const sofa = mat(palette.sofa);
  const sofaShade = mat(palette.sofaShade);
  const sofaZ = -0.85;
  const sofaX = INNER + 0.7;
  const seatBottom = FLOOR_TOP + 0.15;
  const seat = box(1.4, 0.5, 4.0, sofa, 0.08);
  seat.position.set(sofaX, seatBottom + 0.25, sofaZ);
  const back = box(0.4, 1.15, 4.0, sofaShade, 0.12);
  back.position.set(INNER + 0.2, seatBottom + 0.58, sofaZ);
  group.add(seat, back);
  for (const side of [-1, 1]) {
    const arm = box(1.4, 0.85, 0.34, sofaShade, 0.12);
    arm.position.set(sofaX, seatBottom + 0.42, sofaZ + side * 2.17);
    const cushion = box(1.15, 0.22, 1.9, sofa, 0.1);
    cushion.position.set(sofaX + 0.1, seatBottom + 0.61, sofaZ + side * 0.97);
    group.add(arm, cushion);
  }
  for (const [dx, dz] of [[-0.55, -1.9], [0.55, -1.9], [-0.55, 1.9], [0.55, 1.9]]) {
    const leg = box(0.12, 0.15, 0.12, mat("#5b4636"), 0.02);
    leg.position.set(sofaX + dx, FLOOR_TOP + 0.075, sofaZ + dz);
    group.add(leg);
  }
  const seatTop = seatBottom + 0.72;

  // The kids, sharing one tablet between them
  const kidHeight = 2.1;
  // Higher z is further left on screen, so the left kid reaches right and vice versa.
  const kids = [
    { z: sofaZ + 0.62, style: { skin: palette.skin, outfit: "#fbf7ef", trim: palette.gold, legs: "#3e6e8e", headwear: "peci", reach: 1 } as KidStyle },
    { z: sofaZ - 0.62, style: { skin: palette.skin, outfit: "#f4c2cf", trim: "#ffffff", legs: "#f4c2cf", headwear: "hijab", reach: -1 } as KidStyle },
  ];
  for (const { z, style } of kids) {
    const kid = standee(cutout(300, 380, drawKid(style)), kidHeight * (300 / 380), kidHeight);
    // The lap sits at ~35% of the drawing's height; put it on the seat.
    kid.position.set(sofaX + 0.35, seatTop - kidHeight * 0.33, z);
    kid.rotation.y = facing;
    group.add(kid);
  }

  const screen = canvasTexture(512, 360, (ctx) => drawMiniBoard(ctx, 512, 360));
  const tablet = new THREE.Group();
  const tabletBody = box(0.8, 0.05, 0.56, mat("#2b2b30", 0.4), 0.04);
  const tabletScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 0.49),
    new THREE.MeshStandardMaterial({ map: screen, emissive: "#ffffff", emissiveMap: screen, emissiveIntensity: 0.55, roughness: 0.3 }),
  );
  tabletScreen.rotation.x = -Math.PI / 2;
  tabletScreen.position.y = 0.03;
  tablet.add(tabletBody, tabletScreen);
  tablet.position.set(sofaX + 0.72, seatTop + 0.14, sofaZ);
  // Resting on their laps, tipped a little toward the viewer so the glowing game shows.
  tablet.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.45, 1.6, 0.45).normalize());
  tablet.rotateY(-Math.PI / 4);
  group.add(tablet);
  // A larger, invisible target so the tablet is easy to click.
  const tabletHit = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.7, 1.3),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }),
  );
  tabletHit.position.copy(tablet.position);
  group.add(tabletHit);

  // Hanging ketupat over the sofa
  for (const [z, drop] of [[1.3, 0.9], [0.1, 0.6], [-1.1, 1.05], [-2.4, 0.7], [-3.6, 0.95]] as const) {
    const ketupat = standee(cutout(160, 200, hangingKetupat), 0.55, 0.69);
    const top = FLOOR_TOP + WALL_HEIGHT - 0.35;
    ketupat.position.set(INNER + 0.12, top - drop - 0.69, z);
    ketupat.rotation.y = facing;
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, drop, 4), mat("#7a5a3a"));
    string.position.set(INNER + 0.12, top - drop / 2, z);
    group.add(ketupat, string);
  }

  // A sleeping cat on a floor cushion
  const cushion = box(1.1, 0.24, 1.1, mat("#3e8e5e"), 0.1);
  cushion.position.set(0.6, FLOOR_TOP + 0.12, 1.9);
  cushion.rotation.y = 0.3;
  const piping = box(1.16, 0.05, 1.16, mat(palette.gold), 0.04);
  piping.position.set(0.6, FLOOR_TOP + 0.12, 1.9);
  piping.rotation.y = 0.3;
  const cat = standee(cutout(300, 190, drawCat), 1.05, 0.66);
  cat.position.set(0.6, FLOOR_TOP + 0.2, 1.9);
  cat.rotation.y = facing;
  group.add(cushion, piping, cat);

  // Plant between the living room and the kitchen
  const pot = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.5, 20), mat("#c8643c")));
  pot.position.set(-0.3, FLOOR_TOP + 0.25, INNER + 0.5);
  const plant = standee(cutout(180, 190, drawLeaf), 1.3, 1.37);
  plant.position.set(-0.3, FLOOR_TOP + 0.4, INNER + 0.5);
  plant.rotation.y = facing;
  group.add(pot, plant);

  // Kitchen along the back wall
  const cabinetX = 2.6;
  const cabinetZ = INNER + 0.55;
  const light = mat("#d9b48a");
  const cabinet = box(4.3, 1.45, 1.1, [light, light, light, light, new THREE.MeshStandardMaterial({ map: cabinetFront(), roughness: 0.8 }), light]);
  cabinet.position.set(cabinetX, FLOOR_TOP + 0.725, cabinetZ);
  const counter = box(4.45, 0.1, 1.22, mat("#ece7df", 0.5));
  counter.position.set(cabinetX, FLOOR_TOP + 1.5, cabinetZ + 0.04);
  group.add(cabinet, counter);
  const counterTop = FLOOR_TOP + 1.55;

  const stove = box(1.35, 0.08, 0.8, mat("#2f2f33", 0.5), 0.02);
  stove.position.set(3.45, counterTop + 0.04, cabinetZ);
  group.add(stove);
  const pot1 = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.42, 28), mat("#d84a3a", 0.45)));
  pot1.position.set(3.15, counterTop + 0.29, cabinetZ);
  const opor = new THREE.Mesh(new THREE.CircleGeometry(0.33, 28), mat("#f0c35a", 0.6));
  opor.rotation.x = -Math.PI / 2;
  opor.position.set(3.15, counterTop + 0.47, cabinetZ);
  const pan = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.2, 24), mat("#2f7f78", 0.45)));
  pan.position.set(3.8, counterTop + 0.18, cabinetZ + 0.05);
  const handle = box(0.5, 0.05, 0.08, mat("#2b2b30"), 0.02);
  handle.position.set(4.25, counterTop + 0.26, cabinetZ + 0.05);
  group.add(pot1, opor, pan, handle);

  const steam = cutout(160, 200, drawSteam);
  for (const [dx, scale] of [[-0.1, 1], [0.2, 0.7]] as const) {
    const puff = new THREE.Mesh(
      new THREE.PlaneGeometry(0.6 * scale, 0.75 * scale),
      new THREE.MeshBasicMaterial({ map: steam.front, transparent: true, opacity: 0.75, depthWrite: false }),
    );
    puff.position.set(3.15 + dx, counterTop + 0.95 + (1 - scale) * 0.4, cabinetZ + 0.1);
    puff.rotation.y = facing;
    group.add(puff);
  }

  const riceCooker = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.42, 24), mat("#fbf7ef", 0.4)));
  riceCooker.position.set(1.0, counterTop + 0.21, cabinetZ);
  const cookerLid = shadows(new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat("#fbf7ef", 0.4)));
  cookerLid.scale.y = 0.4;
  cookerLid.position.set(1.0, counterTop + 0.42, cabinetZ);
  group.add(riceCooker, cookerLid);

  const shelf = box(1.0, 0.08, 0.4, wood, 0.02);
  shelf.position.set(4.3, FLOOR_TOP + 3.4, INNER + 0.2);
  group.add(shelf);
  for (const [dx, color] of [[-0.3, "#e9a93a"], [0, "#c0392b"], [0.3, "#6fb36b"]] as const) {
    const jar = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.28, 16), mat(color, 0.5)));
    jar.position.set(4.3 + dx, FLOOR_TOP + 3.58, INNER + 0.2);
    group.add(jar);
  }

  const motherHeight = 2.75;
  const mother = standee(cutout(300, 560, drawMother), motherHeight * (300 / 560), motherHeight);
  mother.position.set(2.75, FLOOR_TOP, cabinetZ + 1.0);
  mother.rotation.y = facing;
  group.add(mother);

  return { group, tablet, tabletHit };
}
