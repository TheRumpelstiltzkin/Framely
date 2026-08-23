"use client";

import React, { useEffect, useRef } from "react";
import {
  BadgeCheck,
  Check,
  FileArchive,
  ImagePlus,
  Layers,
  Loader2,
  Maximize,
  Palette,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  Wand2,
  X,
} from "lucide-react";
import {
  BG_COLORS,
  BG_GRADIENTS,
  EditSettings,
  FILTERS,
  PLATFORMS,
} from "@/lib/image/presets";
import { renderEdit } from "@/lib/image/engine";
import type { QueueItem } from "./editor-app";

export type EditorTab = "size" | "filter" | "adjust" | "backdrop" | "ai" | "batch";

type SetSettings = React.Dispatch<React.SetStateAction<EditSettings>>;

interface PanelsProps {
  tab: EditorTab;
  setTab: (t: EditorTab) => void;
  settings: EditSettings;
  setSettings: SetSettings;
  active: QueueItem | null;
  queue: QueueItem[];
  pushToast: (msg: string, kind?: "ok" | "err" | "info") => void;
  onAddPhotos: () => void;
  onRemoveItem: (id: string) => void;
  onExportAll: () => void;
  batchBusy: boolean;
  batchPct: number;
  batchDone: Record<string, boolean>;
  bgState:
    | { phase: "idle" }
    | { phase: "loading"; pct: number }
    | { phase: "done" }
    | { phase: "error"; msg: string };
  onRemoveBg: () => void;
  onRestoreOriginal: (() => void) | null;
  onSmartEnhance: () => void;
  onLoadSample: (src: string, label: string) => void;
}

const TABS: { id: EditorTab; label: string; icon: React.ElementType }[] = [
  { id: "size", label: "Size", icon: Maximize },
  { id: "filter", label: "Filters", icon: Palette },
  { id: "adjust", label: "Adjust", icon: SlidersHorizontal },
  { id: "backdrop", label: "Backdrop", icon: Square },
  { id: "ai", label: "AI", icon: Sparkles },
  { id: "batch", label: "Batch", icon: Layers },
];

