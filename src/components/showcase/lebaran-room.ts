import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { canvasTexture, cutout, dot, font, limb, outline as stroke, paperGrain, shadows, standee } from "./diorama-kit";
import { drawChoki, drawKetupat, drawLeaf, drawMiniBoard } from "./shopee-poly-board";

// A cutaway living room on Lebaran day: relatives trade Eid greetings, kids
// play a paper board game on the rug, mom cooks opor, and a phone on the
// kitchen counter is open to ShopeePoly.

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
    const x = (value: number) => ((value - INNER) / (-INNER - INNER)) * WALL_PX;
    wallBase(ctx, x(0.25));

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
    ctx.fillRect(x(0.35), tileTop, x(4.7) - x(0.35), tileBottom - tileTop);
    ctx.strokeStyle = "#cfdcd8";
    ctx.lineWidth = 2;
    for (let tx = x(0.35); tx < x(4.7); tx += 22) {
      ctx.beginPath();
      ctx.moveTo(tx, tileTop);
      ctx.lineTo(tx, tileBottom);
      ctx.stroke();
    }
    for (let ty = tileTop; ty < tileBottom; ty += 22) {
      ctx.beginPath();
      ctx.moveTo(x(0.35), ty);
      ctx.lineTo(x(4.7), ty);
      ctx.stroke();
    }
    drawWindow(ctx, x(1.2), wallY(4.3), x(3.2) - x(1.2), wallY(2.95) - wallY(4.3));
    paperGrain(ctx, WALL_PX, WALL_PY, 0.05);
  });
}

