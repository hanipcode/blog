import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { canvasTexture, cutout, paperGrain, shadows, standee } from "./diorama-kit";

// A front-on cardboard room ripped down the middle into two scenes. Callers
// paint the floor and walls; the base adds paper grain, the torn white edge,
// and pulls the halves slightly apart.

export const torn = {
  HALF: 5.8,
  DEPTH: 8,
  GAP: 0.5,
  FLOOR_HEIGHT: 0.5,
  FLOOR_TOP: 0.5,
  WALL_HEIGHT: 4.6,
  WALL_THICKNESS: 0.3,
  BACK: -4,
};

const FLOOR_PX = 1200;
const FLOOR_PY = 800;
const WALL_PX = 1200;
const WALL_PY = 460;
const SIDE_PX = 800;
const SIDE_PY = 460;

// Room coordinates to texture pixels, for painting the surfaces.
export const floorU = (x: number) => ((x + torn.HALF) / (torn.HALF * 2)) * FLOOR_PX;
export const floorV = (z: number) => ((z - torn.BACK) / torn.DEPTH) * FLOOR_PY;
export const wallU = (x: number) => ((x + torn.HALF) / (torn.HALF * 2)) * WALL_PX;
export const wallV = (y: number) => (1 - y / torn.WALL_HEIGHT) * WALL_PY;
export const sideV = (y: number) => (1 - y / torn.WALL_HEIGHT) * SIDE_PY;
export const surface = { FLOOR_PX, FLOOR_PY, WALL_PX, WALL_PY, SIDE_PX, SIDE_PY };

type Paint = (ctx: CanvasRenderingContext2D) => void;

export interface TornRoomOptions {
  // Each room gets its own tear, identical on every load.
  seed: number;
  floor: Paint;
  backWall: Paint;
  leftWall: Paint;
  rightWall: Paint;
}

function tearLines(seed: number) {
  let state = seed;
  const jitter = (amount: number) => {
    state = (state * 16807) % 2147483647;
    return ((state / 2147483647) * 2 - 1) * amount;
  };
  // The tear runs front to back across the floor, then up the back wall.
  const floor: [number, number][] = [];
  for (let z = torn.BACK; z <= torn.DEPTH / 2 + 0.001; z += 0.4) floor.push([jitter(0.24), z]);
  const wall: [number, number][] = [[floor[0][0], 0]];
  for (let y = 0.35; y < torn.WALL_HEIGHT; y += 0.35) wall.push([jitter(0.24), y]);
  wall.push([jitter(0.2), torn.WALL_HEIGHT]);
  return { floor, wall };
}

