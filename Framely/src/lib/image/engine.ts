/* ============================================================
   Framely — canvas rendering engine (runs fully on-device)
   ============================================================ */

import {
  Adjustments,
  BG_COLORS,
  BG_GRADIENTS,
  EditSettings,
  FILTERS,
  outputSize,
} from "./presets";

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read that image"));
    img.src = src;
  });
}

/* ------------------------- filter strings ------------------------- */

export function buildFilterString(s: EditSettings): string {
  const parts: string[] = [];
  const f = FILTERS.find((f) => f.id === s.filterId);
  if (f?.css) parts.push(f.css);

  const a = s.adj;
  if (a.exposure !== 0) parts.push(`brightness(${round2(1 + (a.exposure / 100) * 0.85)})`);
  if (a.contrast !== 0) parts.push(`contrast(${round2(1 + (a.contrast / 100) * 0.8)})`);
  if (a.saturation !== 0) parts.push(`saturate(${round2(Math.max(0, 1 + a.saturation / 90))})`);
  if (a.warmth > 0) {
    parts.push(`sepia(${round2((a.warmth / 100) * 0.26)})`);
    parts.push(`hue-rotate(${round2(-a.warmth * 0.1)}deg)`);
  } else if (a.warmth < 0) {
    parts.push(`hue-rotate(${round2(-a.warmth * 0.12)}deg)`);
    parts.push(`saturate(${round2(1 + a.warmth / 100 * 0.08)})`);
    parts.push(`brightness(${round2(1 + Math.abs(a.warmth) / 100 * 0.03)})`);
  }
  if (a.fade !== 0) {
    parts.push(`contrast(${round2(1 - (a.fade / 100) * 0.34)})`);
    parts.push(`brightness(${round2(1 + (a.fade / 100) * 0.1)})`);
  }
  return parts.join(" ");
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/* ------------------------- geometry ------------------------- */

interface DrawRect {
  x: number;
  y: number;
  w: number;
  h: number;
  radius: number;
}

export function foregroundRect(
  fw: number,
  fh: number,
  iw: number,
  ih: number,
  s: EditSettings
): DrawRect {
  const pad = Math.min(fw, fh) * s.borderPct;
  const availW = Math.max(1, fw - pad * 2);
  const availH = Math.max(1, fh - pad * 2);
  const base =
    s.fit === "contain"
      ? Math.min(availW / iw, availH / ih)
      : Math.max(availW / iw, availH / ih);
  const scale = base * s.zoom;
  const dw = iw * scale;
  const dh = ih * scale;
  const slackX = Math.max(0, (dw - availW) / 2);
  const slackY = Math.max(0, (dh - availH) / 2);
  const cx = fw / 2 + s.offsetX * slackX;
  const cy = fh / 2 + s.offsetY * slackY;
  const radius = Math.min(dw, dh) * s.rounded;
  return { x: cx - dw / 2, y: cy - dh / 2, w: dw, h: dh, radius };
}

function pathRound(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/* ------------------------- sharpen ------------------------- */

let sharpCache: { src: string; amt: number; canvas: HTMLCanvasElement } | null = null;

export function sharpenedSource(img: HTMLImageElement, amt01: number): CanvasImageSource {
  if (amt01 <= 0.01) return img;
  if (sharpCache && sharpCache.src === img.src && sharpCache.amt === amt01) {
    return sharpCache.canvas;
  }
  const c = document.createElement("canvas");
  // convolution on images >3MP gets slow on phones; pre-cap the working copy
  const cap = 2200;
  const scale = Math.min(1, cap / Math.max(img.naturalWidth, img.naturalHeight));
  c.width = Math.max(1, Math.round(img.naturalWidth * scale));
  c.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, c.width, c.height);

  const k = amt01 * 0.85;
  const idata = ctx.getImageData(0, 0, c.width, c.height);
  const src = idata.data;
  const out = new Uint8ClampedArray(src.length);
  const w = c.width;
  const h = c.height;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      for (let ch = 0; ch < 3; ch++) {
        const center = src[i + ch] * (1 + 4 * k);
        const l = x > 0 ? src[i - 4 + ch] : src[i + ch];
        const r = x < w - 1 ? src[i + 4 + ch] : src[i + ch];
        const t = y > 0 ? src[i - w * 4 + ch] : src[i + ch];
        const b = y < h - 1 ? src[i + w * 4 + ch] : src[i + ch];
        out[i + ch] = center - k * (l + r + t + b);
      }
      out[i + 3] = src[i + 3];
    }
  }
  idata.data.set(out);
  ctx.putImageData(idata, 0, 0);
  sharpCache = { src: img.src, amt: amt01, canvas: c };
  return c;
}

