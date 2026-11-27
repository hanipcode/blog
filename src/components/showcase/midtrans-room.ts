import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { canvasTexture, cutout, dot, font, inkOutline, limb, outline, shadows, standee } from "./diorama-kit";
import { arcAcrossTear, buildTornRoom, floorU, sideV, surface, torn, wallU, wallV } from "./torn-diorama";

// A cardboard diorama torn in two: on the left a coffee shop owner watches
// payments land on her Midtrans merchant dashboard; on the right a customer
// pays at the counter by scanning QRIS, and paper money flies across the tear.

export const midtrans = {
  navy: "#0b2149",
  blue: "#1e6ff1",
  green: "#22a06b",
};

const skin = "#e2a97f";
const { FLOOR_TOP } = torn;
const { FLOOR_PX, FLOOR_PY, WALL_PX, WALL_PY, SIDE_PX, SIDE_PY } = surface;

function paintFloor(ctx: CanvasRenderingContext2D) {
  // Back office: soft grey vinyl planks
  for (let y = 0, r = 0; y < FLOOR_PY; y += 60, r++) {
    let x = -((r * 137) % 240);
    while (x < FLOOR_PX / 2) {
      const length = 220 + ((((x * 29 + r * 83) % 200) + 200) % 200);
      ctx.fillStyle = r % 2 ? "#d9d6d0" : "#cfcbc4";
      ctx.fillRect(x, y, length, 60);
      ctx.strokeStyle = "rgba(0, 0, 0, 0.12)";
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, length, 60);
      x += length;
    }
  }
  // Coffee shop: black and white checkerboard
  const tile = 60;
  for (let y = 0, r = 0; y < FLOOR_PY; y += tile, r++) {
    for (let x = FLOOR_PX / 2, c = 0; x < FLOOR_PX; x += tile, c++) {
      ctx.fillStyle = (r + c) % 2 ? "#2b2b2f" : "#f1ece2";
      ctx.fillRect(x, y, tile, tile);
    }
  }
  // Doormat by the counter
  ctx.fillStyle = "#8a5a3c";
  ctx.fillRect(floorU(2.2), 560, 260, 110);
  ctx.strokeStyle = "#6b4228";
  ctx.lineWidth = 8;
  ctx.strokeRect(floorU(2.2) + 12, 572, 236, 86);
}

function drawShelfBoxes(ctx: CanvasRenderingContext2D, left: number, top: number) {
  ctx.fillStyle = "#b9805a";
  ctx.fillRect(left, top, 230, 10);
  ctx.fillRect(left, top + 90, 230, 10);
  const items: [number, number, number, string][] = [
    [8, 46, 44, "#c69a62"], [58, 34, 56, "#e9dcc7"], [96, 46, 44, "#c69a62"], [150, 30, 70, "#7a4a2e"],
  ];
  for (const [x, w, h, color] of items) {
    ctx.fillStyle = color;
    ctx.fillRect(left + x, top - h, w, h);
    ctx.strokeStyle = "rgba(0,0,0,0.15)";
    ctx.lineWidth = 3;
    ctx.strokeRect(left + x, top - h, w, h);
  }
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = ["#ffffff", "#e9dcc7", "#ffffff", "#c9a77a", "#ffffff"][i];
    ctx.fillRect(left + 10 + i * 44, top + 52, 34, 38);
  }
}