export function EditorPanels(props: PanelsProps) {
  const { tab, setTab, queue } = props;
  return (
    <div className="flex h-full flex-col">
      {/* tab bar */}
      <div
        className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-line px-3 py-3"
        role="tablist"
        aria-label="Editing tools"
      >
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`relative flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.82rem] font-semibold transition-all duration-200 ${
                active
                  ? "bg-ink text-paper shadow-sm"
                  : "text-ink-2 hover:bg-cream hover:text-ink"
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
              {t.label}
              {t.id === "batch" && queue.length > 1 && (
                <span
                  className={`ml-0.5 rounded-full px-1.5 font-mono text-[0.66rem] tabular ${
                    active ? "bg-paper/20 text-paper" : "bg-signal-tint text-signal-deep"
                  }`}
                >
                  {queue.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-4 lg:max-h-[calc(100dvh-120px)]">
        {tab === "size" && <SizePanel {...props} />}
        {tab === "filter" && <FilterPanel {...props} />}
        {tab === "adjust" && <AdjustPanel {...props} />}
        {tab === "backdrop" && <BackdropPanel {...props} />}
        {tab === "ai" && <AiPanel {...props} />}
        {tab === "batch" && <BatchPanel {...props} />}
      </div>
    </div>
  );
}

/* ============================== shared bits ============================== */

function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  display,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  display?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="py-2">
      <div className="mb-1 flex items-baseline justify-between">
        <span className="text-[0.83rem] font-semibold">{label}</span>
        <span className="font-mono text-[0.74rem] text-ink-2 tabular">
          {display ?? value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="slider"
        style={{ ["--fill" as string]: `${pct}%` }}
        aria-label={label}
      />
    </div>
  );
}

function PanelHead({ title, blurb }: { title: string; blurb: string }) {
  return (
    <div className="mb-4">
      <h2 className="h3">{title}</h2>
      <p className="mt-1 text-[0.85rem] leading-relaxed text-ink-2">{blurb}</p>
    </div>
  );
}

/* ============================== size ============================== */

function SizePanel({ settings, setSettings }: PanelsProps) {
  const set = (patch: Partial<EditSettings>) => setSettings((s) => ({ ...s, ...patch }));
  return (
    <div>
      <PanelHead
        title="Size it for the platform"
        blurb="Exact pixel dimensions for every network. Same edit, every photo in your batch."
      />

      <div className="grid grid-cols-2 gap-2">
        {PLATFORMS.filter((p) => p.id !== "custom").map((p) => {
          const active = settings.presetId === p.id;
          return (
            <button
              key={p.id}
              onClick={() => set({ presetId: p.id })}
              aria-pressed={active}
              className={`group rounded-xl border p-3 text-left transition-all duration-200 ${
                active
                  ? "border-signal bg-signal-tint shadow-sm"
                  : "border-line bg-card hover:border-line-2 hover:shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[0.68rem] font-bold uppercase tracking-[0.1em] ${active ? "text-signal-deep" : "text-ink-3"}`}>
                  {p.platform}
                </span>
                <span className="font-mono text-[0.64rem] text-ink-3 tabular">{p.ratio}</span>
              </div>
              <div className="mt-1 text-[0.9rem] font-bold leading-tight">{p.label}</div>
              <div className="mt-0.5 font-mono text-[0.68rem] text-ink-2 tabular">
                {p.id === "original" ? "source pixels" : `${p.w} × ${p.h}`}
              </div>
            </button>
          );
        })}
      </div>

      <button
        onClick={() => set({ presetId: "custom" })}
        aria-pressed={settings.presetId === "custom"}
        className={`mt-2 w-full rounded-xl border p-3 text-left transition-all duration-200 ${
          settings.presetId === "custom"
            ? "border-signal bg-signal-tint"
            : "border-line bg-card hover:border-line-2"
        }`}
      >
        <span className="text-[0.9rem] font-bold">Custom pixels</span>
        <span className="ml-2 font-mono text-[0.68rem] text-ink-2 tabular">up to 8000 px</span>
      </button>

      {settings.presetId === "custom" && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="block">
            <span className="label">Width (px)</span>
            <input
              type="number"
              className="field"
              min={16}
              max={8000}
              value={settings.customW}
              onChange={(e) => set({ customW: Number(e.target.value) })}
            />
          </label>
          <label className="block">
            <span className="label">Height (px)</span>
            <input
              type="number"
              className="field"
              min={16}
              max={8000}
              value={settings.customH}
              onChange={(e) => set({ customH: Number(e.target.value) })}
            />
          </label>
        </div>
      )}

      <div className="my-4 h-px bg-line" />

      <div className="mb-1 flex items-center justify-between">
        <span className="text-[0.83rem] font-semibold">Composition</span>
        <div className="seg">
          <button aria-pressed={settings.fit === "contain"} onClick={() => set({ fit: "contain" })}>
            Fit
          </button>
          <button aria-pressed={settings.fit === "cover"} onClick={() => set({ fit: "cover" })}>
            Fill
          </button>
        </div>
      </div>
      <p className="mb-2 text-[0.76rem] leading-relaxed text-ink-3">
        {settings.fit === "contain"
          ? "Whole photo inside the frame — backdrop fills the rest. Drag the photo to place it."
          : "Photo fills the frame edge to edge. Drag and zoom to crop."}
      </p>

      {settings.fit === "contain" && (
        <Slider
          label="Border"
          value={Math.round(settings.borderPct * 100)}
          min={0}
          max={30}
          onChange={(v) => set({ borderPct: v / 100 })}
          display={`${Math.round(settings.borderPct * 100)}%`}
        />
      )}
      <Slider
        label="Corner radius"
        value={Math.round(settings.rounded * 100)}
        min={0}
        max={30}
        onChange={(v) => set({ rounded: v / 100 })}
        display={`${Math.round(settings.rounded * 100)}%`}
      />
      <Slider
        label="Zoom"
        value={Math.round(settings.zoom * 100)}
        min={100}
        max={300}
        onChange={(v) => set({ zoom: v / 100 })}
        display={`${Math.round(settings.zoom * 100)}%`}
      />
      <button
        onClick={() => set({ offsetX: 0, offsetY: 0, zoom: 1 })}
        className="mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.78rem] font-semibold text-ink-2 transition-colors hover:bg-cream hover:text-ink"
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        Reset position
      </button>
    </div>
  );
}

