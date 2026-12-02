// The canvas animation loop. Gleam pushes RenderPaths here via setDrawing.

let canvas = null;
let ctx = null;
let drawing = null;
let rate = 1;
let clock = 0;
let lastTs = 0;
let running = false;
let framesWithoutCanvas = 0;
let lightPaint = false;

const TENTHS_PER_SECOND = 10;
const MAX_FRAMES_WITHOUT_CANVAS = 600;

export function setDrawing(pathList) {
  const paths = [];
  for (const p of pathList) {
    const flat = [];
    for (const q of p.points) flat.push(q.x, q.y);
    paths.push({
      pts: new Float64Array(flat),
      thickness: p.thickness,
      color: p.color,
      colorEnd: p.color_end || "",
      start: p.start,
      end: p.end,
      fill: !!p.fill,
      glow: !!p.glow,
      dash: !!p.dash,
      sparkle: !!p.sparkle,
      pressure: !!p.pressure,
    });
  }
  drawing = { paths, endClock: drawingEndClock(paths) };
  if (!running) {
    running = true;
    lastTs = performance.now();
    requestAnimationFrame(frame);
  }
}

function drawingEndClock(paths) {
  let end = Infinity;
  for (const p of paths) {
    const finish = Math.max(p.start, p.end);
    end = end === Infinity ? finish : Math.max(end, finish);
  }
  return end;
}

export function setSpeed(r) {
  rate = r;
}

export function resetClock() {
  clock = 0;
  // Wipe long-exposure residue so a restart starts from a clean plate.
  if (canvas && ctx) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

export function setLightPaint(on) {
  lightPaint = !!on;
  if (!lightPaint && canvas && ctx) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
  }
}

function frame(ts) {
  const dt = Math.min((ts - lastTs) / 1000, 0.1);
  lastTs = ts;
  if (drawing) {
    clock += dt * rate * TENTHS_PER_SECOND;
    clock = clamp(clock, 0, drawing.endClock);
  }
  render();
  requestAnimationFrame(frame);
}

function ensureSize() {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.round(canvas.clientWidth * dpr);
  const h = Math.round(canvas.clientHeight * dpr);
  if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) {
    canvas.width = w;
    canvas.height = h;
  }
}

function findCanvas() {
  const el = document.getElementById("animation-canvas");
  if (!el) {
    framesWithoutCanvas += 1;
    if (framesWithoutCanvas === MAX_FRAMES_WITHOUT_CANVAS) {
      console.error('The page has no <canvas id="animation-canvas"> element to draw on.');
    }
    return false;
  }
  if (el !== canvas) {
    canvas = el;
    ctx = canvas.getContext("2d");
  }
  return true;
}

function render() {
  if (!findCanvas() || !drawing) return;
  ensureSize();
  const w = canvas.width;
  const h = canvas.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (lightPaint) {
    // Long-exposure: gently fade prior ink, then add new strokes.
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(10, 10, 20, 0.085)";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
  } else {
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);
  }
  ctx.setTransform(w / 1000, 0, 0, h / 1000, w / 2, h / 2);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const p of drawing.paths) {
    const u = penU(p);
    if (clock >= p.start) drawUpToU(p, u);
  }
  ctx.globalCompositeOperation = "source-over";
}

function penU(p) {
  const duration = p.end - p.start;
  if (duration <= 0) return clock >= p.start ? 1 : 0;
  const u = (clock - p.start) / duration;
  return u < 0 ? 0 : u > 1 ? 1 : u;
}

function clamp(x, lo, hi) {
  return x < lo ? lo : x > hi ? hi : x;
}

function lerpColor(a, b, t) {
  // Prefer hsl(...) strings from render.gleam: lerp the hue number.
  const ha = /hsl\((\d+)/.exec(a);
  const hb = /hsl\((\d+)/.exec(b);
  if (ha && hb) {
    const h = Number(ha[1]) + (Number(hb[1]) - Number(ha[1])) * t;
    return `hsl(${((h % 360) + 360) % 360}, 72%, 62%)`;
  }
  return t < 0.5 ? a : b;
}

function drawUpToU(p, u) {
  const pts = p.pts;
  const count = pts.length / 2;
  if (count < 1) return;
  if (p.sparkle) {
    drawSparkles(p, u);
    return;
  }
  if (count < 2) return;

  if (p.pressure || p.colorEnd) {
    drawSegmented(p, u);
    return;
  }

  const segs = count - 1;
  const f = u * segs;
  const k = Math.min(segs, Math.floor(f));
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 1; i <= k; i++) ctx.lineTo(pts[2 * i], pts[2 * i + 1]);
  const frac = f - k;
  if (k < segs && frac > 0) {
    const ax = pts[2 * k];
    const ay = pts[2 * k + 1];
    const bx = pts[2 * k + 2];
    const by = pts[2 * k + 3];
    ctx.lineTo(ax + (bx - ax) * frac, ay + (by - ay) * frac);
  }

  ctx.lineWidth = p.thickness;
  ctx.strokeStyle = p.color;
  ctx.fillStyle = p.color;
  ctx.setLineDash(p.dash ? [18, 14] : []);
  if (p.glow) {
    ctx.shadowBlur = Math.max(8, p.thickness * 3);
    ctx.shadowColor = p.color;
  } else {
    ctx.shadowBlur = 0;
    ctx.shadowColor = "transparent";
  }

  if (p.fill && u >= 0.98) {
    ctx.closePath();
    ctx.globalAlpha = lightPaint ? 0.35 : 0.55;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.shadowBlur = 0;
  ctx.shadowColor = "transparent";
}

function drawSegmented(p, u) {
  const pts = p.pts;
  const count = pts.length / 2;
  const segs = count - 1;
  const last = Math.max(0, Math.floor(u * segs - 1e-9));
  for (let i = 0; i <= last && i < segs; i++) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const local = i < last ? 1 : clamp((u - t0) / (t1 - t0 || 1), 0, 1);
    if (local <= 0) continue;
    const ax = pts[2 * i];
    const ay = pts[2 * i + 1];
    const bx = pts[2 * i + 2];
    const by = pts[2 * i + 3];
    const x = ax + (bx - ax) * local;
    const y = ay + (by - ay) * local;
    const mid = (t0 + t1) / 2;
    const thickness = p.pressure
      ? p.thickness * (0.35 + 1.4 * Math.sin(Math.PI * mid))
      : p.thickness;
    const color = p.colorEnd ? lerpColor(p.color, p.colorEnd, mid) : p.color;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(x, y);
    ctx.lineWidth = thickness;
    ctx.strokeStyle = color;
    if (p.glow) {
      ctx.shadowBlur = Math.max(6, thickness * 2.5);
      ctx.shadowColor = color;
    }
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  ctx.shadowColor = "transparent";
}

function drawSparkles(p, u) {
  const pts = p.pts;
  const count = pts.length / 2;
  const last = Math.max(0, Math.floor(u * (count - 1)));
  for (let i = 0; i <= last; i++) {
    const x = pts[2 * i];
    const y = pts[2 * i + 1];
    // Jitter so stipples feel like dust, not a dotted polyline.
    const jx = ((i * 37) % 7) - 3;
    const jy = ((i * 53) % 7) - 3;
    const r = Math.max(1.2, p.thickness * (0.6 + ((i * 13) % 5) * 0.15));
    ctx.beginPath();
    ctx.arc(x + jx, y + jy, r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    if (p.glow || lightPaint) {
      ctx.shadowBlur = r * 4;
      ctx.shadowColor = p.color;
    }
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.shadowColor = "transparent";
}