// Right wall: the front door guests come through, and a clock. Its inner face maps z = -5 (back) to the left.
function rightWallFace() {
  return canvasTexture(WALL_PX, WALL_PY, (ctx) => {
    const z = (value: number) => ((value + ROOM / 2) / ROOM) * WALL_PX;
    wallBase(ctx, WALL_PX);
    const left = z(1.0);
    const right = z(3.0);
    const top = wallY(3.4);
    ctx.fillStyle = "#b9805a";
    ctx.fillRect(left - 10, top - 10, right - left + 20, WALL_PY - top + 10);
    ctx.fillStyle = "#9a6440";
    ctx.fillRect(left, top, right - left, WALL_PY - top);
    ctx.strokeStyle = "rgba(0,0,0,0.18)";
    ctx.lineWidth = 4;
    for (const [py, ph] of [[top + 16, 120], [top + 156, WALL_PY - top - 172]] as const) {
      ctx.strokeRect(left + 16, py, right - left - 32, ph);
    }
    ctx.fillStyle = palette.gold;
    ctx.beginPath();
    ctx.arc(right - 26, wallY(1.7), 7, 0, Math.PI * 2);
    ctx.fill();
    // Clock
    const cx = z(-1.6);
    const cy = wallY(3.7);
    ctx.fillStyle = "#fbf7ef";
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#6b4a2e";
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = palette.outline;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy - 22);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 16, cy + 6);
    ctx.stroke();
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
        const length = 220 + (((x * 31 + r * 97) % 260) + 260) % 260;
        ctx.fillStyle = tones[(((r + Math.floor(x / 97)) % tones.length) + tones.length) % tones.length];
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

interface Figure {
  x: number;
  facing: 1 | -1;
  outfit: string;
  lower: "sarong" | "gamis";
  headwear: "peci" | "hijab";
  headwearColor?: string;
  hand?: "out" | "tray" | "cane";
}

// An adult in profile, drawn around x = 0 facing right.
function drawFigure(ctx: CanvasRenderingContext2D, figure: Figure) {
  const skin = palette.skin;
  ctx.save();
  ctx.translate(figure.x, 0);
  ctx.scale(figure.facing, 1);
  if (figure.lower === "sarong") {
    for (const x of [-14, 14]) limb(ctx, [[x, 420], [x, 520]], "#2f3d56", 26);
    for (const x of [-10, 18]) {
      ctx.fillStyle = "#3a2e28";
      ctx.beginPath();
      ctx.ellipse(x + 10, 534, 22, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      stroke(ctx);
    }
    ctx.fillStyle = "#8a5a3c";
    ctx.beginPath();
    ctx.roundRect(-42, 320, 84, 120, 14);
    ctx.fill();
    stroke(ctx);
    ctx.fillStyle = "#d9a86b";
    for (let y = 340; y < 430; y += 22) {
      for (let x = -30; x < 40; x += 22) {
        ctx.beginPath();
        ctx.arc(x + ((y / 22) % 2) * 10, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    ctx.fillStyle = figure.outfit;
    ctx.beginPath();
    ctx.moveTo(-40, 300);
    ctx.lineTo(40, 300);
    ctx.lineTo(54, 528);
    ctx.lineTo(-54, 528);
    ctx.closePath();
    ctx.fill();
    stroke(ctx);
    ctx.fillStyle = "#3a2e28";
    ctx.beginPath();
    ctx.ellipse(20, 536, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    stroke(ctx);
  }
  ctx.fillStyle = figure.outfit;
  ctx.beginPath();
  ctx.roundRect(-46, 178, 92, 160, 30);
  ctx.fill();
  stroke(ctx);
  if (figure.lower === "sarong") {
    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(18, 190);
    ctx.lineTo(18, 250);
    ctx.stroke();
  }
  const hand = figure.hand ?? "out";
  if (hand === "out") {
    limb(ctx, [[12, 204], [44, 262], [96, 262]], figure.outfit, 24);
    dot(ctx, 98, 262, 13, skin);
  }
  if (hand === "tray") {
    // A tray of ketupat and a bowl of opor, carried out to the guests
    ctx.fillStyle = "#c9cdd2";
    ctx.beginPath();
    ctx.ellipse(104, 236, 66, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    stroke(ctx);
    ctx.fillStyle = "#fbf7ef";
    ctx.beginPath();
    ctx.arc(126, 222, 24, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    stroke(ctx);
    ctx.fillStyle = "#f0c35a";
    ctx.fillRect(106, 214, 40, 6);
    for (const x of [64, 88]) drawKetupat(ctx, x, 214, 44);
    limb(ctx, [[12, 204], [40, 252], [86, 250]], figure.outfit, 24);
    dot(ctx, 88, 248, 13, skin);
  }
  if (hand === "cane") {
    ctx.strokeStyle = "#6b4a2e";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(66, 530);
    ctx.lineTo(58, 322);
    ctx.quadraticCurveTo(54, 296, 34, 304);
    ctx.stroke();
    limb(ctx, [[12, 204], [30, 270], [56, 318]], figure.outfit, 24);
    dot(ctx, 58, 318, 13, skin);
  }

  // Head in profile
  const hx = 6;
  const hy = 118;
  if (figure.headwear === "hijab") {
    ctx.fillStyle = figure.headwearColor ?? "#efe1c6";
    ctx.beginPath();
    ctx.moveTo(-50, 210);
    ctx.quadraticCurveTo(-64, 60, 6, 58);
    ctx.quadraticCurveTo(62, 60, 58, 150);
    ctx.quadraticCurveTo(54, 210, -50, 210);
    ctx.fill();
    stroke(ctx);
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(hx + 16, hy + 6, 30, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    stroke(ctx);
  } else {
    dot(ctx, hx - 20, hy + 6, 11, skin);
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(hx, hy, 44, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    stroke(ctx);
    ctx.fillStyle = figure.headwearColor ?? "#2b2b2f";
    ctx.beginPath();
    ctx.moveTo(-42, 96);
    ctx.lineTo(-36, 62);
    ctx.lineTo(40, 62);
    ctx.lineTo(46, 96);
    ctx.closePath();
    ctx.fill();
    stroke(ctx);
  }
  // Nose, closed smiling eye, smile
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(hx + 44, hy + 10, 7, -Math.PI / 2, Math.PI / 2);
  ctx.fill();
  ctx.strokeStyle = palette.outline;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(hx + 26, hy - 2, 7, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(hx + 28, hy + 22, 10, 0.1 * Math.PI, 0.7 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = "#f4a09a";
  ctx.beginPath();
  ctx.ellipse(hx + 18, hy + 16, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Two relatives shaking hands, with an Eid greeting in a speech bubble.
// Little Shopee games tucked into speech bubbles, as easter eggs.
type BubbleArt = (ctx: CanvasRenderingContext2D) => void;

// Shopee Tanam: a watering can showering a sprout. Drawn in a 120 x 90 box.
const tanamArt: BubbleArt = (ctx) => {
  ctx.fillStyle = "#c8643c";
  ctx.beginPath();
  ctx.moveTo(62, 62);
  ctx.lineTo(98, 62);
  ctx.lineTo(93, 86);
  ctx.lineTo(67, 86);
  ctx.closePath();
  ctx.fill();
  stroke(ctx);
  ctx.strokeStyle = "#3e8e5e";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(80, 62);
  ctx.lineTo(80, 42);
  ctx.stroke();
  ctx.fillStyle = "#4caf50";
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(80 + dir * 10, 40, 11, 6, dir * -0.5, 0, Math.PI * 2);
    ctx.fill();
    stroke(ctx);
  }
  // Watering can, tilted toward the sprout
  ctx.save();
  ctx.translate(30, 26);
  ctx.rotate(0.35);
  ctx.fillStyle = "#ee4d2d";
  ctx.beginPath();
  ctx.roundRect(-18, -12, 32, 26, 6);
  ctx.fill();
  stroke(ctx);
  ctx.beginPath();
  ctx.moveTo(14, 4);
  ctx.lineTo(34, -6);
  ctx.lineWidth = 6;
  ctx.strokeStyle = palette.outline;
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#4fb3e8";
  for (const [x, y] of [[60, 24], [66, 34], [56, 36], [70, 22]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 2.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
};

// Choki, the ShopeePoly chicken.
const chokiArt: BubbleArt = (ctx) => {
  ctx.save();
  ctx.translate(26, 4);
  ctx.scale(0.24, 0.24);
  drawChoki(ctx);
  ctx.restore();
};

// A pair of dice.
const diceArt: BubbleArt = (ctx) => {
  const die = (x: number, y: number, angle: number, pips: [number, number][]) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = "#fbf8f1";
    ctx.beginPath();
    ctx.roundRect(-20, -20, 40, 40, 8);
    ctx.fill();
    stroke(ctx);
    ctx.fillStyle = palette.outline;
    for (const [px, py] of pips) {
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };
  die(42, 48, -0.25, [[-9, -9], [9, -9], [0, 0], [-9, 9], [9, 9]]);
  die(80, 40, 0.3, [[-9, -9], [0, 0], [9, 9]]);
};

// A rounded speech bubble with a tail, its art centered inside. Tail tip at (cx, top + 116 * scale).
function drawBubble(ctx: CanvasRenderingContext2D, cx: number, top: number, art: BubbleArt, scale = 1) {
  ctx.save();
  ctx.translate(cx, top);
  ctx.scale(scale, scale);
  ctx.translate(-cx, -top);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(cx - 74, top, 148, 98, 30);
  ctx.moveTo(cx - 12, top + 98);
  ctx.lineTo(cx, top + 116);
  ctx.lineTo(cx + 12, top + 98);
  ctx.fill();
  stroke(ctx);
  ctx.save();
  ctx.translate(cx - 60, top + 4);
  art(ctx);
  ctx.restore();
  ctx.restore();
}

const BUBBLE_SCALE = 1.35;
const BUBBLE_ROOM = 130;

// Two relatives shaking hands, with a speech bubble above them.
function drawGreeting(left: Omit<Figure, "x" | "facing">, right: Omit<Figure, "x" | "facing">, art: BubbleArt) {
  return (ctx: CanvasRenderingContext2D) => {
    drawBubble(ctx, 282, 6, art, BUBBLE_SCALE);
    ctx.save();
    ctx.translate(0, BUBBLE_ROOM);
    drawFigure(ctx, { ...left, x: 186, facing: 1 });
    drawFigure(ctx, { ...right, x: 378, facing: -1 });
    dot(ctx, 282, 262, 15, palette.skin);
    ctx.restore();
  };
}

function drawSingleFigure(figure: Omit<Figure, "x">) {
  return (ctx: CanvasRenderingContext2D) => drawFigure(ctx, { ...figure, x: 140 });
}

interface KidStyle {
  outfit: string;
  legs: string;
  hair: "peci" | "pigtails" | "short";
  pose: "dice" | "money" | "back";
}

// A kid sitting cross-legged on the rug, facing the viewer or turned away.
function drawSittingKid(style: KidStyle) {
  return (ctx: CanvasRenderingContext2D) => {
    const skin = palette.skin;
    const hairColor = "#2d211c";
    // Crossed legs
    ctx.fillStyle = style.legs;
    ctx.beginPath();
    ctx.ellipse(130, 262, 92, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    stroke(ctx);
    if (style.pose !== "back") {
      for (const x of [74, 186]) dot(ctx, x, 268, 13, "#fbf7ef");
    }
    // Arms that sit behind the body
    if (style.pose === "dice") limb(ctx, [[168, 160], [198, 120], [206, 72]], style.outfit, 20);
    if (style.pose === "back") {
      limb(ctx, [[90, 160], [70, 214], [86, 238]], style.outfit, 20);
      limb(ctx, [[170, 160], [190, 214], [174, 238]], style.outfit, 20);
    }
    // Body
    ctx.fillStyle = style.outfit;
    ctx.beginPath();
    ctx.roundRect(82, 138, 96, 122, 30);
    ctx.fill();
    stroke(ctx);
    if (style.pose === "dice") {
      limb(ctx, [[92, 162], [80, 210], [108, 238]], style.outfit, 20);
      dot(ctx, 110, 238, 11, skin);
      dot(ctx, 206, 66, 13, skin);
      ctx.fillStyle = "#fbf8f1";
      ctx.save();
      ctx.translate(222, 48);
      ctx.rotate(0.3);
      ctx.beginPath();
      ctx.roundRect(-11, -11, 22, 22, 4);
      ctx.fill();
      stroke(ctx);
      ctx.fillStyle = palette.outline;
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (style.pose === "money") {
      // A fan of play money held up proudly
      for (const [angle, color] of [[-0.5, "#f4a7b9"], [-0.17, "#9ad0f5"], [0.17, "#a8d8a0"], [0.5, "#f5d76e"]] as const) {
        ctx.save();
        ctx.translate(130, 214);
        ctx.rotate(angle);
        ctx.fillStyle = color;
        ctx.fillRect(-14, -58, 28, 52);
        ctx.strokeStyle = palette.outline;
        ctx.lineWidth = 4;
        ctx.strokeRect(-14, -58, 28, 52);
        ctx.restore();
      }
      limb(ctx, [[92, 162], [88, 212], [120, 214]], style.outfit, 20);
      limb(ctx, [[168, 162], [172, 212], [140, 214]], style.outfit, 20);
      dot(ctx, 122, 214, 11, skin);
      dot(ctx, 138, 214, 11, skin);
    }

    // Head
    if (style.pose === "back") {
      for (const x of [86, 174]) dot(ctx, x, 96, 10, skin);
      ctx.fillStyle = style.hair === "peci" ? "#2b2b2f" : hairColor;
      ctx.beginPath();
      ctx.ellipse(130, 92, 44, 46, 0, 0, Math.PI * 2);
      ctx.fill();
      stroke(ctx);
      return;
    }
    if (style.hair === "pigtails") {
      for (const x of [80, 180]) dot(ctx, x, 82, 18, hairColor);
    }
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(130, 92, 44, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    stroke(ctx);
    ctx.fillStyle = style.hair === "peci" ? "#2b2b2f" : hairColor;
    ctx.beginPath();
    if (style.hair === "peci") {
      ctx.moveTo(90, 70);
      ctx.lineTo(96, 40);
      ctx.lineTo(164, 40);
      ctx.lineTo(170, 70);
      ctx.closePath();
    } else {
      ctx.moveTo(86, 92);
      ctx.quadraticCurveTo(86, 44, 130, 44);
      ctx.quadraticCurveTo(174, 44, 174, 92);
      ctx.quadraticCurveTo(150, 66, 86, 92);
    }
    ctx.fill();
    stroke(ctx);
    // Excited face
    ctx.strokeStyle = palette.outline;
    ctx.lineWidth = 5;
    for (const x of [114, 146]) {
      ctx.beginPath();
      ctx.arc(x, 98, 7, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
    ctx.fillStyle = "#8f2f2e";
    ctx.beginPath();
    ctx.moveTo(116, 114);
    ctx.quadraticCurveTo(130, 138, 144, 114);
    ctx.closePath();
    ctx.fill();
    stroke(ctx);
  };
}

// A classic paper property-trading board, without any brand.
function paperBoardFace() {
  return canvasTexture(512, 512, (ctx) => {
    ctx.fillStyle = "#d7ecd9";
    ctx.fillRect(0, 0, 512, 512);
    const groups = ["#8a5a3c", "#8fd3f4", "#d9468f", "#f59e0b", "#e5484d", "#f5d90a", "#30a46c", "#3e63dd"];
    const cells = 11;
    const cell = 512 / cells;
    for (let i = 0; i < cells; i++) {
      for (const [col, row, side] of [[i, 0, 0], [i, cells - 1, 2], [0, i, 3], [cells - 1, i, 1]] as const) {
        const x = col * cell;
        const y = row * cell;
        ctx.fillStyle = "#fbf8ef";
        ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
        if (i === 0 || i === cells - 1 || (i + side) % 3 === 0) continue;
        ctx.fillStyle = groups[(Math.floor(i / 3) + side * 2) % groups.length];
        if (side === 0) ctx.fillRect(x + 1, y + cell - 12, cell - 2, 11);
        if (side === 2) ctx.fillRect(x + 1, y + 1, cell - 2, 11);
        if (side === 3) ctx.fillRect(x + cell - 12, y + 1, 11, cell - 2);
        if (side === 1) ctx.fillRect(x + 1, y + 1, 11, cell - 2);
      }
    }
    // Card piles in the middle
    for (const [x, y, color] of [[170, 170, "#f59e0b"], [290, 290, "#3e63dd"]] as const) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = color;
      ctx.fillRect(-36, -22, 72, 44);
      ctx.restore();
    }
    paperGrain(ctx, 512, 512, 0.06);
  });
}

function phoneScreen() {
  return canvasTexture(300, 560, (ctx) => {
    const sky = ctx.createLinearGradient(0, 0, 0, 560);
    sky.addColorStop(0, "#f05d3b");
    sky.addColorStop(1, "#f58a52");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 300, 560);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = font(900, 44);
    ctx.fillText("ShopeePoly", 150, 80);
    ctx.save();
    ctx.translate(18, 140);
    drawMiniBoard(ctx, 264, 264);
    ctx.restore();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(70, 446, 160, 60, 30);
    ctx.fill();
    ctx.fillStyle = "#ee4d2d";
    for (const [x, y] of [[132, 466], [150, 476], [168, 486]]) {
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  });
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
}

export function buildRoom(): LebaranRoom {
  const group = new THREE.Group();
  const mat = (color: string, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
  const box = (w: number, h: number, d: number, material: THREE.Material | THREE.Material[], radius = 0.03) =>
    shadows(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, radius), material));
  // Cut-outs face the viewer, who looks straight into the room.
  const facing = 0;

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
  const backWall = box(ROOM - WALL_THICKNESS * 2, WALL_HEIGHT, WALL_THICKNESS, [
    wallEdge, wallEdge, wallEdge, wallEdge,
    new THREE.MeshStandardMaterial({ map: backWallFace(), roughness: 0.9 }),
    wallEdge,
  ]);
  backWall.position.set(0, FLOOR_TOP + WALL_HEIGHT / 2, -ROOM / 2 + WALL_THICKNESS / 2);
  const rightWall = box(WALL_THICKNESS, WALL_HEIGHT, ROOM, [
    wallEdge,
    new THREE.MeshStandardMaterial({ map: rightWallFace(), roughness: 0.9 }),
    wallEdge, wallEdge, wallEdge, wallEdge,
  ]);
  rightWall.position.set(ROOM / 2 - WALL_THICKNESS / 2, FLOOR_TOP + WALL_HEIGHT / 2, 0);
  group.add(leftWall, backWall, rightWall);

  const wood = mat("#a8743f", 0.7);

  // The kids' corner: a rug with a paper board game, mid-turn
  const playX = 0.9;
  const playZ = 1.5;
  const rug = box(3.2, 0.04, 3.2, [mat("#b94a3c"), mat("#b94a3c"), new THREE.MeshStandardMaterial({ map: rugFace(), roughness: 1 }), mat("#b94a3c"), mat("#b94a3c"), mat("#b94a3c")], 0.015);
  rug.position.set(playX, FLOOR_TOP + 0.02, playZ);
  rug.castShadow = false;
  group.add(rug);
  const rugTop = FLOOR_TOP + 0.04;
  const paperBoard = box(1.7, 0.04, 1.7, [mat("#fbf8ef"), mat("#fbf8ef"), new THREE.MeshStandardMaterial({ map: paperBoardFace(), roughness: 0.85 }), mat("#fbf8ef"), mat("#fbf8ef"), mat("#fbf8ef")], 0.01);
  paperBoard.position.set(playX, rugTop + 0.02, playZ);
  paperBoard.rotation.y = 0.12;
  group.add(paperBoard);
  const boardTop = rugTop + 0.04;
  for (const [dx, dz, hotel] of [[-0.62, -0.3, false], [-0.62, -0.15, false], [0.3, -0.66, true], [0.66, 0.4, false], [-0.2, 0.66, true]] as const) {
    const piece = shadows(new THREE.Mesh(new THREE.BoxGeometry(hotel ? 0.16 : 0.09, 0.08, 0.09), mat(hotel ? "#e5484d" : "#30a46c", 0.6)));
    piece.position.set(playX + dx, boardTop + 0.04, playZ + dz);
    group.add(piece);
  }
  for (const [dx, dz, angle] of [[0.15, 0.05, 0.4], [-0.1, 0.25, 1.1]] as const) {
    const die = shadows(new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.12, 0.12, 2, 0.02), mat("#fbf8f1", 0.5)));
    die.position.set(playX + dx, boardTop + 0.06, playZ + dz);
    die.rotation.y = angle;
    group.add(die);
  }
  for (const [dx, dz, color] of [[1.05, -0.2, "#f4a7b9"], [1.0, 0.25, "#9ad0f5"], [-1.0, 0.6, "#a8d8a0"]] as const) {
    const money = shadows(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.16), mat(color, 0.9)));
    money.position.set(playX + dx, rugTop + 0.025, playZ + dz);
    money.rotation.y = 0.3;
    group.add(money);
  }
  // Toples of nastar on the rug
  for (const [dx, dz] of [[-1.15, 1.0], [-0.8, 1.25]] as const) {
    const cookies = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 20), mat("#e9a93a", 0.6)));
    cookies.position.set(playX + dx, rugTop + 0.11, playZ + dz);
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.32, 24),
      new THREE.MeshStandardMaterial({ color: "#dff1f2", transparent: true, opacity: 0.45, roughness: 0.15 }),
    );
    glass.position.set(playX + dx, rugTop + 0.16, playZ + dz);
    const lid = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.07, 24), mat("#c0392b", 0.5)));
    lid.position.set(playX + dx, rugTop + 0.35, playZ + dz);
    group.add(cookies, glass, lid);
  }
  const kidHeight = 1.3;
  const kidWidth = kidHeight * (260 / 300);
  const kidsAround: [number, number, KidStyle][] = [
    [-0.85, -0.85, { outfit: "#fbf7ef", legs: "#3e6e8e", hair: "peci", pose: "dice" }],
    [1.0, -0.95, { outfit: "#f4c2cf", legs: "#c9a3d9", hair: "pigtails", pose: "money" }],
    [0.95, 0.95, { outfit: "#f5d76e", legs: "#5b6b8a", hair: "short", pose: "back" }],
  ];
  for (const [dx, dz, style] of kidsAround) {
    const kid = standee(cutout(260, 300, drawSittingKid(style)), kidWidth, kidHeight);
    kid.position.set(playX + dx, rugTop - kidHeight * 0.04, playZ + dz);
    kid.rotation.y = facing;
    group.add(kid);
  }
  // The kid shaking the dice is thinking about the next roll.
  const kidBubble = standee(cutout(160, 124, (ctx) => drawBubble(ctx, 80, 4, diceArt)), 0.92, 0.71);
  kidBubble.position.set(playX - 0.85, rugTop + kidHeight * 0.98, playZ - 0.85);
  kidBubble.rotation.y = facing;
  group.add(kidBubble);

  // Relatives filling the living room
  const adultHeight = 2.9;
  const pairs: [number, number, Omit<Figure, "x" | "facing">, Omit<Figure, "x" | "facing">, BubbleArt][] = [
    [-1.7, INNER + 1.4, { outfit: "#7fb59a", lower: "sarong", headwear: "peci" }, { outfit: "#9c3f55", lower: "gamis", headwear: "hijab" }, tanamArt],
    [-3.4, -1.2, { outfit: "#e9c46a", lower: "gamis", headwear: "hijab", headwearColor: "#5f9e8f" }, { outfit: "#6c8ebf", lower: "gamis", headwear: "hijab", headwearColor: "#f2a7b8" }, chokiArt],
  ];
  // The drawing is taller than the figures by the room left for the bubble.
  const pairHeight = adultHeight * ((560 + BUBBLE_ROOM) / 560);
  for (const [x, z, left, right, art] of pairs) {
    const pair = standee(cutout(560, 560 + BUBBLE_ROOM, drawGreeting(left, right, art)), adultHeight, pairHeight);
    pair.position.set(x, FLOOR_TOP, z);
    pair.rotation.y = facing;
    group.add(pair);
  }
  const singles: [number, number, Omit<Figure, "x">][] = [
    [1.7, -2.3, { facing: -1, outfit: "#b5651d", lower: "sarong", headwear: "peci", hand: "tray" }],
    // Grandpa arriving through the front door
    [3.9, 2.3, { facing: -1, outfit: "#fbf7ef", lower: "sarong", headwear: "peci", headwearColor: "#fbf7ef", hand: "cane" }],
  ];
  for (const [x, z, figure] of singles) {
    const person = standee(cutout(280, 560, drawSingleFigure(figure)), adultHeight / 2, adultHeight);
    person.position.set(x, FLOOR_TOP, z);
    person.rotation.y = facing;
    group.add(person);
  }

  // Hanging ketupat along the left wall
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
  cushion.position.set(-2.5, FLOOR_TOP + 0.12, 2.8);
  cushion.rotation.y = 0.3;
  const piping = box(1.16, 0.05, 1.16, mat(palette.gold), 0.04);
  piping.position.set(-2.5, FLOOR_TOP + 0.12, 2.8);
  piping.rotation.y = 0.3;
  const cat = standee(cutout(300, 190, drawCat), 1.05, 0.66);
  cat.position.set(-2.5, FLOOR_TOP + 0.2, 2.8);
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
  const cabinetX = 2.55;
  const cabinetZ = INNER + 0.55;
  const light = mat("#d9b48a");
  const cabinet = box(4.2, 1.45, 1.1, [light, light, light, light, new THREE.MeshStandardMaterial({ map: cabinetFront(), roughness: 0.8 }), light]);
  cabinet.position.set(cabinetX, FLOOR_TOP + 0.725, cabinetZ);
  const counter = box(4.3, 0.1, 1.22, mat("#ece7df", 0.5));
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
  riceCooker.position.set(0.85, counterTop + 0.21, cabinetZ);
  const cookerLid = shadows(new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat("#fbf7ef", 0.4)));
  cookerLid.scale.y = 0.4;
  cookerLid.position.set(0.85, counterTop + 0.42, cabinetZ);
  group.add(riceCooker, cookerLid);

  // Someone's phone propped on the counter, open to ShopeePoly (the game itself sits beside the diorama)
  const phone = new THREE.Group();
  const phoneBody = box(0.4, 0.75, 0.04, mat("#2b2b30", 0.35), 0.05);
  const screen = phoneScreen();
  const phoneScreenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.35, 0.66),
    new THREE.MeshStandardMaterial({ map: screen, emissive: "#ffffff", emissiveMap: screen, emissiveIntensity: 0.5, roughness: 0.3 }),
  );
  phoneScreenMesh.position.z = 0.022;
  phone.add(phoneBody, phoneScreenMesh);
  // Propped against a little stand, leaning back toward the room, its bottom edge on the counter.
  phone.position.set(1.75, counterTop + 0.33, cabinetZ + 0.2);
  phone.rotation.set(-0.55, facing, 0, "YXZ");
  const phoneStand = box(0.36, 0.1, 0.22, mat("#d8c3a5", 0.8), 0.02);
  phoneStand.position.set(1.75, counterTop + 0.05, cabinetZ + 0.05);
  phoneStand.rotation.y = facing;
  group.add(phone, phoneStand);

  const shelf = box(1.0, 0.08, 0.4, wood, 0.02);
  shelf.position.set(3.95, FLOOR_TOP + 3.4, INNER + 0.2);
  group.add(shelf);
  for (const [dx, color] of [[-0.3, "#e9a93a"], [0, "#c0392b"], [0.3, "#6fb36b"]] as const) {
    const jar = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.28, 16), mat(color, 0.5)));
    jar.position.set(3.95 + dx, FLOOR_TOP + 3.58, INNER + 0.2);
    group.add(jar);
  }

  const motherHeight = 2.75;
  const mother = standee(cutout(300, 560, drawMother), motherHeight * (300 / 560), motherHeight);
  mother.position.set(3.5, FLOOR_TOP, cabinetZ + 1.0);
  mother.rotation.y = facing;
  group.add(mother);

  return { group };
}
