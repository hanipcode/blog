import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { canvasTexture, cutout, dot, font, outline, paperGrain, shadows, standee } from "./diorama-kit";
import { drawPerson, type Person } from "./midtrans-room";

// Four little cardboard dioramas on one table, one per country Xenith moves
// money between. Cambodia and Vietnam pay, Europe receives, and Indonesia
// does both. The flow lines and Xenith logo are drawn over the canvas.

export type Country = "cambodia" | "vietnam" | "indonesia" | "europe";

const W = 3.4;
const D = 1.9;
const SLAB = 0.3;
const WALL_H = 2.4;
const WALL_T = 0.14;

// Where each diorama sits on the table: payers on the left, receivers on the right.
export const roomPositions: Record<Country, THREE.Vector3> = {
  cambodia: new THREE.Vector3(-3.5, 0, -2.4),
  vietnam: new THREE.Vector3(-3.5, 0, 2.2),
  europe: new THREE.Vector3(3.5, 0, -2.4),
  indonesia: new THREE.Vector3(3.5, 0, 2.2),
};

const PX = 680;
const PY = 440;

interface Decor {
  wall: (ctx: CanvasRenderingContext2D) => void;
  floor: (ctx: CanvasRenderingContext2D) => void;
}

function tiles(ctx: CanvasRenderingContext2D, a: string, b: string, size: number) {
  for (let y = 0, r = 0; y < 480; y += size, r++) {
    for (let x = 0, c = 0; x < 680; x += size, c++) {
      ctx.fillStyle = (r + c) % 2 ? a : b;
      ctx.fillRect(x, y, size, size);
    }
  }
}

function planks(ctx: CanvasRenderingContext2D, tones: string[]) {
  for (let y = 0, r = 0; y < 480; y += 48, r++) {
    let x = -((r * 131) % 200);
    while (x < 680) {
      const length = 160 + ((((x * 29 + r * 83) % 160) + 160) % 160);
      ctx.fillStyle = tones[(r + Math.abs(Math.floor(x / 97))) % tones.length];
      ctx.fillRect(x, y, length, 48);
      ctx.strokeStyle = "rgba(90, 55, 25, 0.3)";
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, length, 48);
      x += length;
    }
  }
}

