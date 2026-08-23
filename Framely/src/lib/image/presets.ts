/* ============================================================
   Framely — preset catalog + editing settings model
   ============================================================ */

export interface PlatformPreset {
  id: string;
  label: string;
  platform: string;
  w: number;
  h: number;
  ratio: string;
  hint: string;
}

export const PLATFORMS: PlatformPreset[] = [
  { id: "original", label: "Original", platform: "None", w: 0, h: 0, ratio: "auto", hint: "Keep source size" },
  { id: "ig-square", label: "Square Post", platform: "Instagram", w: 1080, h: 1080, ratio: "1:1", hint: "The classic feed fit" },
  { id: "ig-portrait", label: "Portrait Post", platform: "Instagram", w: 1080, h: 1350, ratio: "4:5", hint: "Max feed real estate" },
  { id: "ig-landscape", label: "Landscape Post", platform: "Instagram", w: 1080, h: 566, ratio: "1.91:1", hint: "Wide feed crops" },
  { id: "story", label: "Story / Reel", platform: "Instagram", w: 1080, h: 1920, ratio: "9:16", hint: "Full-screen vertical" },
  { id: "tiktok", label: "Video Cover", platform: "TikTok", w: 1080, h: 1920, ratio: "9:16", hint: "FYP-ready frames" },
  { id: "yt-thumb", label: "Thumbnail", platform: "YouTube", w: 1280, h: 720, ratio: "16:9", hint: "Crisp clickable cover" },
  { id: "x-post", label: "Post Image", platform: "X (Twitter)", w: 1600, h: 900, ratio: "16:9", hint: "Timeline sweet spot" },
  { id: "pinterest", label: "Pin", platform: "Pinterest", w: 1000, h: 1500, ratio: "2:3", hint: "Tall saves perform" },
  { id: "fb-post", label: "Shared Post", platform: "Facebook", w: 1200, h: 630, ratio: "1.91:1", hint: "Feed & link cards" },
  { id: "linkedin", label: "Post Image", platform: "LinkedIn", w: 1200, h: 1200, ratio: "1:1", hint: "Square reads best" },
  { id: "custom", label: "Custom", platform: "You", w: 1200, h: 1200, ratio: "any", hint: "Exact pixels" },
];

/* ----------------------------- filters ----------------------------- */

export interface FilterDef {
  id: string;
  label: string;
  css: string; // canvas filter string
  overlay?: { color: string; blend: GlobalCompositeOperation; alpha: number };
}

export const FILTERS: FilterDef[] = [
  { id: "original", label: "Original", css: "" },
  { id: "golden", label: "Golden", css: "sepia(0.32) saturate(1.28) contrast(1.06) brightness(1.05) hue-rotate(-8deg)" },
  { id: "faded", label: "Faded", css: "contrast(0.84) brightness(1.1) saturate(0.76) sepia(0.14)",
    overlay: { color: "#f3e9d4", blend: "soft-light", alpha: 0.3 } },
  { id: "lumen", label: "Lumen", css: "brightness(1.09) saturate(1.12) contrast(0.98)" },
  { id: "velvia", label: "Velvia", css: "saturate(1.48) contrast(1.12) brightness(1.02)" },
  { id: "cine", label: "Cine", css: "contrast(1.15) saturate(0.82) hue-rotate(7deg) brightness(0.98)",
    overlay: { color: "#22303c", blend: "soft-light", alpha: 0.22 } },
  { id: "blush", label: "Blush", css: "sepia(0.16) hue-rotate(-16deg) saturate(1.2) brightness(1.05)",
    overlay: { color: "#ffd9d0", blend: "soft-light", alpha: 0.22 } },
  { id: "cool", label: "Cool", css: "saturate(0.94) hue-rotate(13deg) brightness(1.04) contrast(1.03)" },
  { id: "nocturne", label: "Nocturne", css: "brightness(0.9) contrast(1.22) saturate(0.72) hue-rotate(9deg)",
    overlay: { color: "#101a2e", blend: "overlay", alpha: 0.25 } },
  { id: "mono", label: "Mono", css: "grayscale(1) contrast(1.1) brightness(1.04)" },
  { id: "chrome", label: "Chrome", css: "grayscale(1) contrast(1.34) brightness(1.07)" },
];