/* ------------------------- main render ------------------------- */

export interface RenderOptions {
  /** cap the longest side (for previews) */
  cap?: number;
}

export function renderEdit(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  s: EditSettings,
  opts: RenderOptions = {}
): HTMLCanvasElement {
  let { w, h } = outputSize(s, img.naturalWidth, img.naturalHeight);
  if (opts.cap && Math.max(w, h) > opts.cap) {
    const f = opts.cap / Math.max(w, h);
    w = Math.max(1, Math.round(w * f));
    h = Math.max(1, Math.round(h * f));
  }
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.clearRect(0, 0, w, h);

  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const filter = buildFilterString(s) || "none";
  const sharpSrc = sharpenedSource(img, s.sharpen / 100);

  /* ---- background ---- */
  if (s.bg.mode === "color") {
    const c = BG_COLORS.find((c) => c.id === s.bg.colorId) ?? BG_COLORS[0];
    ctx.fillStyle = c.value;
    ctx.fillRect(0, 0, w, h);
  } else if (s.bg.mode === "gradient") {
    const g = BG_GRADIENTS.find((g) => g.id === s.bg.gradientId) ?? BG_GRADIENTS[0];
    const rad = ((g.angle - 90) * Math.PI) / 180;
    const x1 = w / 2 - (Math.cos(rad) * w) / 2;
    const y1 = h / 2 - (Math.sin(rad) * h) / 2;
    const grad = ctx.createLinearGradient(x1, y1, w - x1, h - y1);
    grad.addColorStop(0, g.from);
    grad.addColorStop(1, g.to);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (s.bg.mode === "blur" && !s.aiCutout) {
    // tiny cover copy → upscale with blur = fast, edge-free blurred backdrop
    const tw = 64;
    const th = Math.max(1, Math.round((64 * h) / w));
    const tmp = document.createElement("canvas");
    tmp.width = tw;
    tmp.height = th;
    const tctx = tmp.getContext("2d")!;
    const cover = Math.max(tw / iw, th / ih);
    tctx.filter = filter;
    tctx.drawImage(img, (tw - iw * cover) / 2, (th - ih * cover) / 2, iw * cover, ih * cover);
    const blurPx = Math.max(4, (s.bg.blurAmt / 3) * (w / 1080));
    ctx.filter = `blur(${round2(blurPx)}px) brightness(0.94) saturate(1.05)`;
    const m = Math.max(w, h) * 0.08;
    ctx.drawImage(tmp, -m, -m, w + m * 2, h + m * 2);
    ctx.filter = "none";
  } else if (s.bg.mode === "blur" && s.aiCutout) {
    // a cutout on blur needs a calm base — soft ink vignette
    ctx.fillStyle = "#17130e";
    ctx.fillRect(0, 0, w, h);
  }

  /* ---- foreground ---- */
  const r = foregroundRect(w, h, iw, ih, s);
  ctx.save();
  if (r.radius > 0.5) {
    pathRound(ctx, r.x, r.y, r.w, r.h, r.radius);
    ctx.clip();
  }
  ctx.filter = filter;
  ctx.drawImage(sharpSrc, r.x, r.y, r.w, r.h);
  ctx.filter = "none";

  const f = FILTERS.find((f) => f.id === s.filterId);
  if (f?.overlay) {
    ctx.globalCompositeOperation = f.overlay.blend;
    ctx.globalAlpha = f.overlay.alpha;
    ctx.fillStyle = f.overlay.color;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
  ctx.restore();

  return canvas;
}

/* ------------------------- export ------------------------- */

export type ExportFormat = "png" | "jpg";

export async function exportEdit(
  img: HTMLImageElement,
  s: EditSettings,
  format: ExportFormat,
  quality: number
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  renderEdit(canvas, img, s);
  const mime = format === "png" ? "image/png" : "image/jpeg";
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Export failed"))),
      mime,
      format === "jpg" ? quality : undefined
    );
  });
}