/* ============================== filters ============================== */

function FilterSwatch({
  item,
  settings,
  filterId,
  active,
  onPick,
  label,
}: {
  item: QueueItem | null;
  settings: EditSettings;
  filterId: string;
  active: boolean;
  onPick: () => void;
  label: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!item || !ref.current) return;
    renderEdit(
      ref.current,
      item.img,
      { ...settings, filterId, fit: "cover", borderPct: 0, customW: 220, customH: 220, presetId: "ig-square" },
      { cap: 160 }
    );
  }, [item, settings, filterId]);

  return (
    <button
      onClick={onPick}
      aria-pressed={active}
      className={`group overflow-hidden rounded-xl border text-left transition-all duration-200 ${
        active ? "border-signal shadow-signal" : "border-line hover:border-line-2 hover:shadow-sm"
      }`}
    >
      <div className="relative aspect-square w-full overflow-hidden bg-cream">
        <canvas ref={ref} className="h-full w-full object-cover" aria-hidden="true" />
        {active && (
          <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-signal">
            <Check className="size-3 text-white" aria-hidden="true" />
          </span>
        )}
      </div>
      <div className={`px-2 py-1.5 text-center text-[0.72rem] font-bold ${active ? "text-signal-deep" : "text-ink-2"}`}>
        {label}
      </div>
    </button>
  );
}

function FilterPanel({ settings, setSettings, active }: PanelsProps) {
  return (
    <div>
      <PanelHead
        title="Filters that flatter"
        blurb="Rendered live on your photo — baked into the export at full quality."
      />
      <div className="grid grid-cols-3 gap-2">
        {FILTERS.map((f) => (
          <FilterSwatch
            key={f.id}
            item={active}
            settings={settings}
            filterId={f.id}
            label={f.label}
            active={settings.filterId === f.id}
            onPick={() => setSettings((s) => ({ ...s, filterId: f.id }))}
          />
        ))}
      </div>
      <p className="mt-4 rounded-xl bg-cream p-3 text-[0.78rem] leading-relaxed text-ink-2">
        No paywalled packs. Every filter is free — the way filters should be.
      </p>
    </div>
  );
}

/* ============================== adjust ============================== */

