/// <reference types="@webgpu/types" />
import { FaceDetector, type Detection } from "@mediapipe/tasks-vision";
import wasmLoaderPath from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import wasmBinaryPath from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";
import { hatSprite } from "./hlwint-live";

// The visitor's own camera inside the HlwintLive phone. MediaPipe's BlazeFace
// finds their face on-device; WebGPU smooths skin and floats the top hat over
// their head. Nothing leaves the browser. Falls back to Canvas 2D without WebGPU.

const MODEL_PATH = "/models/blaze_face_short_range.tflite";

type NormalizedKeypoint = Detection["keypoints"][number];

export interface CameraFilter {
  renderer: "webgpu" | "canvas";
  setEffects: (on: boolean) => void;
  stop: () => void;
}

interface Hat {
  // Canvas pixels: where the brim sits, how wide the hat is, and its tilt.
  x: number;
  y: number;
  width: number;
  angle: number;
}

interface Renderer {
  kind: CameraFilter["renderer"];
  draw: (video: HTMLVideoElement, hat: Hat | undefined, effects: boolean) => void;
  destroy: () => void;
}

// Map a keypoint from video space to canvas pixels: mirrored like a selfie
// camera and cropped to cover the canvas.
function toCanvas(point: NormalizedKeypoint, video: HTMLVideoElement, canvas: HTMLCanvasElement) {
  const crop = coverCrop(video, canvas);
  const u = (1 - point.x - crop.offsetU) / crop.scaleU;
  const v = (point.y - crop.offsetV) / crop.scaleV;
  return { x: u * canvas.width, y: v * canvas.height };
}

function coverCrop(video: HTMLVideoElement, canvas: HTMLCanvasElement) {
  const videoAspect = video.videoWidth / video.videoHeight;
  const canvasAspect = canvas.width / canvas.height;
  if (videoAspect > canvasAspect) {
    const scaleU = canvasAspect / videoAspect;
    return { scaleU, scaleV: 1, offsetU: (1 - scaleU) / 2, offsetV: 0 };
  }
  const scaleV = videoAspect / canvasAspect;
  return { scaleU: 1, scaleV, offsetU: 0, offsetV: (1 - scaleV) / 2 };
}

// BlazeFace keypoints: 0 right eye, 1 left eye, 2 nose, 3 mouth, 4 and 5 ears.
function hatFromKeypoints(keypoints: NormalizedKeypoint[], video: HTMLVideoElement, canvas: HTMLCanvasElement): Hat | undefined {
  if (keypoints.length < 2) return undefined;
  const a = toCanvas(keypoints[0], video, canvas);
  const b = toCanvas(keypoints[1], video, canvas);
  const [left, right] = a.x < b.x ? [a, b] : [b, a];
  const eyeDistance = Math.hypot(right.x - left.x, right.y - left.y);
  const angle = Math.atan2(right.y - left.y, right.x - left.x);
  // The top of the head sits about 1.25 eye-distances above the eyes.
  const lift = eyeDistance * 1.25;
  return {
    x: (left.x + right.x) / 2 + Math.sin(angle) * lift,
    y: (left.y + right.y) / 2 - Math.cos(angle) * lift,
    width: eyeDistance * 2.6,
    angle,
  };
}

const smoothHat = (previous: Hat | undefined, next: Hat): Hat => {
  if (!previous) return next;
  const k = 0.45;
  return {
    x: previous.x + (next.x - previous.x) * k,
    y: previous.y + (next.y - previous.y) * k,
    width: previous.width + (next.width - previous.width) * k,
    angle: previous.angle + (next.angle - previous.angle) * k,
  };
};