const decor: Record<Country, Decor> = {
  cambodia: {
    wall(ctx) {
      ctx.fillStyle = "#f4c98b";
      ctx.fillRect(0, 0, PX, PY);
      ctx.fillStyle = "#e3a85c";
      ctx.fillRect(0, PY * 0.72, PX, PY);
      // Angkor Wat silhouette in a frame
      ctx.fillStyle = "#8a5a3c";
      ctx.fillRect(210, 70, 260, 150);
      ctx.fillStyle = "#fbe7c4";
      ctx.fillRect(220, 80, 240, 130);
      ctx.fillStyle = "#c0612b";
      for (const [x, h, w] of [[260, 60, 22], [300, 80, 26], [340, 100, 30], [380, 80, 26], [420, 60, 22]] as const) {
        ctx.beginPath();
        ctx.moveTo(x - w / 2, 200);
        ctx.lineTo(x - w / 3, 200 - h * 0.6);
        ctx.lineTo(x, 200 - h);
        ctx.lineTo(x + w / 3, 200 - h * 0.6);
        ctx.lineTo(x + w / 2, 200);
        ctx.fill();
      }
      ctx.fillRect(240, 186, 200, 14);
    },
    floor(ctx) {
      tiles(ctx, "#c8643c", "#d97b4f", 68);
    },
  },
  vietnam: {
    wall(ctx) {
      ctx.fillStyle = "#f6dd7a";
      ctx.fillRect(0, 0, PX, PY);
      ctx.fillStyle = "#3e8e5e";
      ctx.fillRect(0, PY * 0.74, PX, PY);
      // Red lanterns on a string
      ctx.strokeStyle = "#6b4a2e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(40, 40);
      ctx.quadraticCurveTo(340, 110, 640, 40);
      ctx.stroke();
      for (const x of [140, 260, 380, 500]) {
        const y = 40 + 140 * ((x - 40) / 600) * (1 - (x - 40) / 600) + 6;
        ctx.fillStyle = "#e5484d";
        ctx.beginPath();
        ctx.ellipse(x, y + 26, 22, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f5b72a";
        ctx.fillRect(x - 12, y, 24, 6);
        ctx.fillRect(x - 12, y + 50, 24, 6);
      }
    },
    floor(ctx) {
      tiles(ctx, "#2f7f78", "#e9e1d3", 56);
    },
  },
  indonesia: {
    wall(ctx) {
      ctx.fillStyle = "#f3e3c3";
      ctx.fillRect(0, 0, PX, PY);
      // Kawung batik panel
      ctx.fillStyle = "#6b3f24";
      ctx.fillRect(170, 50, 340, 190);
      for (let y = 70; y < 230; y += 44) {
        for (let x = 192; x < 500; x += 44) {
          ctx.fillStyle = "#e9c46a";
          for (const [dx, dy] of [[-10, 0], [10, 0], [0, -10], [0, 10]]) {
            ctx.beginPath();
            ctx.ellipse(x + dx, y + dy, dx ? 8 : 5, dy ? 8 : 5, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          dot(ctx, x, y, 3, "#6b3f24", false);
        }
      }
      ctx.fillStyle = "#c9a77a";
      ctx.fillRect(0, PY * 0.74, PX, PY);
    },
    floor(ctx) {
      planks(ctx, ["#c8925a", "#bd8650", "#d19c63"]);
    },
  },
  europe: {
    wall(ctx) {
      ctx.fillStyle = "#cfdcef";
      ctx.fillRect(0, 0, PX, PY);
      // Café window with a striped awning
      ctx.fillStyle = "#9fd0f0";
      ctx.fillRect(200, 90, 280, 150);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 10;
      ctx.strokeRect(200, 90, 280, 150);
      ctx.beginPath();
      ctx.moveTo(340, 90);
      ctx.lineTo(340, 240);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 ? "#ffffff" : "#e5484d";
        ctx.beginPath();
        ctx.moveTo(180 + i * 40, 50);
        ctx.lineTo(220 + i * 40, 50);
        ctx.lineTo(220 + i * 40, 82);
        ctx.quadraticCurveTo(200 + i * 40, 96, 180 + i * 40, 82);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = "#8193b0";
      ctx.fillRect(0, PY * 0.76, PX, PY);
    },
    floor(ctx) {
      // Cobblestones
      ctx.fillStyle = "#b7b3ad";
      ctx.fillRect(0, 0, 680, 480);
      for (let y = 0, r = 0; y < 480; y += 34, r++) {
        for (let x = (r % 2) * 22; x < 680; x += 44) {
          ctx.fillStyle = ["#d4d0ca", "#c9c4bd", "#ddd9d3"][(x + y) % 3];
          ctx.beginPath();
          ctx.roundRect(x + 2, y + 2, 40, 30, 10);
          ctx.fill();
        }
      }
    },
  },
};

function drawCoin(symbol: string) {
  return (ctx: CanvasRenderingContext2D) => {
    dot(ctx, 64, 64, 52, "#f5b72a");
    ctx.strokeStyle = "#c98a12";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(64, 64, 38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#9a6408";
    ctx.font = font(900, symbol.length > 1 ? 30 : 44);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(symbol, 64, 68);
  };
}

function drawLaptop(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#c9cdd2";
  ctx.beginPath();
  ctx.roundRect(20, 10, 120, 80, 8);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = "#e8f1ff";
  ctx.fillRect(30, 20, 100, 60);
  ctx.fillStyle = "#015bfe";
  ctx.font = font(900, 26);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("+ €", 80, 52);
  ctx.fillStyle = "#9aa1aa";
  ctx.beginPath();
  ctx.moveTo(4, 92);
  ctx.lineTo(156, 92);
  ctx.lineTo(146, 104);
  ctx.lineTo(14, 104);
  ctx.closePath();
  ctx.fill();
  outline(ctx);
}

interface Resident {
  person: Person;
  dx: number;
  dz: number;
}

const residents: Record<Country, Resident[]> = {
  cambodia: [{ person: { outfit: "#3e63dd", bottom: "#c0612b", hair: "short", pose: "scan", facing: 1 }, dx: -0.3, dz: 0.2 }],
  vietnam: [{ person: { outfit: "#f4c2cf", bottom: "#2b2b2f", hair: "bun", pose: "scan", facing: 1 }, dx: -0.3, dz: 0.2 }],
  indonesia: [
    { person: { outfit: "#e5484d", bottom: "#3e6e8e", hair: "short", pose: "scan", facing: 1 }, dx: -0.75, dz: 0.25 },
    { person: { outfit: "#f6c453", bottom: "#5b4a8a", hair: "hijab", pose: "cheer", facing: -1 }, dx: 0.75, dz: 0.15 },
  ],
  europe: [{ person: { outfit: "#7fb59a", bottom: "#3b4a6b", hair: "bun", pose: "cheer", facing: -1 }, dx: 0.35, dz: 0.2 }],
};

const currency: Record<Country, string> = { cambodia: "៛", vietnam: "₫", indonesia: "Rp", europe: "€" };

function miniRoom(country: Country) {
  const group = new THREE.Group();
  const paper = new THREE.MeshStandardMaterial({ color: "#f4ede2", roughness: 0.95 });
  const floorTexture = canvasTexture(680, 480, (ctx) => {
    decor[country].floor(ctx);
    paperGrain(ctx, 680, 480, 0.05);
  });
  const slab = shadows(
    new THREE.Mesh(new RoundedBoxGeometry(W, SLAB, D, 2, 0.04), [
      paper, paper, new THREE.MeshStandardMaterial({ map: floorTexture, roughness: 0.85 }), paper, paper, paper,
    ]),
  );
  slab.position.y = SLAB / 2;
  slab.castShadow = false;
  group.add(slab);

  const wallTexture = canvasTexture(PX, PY, (ctx) => {
    decor[country].wall(ctx);
    paperGrain(ctx, PX, PY, 0.05);
  });
  const backWall = shadows(
    new THREE.Mesh(new RoundedBoxGeometry(W, WALL_H, WALL_T, 2, 0.03), [
      paper, paper, paper, paper, new THREE.MeshStandardMaterial({ map: wallTexture, roughness: 0.9 }), paper,
    ]),
  );
  backWall.position.set(0, SLAB + WALL_H / 2, -D / 2 + WALL_T / 2);
  group.add(backWall);

  const personHeight = 1.9;
  const personWidth = personHeight * (260 / 500);
  for (const { person, dx, dz } of residents[country]) {
    const figure = standee(cutout(260, 500, drawPerson(person)), personWidth, personHeight);
    figure.position.set(dx, SLAB, dz);
    group.add(figure);
  }

  if (country === "europe") {
    const table = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 20), new THREE.MeshStandardMaterial({ color: "#ece7df", roughness: 0.5 })));
    table.position.set(-0.55, SLAB + 0.62, 0.05);
    const leg = shadows(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 8), new THREE.MeshStandardMaterial({ color: "#2b2b30" })));
    leg.position.set(-0.55, SLAB + 0.31, 0.05);
    const laptop = standee(cutout(160, 110, drawLaptop), 0.62, 0.43);
    laptop.position.set(-0.55, SLAB + 0.645, 0.05);
    group.add(table, leg, laptop);
  }

  const coin = standee(cutout(128, 128, drawCoin(currency[country])), 0.42, 0.42);
  coin.position.set(country === "europe" ? -0.55 : residents[country][0].dx + 0.6, SLAB + 1.75, 0.3);
  coin.rotation.z = 0.15;
  group.add(coin);

  group.position.copy(roomPositions[country]);
  return group;
}