function paintBackWall(ctx: CanvasRenderingContext2D) {
  const mid = wallU(0);
  // Back office: warm cream with a corkboard of receipts and a calendar
  ctx.fillStyle = "#f3e8d6";
  ctx.fillRect(0, 0, mid, WALL_PY);
  ctx.fillStyle = "#e3d3bb";
  ctx.fillRect(0, wallV(1.0), mid, WALL_PY);
  const corkX = wallU(-4.8);
  const corkY = wallV(3.9);
  ctx.fillStyle = "#8a5a3c";
  ctx.fillRect(corkX - 8, corkY - 8, 196, 136);
  ctx.fillStyle = "#c99b6a";
  ctx.fillRect(corkX, corkY, 180, 120);
  for (const [x, y, angle] of [[18, 14, -0.1], [70, 20, 0.08], [124, 10, -0.05], [40, 64, 0.12], [104, 66, -0.08]]) {
    ctx.save();
    ctx.translate(corkX + x + 18, corkY + y + 22);
    ctx.rotate(angle);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-18, -22, 36, 44);
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    for (let line = 0; line < 4; line++) ctx.fillRect(-12, -14 + line * 9, 24 - (line % 2) * 8, 3);
    dot(ctx, 0, -22, 4, "#e5484d", false);
    ctx.restore();
  }
  // Wall clock
  const cx = wallU(-1.3);
  const cy = wallV(3.7);
  dot(ctx, cx, cy, 30, "#fbf7ef");
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - 18);
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + 13, cy + 6);
  ctx.lineWidth = 4;
  ctx.strokeStyle = inkOutline;
  ctx.stroke();
  drawShelfBoxes(ctx, wallU(-2.9), wallV(3.0));

  // Coffee shop: deep green with a chalk menu and a neon cup
  ctx.fillStyle = "#2f5d50";
  ctx.fillRect(mid, 0, WALL_PX - mid, WALL_PY);
  ctx.fillStyle = "#a8743f";
  ctx.fillRect(mid, wallV(1.1), WALL_PX - mid, WALL_PY);
  const mx = wallU(3.9);
  const my = wallV(4.1);
  ctx.fillStyle = "#6b4a2e";
  ctx.fillRect(mx - 112, my - 8, 224, 150);
  ctx.fillStyle = "#1f2b26";
  ctx.fillRect(mx - 104, my, 208, 134);
  ctx.fillStyle = "#fbf3e2";
  ctx.font = font(800, 26);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("KOPI", mx, my + 24);
  ctx.font = font(500, 15);
  ctx.textAlign = "left";
  for (const [i, item] of ["Kopi susu", "Americano", "Es teh", "Croissant"].entries()) {
    ctx.fillText(item, mx - 84, my + 54 + i * 20);
    ctx.textAlign = "right";
    ctx.fillText(["25k", "28k", "15k", "22k"][i], mx + 84, my + 54 + i * 20);
    ctx.textAlign = "left";
  }
  // Neon coffee cup
  const nx = wallU(1.6);
  const ny = wallV(3.6);
  ctx.shadowColor = "#ffcf7a";
  ctx.shadowBlur = 16;
  ctx.strokeStyle = "#ffd98f";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(nx - 36, ny - 20);
  ctx.lineTo(nx - 28, ny + 30);
  ctx.lineTo(nx + 28, ny + 30);
  ctx.lineTo(nx + 36, ny - 20);
  ctx.closePath();
  ctx.moveTo(nx + 36, ny - 8);
  ctx.quadraticCurveTo(nx + 62, ny, nx + 32, ny + 16);
  for (const dx of [-14, 4]) {
    ctx.moveTo(nx + dx, ny - 32);
    ctx.quadraticCurveTo(nx + dx + 10, ny - 44, nx + dx, ny - 58);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
}

function paintLeftWall(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#f3e8d6";
  ctx.fillRect(0, 0, SIDE_PX, SIDE_PY);
  ctx.fillStyle = "#e3d3bb";
  ctx.fillRect(0, sideV(1.0), SIDE_PX, SIDE_PY);
  // A small window
  ctx.fillStyle = "#bfe3f5";
  ctx.fillRect(380, sideV(3.7), 220, sideV(2.2) - sideV(3.7));
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 10;
  ctx.strokeRect(380, sideV(3.7), 220, sideV(2.2) - sideV(3.7));
}

function paintRightWall(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#2f5d50";
  ctx.fillRect(0, 0, SIDE_PX, SIDE_PY);
  ctx.fillStyle = "#a8743f";
  ctx.fillRect(0, sideV(1.1), SIDE_PX, SIDE_PY);
  // Shelf of coffee bean bags
  ctx.fillStyle = "#6b4a2e";
  ctx.fillRect(200, sideV(2.6), 320, 12);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? "#c69a62" : "#e9dcc7";
    ctx.beginPath();
    ctx.roundRect(214 + i * 60, sideV(2.6) - 60, 44, 60, [10, 10, 2, 2]);
    ctx.fill();
  }
}

