import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { canvasTexture, cutout, dot, font, inkOutline, limb, outline, paperGrain, shadows, standee } from "./diorama-kit";

// A cardboard diorama torn in two: on the left a young woman streams live from
// her bedroom, on the right friends at a Myanmar teashop watch her on a phone,
// and a trail of paper hearts crosses the tear between them.

const HALF = 5.8;
const DEPTH = 8;
const GAP = 0.5;
const FLOOR_HEIGHT = 0.5;
const FLOOR_TOP = FLOOR_HEIGHT;
const WALL_HEIGHT = 4.6;
const WALL_THICKNESS = 0.3;
const BACK = -DEPTH / 2;

export const hlwint = {
  magenta: "#e8139b",
  pink: "#ff2d6f",
  orange: "#ff7a3d",
};

const skin = "#e2a97f";

// Deterministic jitter so the tear is ragged but identical on every load.
let seed = 11;
const jitter = (amount: number) => {
  seed = (seed * 16807) % 2147483647;
  return ((seed / 2147483647) * 2 - 1) * amount;
};

// The tear runs front to back across the floor, then up the back wall.
const floorTear: [number, number][] = [];
for (let z = BACK; z <= DEPTH / 2 + 0.001; z += 0.4) floorTear.push([jitter(0.24), z]);
const wallTear: [number, number][] = [[floorTear[0][0], 0]];
for (let y = 0.35; y < WALL_HEIGHT; y += 0.35) wallTear.push([jitter(0.24), y]);
wallTear.push([jitter(0.2), WALL_HEIGHT]);

const FLOOR_PX = 1200;
const FLOOR_PY = 800;
const WALL_PX = 1200;
const WALL_PY = 460;
const floorU = (x: number) => ((x + HALF) / (HALF * 2)) * FLOOR_PX;
const floorV = (z: number) => ((z - BACK) / DEPTH) * FLOOR_PY;
const wallU = (x: number) => ((x + HALF) / (HALF * 2)) * WALL_PX;
const wallV = (y: number) => (1 - y / WALL_HEIGHT) * WALL_PY;

// The white paper core that shows along a torn edge.
function drawTornEdge(ctx: CanvasRenderingContext2D, points: [number, number][]) {
  ctx.strokeStyle = "#fbf7ef";
  ctx.lineWidth = 14;
  ctx.lineJoin = "round";
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
}

