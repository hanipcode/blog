import { inkOutline } from "./diorama-kit";

// The streamer as her viewers see her in HlwintLive: front-camera framing in
// her bedroom. The face filter floats a little top hat above her head, the
// kind of camera effect Hanif ported to a native iOS module.

const skinTone = "#f6cfb3";

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
}

// The top hat, drawn with its brim centered on (0, 40) in a 160-wide space.
export function drawHatShape(ctx: CanvasRenderingContext2D) {
  ctx.lineWidth = 6;
  ctx.strokeStyle = inkOutline;
  ctx.lineJoin = "round";
  ctx.fillStyle = "#2b2233";
  ctx.beginPath();
  ctx.roundRect(-62, 18, 124, 22, 11);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-40, 22);
  ctx.lineTo(-34, -56);
  ctx.quadraticCurveTo(0, -64, 34, -56);
  ctx.lineTo(40, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ff2d6f";
  ctx.beginPath();
  ctx.moveTo(-39, 4);
  ctx.lineTo(39, 4);
  ctx.lineTo(40, 20);
  ctx.lineTo(-40, 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // A little bow on the band
  ctx.fillStyle = "#ffd36e";
  ctx.beginPath();
  ctx.moveTo(14, 12);
  ctx.lineTo(32, 0);
  ctx.lineTo(32, 24);
  ctx.closePath();
  ctx.moveTo(14, 12);
  ctx.lineTo(-4, 0);
  ctx.lineTo(-4, 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

// The hat on its own canvas, for compositing over a camera feed.
// The bottom of its brim sits about 95% of the way down the sprite.
export function hatSprite(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 260;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(160, 168);
  ctx.scale(2, 2);
  drawHatShape(ctx);
  return canvas;
}

// A top hat that tracks her head, bobbing and tilting with `time` (seconds).
function drawHat(ctx: CanvasRenderingContext2D, time: number) {
  ctx.save();
  ctx.translate(150, 196 + Math.sin(time * 2.4) * 7);
  ctx.rotate(-0.12 + Math.sin(time * 1.7) * 0.06);
  drawHatShape(ctx);
  ctx.restore();
  // Twinkles orbiting the hat
  for (let i = 0; i < 3; i++) {
    const angle = time * 1.4 + (i * Math.PI * 2) / 3;
    sparkle(ctx, 150 + Math.cos(angle) * 92, 190 + Math.sin(angle) * 26, 7 + Math.sin(time * 3 + i) * 2);
  }
}

export function drawLiveFrame(ctx: CanvasRenderingContext2D, width: number, height: number, hat: boolean, time = 0) {
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  // Work in a 300 x 600 design space, scaled to fit.
  const scale = Math.max(width / 300, height / 600);
  ctx.translate((width - 300 * scale) / 2, (height - 600 * scale) / 2);
  ctx.scale(scale, scale);

  // Bedroom behind her: pink wall and blurry fairy lights
  const wall = ctx.createLinearGradient(0, 0, 0, 600);
  wall.addColorStop(0, "#f7c8da");
  wall.addColorStop(1, "#f1a9c4");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 300, 600);
  for (const [x, y, r] of [[30, 120, 16], [80, 96, 12], [130, 112, 18], [230, 92, 14], [276, 130, 20], [190, 140, 10]]) {
    ellipse(ctx, x, y, r, r, "rgba(255, 226, 150, 0.55)");
  }

  const skin = skinTone;
  ctx.lineWidth = 6;
  ctx.strokeStyle = inkOutline;
  ctx.lineJoin = "round";

  // Hair behind
  ctx.fillStyle = "#2d211c";
  ctx.beginPath();
  ctx.moveTo(62, 300);
  ctx.quadraticCurveTo(40, 470, 60, 600);
  ctx.lineTo(240, 600);
  ctx.quadraticCurveTo(262, 470, 238, 300);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Shoulders and top
  ctx.fillStyle = "#ffd1dc";
  ctx.beginPath();
  ctx.moveTo(10, 600);
  ctx.quadraticCurveTo(20, 470, 150, 460);
  ctx.quadraticCurveTo(280, 470, 290, 600);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Neck
  ctx.fillStyle = skin;
  ctx.fillRect(126, 400, 48, 70);
  ctx.strokeRect(126, 400, 48, 70);
  // Face, softened by a radial glow when the filter is on
  ctx.beginPath();
  ctx.ellipse(150, 330, 92, 104, 0, 0, Math.PI * 2);
  const glow = ctx.createRadialGradient(140, 300, 20, 150, 330, 110);
  glow.addColorStop(0, "#fde4d2");
  glow.addColorStop(1, skinTone);
  ctx.fillStyle = glow;
  ctx.fill();
  ctx.stroke();
  // Bangs
  ctx.fillStyle = "#2d211c";
  ctx.beginPath();
  ctx.moveTo(56, 330);
  ctx.quadraticCurveTo(50, 216, 150, 216);
  ctx.quadraticCurveTo(252, 216, 244, 330);
  ctx.quadraticCurveTo(206, 268, 140, 276);
  ctx.quadraticCurveTo(92, 284, 56, 330);
  ctx.fill();
  ctx.stroke();

  for (const x of [114, 186]) {
    ellipse(ctx, x, 340, 15, 18, inkOutline);
    ellipse(ctx, x - 5, 333, 5, 5, "#ffffff");
    ellipse(ctx, x + 5, 347, 2.5, 2.5, "#ffffff");
  }
  ellipse(ctx, 92, 378, 22, 12, "rgba(255, 130, 150, 0.55)");
  ellipse(ctx, 208, 378, 22, 12, "rgba(255, 130, 150, 0.55)");
  // Smile
  ctx.strokeStyle = inkOutline;
  ctx.lineWidth = 6;
  ctx.fillStyle = "#b03a48";
  ctx.beginPath();
  ctx.moveTo(126, 388);
  ctx.quadraticCurveTo(150, 420, 174, 388);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Waving hand
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(262, 430, 30, 38, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (hat) drawHat(ctx, time);
  ctx.restore();
}