// The merchant's dashboard, as it shows on her monitor.
export function drawDashboard(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = "#f4f6fb";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = midtrans.navy;
  ctx.fillRect(0, 0, width, height * 0.16);
  ctx.fillStyle = "#ffffff";
  ctx.font = font(800, height * 0.08);
  ctx.textBaseline = "middle";
  ctx.fillText("midtrans", width * 0.05, height * 0.08);
  ctx.fillStyle = midtrans.navy;
  ctx.font = font(600, height * 0.06);
  ctx.fillText("Today's sales", width * 0.05, height * 0.25);
  ctx.font = font(800, height * 0.11);
  ctx.fillText("Rp 2.450.000", width * 0.05, height * 0.37);
  // Bar chart
  const bars = [0.35, 0.5, 0.42, 0.68, 0.55, 0.8, 0.95];
  bars.forEach((value, i) => {
    const barHeight = value * height * 0.36;
    ctx.fillStyle = i === bars.length - 1 ? midtrans.blue : "#b9cdf6";
    ctx.fillRect(width * 0.05 + i * width * 0.065, height * 0.9 - barHeight, width * 0.045, barHeight);
  });
  // Recent transactions
  for (let i = 0; i < 4; i++) {
    const y = height * (0.5 + i * 0.11);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(width * 0.53, y, width * 0.42, height * 0.09);
    ctx.fillStyle = "#c8d3e8";
    ctx.fillRect(width * 0.56, y + height * 0.03, width * 0.16, height * 0.03);
    ctx.fillStyle = midtrans.green;
    ctx.beginPath();
    ctx.roundRect(width * 0.82, y + height * 0.025, width * 0.1, height * 0.04, height * 0.02);
    ctx.fill();
  }
}

function drawQrCode(ctx: CanvasRenderingContext2D, left: number, top: number, size: number) {
  const cells = 21;
  const cell = size / cells;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(left, top, size, size);
  ctx.fillStyle = "#111111";
  let seed = 5;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      seed = (seed * 16807) % 2147483647;
      const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
      if (!finder && seed % 2 === 0) ctx.fillRect(left + x * cell, top + y * cell, cell, cell);
    }
  }
  for (const [fx, fy] of [[0, 0], [14, 0], [0, 14]]) {
    ctx.fillRect(left + fx * cell, top + fy * cell, cell * 7, cell * 7);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(left + (fx + 1) * cell, top + (fy + 1) * cell, cell * 5, cell * 5);
    ctx.fillStyle = "#111111";
    ctx.fillRect(left + (fx + 2) * cell, top + (fy + 2) * cell, cell * 3, cell * 3);
  }
}

// The QRIS stand on the counter
function drawQrisStand(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(8, 8, 144, 184, 14);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = "#e5484d";
  ctx.fillRect(14, 14, 132, 30);
  ctx.fillStyle = "#ffffff";
  ctx.font = font(900, 20);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("QRIS", 80, 30);
  drawQrCode(ctx, 24, 54, 112);
  ctx.fillStyle = inkOutline;
  ctx.font = font(700, 12);
  ctx.fillText("Kopi Senja", 80, 180);
}

export interface Person {
  outfit: string;
  bottom: string;
  hair: "short" | "bun" | "hijab" | "cap" | "nonla";
  pose: "cheer" | "scan" | "barista";
  apron?: string;
  facing: 1 | -1;
}