export function buildXenithRooms() {
  const group = new THREE.Group();
  for (const country of Object.keys(roomPositions) as Country[]) group.add(miniRoom(country));
  return { group };
}

// Points the overlay attaches to: each back wall's top corner nearest the center
// (where the flag sticks), and the center of the table (where the logo sits).
export type Landmark = `${Country}-landmark`;

export function overlayAnchors(): Record<Country | "hub" | Landmark, THREE.Vector3> {
  const corner = (v: THREE.Vector3) =>
    v.clone().add(new THREE.Vector3(Math.sign(-v.x) * (W / 2 - 0.35), SLAB + WALL_H - 0.1, -D / 2 + WALL_T));
  return {
    cambodia: corner(roomPositions.cambodia),
    vietnam: corner(roomPositions.vietnam),
    europe: corner(roomPositions.europe),
    indonesia: corner(roomPositions.indonesia),
    hub: new THREE.Vector3(0, SLAB + 0.6, -0.2),
    // Beside each room's outer wall, at mid height: where its landmark sticker sits.
    ...(Object.fromEntries(
      (Object.keys(roomPositions) as Country[]).map((country) => {
        const v = roomPositions[country];
        // Monas sits a little closer in than the others.
        const gap = country === "indonesia" ? 1.05 : 1.6;
        return [`${country}-landmark`, v.clone().add(new THREE.Vector3(Math.sign(v.x) * (W / 2 + gap), SLAB + WALL_H * 0.5, 0))];
      }),
    ) as Record<Landmark, THREE.Vector3>),
  };
}