/* ----------------------------- backdrops ----------------------------- */

export const BG_COLORS = [
  { id: "pure", label: "Pure White", value: "#ffffff" },
  { id: "paper", label: "Paper", value: "#faf5ee" },
  { id: "sand", label: "Sand", value: "#ecdcc3" },
  { id: "blush", label: "Blush", value: "#ffd9d3" },
  { id: "sky", label: "Sky", value: "#d7e7f5" },
  { id: "mint", label: "Mint", value: "#d9efe2" },
  { id: "lilac", label: "Lilac", value: "#e6dcf3" },
  { id: "charcoal", label: "Charcoal", value: "#2b2620" },
  { id: "ink", label: "Ink", value: "#17130e" },
];

export const BG_GRADIENTS = [
  { id: "sunset", label: "Sunset", from: "#ff9a3d", to: "#ff253a", angle: 135 },
  { id: "peach", label: "Peach", from: "#ffe3c7", to: "#ffb0a3", angle: 140 },
  { id: "ocean", label: "Ocean", from: "#7fd0e8", to: "#3b6ef0", angle: 135 },
  { id: "matcha", label: "Matcha", from: "#dff2c8", to: "#7fbf6a", angle: 150 },
  { id: "lilac", label: "Lilac Dusk", from: "#f2d8f5", to: "#9a7ff0", angle: 150 },
  { id: "noir", label: "Noir", from: "#4a4238", to: "#17130e", angle: 160 },
  { id: "candy", label: "Candy", from: "#ffd3e0", to: "#a3c9ff", angle: 120 },
  { id: "ember", label: "Ember", from: "#ffb43a", to: "#e8552f", angle: 160 },
];

/* ----------------------------- settings ----------------------------- */

export type BgMode = "blur" | "color" | "gradient" | "transparent";
export type FitMode = "contain" | "cover";

export interface Adjustments {
  exposure: number; // -100..100
  contrast: number;
  saturation: number;
  warmth: number;
  fade: number;
}

export interface EditSettings {
  presetId: string;
  customW: number;
  customH: number;
  fit: FitMode;
  borderPct: number; // 0..0.3 — signature border
  zoom: number; // 1..3
  offsetX: number; // -1..1 fraction of slack
  offsetY: number;
  rounded: number; // 0..0.5
  filterId: string;
  adj: Adjustments;
  sharpen: number; // 0..100
  bg: {
    mode: BgMode;
    colorId: string;
    gradientId: string;
    blurAmt: number; // px at export res
  };
  aiCutout: boolean;
}

export const DEFAULT_SETTINGS: EditSettings = {
  presetId: "ig-portrait",
  customW: 1200,
  customH: 1200,
  fit: "contain",
  borderPct: 0.09,
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  rounded: 0.02,
  filterId: "original",
  adj: { exposure: 0, contrast: 0, saturation: 0, warmth: 0, fade: 0 },
  sharpen: 0,
  bg: { mode: "blur", colorId: "pure", gradientId: "sunset", blurAmt: 44 },
  aiCutout: false,
};

export function outputSize(s: EditSettings, srcW: number, srcH: number): { w: number; h: number } {
  if (s.presetId === "original") return { w: srcW, h: srcH };
  if (s.presetId === "custom") {
    const w = clampInt(s.customW, 16, 8000);
    const h = clampInt(s.customH, 16, 8000);
    return { w, h };
  }
  const p = PLATFORMS.find((p) => p.id === s.presetId) ?? PLATFORMS[1];
  return { w: p.w, h: p.h };
}

export function clampInt(v: number, min: number, max: number): number {
  const n = Math.round(Number.isFinite(v) ? v : min);
  return Math.min(max, Math.max(min, n));
}