// A standing figure in three-quarter view, drawn facing right unless mirrored.
export function drawPerson(style: Person) {
  return (ctx: CanvasRenderingContext2D) => {
    ctx.lineJoin = "round";
    if (style.facing === -1) {
      ctx.translate(260, 0);
      ctx.scale(-1, 1);
    }
    const hairColor = "#2d211c";
    // Legs and shoes
    for (const x of [108, 152]) limb(ctx, [[x, 330], [x + 2, 470]], style.bottom, 30);
    for (const x of [116, 160]) {
      ctx.fillStyle = "#3a2e28";
      ctx.beginPath();
      ctx.ellipse(x, 482, 24, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      outline(ctx);
    }
    // Far arm
    if (style.pose === "cheer") limb(ctx, [[160, 200], [196, 150], [204, 96]], style.outfit, 24);
    // Body
    ctx.fillStyle = style.outfit;
    ctx.beginPath();
    ctx.roundRect(80, 176, 104, 168, 32);
    ctx.fill();
    outline(ctx);
    if (style.apron) {
      ctx.fillStyle = style.apron;
      ctx.beginPath();
      ctx.roundRect(96, 220, 72, 124, 14);
      ctx.fill();
      outline(ctx);
      ctx.strokeStyle = style.apron;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(104, 222);
      ctx.lineTo(116, 190);
      ctx.moveTo(160, 222);
      ctx.lineTo(148, 190);
      ctx.stroke();
    }
    // Near arm and what the hand holds
    if (style.pose === "cheer") {
      dot(ctx, 206, 90, 15, skin);
      limb(ctx, [[96, 200], [80, 262], [112, 290]], style.outfit, 24);
      dot(ctx, 114, 290, 13, skin);
      ctx.strokeStyle = inkOutline;
      ctx.lineWidth = 4;
      for (const [x1, y1, x2, y2] of [[226, 68, 240, 54], [232, 94, 252, 94], [196, 60, 192, 44]]) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }
    if (style.pose === "scan") {
      // Holding a phone out toward the QR stand
      limb(ctx, [[150, 204], [196, 230], [232, 206]], style.outfit, 24);
      ctx.save();
      ctx.translate(244, 192);
      ctx.rotate(0.25);
      ctx.fillStyle = "#1d1d1f";
      ctx.beginPath();
      ctx.roundRect(-14, -26, 28, 52, 6);
      ctx.fill();
      outline(ctx);
      ctx.fillStyle = "#8fd3f4";
      ctx.fillRect(-9, -20, 18, 40);
      ctx.restore();
      dot(ctx, 234, 206, 12, skin);
      limb(ctx, [[96, 204], [90, 268], [104, 300]], style.outfit, 24);
      dot(ctx, 106, 302, 12, skin);
    }
    if (style.pose === "barista") {
      // Handing over a cup
      limb(ctx, [[150, 206], [196, 246], [230, 236]], style.outfit, 24);
      ctx.fillStyle = "#fbf7ef";
      ctx.beginPath();
      ctx.moveTo(226, 206);
      ctx.lineTo(258, 206);
      ctx.lineTo(252, 250);
      ctx.lineTo(232, 250);
      ctx.closePath();
      ctx.fill();
      outline(ctx);
      ctx.fillStyle = "#8a5a3c";
      ctx.fillRect(229, 222, 26, 12);
      dot(ctx, 232, 240, 12, skin);
      limb(ctx, [[96, 206], [88, 268], [104, 300]], style.outfit, 24);
      dot(ctx, 106, 302, 12, skin);
    }

    // Head
    const hx = 140;
    const hy = 120;
    if (style.hair === "hijab") {
      ctx.fillStyle = "#c98fb0";
      ctx.beginPath();
      ctx.moveTo(hx - 56, hy + 76);
      ctx.quadraticCurveTo(hx - 64, hy - 58, hx + 2, hy - 60);
      ctx.quadraticCurveTo(hx + 64, hy - 58, hx + 56, hy + 40);
      ctx.quadraticCurveTo(hx + 40, hy + 86, hx - 56, hy + 76);
      ctx.fill();
      outline(ctx);
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.ellipse(hx + 12, hy + 4, 36, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      outline(ctx);
    } else {
      if (style.hair === "bun") dot(ctx, hx - 36, hy - 34, 20, hairColor);
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.ellipse(hx, hy, 46, 48, 0, 0, Math.PI * 2);
      ctx.fill();
      outline(ctx);
      ctx.fillStyle = style.hair === "cap" ? "#e5484d" : hairColor;
      ctx.beginPath();
      if (style.hair === "cap") {
        ctx.moveTo(hx - 48, hy - 6);
        ctx.quadraticCurveTo(hx - 46, hy - 52, hx, hy - 52);
        ctx.quadraticCurveTo(hx + 46, hy - 52, hx + 48, hy - 6);
        ctx.lineTo(hx + 82, hy - 4);
        ctx.lineTo(hx + 80, hy + 6);
        ctx.lineTo(hx - 48, hy + 2);
        ctx.closePath();
      } else {
        ctx.moveTo(hx - 46, hy + 4);
        ctx.quadraticCurveTo(hx - 48, hy - 50, hx, hy - 50);
        ctx.quadraticCurveTo(hx + 48, hy - 50, hx + 46, hy - 4);
        ctx.quadraticCurveTo(hx + 16, hy - 26, hx - 46, hy + 4);
      }
      ctx.fill();
      outline(ctx);
      if (style.hair === "nonla") {
        // Vietnamese conical hat
        ctx.fillStyle = "#ecd59b";
        ctx.beginPath();
        ctx.moveTo(hx - 84, hy - 12);
        ctx.quadraticCurveTo(hx, hy - 2, hx + 84, hy - 12);
        ctx.lineTo(hx, hy - 80);
        ctx.closePath();
        ctx.fill();
        outline(ctx);
        ctx.strokeStyle = "rgba(0,0,0,0.15)";
        ctx.lineWidth = 3;
        for (const t of [0.35, 0.65]) {
          ctx.beginPath();
          ctx.moveTo(hx - 84 * t, hy - 80 + 68 * t);
          ctx.lineTo(hx + 84 * t, hy - 80 + 68 * t);
          ctx.stroke();
        }
      }
    }
    // Face, turned toward what they're doing
    ctx.strokeStyle = inkOutline;
    ctx.fillStyle = inkOutline;
    ctx.lineWidth = 5;
    for (const x of [hx + 6, hx + 30]) {
      ctx.beginPath();
      if (style.pose === "scan") {
        // Focused on the phone
        ctx.ellipse(x, hy + 4, 5, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.arc(x, hy + 4, 7, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
    }
    ctx.fillStyle = "#f4a09a";
    ctx.beginPath();
    ctx.ellipse(hx + 36, hy + 22, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (style.pose === "cheer") {
      ctx.fillStyle = "#8f2f2e";
      ctx.beginPath();
      ctx.moveTo(hx + 8, hy + 22);
      ctx.quadraticCurveTo(hx + 20, hy + 46, hx + 34, hy + 22);
      ctx.closePath();
      ctx.fill();
      outline(ctx);
    } else {
      ctx.beginPath();
      ctx.arc(hx + 20, hy + 24, 10, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    }
  };
}

// The merchant seen from behind, seated at her desk and working on the
// dashboard: hijab, shoulders and elbows out toward the keyboard. The bottom
// of the drawing is the seat line; her legs are under the desk.
function drawMerchantAtDesk(ctx: CanvasRenderingContext2D) {
  ctx.lineJoin = "round";
  // Elbows bent forward toward the keyboard
  for (const side of [-1, 1]) {
    limb(ctx, [[130 + side * 46, 150], [130 + side * 70, 214], [130 + side * 40, 236]], "#f6c453", 26);
  }
  // Back and shoulders
  ctx.fillStyle = "#f6c453";
  ctx.beginPath();
  ctx.moveTo(62, 300);
  ctx.quadraticCurveTo(58, 150, 130, 136);
  ctx.quadraticCurveTo(202, 150, 198, 300);
  ctx.closePath();
  ctx.fill();
  outline(ctx);
  // Hijab draped over head, neck and shoulders
  ctx.fillStyle = "#c98fb0";
  ctx.beginPath();
  ctx.moveTo(130, 20);
  ctx.quadraticCurveTo(192, 22, 194, 96);
  ctx.quadraticCurveTo(200, 170, 172, 196);
  ctx.quadraticCurveTo(130, 210, 88, 196);
  ctx.quadraticCurveTo(60, 170, 66, 96);
  ctx.quadraticCurveTo(68, 22, 130, 20);
  ctx.fill();
  outline(ctx);
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(130, 44);
  ctx.quadraticCurveTo(122, 130, 130, 200);
  ctx.stroke();
}

// A customer sitting on a café chair, side-on and facing left toward her table,
// sipping coffee. Feet touch the bottom of the drawing; the seat sits 37.5% up.
function drawSeatedPerson(style: { outfit: string; bottom: string }) {
  return (ctx: CanvasRenderingContext2D) => {
    ctx.lineJoin = "round";
    const hairColor = "#2d211c";
    // Shins down to the floor, shoes pointing toward the table
    for (const [x, shade] of [[118, "#3a2e28"], [100, "#4a3a32"]] as const) {
      limb(ctx, [[x, 250], [x - 6, 380]], style.bottom, 30);
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.ellipse(x - 18, 388, 26, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      outline(ctx);
    }
    // Thighs along the seat
    limb(ctx, [[176, 238], [110, 246]], style.bottom, 40);
    // Back arm resting on the knee
    limb(ctx, [[176, 158], [150, 214], [114, 230]], style.outfit, 24);
    dot(ctx, 112, 230, 12, skin);
    // Body, sitting upright
    ctx.fillStyle = style.outfit;
    ctx.beginPath();
    ctx.roundRect(140, 116, 80, 138, 30);
    ctx.fill();
    outline(ctx);
    // Front arm raising the cup to her mouth
    limb(ctx, [[160, 140], [124, 182], [120, 120]], style.outfit, 24);
    ctx.fillStyle = "#fbf7ef";
    ctx.beginPath();
    ctx.roundRect(104, 88, 30, 36, 6);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = "#8a5a3c";
    ctx.fillRect(108, 96, 22, 8);
    dot(ctx, 122, 124, 12, skin);
    // Head in profile with a bun
    dot(ctx, 208, 34, 18, hairColor);
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(170, 70, 42, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(212, 82);
    ctx.quadraticCurveTo(216, 24, 168, 24);
    ctx.quadraticCurveTo(136, 26, 130, 54);
    ctx.quadraticCurveTo(170, 44, 188, 70);
    ctx.quadraticCurveTo(200, 80, 212, 82);
    ctx.fill();
    outline(ctx);
    // Closed, content eye and blush
    ctx.strokeStyle = inkOutline;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(148, 70, 7, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.fillStyle = "#f4a09a";
    ctx.beginPath();
    ctx.ellipse(152, 90, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  };
}

function drawBanknote(color: string, accent: string) {
  return (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(6, 6, 148, 72, 8);
    ctx.fill();
    outline(ctx);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, 128, 52);
    dot(ctx, 80, 42, 17, accent, false);
    ctx.fillStyle = "#ffffff";
    ctx.font = font(900, 16);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Rp", 80, 43);
  };
}

function drawCoin(ctx: CanvasRenderingContext2D) {
  dot(ctx, 64, 64, 52, "#f5b72a");
  ctx.strokeStyle = "#c98a12";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(64, 64, 38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#9a6408";
  ctx.font = font(900, 30);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Rp", 64, 66);
}

function drawPlant(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#4f7a33";
  for (const [angle, length] of [[-0.55, 120], [-0.15, 150], [0.25, 140], [0.6, 110]]) {
    ctx.save();
    ctx.translate(90, 190);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(0, -length / 2, 18, length / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx);
    ctx.restore();
  }
}

export function buildMidtransRoom() {
  const { group, left: office, right: shop } = buildTornRoom({
    seed: 23,
    floor: paintFloor,
    backWall: paintBackWall,
    leftWall: paintLeftWall,
    rightWall: paintRightWall,
  });

  const mat = (color: string, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
  const box = (w: number, h: number, d: number, material: THREE.Material | THREE.Material[], radius = 0.03) =>
    shadows(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, radius), material));

  // Back office: desk, monitor with the dashboard, chair, plant, and the owner
  const deskX = -3.2;
  const deskZ = -1.6;
  const wood = mat("#b9805a", 0.7);
  const desk = box(2.6, 0.1, 1.2, wood);
  desk.position.set(deskX, FLOOR_TOP + 1.05, deskZ);
  office.add(desk);
  for (const [dx, dz] of [[-1.2, -0.5], [1.2, -0.5], [-1.2, 0.5], [1.2, 0.5]]) {
    const leg = box(0.08, 1.0, 0.08, mat("#5b4636"), 0.02);
    leg.position.set(deskX + dx, FLOOR_TOP + 0.5, deskZ + dz);
    office.add(leg);
  }
  const deskTop = FLOOR_TOP + 1.1;
  const screen = canvasTexture(640, 400, (ctx) => drawDashboard(ctx, 640, 400));
  const frame = mat("#2b2b30", 0.4);
  const monitor = box(1.5, 0.95, 0.07, [frame, frame, frame, frame, new THREE.MeshStandardMaterial({ map: screen, emissive: "#ffffff", emissiveMap: screen, emissiveIntensity: 0.35, roughness: 0.4 }), frame], 0.03);
  monitor.position.set(deskX - 0.2, deskTop + 0.75, deskZ - 0.15);
  const stand = box(0.1, 0.3, 0.1, frame, 0.02);
  stand.position.set(deskX - 0.2, deskTop + 0.15, deskZ - 0.2);
  const base = box(0.45, 0.04, 0.3, frame, 0.02);
  base.position.set(deskX - 0.2, deskTop + 0.02, deskZ - 0.2);
  office.add(monitor, stand, base);
  const mug = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.2, 16), mat("#e5484d", 0.5)));
  mug.position.set(deskX + 0.95, deskTop + 0.1, deskZ + 0.2);
  const keyboard = box(0.8, 0.04, 0.26, mat("#e9e6e0", 0.6), 0.02);
  keyboard.position.set(deskX - 0.2, deskTop + 0.02, deskZ + 0.3);
  office.add(mug, keyboard);
  const plantPot = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.5, 20), mat("#e9dcc7")));
  plantPot.position.set(-5.0, FLOOR_TOP + 0.25, 0.6);
  const plant = standee(cutout(180, 200, drawPlant), 1.1, 1.22);
  plant.position.set(-5.0, FLOOR_TOP + 0.4, 0.6);
  office.add(plantPot, plant);

  const personHeight = 2.55;
  const personWidth = personHeight * (260 / 500);
  // Office chair pulled up to the desk, and the owner working at the dashboard
  const officeX = deskX - 0.2;
  const officeZ = deskZ + 1.05;
  const officeSeatTop = FLOOR_TOP + 0.72;
  const chairFabric = mat("#3b4a6b", 0.8);
  const officeSeat = box(0.62, 0.1, 0.58, chairFabric, 0.05);
  officeSeat.position.set(officeX, officeSeatTop - 0.05, officeZ);
  const officeBack = box(0.6, 0.5, 0.08, chairFabric, 0.06);
  officeBack.position.set(officeX, officeSeatTop + 0.32, officeZ + 0.3);
  const chairPole = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.55, 8), mat("#2b2b30")));
  chairPole.position.set(officeX, FLOOR_TOP + 0.37, officeZ);
  office.add(officeSeat, officeBack, chairPole);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const spoke = box(0.34, 0.04, 0.06, mat("#2b2b30"), 0.02);
    spoke.position.set(officeX + Math.cos(angle) * 0.17, FLOOR_TOP + 0.08, officeZ + Math.sin(angle) * 0.17);
    spoke.rotation.y = -angle;
    office.add(spoke);
  }
  const ownerHeight = 1.4;
  const owner = standee(cutout(260, 300, drawMerchantAtDesk), ownerHeight * (260 / 300), ownerHeight);
  owner.position.set(officeX, officeSeatTop, officeZ + 0.12);
  office.add(owner);

  // Coffee shop: counter, espresso machine, QRIS stand, pendant lamps, barista and customers
  const counterX = 2.9;
  const counterZ = -1.9;
  const counterFront = canvasTexture(512, 160, (ctx) => {
    ctx.fillStyle = "#a8743f";
    ctx.fillRect(0, 0, 512, 160);
    ctx.fillStyle = "rgba(0,0,0,0.12)";
    for (let x = 16; x < 512; x += 36) ctx.fillRect(x, 0, 4, 160);
  });
  const counterWood = mat("#a8743f", 0.7);
  const counter = box(3.6, 1.2, 0.9, [counterWood, counterWood, counterWood, counterWood, new THREE.MeshStandardMaterial({ map: counterFront, roughness: 0.75 }), counterWood]);
  counter.position.set(counterX, FLOOR_TOP + 0.6, counterZ);
  const counterTopSlab = box(3.75, 0.08, 1.0, mat("#ece7df", 0.5));
  counterTopSlab.position.set(counterX, FLOOR_TOP + 1.24, counterZ);
  shop.add(counter, counterTopSlab);
  const counterTop = FLOOR_TOP + 1.28;

  const machine = box(0.9, 0.7, 0.55, mat("#c9cdd2", 0.3), 0.06);
  machine.position.set(counterX + 1.1, counterTop + 0.35, counterZ - 0.15);
  const machineTop = box(0.94, 0.08, 0.6, mat("#2b2b30", 0.4), 0.03);
  machineTop.position.set(counterX + 1.1, counterTop + 0.74, counterZ - 0.15);
  shop.add(machine, machineTop);
  for (const dx of [-0.4, -0.15, 0.1]) {
    const cup = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.16, 16), mat("#fbf7ef", 0.4)));
    cup.position.set(counterX + 1.1 + dx + 0.25, counterTop + 0.86, counterZ - 0.15);
    shop.add(cup);
  }
  const qris = standee(cutout(160, 200, drawQrisStand), 0.55, 0.69);
  qris.position.set(counterX - 0.5, counterTop, counterZ + 0.2);
  shop.add(qris);
  const pastryCase = new THREE.Mesh(
    new RoundedBoxGeometry(0.8, 0.4, 0.5, 2, 0.04),
    new THREE.MeshStandardMaterial({ color: "#dff1f2", transparent: true, opacity: 0.45, roughness: 0.1 }),
  );
  pastryCase.position.set(counterX - 1.3, counterTop + 0.2, counterZ);
  shop.add(pastryCase);
  for (const dx of [-0.2, 0.1]) {
    const croissant = shadows(new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.04, 8, 16, Math.PI), mat("#e0a458", 0.6)));
    croissant.position.set(counterX - 1.3 + dx, counterTop + 0.06, counterZ);
    shop.add(croissant);
  }

  for (const dx of [-1.0, 0.6]) {
    const cord = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.4, 4), mat("#2b2b30")));
    cord.position.set(counterX + dx, FLOOR_TOP + torn.WALL_HEIGHT - 0.7, counterZ + 0.6);
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.3, 20, 1, true),
      new THREE.MeshStandardMaterial({ color: "#1f2b26", side: THREE.DoubleSide, roughness: 0.6 }),
    );
    shade.position.set(counterX + dx, FLOOR_TOP + torn.WALL_HEIGHT - 1.5, counterZ + 0.6);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshStandardMaterial({ color: "#fff3d0", emissive: "#ffd98f", emissiveIntensity: 1.4 }));
    bulb.position.set(counterX + dx, FLOOR_TOP + torn.WALL_HEIGHT - 1.68, counterZ + 0.6);
    shop.add(cord, shade, bulb);
  }

  const barista = standee(cutout(260, 500, drawPerson({ outfit: "#fbf7ef", bottom: "#2b2b2f", hair: "cap", pose: "barista", apron: "#2f5d50", facing: 1 })), personWidth, personHeight);
  barista.position.set(counterX + 0.3, FLOOR_TOP, counterZ - 0.75);
  shop.add(barista);
  const customer = standee(cutout(260, 500, drawPerson({ outfit: "#e5484d", bottom: "#3b4a6b", hair: "short", pose: "scan", facing: -1 })), personWidth, personHeight);
  customer.position.set(counterX - 0.2, FLOOR_TOP, counterZ + 1.25);
  shop.add(customer);

  // A regular at a small table by the window
  const tableTop = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 24), mat("#ece7df", 0.5)));
  tableTop.position.set(4.3, FLOOR_TOP + 0.95, 1.3);
  const tableLeg = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.92, 8), mat("#2b2b30")));
  tableLeg.position.set(4.3, FLOOR_TOP + 0.46, 1.3);
  shop.add(tableTop, tableLeg);
  // Café chair: seat, backrest and four thin legs
  const chairX = 5.0;
  const chairZ = 1.35;
  const seatHeight = 0.75;
  const chairWood = mat("#6b4a2e", 0.6);
  const seat = box(0.5, 0.06, 0.5, chairWood, 0.03);
  seat.position.set(chairX, FLOOR_TOP + seatHeight - 0.03, chairZ);
  const backrest = box(0.06, 0.6, 0.5, chairWood, 0.03);
  backrest.position.set(chairX + 0.24, FLOOR_TOP + seatHeight + 0.3, chairZ);
  shop.add(seat, backrest);
  for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) {
    const leg = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, seatHeight - 0.06, 6), mat("#2b2b30")));
    leg.position.set(chairX + dx, FLOOR_TOP + (seatHeight - 0.06) / 2, chairZ + dz);
    shop.add(leg);
  }
  // The seat line is 37.5% up the drawing, so this height puts it on the chair.
  const seatedHeight = seatHeight / 0.375;
  const regular = standee(cutout(260, 400, drawSeatedPerson({ outfit: "#7fb59a", bottom: "#c9a77a" })), seatedHeight * (260 / 400), seatedHeight);
  regular.position.set(chairX - 0.12, FLOOR_TOP, chairZ + 0.28);
  shop.add(regular);

  // Paper money flying from the customer's phone, across the tear, to the dashboard
  const note = (color: string, accent: string) => ({ draw: drawBanknote(color, accent), width: 0.62, height: 0.33, px: [160, 84] as [number, number] });
  const coin = { draw: drawCoin, width: 0.32, height: 0.32, px: [128, 128] as [number, number] };
  arcAcrossTear(
    group,
    // Starts above the customer (away from the barista) and arcs over everyone's heads.
    new THREE.Vector3(counterX - 0.6, FLOOR_TOP + 3.0, counterZ + 1.3),
    new THREE.Vector3(deskX + 0.4, FLOOR_TOP + 2.6, deskZ + 0.3),
    [note("#e5484d", "#b8323a"), coin, note("#3e63dd", "#2a47a8"), coin, note("#e5484d", "#b8323a"), note("#30a46c", "#1f7a4f")],
    0.7,
  );

  return { group };
}