const shader = /* wgsl */ `
struct Frame {
  uvScale: vec2f,
  uvOffset: vec2f,
  texel: vec2f,
  smoothing: f32,
  _pad: f32,
};
struct HatQuad {
  center: vec2f,
  axisX: vec2f,
  axisY: vec2f,
  visible: f32,
  _pad: f32,
};

@group(0) @binding(0) var videoSampler: sampler;
@group(0) @binding(1) var video: texture_external;
@group(0) @binding(2) var<uniform> frame: Frame;
@group(1) @binding(0) var hatSampler: sampler;
@group(1) @binding(1) var hatTexture: texture_2d<f32>;
@group(1) @binding(2) var<uniform> hat: HatQuad;

struct VertexOut {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
};

@vertex
fn fullscreen(@builtin(vertex_index) index: u32) -> VertexOut {
  var corners = array(vec2f(-1, -1), vec2f(3, -1), vec2f(-1, 3));
  let corner = corners[index];
  var out: VertexOut;
  out.position = vec4f(corner, 0, 1);
  // Mirror horizontally like a selfie camera, then crop to cover.
  let screenUv = vec2f(1.0 - (corner.x * 0.5 + 0.5), 0.5 - corner.y * 0.5);
  out.uv = frame.uvOffset + screenUv * frame.uvScale;
  return out;
}

fn sampleVideo(uv: vec2f) -> vec3f {
  return textureSampleBaseClampToEdge(video, videoSampler, uv).rgb;
}

// Edge-preserving smoothing: neighbours that look like the centre pixel (skin)
// blend in; edges like eyes and hair keep their detail.
@fragment
fn smoothSkin(in: VertexOut) -> @location(0) vec4f {
  let center = sampleVideo(in.uv);
  if (frame.smoothing <= 0.0) {
    return vec4f(center, 1);
  }
  var sum = center;
  var weight = 1.0;
  for (var ring = 1; ring <= 2; ring++) {
    for (var i = 0; i < 8; i++) {
      let angle = f32(i) * 0.785398 + f32(ring) * 0.39;
      let offset = vec2f(cos(angle), sin(angle)) * frame.texel * f32(ring) * 3.0;
      let tap = sampleVideo(in.uv + offset);
      let likeness = exp(-dot(tap - center, tap - center) * 90.0);
      sum += tap * likeness;
      weight += likeness;
    }
  }
  let smoothed = mix(center, sum / weight, frame.smoothing);
  // A touch of brightness and warmth, like a beauty camera.
  let glow = smoothed * 1.05 + vec3f(0.025, 0.012, 0.0);
  return vec4f(clamp(glow, vec3f(0), vec3f(1)), 1);
}

@vertex
fn hatVertex(@builtin(vertex_index) index: u32) -> VertexOut {
  var corners = array(vec2f(-1, -1), vec2f(1, -1), vec2f(-1, 1), vec2f(1, 1));
  let corner = corners[index];
  var out: VertexOut;
  let position = hat.center + hat.axisX * corner.x + hat.axisY * corner.y;
  out.position = vec4f(position * hat.visible, 0, 1);
  out.uv = vec2f(corner.x * 0.5 + 0.5, 0.5 - corner.y * 0.5);
  return out;
}

@fragment
fn hatFragment(in: VertexOut) -> @location(0) vec4f {
  return textureSample(hatTexture, hatSampler, in.uv);
}
`;

async function createWebGPURenderer(canvas: HTMLCanvasElement): Promise<Renderer | undefined> {
  if (!("gpu" in navigator)) return undefined;
  const adapter = await navigator.gpu.requestAdapter();
  if (!adapter) return undefined;
  const device = await adapter.requestDevice();
  const context = canvas.getContext("webgpu");
  if (!context) return undefined;
  const format = navigator.gpu.getPreferredCanvasFormat();
  context.configure({ device, format, alphaMode: "premultiplied" });

  const module = device.createShaderModule({ code: shader });
  const sampler = device.createSampler({ magFilter: "linear", minFilter: "linear" });
  const frameBuffer = device.createBuffer({ size: 32, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const hatBuffer = device.createBuffer({ size: 32, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });

  const sprite = hatSprite();
  const hatTexture = device.createTexture({
    size: [sprite.width, sprite.height],
    format: "rgba8unorm",
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
  });
  device.queue.copyExternalImageToTexture({ source: sprite }, { texture: hatTexture, premultipliedAlpha: true }, [sprite.width, sprite.height]);

  const videoPipeline = device.createRenderPipeline({
    layout: "auto",
    vertex: { module, entryPoint: "fullscreen" },
    fragment: { module, entryPoint: "smoothSkin", targets: [{ format }] },
    primitive: { topology: "triangle-list" },
  });
  const hatPipeline = device.createRenderPipeline({
    layout: "auto",
    vertex: { module, entryPoint: "hatVertex" },
    fragment: {
      module,
      entryPoint: "hatFragment",
      targets: [
        {
          format,
          blend: {
            color: { srcFactor: "one", dstFactor: "one-minus-src-alpha" },
            alpha: { srcFactor: "one", dstFactor: "one-minus-src-alpha" },
          },
        },
      ],
    },
    primitive: { topology: "triangle-strip" },
  });
  const hatBindGroup = device.createBindGroup({
    layout: hatPipeline.getBindGroupLayout(1),
    entries: [
      { binding: 0, resource: sampler },
      { binding: 1, resource: hatTexture.createView() },
      { binding: 2, resource: { buffer: hatBuffer } },
    ],
  });

  return {
    kind: "webgpu",
    draw(video, hat, effects) {
      const crop = coverCrop(video, canvas);
      device.queue.writeBuffer(
        frameBuffer,
        0,
        new Float32Array([crop.scaleU, crop.scaleV, crop.offsetU, crop.offsetV, 1 / video.videoWidth, 1 / video.videoHeight, effects ? 0.75 : 0, 0]),
      );
      if (hat && effects) {
        // Quad half-axes in clip space; the brim sits near the sprite's bottom.
        const half = hat.width / 2;
        const halfHeight = half * (sprite.height / sprite.width);
        const cos = Math.cos(hat.angle);
        const sin = Math.sin(hat.angle);
        const cx = hat.x + sin * halfHeight * 0.85;
        const cy = hat.y - cos * halfHeight * 0.85;
        const toClip = (x: number, y: number) => [(x / canvas.width) * 2 - 1, 1 - (y / canvas.height) * 2];
        const [clipX, clipY] = toClip(cx, cy);
        device.queue.writeBuffer(
          hatBuffer,
          0,
          new Float32Array([
            clipX, clipY,
            ((cos * half) / canvas.width) * 2, ((-sin * half) / canvas.height) * 2,
            ((sin * halfHeight) / canvas.width) * 2, ((cos * halfHeight) / canvas.height) * 2,
            1, 0,
          ]),
        );
      }
      const videoBindGroup = device.createBindGroup({
        layout: videoPipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: sampler },
          { binding: 1, resource: device.importExternalTexture({ source: video }) },
          { binding: 2, resource: { buffer: frameBuffer } },
        ],
      });
      const encoder = device.createCommandEncoder();
      const pass = encoder.beginRenderPass({
        colorAttachments: [{ view: context.getCurrentTexture().createView(), loadOp: "clear", storeOp: "store", clearValue: [0, 0, 0, 1] }],
      });
      pass.setPipeline(videoPipeline);
      pass.setBindGroup(0, videoBindGroup);
      pass.draw(3);
      if (hat && effects) {
        pass.setPipeline(hatPipeline);
        pass.setBindGroup(1, hatBindGroup);
        pass.draw(4);
      }
      pass.end();
      device.queue.submit([encoder.finish()]);
    },
    destroy() {
      hatTexture.destroy();
      device.destroy();
    },
  };
}