export function fileName(s: EditSettings, format: ExportFormat, index?: number): string {
  const slug = s.presetId.replace(/[^a-z0-9]+/g, "-");
  const suffix = index === undefined ? "" : `-${String(index + 1).padStart(2, "0")}`;
  return `framely-${slug}${suffix}.${format === "jpg" ? "jpg" : "png"}`;
}

export function makeThumb(img: HTMLImageElement, s: EditSettings): string {
  const canvas = document.createElement("canvas");
  renderEdit(canvas, img, s, { cap: 560 });
  return canvas.toDataURL("image/jpeg", 0.82);
}

export function downscaleForStorage(img: HTMLImageElement): string {
  const cap = 1400;
  const scale = Math.min(1, cap / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(img.naturalWidth * scale));
  c.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.82);
}

/* ------------------------- smart enhance ------------------------- */

/** histogram-based auto-correction — real signal analysis, no server */
export function analyzeAutoEnhance(img: HTMLImageElement): Adjustments {
  const N = 128;
  const c = document.createElement("canvas");
  const aspect = img.naturalHeight / img.naturalWidth;
  c.width = N;
  c.height = Math.max(1, Math.round(N * aspect));
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, c.width, c.height);
  const { data } = ctx.getImageData(0, 0, c.width, c.height);

  const hist = new Array<number>(256).fill(0);
  let lumSum = 0;
  let rSum = 0;
  let bSum = 0;
  const count = data.length / 4;
  for (let i = 0; i < data.length; i += 4) {
    const lum = Math.round(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]);
    hist[lum]++;
    lumSum += lum;
    rSum += data[i];
    bSum += data[i + 2];
  }
  const mean = lumSum / count;
  const rMean = rSum / count;
  const bMean = bSum / count;

  const percentile = (p: number): number => {
    let acc = 0;
    const target = p * count;
    for (let i = 0; i < 256; i++) {
      acc += hist[i];
      if (acc >= target) return i;
    }
    return 255;
  };
  const p5 = percentile(0.05);
  const p95 = percentile(0.95);
  const spread = p95 - p5;

  // exposure: pull the mid-point toward a healthy 118
  const exposure = clamp(Math.round((118 - mean) / 1.35), -18, 24);
  // contrast: stretch when flat, ease off when clipped hard
  let contrast = 0;
  if (spread < 150) contrast = clamp(Math.round((150 - spread) / 2.6), 4, 30);
  else if (spread > 226) contrast = -6;
  // warmth: gray-world balance, gentle
  const diff = rMean - bMean;
  let warmth = 0;
  if (diff < -6) warmth = clamp(Math.round(-diff / 2.1), 2, 14);
  else if (diff > 16) warmth = -clamp(Math.round((diff - 16) / 3), 0, 8);
  // a touch of life
  const saturation = clamp(6 + (spread < 130 ? 6 : 0), 0, 16);

  return { exposure, contrast, saturation, warmth, fade: 0 };
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

/* ------------------------- batch zip ------------------------- */

export async function zipBlobs(
  entries: { name: string; blob: Blob }[],
  onProgress?: (pct: number) => void
): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const e of entries) zip.file(e.name, e.blob);
  return zip.generateAsync({ type: "blob", compression: "STORE" }, (meta) =>
    onProgress?.(meta.percent)
  );
}
