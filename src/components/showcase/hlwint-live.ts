import { inkOutline } from "./diorama-kit";

// The streamer as her viewers see her in HlwintLive: front-camera framing in
// her bedroom. The beauty filter brightens and smooths her skin, enlarges her
// eyes, and adds a little sparkle, like the filter Hanif ported to native iOS.

const rawSkin = "#d99a6c";
const filteredSkin = "#f6cfb3";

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

export function drawLiveFrame(ctx: CanvasRenderingContext2D, width: number, height: number, beauty: boolean) {
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  // Work in a 300 x 600 design space, scaled to fit.
  const scale = Math.max(width / 300, height / 600);
  ctx.translate((width - 300 * scale) / 2, (height - 600 * scale) / 2);
  ctx.scale(scale, scale);
  if (beauty) ctx.filter = "brightness(1.06) saturate(1.12)";

  // Bedroom behind her: pink wall and blurry fairy lights
  const wall = ctx.createLinearGradient(0, 0, 0, 600);
  wall.addColorStop(0, "#f7c8da");
  wall.addColorStop(1, "#f1a9c4");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 300, 600);
  for (const [x, y, r] of [[30, 120, 16], [80, 96, 12], [130, 112, 18], [230, 92, 14], [276, 130, 20], [190, 140, 10]]) {
    ellipse(ctx, x, y, r, r, "rgba(255, 226, 150, 0.55)");
  }

  const skin = beauty ? filteredSkin : rawSkin;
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
  if (beauty) {
    const glow = ctx.createRadialGradient(140, 300, 20, 150, 330, 110);
    glow.addColorStop(0, "#fde4d2");
    glow.addColorStop(1, filteredSkin);
    ctx.fillStyle = glow;
  } else {
    ctx.fillStyle = skin;
  }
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

  // Eyes: bigger and sparklier with the filter
  const eyeR = beauty ? 15 : 10;
  for (const x of [114, 186]) {
    ellipse(ctx, x, 340, eyeR, eyeR * 1.2, inkOutline);
    if (beauty) {
      ellipse(ctx, x - 5, 333, 5, 5, "#ffffff");
      ellipse(ctx, x + 5, 347, 2.5, 2.5, "#ffffff");
    }
  }
  if (!beauty) {
    // Tired under-eyes and uneven skin that the filter smooths away
    ctx.strokeStyle = "rgba(120, 70, 50, 0.35)";
    ctx.lineWidth = 4;
    for (const x of [114, 186]) {
      ctx.beginPath();
      ctx.arc(x, 352, 13, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    for (const [x, y] of [[96, 382], [204, 376], [180, 300]]) ellipse(ctx, x, y, 3, 3, "rgba(150, 80, 60, 0.4)");
  }
  // Blush
  ellipse(ctx, 92, 378, beauty ? 22 : 14, beauty ? 12 : 8, beauty ? "rgba(255, 130, 150, 0.55)" : "rgba(220, 120, 110, 0.35)");
  ellipse(ctx, 208, 378, beauty ? 22 : 14, beauty ? 12 : 8, beauty ? "rgba(255, 130, 150, 0.55)" : "rgba(220, 120, 110, 0.35)");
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

  ctx.filter = "none";
  if (beauty) {
    for (const [x, y, s] of [[44, 250, 12], [262, 226, 9], [236, 300, 7], [60, 420, 8], [150, 196, 6]]) sparkle(ctx, x, y, s);
  }
  ctx.restore();
}