function createCanvasRenderer(canvas: HTMLCanvasElement): Renderer {
  const ctx = canvas.getContext("2d")!;
  const sprite = hatSprite();
  return {
    kind: "canvas",
    draw(video, hat, effects) {
      const crop = coverCrop(video, canvas);
      ctx.save();
      ctx.filter = effects ? "brightness(1.06) saturate(1.08) blur(0.6px)" : "none";
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(
        video,
        crop.offsetU * video.videoWidth, crop.offsetV * video.videoHeight,
        crop.scaleU * video.videoWidth, crop.scaleV * video.videoHeight,
        0, 0, canvas.width, canvas.height,
      );
      ctx.restore();
      if (hat && effects) {
        const height = hat.width * (sprite.height / sprite.width);
        ctx.save();
        ctx.translate(hat.x, hat.y);
        ctx.rotate(hat.angle);
        ctx.drawImage(sprite, -hat.width / 2, -height * 0.92, hat.width, height);
        ctx.restore();
      }
    },
    destroy() {},
  };
}

async function createDetector() {
  const fileset = { wasmLoaderPath, wasmBinaryPath };
  const options = (delegate: "GPU" | "CPU") => ({
    baseOptions: { modelAssetPath: MODEL_PATH, delegate },
    runningMode: "VIDEO" as const,
    minDetectionConfidence: 0.5,
  });
  try {
    return await FaceDetector.createFromOptions(fileset, options("GPU"));
  } catch {
    return FaceDetector.createFromOptions(fileset, options("CPU"));
  }
}

export async function startCameraFilter(canvas: HTMLCanvasElement, options: { effects: boolean }): Promise<CameraFilter> {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 960 } },
    audio: false,
  });
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.srcObject = stream;

  let detector: FaceDetector | undefined;
  let renderer: Renderer | undefined;
  try {
    [detector] = await Promise.all([createDetector(), video.play()]);
    const ratio = Math.min(window.devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    renderer = (await createWebGPURenderer(canvas).catch(() => undefined)) ?? createCanvasRenderer(canvas);
  } catch (error) {
    stream.getTracks().forEach((track) => track.stop());
    detector?.close();
    throw error;
  }
  const activeRenderer = renderer;
  const activeDetector = detector;

  let effects = options.effects;
  let hat: Hat | undefined;
  let missedFrames = 0;
  let lastVideoTime = -1;
  let frame = 0;

  const tick = () => {
    if (video.readyState >= 2) {
      if (video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        const face = activeDetector.detectForVideo(video, performance.now()).detections[0];
        const next = face ? hatFromKeypoints(face.keypoints, video, canvas) : undefined;
        if (next) {
          hat = smoothHat(hat, next);
          missedFrames = 0;
        } else if (++missedFrames > 8) {
          // Keep the hat through brief misses, drop it once the face is gone.
          hat = undefined;
        }
      }
      // Float the hat a little above the head, bobbing like the illustrated one.
      const time = performance.now() / 1000;
      const floating = hat && {
        ...hat,
        y: hat.y - hat.width * (0.06 + Math.sin(time * 2.4) * 0.03),
        angle: hat.angle - 0.08 + Math.sin(time * 1.7) * 0.04,
      };
      activeRenderer.draw(video, floating || undefined, effects);
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);

  return {
    renderer: activeRenderer.kind,
    setEffects(on) {
      effects = on;
    },
    stop() {
      cancelAnimationFrame(frame);
      stream.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
      activeDetector.close();
      activeRenderer.destroy();
    },
  };
}