function AdjustPanel({ settings, setSettings, onSmartEnhance, active }: PanelsProps) {
  const setAdj = (key: keyof EditSettings["adj"], v: number) =>
    setSettings((s) => ({ ...s, adj: { ...s.adj, [key]: v } }));
  const a = settings.adj;
  const isDefault =
    a.exposure === 0 && a.contrast === 0 && a.saturation === 0 && a.warmth === 0 && a.fade === 0 && settings.sharpen === 0;

  return (
    <div>
      <PanelHead
        title="Fine-tune the light"
        blurb="Honest adjustments, applied as you watch. Nothing is locked behind a plan."
      />

      <button
        onClick={onSmartEnhance}
        disabled={!active}
        className="group relative w-full overflow-hidden rounded-2xl border border-line bg-ink p-4 text-left text-paper shadow-md transition-transform duration-300 hover:-translate-y-0.5 disabled:opacity-50"
      >
        <span
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(90% 120% at 100% 0%, rgb(255 37 58 / 0.35), transparent 55%), radial-gradient(70% 100% at 0% 100%, rgb(255 180 58 / 0.28), transparent 55%)",
          }}
          aria-hidden="true"
        />
        <span className="relative flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-paper/15">
            <Wand2 className="size-5" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-[0.95rem] font-bold">Smart Enhance</span>
            <span className="mt-0.5 block text-[0.76rem] leading-snug text-paper/70">
              One tap. Reads the histogram, balances exposure, contrast and color.
            </span>
          </span>
        </span>
      </button>

      <div className="mt-3">
        <Slider label="Exposure" value={a.exposure} min={-100} max={100} onChange={(v) => setAdj("exposure", v)} display={a.exposure > 0 ? `+${a.exposure}` : `${a.exposure}`} />
        <Slider label="Contrast" value={a.contrast} min={-100} max={100} onChange={(v) => setAdj("contrast", v)} display={a.contrast > 0 ? `+${a.contrast}` : `${a.contrast}`} />
        <Slider label="Saturation" value={a.saturation} min={-100} max={100} onChange={(v) => setAdj("saturation", v)} display={a.saturation > 0 ? `+${a.saturation}` : `${a.saturation}`} />
        <Slider label="Warmth" value={a.warmth} min={-100} max={100} onChange={(v) => setAdj("warmth", v)} display={a.warmth > 0 ? `+${a.warmth}` : `${a.warmth}`} />
        <Slider label="Fade" value={a.fade} min={0} max={100} onChange={(v) => setAdj("fade", v)} display={`${a.fade}`} />
        <Slider
          label="Sharpen"
          value={settings.sharpen}
          min={0}
          max={100}
          onChange={(v) => setSettings((s) => ({ ...s, sharpen: v }))}
          display={`${settings.sharpen}`}
        />
      </div>

      {!isDefault && (
        <button
          onClick={() =>
            setSettings((s) => ({
              ...s,
              adj: { exposure: 0, contrast: 0, saturation: 0, warmth: 0, fade: 0 },
              sharpen: 0,
            }))
          }
          className="mt-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.78rem] font-semibold text-ink-2 transition-colors hover:bg-cream hover:text-ink"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset adjustments
        </button>
      )}
    </div>
  );
}

/* ============================== backdrop ============================== */

function BackdropPanel({ settings, setSettings }: PanelsProps) {
  const setBg = (patch: Partial<EditSettings["bg"]>) =>
    setSettings((s) => ({ ...s, bg: { ...s.bg, ...patch } }));
  const modes = [
    { id: "blur", label: "Blur" },
    { id: "color", label: "Color" },
    { id: "gradient", label: "Gradient" },
    { id: "transparent", label: "None" },
  ] as const;

  return (
    <div>
      <PanelHead
        title="The signature backdrop"
        blurb="The blur-fill that made fitting photos famous — plus solids, gradients, or clean transparency."
      />
      <div className="seg mb-4 w-full justify-between">
        {modes.map((m) => (
          <button
            key={m.id}
            aria-pressed={settings.bg.mode === m.id}
            onClick={() => setBg({ mode: m.id })}
          >
            {m.label}
          </button>
        ))}
      </div>

      {settings.bg.mode === "blur" && (
        <>
          <Slider
            label="Blur intensity"
            value={settings.bg.blurAmt}
            min={8}
            max={80}
            onChange={(v) => setBg({ blurAmt: v })}
            display={`${settings.bg.blurAmt}px`}
          />
          <p className="mt-1 text-[0.76rem] leading-relaxed text-ink-3">
            Made from your photo itself, so the backdrop always matches the mood.
          </p>
        </>
      )}

      {settings.bg.mode === "color" && (
        <div className="grid grid-cols-3 gap-2">
          {BG_COLORS.map((c) => (
            <button
              key={c.id}
              onClick={() => setBg({ colorId: c.id })}
              aria-pressed={settings.bg.colorId === c.id}
              className={`flex items-center gap-2 rounded-xl border p-2.5 text-left transition-all duration-200 ${
                settings.bg.colorId === c.id ? "border-signal bg-signal-tint" : "border-line hover:border-line-2"
              }`}
            >
              <span
                className="size-6 shrink-0 rounded-full border border-ink/10 shadow-xs"
                style={{ background: c.value }}
                aria-hidden="true"
              />
              <span className="text-[0.72rem] font-semibold leading-tight">{c.label}</span>
            </button>
          ))}
        </div>
      )}

      {settings.bg.mode === "gradient" && (
        <div className="grid grid-cols-2 gap-2">
          {BG_GRADIENTS.map((g) => (
            <button
              key={g.id}
              onClick={() => setBg({ gradientId: g.id })}
              aria-pressed={settings.bg.gradientId === g.id}
              className={`overflow-hidden rounded-xl border transition-all duration-200 ${
                settings.bg.gradientId === g.id ? "border-signal shadow-signal" : "border-line hover:border-line-2"
              }`}
            >
              <span
                className="block h-12"
                style={{ background: `linear-gradient(${g.angle}deg, ${g.from}, ${g.to})` }}
                aria-hidden="true"
              />
              <span className="block px-2 py-1.5 text-center text-[0.72rem] font-bold text-ink-2">
                {g.label}
              </span>
            </button>
          ))}
        </div>
      )}

      {settings.bg.mode === "transparent" && (
        <div className="rounded-xl bg-cream p-3 text-[0.78rem] leading-relaxed text-ink-2">
          Perfect for stickers, logos and PNG cutouts. Export as{" "}
          <span className="font-mono font-semibold">PNG</span> to keep transparency — JPG
          flattens to white.
        </div>
      )}
    </div>
  );
}