function floorFace() {
  return canvasTexture(FLOOR_PX, FLOOR_PY, (ctx) => {
    // Bedroom: pale wood planks
    const tones = ["#e7c39b", "#dfb88e", "#ebc9a3"];
    for (let y = 0, r = 0; y < FLOOR_PY; y += 56, r++) {
      let x = -((r * 151) % 260);
      while (x < FLOOR_PX / 2) {
        const length = 200 + (((x * 31 + r * 97) % 220) + 220) % 220;
        ctx.fillStyle = tones[(((r + Math.floor(x / 91)) % tones.length) + tones.length) % tones.length];
        ctx.fillRect(x, y, length, 56);
        ctx.strokeStyle = "rgba(120, 80, 40, 0.25)";
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, length, 56);
        x += length;
      }
    }
    // Teashop: patterned cement tiles
    const tile = 66;
    for (let y = 0; y < FLOOR_PY; y += tile) {
      for (let x = FLOOR_PX / 2; x < FLOOR_PX; x += tile) {
        ctx.fillStyle = "#e9e1d3";
        ctx.fillRect(x, y, tile, tile);
        ctx.fillStyle = "#c95f4a";
        ctx.beginPath();
        ctx.moveTo(x + tile / 2, y + 10);
        ctx.lineTo(x + tile - 10, y + tile / 2);
        ctx.lineTo(x + tile / 2, y + tile - 10);
        ctx.lineTo(x + 10, y + tile / 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#2f7f78";
        ctx.beginPath();
        ctx.arc(x + tile / 2, y + tile / 2, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(0,0,0,0.1)";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, tile, tile);
      }
    }
    // Pink round rug under the streamer's pouf
    ctx.fillStyle = "#f6b6cf";
    ctx.beginPath();
    ctx.ellipse(floorU(-2.6), floorV(-0.9), 150, 120, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fbe3ec";
    ctx.lineWidth = 10;
    ctx.stroke();
    paperGrain(ctx, FLOOR_PX, FLOOR_PY, 0.05);
    drawTornEdge(ctx, floorTear.map(([x, z]) => [floorU(x), floorV(z)]));
  });
}

function drawMascot(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  // The HlwintLive TV with antenna and bob haircut
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(size / 100, size / 100);
  ctx.lineWidth = 5;
  ctx.strokeStyle = inkOutline;
  ctx.beginPath();
  ctx.moveTo(10, -46);
  ctx.quadraticCurveTo(20, -66, 34, -70);
  ctx.stroke();
  dot(ctx, 36, -70, 6, "#ff2d6f");
  ctx.fillStyle = "#ff2d6f";
  ctx.beginPath();
  ctx.roundRect(-46, -46, 92, 84, 18);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = "#ffe066";
  ctx.beginPath();
  ctx.roundRect(-34, -30, 68, 56, 12);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = "#2b2b2f";
  ctx.beginPath();
  ctx.moveTo(-36, -2);
  ctx.quadraticCurveTo(-38, -36, 0, -36);
  ctx.quadraticCurveTo(38, -36, 36, -2);
  ctx.lineTo(24, -16);
  ctx.lineTo(-24, -16);
  ctx.closePath();
  ctx.fill();
  for (const x of [-12, 12]) dot(ctx, x, 0, 5, inkOutline, false);
  ctx.beginPath();
  ctx.arc(0, 8, 9, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

function backWallFace() {
  return canvasTexture(WALL_PX, WALL_PY, (ctx) => {
    const mid = wallU(0);
    // Bedroom: pastel pink with fairy lights, posters and a LIVE sign
    ctx.fillStyle = "#f8dbe7";
    ctx.fillRect(0, 0, mid, WALL_PY);
    ctx.strokeStyle = "#8a6a5a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 30; x <= mid - 20; x += 6) {
      const y = 60 + Math.sin(x / 48) * 14;
      if (x === 30) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let x = 42; x < mid - 20; x += 38) {
      const y = 60 + Math.sin(x / 48) * 14;
      ctx.fillStyle = "rgba(255, 214, 120, 0.45)";
      ctx.beginPath();
      ctx.arc(x, y + 8, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd36e";
      ctx.beginPath();
      ctx.arc(x, y + 8, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // HlwintLive poster
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(wallU(-4.9), wallV(3.6), 150, 190);
    const grad = ctx.createLinearGradient(0, wallV(3.55), 0, wallV(2.0));
    grad.addColorStop(0, hlwint.magenta);
    grad.addColorStop(1, hlwint.orange);
    ctx.fillStyle = grad;
    ctx.fillRect(wallU(-4.9) + 10, wallV(3.6) + 10, 130, 170);
    drawMascot(ctx, wallU(-4.9) + 75, wallV(3.6) + 90, 70);
    // Neon LIVE sign
    const lx = wallU(-2.2);
    const ly = wallV(3.7);
    ctx.shadowColor = "#ff2d6f";
    ctx.shadowBlur = 18;
    ctx.strokeStyle = "#ff4f8b";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(lx - 80, ly - 38, 160, 76, 30);
    ctx.stroke();
    ctx.fillStyle = "#ff4f8b";
    ctx.font = font(900, 44);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("LIVE", lx + 12, ly + 2);
    ctx.shadowBlur = 0;
    dot(ctx, lx - 50, ly, 9, "#ff2d6f", false);
    // Two small posters
    for (const [x, color] of [[-0.95, "#a7d8f0"], [-0.4, "#ffe08a"]] as const) {
      ctx.fillStyle = color;
      ctx.fillRect(wallU(x) - 26, wallV(2.9), 52, 70);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 5;
      ctx.strokeRect(wallU(x) - 26, wallV(2.9), 52, 70);
    }

    // Teashop: mint upper wall over wood panelling, a TEA sign and a menu board
    ctx.fillStyle = "#bfe6d8";
    ctx.fillRect(mid, 0, WALL_PX - mid, WALL_PY);
    ctx.fillStyle = "#a8743f";
    ctx.fillRect(mid, wallV(1.4), WALL_PX - mid, WALL_PY);
    ctx.fillStyle = "rgba(0,0,0,0.08)";
    for (let x = mid + 20; x < WALL_PX; x += 44) ctx.fillRect(x, wallV(1.4), 3, WALL_PY);
    ctx.fillStyle = "#7a5230";
    ctx.fillRect(mid, wallV(1.4) - 6, WALL_PX - mid, 10);
    // TEA sign with a cup
    const sx = wallU(3.0);
    const sy = wallV(4.0);
    ctx.fillStyle = "#c0392b";
    ctx.beginPath();
    ctx.roundRect(sx - 130, sy - 34, 260, 68, 14);
    ctx.fill();
    ctx.strokeStyle = "#f5d76e";
    ctx.lineWidth = 5;
    ctx.strokeRect(sx - 122, sy - 26, 244, 52);
    ctx.fillStyle = "#fbf3e2";
    ctx.font = font(900, 34);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TEA SHOP", sx + 22, sy + 2);
    ctx.fillStyle = "#fbf3e2";
    ctx.beginPath();
    ctx.roundRect(sx - 104, sy - 12, 30, 26, 6);
    ctx.fill();
    // Menu chalkboard
    const mx = wallU(4.7);
    const my = wallV(3.1);
    ctx.fillStyle = "#6b4a2e";
    ctx.fillRect(mx - 62, my - 4, 124, 150);
    ctx.fillStyle = "#2f4a3e";
    ctx.fillRect(mx - 54, my + 4, 108, 134);
    ctx.strokeStyle = "rgba(255,255,255,0.7)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(mx - 40, my + 26 + i * 22);
      ctx.lineTo(mx + 10 + (i % 2) * 18, my + 26 + i * 22);
      ctx.stroke();
    }
    // Clock
    const cx = wallU(1.3);
    const cy = wallV(3.2);
    dot(ctx, cx, cy, 30, "#fbf7ef");
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy - 18);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 13, cy + 6);
    ctx.lineWidth = 4;
    ctx.strokeStyle = inkOutline;
    ctx.stroke();
    paperGrain(ctx, WALL_PX, WALL_PY, 0.05);
    drawTornEdge(ctx, wallTear.map(([x, y]) => [wallU(x), wallV(y)]));
  });
}

function sideWallFace(side: "bedroom" | "teashop") {
  return canvasTexture(800, 460, (ctx) => {
    const v = (y: number) => (1 - y / WALL_HEIGHT) * 460;
    if (side === "bedroom") {
      ctx.fillStyle = "#f8dbe7";
      ctx.fillRect(0, 0, 800, 460);
      // A window with a sheer curtain
      ctx.fillStyle = "#bfe3f5";
      ctx.fillRect(360, v(3.8), 240, v(2.0) - v(3.8));
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 10;
      ctx.strokeRect(360, v(3.8), 240, v(2.0) - v(3.8));
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.fillRect(350, v(3.9), 90, v(1.9) - v(3.9));
    } else {
      ctx.fillStyle = "#bfe6d8";
      ctx.fillRect(0, 0, 800, 460);
      ctx.fillStyle = "#a8743f";
      ctx.fillRect(0, v(1.4), 800, 460);
      ctx.fillStyle = "#7a5230";
      ctx.fillRect(0, v(1.4) - 6, 800, 10);
      // Shelf of condensed milk tins
      ctx.fillStyle = "#7a5230";
      ctx.fillRect(220, v(2.7), 300, 12);
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? "#e9c46a" : "#d64545";
        ctx.fillRect(236 + i * 46, v(2.7) - 44, 34, 44);
      }
    }
    paperGrain(ctx, 800, 460, 0.05);
  });
}

// The streamer, sitting on a pouf and waving into her phone
function drawStreamer(ctx: CanvasRenderingContext2D) {
  ctx.lineJoin = "round";
  ctx.fillStyle = "#2d211c";
  ctx.beginPath();
  ctx.moveTo(110, 80);
  ctx.quadraticCurveTo(86, 170, 98, 236);
  ctx.lineTo(222, 236);
  ctx.quadraticCurveTo(234, 170, 210, 80);
  ctx.closePath();
  ctx.fill();
  outline(ctx);
  // Legs folded to the side, feet on the floor
  for (const x of [130, 190]) limb(ctx, [[x, 300], [x + 6, 440]], "#7aa7d8", 30);
  for (const x of [134, 198]) {
    ctx.fillStyle = "#fbf7ef";
    ctx.beginPath();
    ctx.ellipse(x, 452, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx);
  }
  ctx.fillStyle = "#7aa7d8";
  ctx.beginPath();
  ctx.roundRect(98, 282, 124, 44, 18);
  ctx.fill();
  outline(ctx);
  // Top
  ctx.fillStyle = "#ffd1dc";
  ctx.beginPath();
  ctx.roundRect(102, 168, 116, 132, 32);
  ctx.fill();
  outline(ctx);
  // One hand on her knee, one waving
  limb(ctx, [[112, 190], [100, 250], [130, 290]], "#ffd1dc", 22);
  dot(ctx, 132, 290, 12, skin);
  limb(ctx, [[208, 188], [250, 150], [262, 92]], "#ffd1dc", 22);
  dot(ctx, 264, 84, 15, skin);
  ctx.strokeStyle = inkOutline;
  ctx.lineWidth = 4;
  for (const [x1, y1, x2, y2] of [[284, 62, 298, 50], [290, 88, 308, 88], [252, 54, 248, 38]]) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  // Head with bangs and a happy talking face
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(160, 108, 46, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = "#2d211c";
  ctx.beginPath();
  ctx.moveTo(112, 108);
  ctx.quadraticCurveTo(110, 52, 160, 52);
  ctx.quadraticCurveTo(212, 52, 208, 108);
  ctx.quadraticCurveTo(190, 80, 150, 84);
  ctx.quadraticCurveTo(126, 88, 112, 108);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = inkOutline;
  for (const x of [144, 176]) {
    ctx.beginPath();
    ctx.ellipse(x, 110, 5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#f4a09a";
  for (const x of [134, 186]) {
    ctx.beginPath();
    ctx.ellipse(x, 128, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#8f2f2e";
  ctx.beginPath();
  ctx.moveTo(148, 130);
  ctx.quadraticCurveTo(160, 150, 172, 130);
  ctx.closePath();
  ctx.fill();
  outline(ctx);
}

interface Viewer {
  view: "front" | "back";
  top: string;
  bottom: string;
  hair: "short" | "bun";
  thanaka?: boolean;
  pose: "phone" | "laugh" | "cheeks";
}

// A viewer perched on a tiny teashop stool.
function drawViewer(style: Viewer) {
  return (ctx: CanvasRenderingContext2D) => {
    ctx.lineJoin = "round";
    const hairColor = "#2d211c";
    // Knees up, longyi wrapped over them
    ctx.fillStyle = style.bottom;
    ctx.beginPath();
    ctx.roundRect(82, 250, 136, 90, 26);
    ctx.fill();
    outline(ctx);
    ctx.strokeStyle = "rgba(0,0,0,0.15)";
    ctx.lineWidth = 4;
    for (let x = 100; x < 210; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 256);
      ctx.lineTo(x, 334);
      ctx.stroke();
    }
    for (const x of [116, 184]) {
      ctx.fillStyle = "#4a3a32";
      ctx.beginPath();
      ctx.ellipse(x, 348, 24, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      outline(ctx);
    }
    if (style.view === "back") {
      // Seen from behind, holding the phone up so we can see the stream too
      limb(ctx, [[110, 172], [92, 120], [120, 84]], style.top, 22);
      limb(ctx, [[190, 172], [214, 118], [190, 84]], style.top, 22);
      ctx.fillStyle = style.top;
      ctx.beginPath();
      ctx.roundRect(92, 150, 116, 116, 30);
      ctx.fill();
      outline(ctx);
      for (const x of [96, 204]) dot(ctx, x, 120, 9, skin);
      ctx.fillStyle = hairColor;
      ctx.beginPath();
      ctx.ellipse(150, 118, 44, 46, 0, 0, Math.PI * 2);
      ctx.fill();
      outline(ctx);
      // The phone, screen toward us, showing her stream
      ctx.save();
      ctx.translate(156, 52);
      ctx.fillStyle = "#1d1d1f";
      ctx.beginPath();
      ctx.roundRect(-40, -48, 80, 96, 12);
      ctx.fill();
      outline(ctx);
      const screen = ctx.createLinearGradient(0, -40, 0, 40);
      screen.addColorStop(0, hlwint.magenta);
      screen.addColorStop(1, hlwint.orange);
      ctx.fillStyle = screen;
      ctx.fillRect(-33, -40, 66, 80);
      dot(ctx, 0, -6, 14, skin, false);
      ctx.fillStyle = "#2d211c";
      ctx.beginPath();
      ctx.arc(0, -10, 15, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#ffd1dc";
      ctx.fillRect(-14, 10, 28, 30);
      ctx.restore();
      for (const x of [120, 190]) dot(ctx, x, 84, 11, skin);
      return;
    }
    // Front view
    ctx.fillStyle = style.top;
    ctx.beginPath();
    ctx.roundRect(92, 150, 116, 116, 30);
    ctx.fill();
    outline(ctx);
    if (style.pose === "laugh") {
      limb(ctx, [[104, 172], [88, 230], [120, 250]], style.top, 22);
      dot(ctx, 122, 250, 11, skin);
      limb(ctx, [[196, 172], [238, 140], [252, 100]], style.top, 22);
      dot(ctx, 254, 96, 12, skin);
    } else {
      limb(ctx, [[104, 172], [96, 150], [118, 128]], style.top, 22);
      limb(ctx, [[196, 172], [204, 150], [182, 128]], style.top, 22);
    }
    if (style.hair === "bun") dot(ctx, 150, 56, 22, hairColor);
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.ellipse(150, 104, 44, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.moveTo(106, 100);
    ctx.quadraticCurveTo(106, 54, 150, 54);
    ctx.quadraticCurveTo(194, 54, 194, 100);
    ctx.quadraticCurveTo(170, 74, 106, 100);
    ctx.fill();
    outline(ctx);
    if (style.thanaka) {
      // Thanaka paste on the cheeks
      ctx.fillStyle = "rgba(244, 222, 160, 0.95)";
      for (const x of [124, 176]) {
        ctx.beginPath();
        ctx.ellipse(x, 120, 15, 13, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (style.pose === "cheeks") {
      for (const x of [112, 188]) dot(ctx, x, 128, 12, skin);
    }
    ctx.strokeStyle = inkOutline;
    ctx.lineWidth = 5;
    for (const x of [134, 166]) {
      ctx.beginPath();
      ctx.arc(x, 106, 7, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
    ctx.fillStyle = "#8f2f2e";
    ctx.beginPath();
    ctx.moveTo(138, 124);
    ctx.quadraticCurveTo(150, 146, 162, 124);
    ctx.closePath();
    ctx.fill();
    outline(ctx);
  };
}

function drawHeart(color: string) {
  return (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(64, 112);
    ctx.bezierCurveTo(10, 76, 8, 30, 38, 22);
    ctx.bezierCurveTo(54, 18, 62, 30, 64, 40);
    ctx.bezierCurveTo(66, 30, 74, 18, 90, 22);
    ctx.bezierCurveTo(120, 30, 118, 76, 64, 112);
    ctx.fill();
    outline(ctx);
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.beginPath();
    ctx.ellipse(42, 42, 9, 6, -0.6, 0, Math.PI * 2);
    ctx.fill();
  };
}

// An extruded piece of torn cardboard: printed on its face, raw paper on its edges.
function tornPiece(points: [number, number][], depth: number, face: THREE.Texture, uvRepeat: [number, number], uvOffset: [number, number]) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  const map = face.clone();
  map.repeat.set(...uvRepeat);
  map.offset.set(...uvOffset);
  map.needsUpdate = true;
  const mesh = new THREE.Mesh(geometry, [
    new THREE.MeshStandardMaterial({ map, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ color: "#f4ede2", roughness: 0.95 }),
  ]);
  return shadows(mesh);
}

export function buildHlwintRoom() {
  const group = new THREE.Group();
  const bedroom = new THREE.Group();
  const teashop = new THREE.Group();
  // Pulled a little apart, as if the diorama was ripped down the middle.
  bedroom.position.x = -GAP / 2;
  bedroom.rotation.y = 0.012;
  teashop.position.x = GAP / 2;
  teashop.rotation.y = -0.012;
  group.add(bedroom, teashop);

  const mat = (color: string, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
  const box = (w: number, h: number, d: number, material: THREE.Material | THREE.Material[], radius = 0.03) =>
    shadows(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, radius), material));

  // Floor halves. Shape y is -z so that after laying the shape flat it reads front-to-back.
  const floorTexture = floorFace();
  const tearShape = floorTear.map(([x, z]) => [x, -z] as [number, number]);
  const floorUV: [[number, number], [number, number]] = [[1 / (HALF * 2), 1 / DEPTH], [0.5, 0.5]];
  const floorPieces: [THREE.Group, [number, number][]][] = [
    [bedroom, [[-HALF, -BACK], ...tearShape, [-HALF, BACK]]],
    [teashop, [[HALF, -BACK], [HALF, BACK], ...[...tearShape].reverse()]],
  ];
  for (const [piece, points] of floorPieces) {
    const floor = tornPiece(points, FLOOR_HEIGHT, floorTexture, floorUV[0], floorUV[1]);
    floor.rotation.x = -Math.PI / 2;
    floor.castShadow = false;
    piece.add(floor);
  }

  // Back wall halves, torn along the same line
  const wallTexture = backWallFace();
  const wallUV: [[number, number], [number, number]] = [[1 / (HALF * 2), 1 / WALL_HEIGHT], [0.5, 0]];
  const wallPieces: [THREE.Group, [number, number][]][] = [
    [bedroom, [[-HALF, 0], ...wallTear, [-HALF, WALL_HEIGHT]]],
    [teashop, [[HALF, 0], [HALF, WALL_HEIGHT], ...[...wallTear].reverse()]],
  ];
  for (const [piece, points] of wallPieces) {
    const wall = tornPiece(points, WALL_THICKNESS, wallTexture, wallUV[0], wallUV[1]);
    wall.position.set(0, FLOOR_TOP, BACK);
    piece.add(wall);
  }

  // Side walls
  const wallEdge = mat("#f4ede2", 0.9);
  const leftWall = box(WALL_THICKNESS, WALL_HEIGHT, DEPTH, [
    new THREE.MeshStandardMaterial({ map: sideWallFace("bedroom"), roughness: 0.9 }),
    wallEdge, wallEdge, wallEdge, wallEdge, wallEdge,
  ]);
  leftWall.position.set(-HALF + WALL_THICKNESS / 2, FLOOR_TOP + WALL_HEIGHT / 2, 0);
  bedroom.add(leftWall);
  const rightWall = box(WALL_THICKNESS, WALL_HEIGHT, DEPTH, [
    wallEdge,
    new THREE.MeshStandardMaterial({ map: sideWallFace("teashop"), roughness: 0.9 }),
    wallEdge, wallEdge, wallEdge, wallEdge,
  ]);
  rightWall.position.set(HALF - WALL_THICKNESS / 2, FLOOR_TOP + WALL_HEIGHT / 2, 0);
  teashop.add(rightWall);

  // Bedroom: bed, pouf, ring light, and the phone on its tripod
  const bedX = -4.4;
  const bedZ = -2.3;
  const bedBase = box(2.2, 0.45, 2.9, mat("#fbf7ef"));
  bedBase.position.set(bedX, FLOOR_TOP + 0.22, bedZ);
  const blanket = box(2.24, 0.22, 1.9, mat("#f39ab8"), 0.08);
  blanket.position.set(bedX, FLOOR_TOP + 0.55, bedZ + 0.5);
  bedroom.add(bedBase, blanket);
  for (const dx of [-0.5, 0.5]) {
    const pillow = box(0.85, 0.22, 0.55, mat("#ffffff"), 0.1);
    pillow.position.set(bedX + dx, FLOOR_TOP + 0.58, bedZ - 1.05);
    bedroom.add(pillow);
  }
  const plush = standee(cutout(200, 200, (ctx) => drawMascot(ctx, 100, 116, 120)), 0.75, 0.75);
  plush.position.set(bedX + 0.4, FLOOR_TOP + 0.62, bedZ - 0.5);
  bedroom.add(plush);

  const pouf = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.55, 28), mat("#ff8fb3")));
  pouf.position.set(-2.6, FLOOR_TOP + 0.28, -1.2);
  bedroom.add(pouf);
  const streamerHeight = 2.3;
  const streamer = standee(cutout(320, 470, drawStreamer), streamerHeight * (320 / 470), streamerHeight);
  // Her seat sits at ~33% of the drawing height; perch her on the pouf.
  streamer.position.set(-2.6, FLOOR_TOP + 0.55 - streamerHeight * 0.33, -0.9);
  bedroom.add(streamer);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.06, 12, 40),
    new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#fff6e0", emissiveIntensity: 1.2 }),
  );
  ring.position.set(-3.9, FLOOR_TOP + 2.2, 0.2);
  ring.rotation.y = 0.6;
  const ringPole = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 8), mat("#2b2b30")));
  ringPole.position.set(-3.9, FLOOR_TOP + 0.9, 0.2);
  bedroom.add(ring, ringPole);

  const tripodTop = FLOOR_TOP + 1.75;
  for (const angle of [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3]) {
    const leg = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.25, 6), mat("#2b2b30")));
    leg.position.set(-1.5 + Math.sin(angle) * 0.2, FLOOR_TOP + 0.6, 0.9 + Math.cos(angle) * 0.2);
    leg.rotation.set(Math.cos(angle) * 0.3, 0, -Math.sin(angle) * 0.3);
    bedroom.add(leg);
  }
  const pole = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 6), mat("#2b2b30")));
  pole.position.set(-1.5, tripodTop - 0.4, 0.9);
  const phone = box(0.34, 0.6, 0.05, mat("#1d1d1f", 0.35), 0.05);
  phone.position.set(-1.5, tripodTop, 0.9);
  phone.rotation.y = -0.5;
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.04, 16), mat("#555"));
  lens.position.set(-1.5 + 0.05, tripodTop + 0.2, 0.93);
  lens.rotation.y = -0.5;
  bedroom.add(pole, phone, lens);

  // Teashop: low table, tiny plastic stools, tea, and friends watching her stream
  const tableX = 2.8;
  const tableZ = -0.9;
  const tableTop = box(1.9, 0.08, 1.2, mat("#c9a77a", 0.7));
  tableTop.position.set(tableX, FLOOR_TOP + 0.62, tableZ);
  teashop.add(tableTop);
  for (const [dx, dz] of [[-0.85, -0.5], [0.85, -0.5], [-0.85, 0.5], [0.85, 0.5]]) {
    const leg = box(0.07, 0.6, 0.07, mat("#8a6a4a"), 0.02);
    leg.position.set(tableX + dx, FLOOR_TOP + 0.3, tableZ + dz);
    teashop.add(leg);
  }
  const tableY = FLOOR_TOP + 0.66;
  for (const [dx, dz] of [[-0.6, -0.25], [-0.15, 0.3], [0.35, -0.2], [0.7, 0.25]]) {
    const cup = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.14, 16), mat("#fbf7ef", 0.4)));
    cup.position.set(tableX + dx, tableY + 0.07, tableZ + dz);
    const tea = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), mat("#c8915a", 0.5));
    tea.rotation.x = -Math.PI / 2;
    tea.position.set(tableX + dx, tableY + 0.141, tableZ + dz);
    teashop.add(cup, tea);
  }
  const thermos = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.5, 20), mat("#2f7f78", 0.5)));
  thermos.position.set(tableX + 0.1, tableY + 0.25, tableZ - 0.35);
  const thermosCap = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.1, 20), mat("#c0392b", 0.5)));
  thermosCap.position.set(tableX + 0.1, tableY + 0.55, tableZ - 0.35);
  teashop.add(thermos, thermosCap);

  const stoolColors = ["#e5484d", "#3e63dd", "#30a46c", "#f5b72a"];
  const viewerHeight = 1.85;
  const viewerWidth = viewerHeight * (300 / 370);
  const viewers: [number, number, Viewer][] = [
    [2.1, -1.95, { view: "front", top: "#fbf7ef", bottom: "#3e6e8e", hair: "short", pose: "laugh" }],
    [3.5, -1.95, { view: "front", top: "#f6c453", bottom: "#9c3f55", hair: "bun", thanaka: true, pose: "cheeks" }],
    [2.75, 0.35, { view: "back", top: "#7fb59a", bottom: "#5b4a8a", hair: "short", pose: "phone" }],
  ];
  viewers.forEach(([x, z, style], i) => {
    const stool = box(0.4, 0.34, 0.4, mat(stoolColors[i], 0.6), 0.04);
    stool.position.set(x, FLOOR_TOP + 0.17, z);
    teashop.add(stool);
    const viewer = standee(cutout(300, 370, drawViewer(style)), viewerWidth, viewerHeight);
    // Their seat sits at ~30% of the drawing height; perch them on the stool.
    viewer.position.set(x, FLOOR_TOP + 0.34 - viewerHeight * 0.27, z + 0.12);
    teashop.add(viewer);
  });
  const spareStool = box(0.4, 0.34, 0.4, mat(stoolColors[3], 0.6), 0.04);
  spareStool.position.set(4.4, FLOOR_TOP + 0.17, 1.4);
  teashop.add(spareStool);

  // Hearts the viewers send, floating across the tear to her phone
  const heartColors = ["#ff2d6f", "#ff7a3d", "#e8139b", "#ff4f8b", "#ff2d6f", "#ff7a3d"];
  const from = new THREE.Vector3(2.8, FLOOR_TOP + 2.4, 0.6);
  const to = new THREE.Vector3(-1.5, FLOOR_TOP + 2.25, 0.9);
  heartColors.forEach((color, i) => {
    const t = (i + 0.5) / heartColors.length;
    const heart = standee(cutout(128, 128, drawHeart(color)), 0.42, 0.42);
    heart.position.lerpVectors(from, to, t);
    heart.position.y += Math.sin(t * Math.PI) * 1.1 - 0.21;
    heart.rotation.z = (i % 2 ? -1 : 1) * 0.25;
    group.add(heart);
  });

  return { group };
}