// The white paper core that shows along a torn edge.
function drawTornEdge(ctx: CanvasRenderingContext2D, points: [number, number][]) {
  ctx.strokeStyle = "#fbf7ef";
  ctx.lineWidth = 14;
  ctx.lineJoin = "round";
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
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

// Top of the corner where the left wall meets the back wall, in the shifted left half.
export const tornCorner = () =>
  new THREE.Vector3(-torn.HALF + torn.WALL_THICKNESS - torn.GAP / 2, torn.FLOOR_TOP + torn.WALL_HEIGHT, torn.BACK + torn.WALL_THICKNESS);

export function buildTornRoom(options: TornRoomOptions) {
  const { HALF, DEPTH, GAP, FLOOR_HEIGHT, FLOOR_TOP, WALL_HEIGHT, WALL_THICKNESS, BACK } = torn;
  const tear = tearLines(options.seed);
  const group = new THREE.Group();
  const left = new THREE.Group();
  const right = new THREE.Group();
  // Pulled a little apart, as if the diorama was ripped down the middle.
  left.position.x = -GAP / 2;
  left.rotation.y = 0.012;
  right.position.x = GAP / 2;
  right.rotation.y = -0.012;
  group.add(left, right);

  // Floor halves. Shape y is -z so that after laying the shape flat it reads front-to-back.
  const floorTexture = canvasTexture(FLOOR_PX, FLOOR_PY, (ctx) => {
    options.floor(ctx);
    paperGrain(ctx, FLOOR_PX, FLOOR_PY, 0.05);
    drawTornEdge(ctx, tear.floor.map(([x, z]) => [floorU(x), floorV(z)]));
  });
  const tearShape = tear.floor.map(([x, z]) => [x, -z] as [number, number]);
  const floorPieces: [THREE.Group, [number, number][]][] = [
    [left, [[-HALF, -BACK], ...tearShape, [-HALF, BACK]]],
    [right, [[HALF, -BACK], [HALF, BACK], ...[...tearShape].reverse()]],
  ];
  for (const [piece, points] of floorPieces) {
    const floor = tornPiece(points, FLOOR_HEIGHT, floorTexture, [1 / (HALF * 2), 1 / DEPTH], [0.5, 0.5]);
    floor.rotation.x = -Math.PI / 2;
    floor.castShadow = false;
    piece.add(floor);
  }

  // Back wall halves, torn along the same line
  const wallTexture = canvasTexture(WALL_PX, WALL_PY, (ctx) => {
    options.backWall(ctx);
    paperGrain(ctx, WALL_PX, WALL_PY, 0.05);
    drawTornEdge(ctx, tear.wall.map(([x, y]) => [wallU(x), wallV(y)]));
  });
  const wallPieces: [THREE.Group, [number, number][]][] = [
    [left, [[-HALF, 0], ...tear.wall, [-HALF, WALL_HEIGHT]]],
    [right, [[HALF, 0], [HALF, WALL_HEIGHT], ...[...tear.wall].reverse()]],
  ];
  for (const [piece, points] of wallPieces) {
    const wall = tornPiece(points, WALL_THICKNESS, wallTexture, [1 / (HALF * 2), 1 / WALL_HEIGHT], [0.5, 0]);
    wall.position.set(0, FLOOR_TOP, BACK);
    piece.add(wall);
  }

  // Side walls
  const sideTexture = (paint: Paint) =>
    canvasTexture(SIDE_PX, SIDE_PY, (ctx) => {
      paint(ctx);
      paperGrain(ctx, SIDE_PX, SIDE_PY, 0.05);
    });
  const wallEdge = new THREE.MeshStandardMaterial({ color: "#f4ede2", roughness: 0.9 });
  const sideWall = (faces: THREE.Material[]) =>
    shadows(new THREE.Mesh(new RoundedBoxGeometry(WALL_THICKNESS, WALL_HEIGHT, DEPTH, 2, 0.03), faces));
  const leftWall = sideWall([new THREE.MeshStandardMaterial({ map: sideTexture(options.leftWall), roughness: 0.9 }), wallEdge, wallEdge, wallEdge, wallEdge, wallEdge]);
  leftWall.position.set(-HALF + WALL_THICKNESS / 2, FLOOR_TOP + WALL_HEIGHT / 2, 0);
  left.add(leftWall);
  const rightWall = sideWall([wallEdge, new THREE.MeshStandardMaterial({ map: sideTexture(options.rightWall), roughness: 0.9 }), wallEdge, wallEdge, wallEdge, wallEdge]);
  rightWall.position.set(HALF - WALL_THICKNESS / 2, FLOOR_TOP + WALL_HEIGHT / 2, 0);
  right.add(rightWall);

  return { group, left, right };
}

// Paper cut-outs strung along an arc across the tear, from one scene to the other.
export function arcAcrossTear(
  group: THREE.Object3D,
  from: THREE.Vector3,
  to: THREE.Vector3,
  pieces: { draw: Paint; width: number; height: number; px: [number, number] }[],
  rise = 1.1,
) {
  pieces.forEach((piece, i) => {
    const t = (i + 0.5) / pieces.length;
    const item = standee(cutout(piece.px[0], piece.px[1], piece.draw), piece.width, piece.height);
    item.position.lerpVectors(from, to, t);
    item.position.y += Math.sin(t * Math.PI) * rise - piece.height / 2;
    item.rotation.z = (i % 2 ? -1 : 1) * 0.25;
    group.add(item);
  });
}