/* ============================== ai ============================== */

function AiPanel({ settings, active, bgState, onRemoveBg, onRestoreOriginal, onSmartEnhance }: PanelsProps) {
  const loading = bgState.phase === "loading";
  return (
    <div>
      <PanelHead
        title="On-device AI"
        blurb="Real machine learning that runs in your browser. No credits, no upload, no queue — Instasize charges up to $40/mo for this."
      />

      <div className="rounded-2xl border border-line bg-cream/60 p-4">
        <div className="flex items-center gap-2">
          <h3 className="text-[0.95rem] font-bold">Cut out the subject</h3>
          <span className="chip chip-success !text-[0.62rem]">FREE</span>
        </div>
        <p className="mt-1 text-[0.82rem] leading-relaxed text-ink-2">
          Removes the background with a neural network (~50 MB model, downloads once).
          Then drop your subject onto any color or gradient.
        </p>

        {bgState.phase === "error" && (
          <div className="mt-3 rounded-xl bg-signal-tint p-3 text-[0.78rem] leading-relaxed text-signal-deep">
            {bgState.msg}
          </div>
        )}

        {loading && (
          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[0.7rem] text-ink-2 tabular">
              <span>Downloading / running model…</span>
              <span>{bgState.pct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-signal transition-[width] duration-300"
                style={{ width: `${Math.max(4, bgState.pct)}%` }}
              />
            </div>
            <p className="mt-2 text-[0.72rem] text-ink-3">
              First run downloads the model; after that it&apos;s cached and fast.
            </p>
          </div>
        )}

        <div className="mt-3 flex gap-2">
          {!settings.aiCutout ? (
            <button onClick={onRemoveBg} disabled={!active || loading} className="btn btn-primary btn-sm">
              {loading ? (
                <Loader2 className="size-4 animate-spin-slow" aria-hidden="true" />
              ) : (
                <Sparkles className="size-4" aria-hidden="true" />
              )}
              {bgState.phase === "error" ? "Try again" : loading ? "Working…" : "Remove background"}
            </button>
          ) : (
            onRestoreOriginal && (
              <button onClick={onRestoreOriginal} className="btn btn-ghost btn-sm">
                <RotateCcw className="size-4" aria-hidden="true" />
                Restore original
              </button>
            )
          )}
        </div>

        {settings.aiCutout && bgState.phase === "done" && (
          <p className="mt-3 flex items-center gap-1.5 text-[0.78rem] font-semibold text-success">
            <Check className="size-4" aria-hidden="true" />
            Cutout active — try a gradient backdrop.
          </p>
        )}

        <ul className="mt-4 space-y-2">
          <li className="flex items-start gap-2 text-[0.78rem] text-ink-2">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
            100% on-device — your photo never leaves the browser
          </li>
          <li className="flex items-start gap-2 text-[0.78rem] text-ink-2">
            <BadgeCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
            No daily credits, no sign-in required, no watermark
          </li>
        </ul>
      </div>

      <div className="mt-3 rounded-2xl border border-line p-4">
        <div className="flex items-center gap-2">
          <Wand2 className="size-4 text-signal-deep" aria-hidden="true" />
          <h3 className="text-[0.95rem] font-bold">Smart Enhance</h3>
        </div>
        <p className="mt-1 text-[0.82rem] leading-relaxed text-ink-2">
          Histogram-based auto-correction for exposure, contrast, saturation and warmth.
        </p>
        <button onClick={onSmartEnhance} disabled={!active} className="btn btn-dark btn-sm mt-3">
          <Wand2 className="size-4" aria-hidden="true" />
          Auto-balance this photo
        </button>
      </div>
    </div>
  );
}

/* ============================== batch ============================== */

function BatchPanel({
  queue,
  settings,
  onAddPhotos,
  onRemoveItem,
  onExportAll,
  batchBusy,
  batchPct,
  batchDone,
  active,
}: PanelsProps & { active: QueueItem | null }) {
  return (
    <div>
      <PanelHead
        title="Batch it all at once"
        blurb="Your current size, filter and backdrop apply to every photo in the queue. One click, one ZIP. Instasize has no batch mode — we built one, free."
      />

      <button onClick={onAddPhotos} className="btn btn-ghost w-full">
        <ImagePlus className="size-4" aria-hidden="true" />
        Add photos to the batch
      </button>

      {queue.length === 0 ? (
        <div className="mt-3 rounded-2xl border-2 border-dashed border-line p-6 text-center text-[0.83rem] text-ink-3">
          No photos yet — drop a whole folder, we&apos;ll wait.
        </div>
      ) : (
        <ul className="mt-3 space-y-1.5">
          {queue.map((q) => (
            <li
              key={q.id}
              className={`flex items-center gap-3 rounded-xl border p-2 transition-colors ${
                q.id === active?.id ? "border-signal bg-signal-tint" : "border-line bg-card"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={q.src}
                alt=""
                className="size-11 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.82rem] font-semibold">{q.name}</p>
                <p className="font-mono text-[0.68rem] text-ink-3 tabular">
                  {q.img.naturalWidth} × {q.img.naturalHeight}
                  {q.cutout ? " · cutout" : ""}
                </p>
              </div>
              {batchDone[q.id] && <Check className="size-4 shrink-0 text-success" aria-hidden="true" />}
              <button
                onClick={() => onRemoveItem(q.id)}
                className="grid size-7 shrink-0 place-items-center rounded-full text-ink-3 transition-colors hover:bg-cream hover:text-signal-deep"
                aria-label={`Remove ${q.name}`}
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 rounded-2xl bg-ink p-4 text-paper">
        <div className="flex items-center justify-between">
          <span className="text-[0.9rem] font-bold">Export everything</span>
          <FileArchive className="size-4 text-paper/60" aria-hidden="true" />
        </div>
        <p className="mt-1 text-[0.76rem] leading-relaxed text-paper/60">
          {queue.length} photo{queue.length === 1 ? "" : "s"} rendered at your current size and
          settings, packed into a single ZIP.
        </p>
        {batchBusy && (
          <div className="mt-3">
            <div className="h-2 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-signal transition-[width] duration-300"
                style={{ width: `${Math.max(3, batchPct)}%` }}
              />
            </div>
            <p className="mt-1.5 font-mono text-[0.68rem] text-paper/60 tabular">
              {Math.round(batchPct)}%
            </p>
          </div>
        )}
        <button
          onClick={onExportAll}
          disabled={queue.length === 0 || batchBusy}
          className="btn btn-primary btn-sm mt-3 w-full"
        >
          {batchBusy ? (
            <Loader2 className="size-4 animate-spin-slow" aria-hidden="true" />
          ) : (
            <FileArchive className="size-4" aria-hidden="true" />
          )}
          {batchBusy ? "Rendering…" : "Download ZIP — free"}
        </button>
      </div>
    </div>
  );
}
