"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  Download,
  ImagePlus,
  Loader2,
  Lock,
  RotateCcw,
  Save,
  Trash2,
  X,
  ZoomIn,
} from "lucide-react";
import { DEFAULT_SETTINGS, EditSettings, outputSize, PLATFORMS } from "@/lib/image/presets";
import {
  analyzeAutoEnhance,
  downscaleForStorage,
  ExportFormat,
  exportEdit,
  fileName,
  loadImage,
  makeThumb,
  renderEdit,
  zipBlobs,
} from "@/lib/image/engine";
import { EditorPanels, type EditorTab } from "@/components/editor/panels";
import { Logo } from "@/components/chrome";

/* ------------------------------ types ------------------------------ */

export interface QueueItem {
  id: string;
  src: string;
  name: string;
  img: HTMLImageElement;
  origSrc?: string;
  origImg?: HTMLImageElement;
  cutout: boolean;
}

export interface InitialEdit {
  name: string;
  settings: EditSettings;
  source: string;
}

interface Toast {
  id: number;
  text: string;
  kind: "ok" | "err" | "info";
}

const SAMPLES = [
  { src: "/samples/travel.jpg", label: "Travel" },
  { src: "/samples/portrait.jpg", label: "Portrait" },
  { src: "/samples/food.jpg", label: "Food" },
  { src: "/samples/product.jpg", label: "Product" },
];

const IMGLY_CDN =
  "https://cdn.jsdelivr.net/npm/@imgly/background-removal-js@1.5.5/+esm";

/* ------------------------------ component ------------------------------ */

export default function EditorApp({
  initialEdit,
  initialTab,
  signedIn,
}: {
  initialEdit?: InitialEdit | null;
  initialTab?: EditorTab;
  signedIn: boolean;
}) {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [settings, setSettings] = useState<EditSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...(initialEdit?.settings ?? {}),
  }));
  const [projectName, setProjectName] = useState(initialEdit?.name ?? "Untitled edit");
  const [tab, setTab] = useState<EditorTab>(initialTab ?? "size");
  const [booted, setBooted] = useState(false);

  const [format, setFormat] = useState<ExportFormat>("png");
  const [quality, setQuality] = useState(0.92);
  const [exporting, setExporting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);

  const [bgState, setBgState] = useState<
    { phase: "idle" } | { phase: "loading"; pct: number } | { phase: "done" } | { phase: "error"; msg: string }
  >({ phase: "idle" });

  const [batchBusy, setBatchBusy] = useState(false);
  const [batchPct, setBatchPct] = useState(0);
  const [batchDone, setBatchDone] = useState<Record<string, boolean>>({});

  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);
  const pushToast = useCallback((text: string, kind: Toast["kind"] = "info") => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, text, kind }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const panRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const active = useMemo(
    () => queue.find((q) => q.id === activeId) ?? queue[0] ?? null,
    [queue, activeId]
  );

  /* ---------------- boot: initial edit or sample ---------------- */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const src = initialEdit?.source ?? "/samples/travel.jpg";
        const img = await loadImage(src);
        if (cancelled) return;
        const item: QueueItem = {
          id: crypto.randomUUID(),
          src,
          name: initialEdit?.name ?? "travel.jpg",
          img,
          cutout: false,
        };
        setQueue([item]);
        setActiveId(item.id);
        if (initialEdit?.settings?.aiCutout) {
          setSettings((s) => ({ ...s, bg: { ...s.bg, mode: s.bg.mode === "blur" ? "gradient" : s.bg.mode } }));
        }
      } catch {
        if (!cancelled) pushToast("Could not load the starter image — upload your own.", "err");
      } finally {
        if (!cancelled) setBooted(true);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------- rendering ---------------- */
  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    const paint = () => {
      renderEdit(canvas, active.img, settings, { cap: 1100 });
    };
    raf = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(raf);
  }, [active, settings, booted]);

  const size = active
    ? outputSize(settings, active.img.naturalWidth, active.img.naturalHeight)
    : { w: 0, h: 0 };

  /* ---------------- upload ---------------- */
  const addFiles = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
      if (list.length === 0) {
        pushToast("Those files aren't images — try JPG, PNG or WebP.", "err");
        return;
      }
      let firstAdded: string | null = null;
      for (const file of list.slice(0, Math.max(0, 24 - queue.length))) {
        if (file.size > 20 * 1024 * 1024) {
          pushToast(`"${file.name}" is over 20 MB — skipped.`, "err");
          continue;
        }
        try {
          const url = URL.createObjectURL(file);
          const img = await loadImage(url);
          const item: QueueItem = {
            id: crypto.randomUUID(),
            src: url,
            name: file.name,
            img,
            cutout: false,
          };
          setQueue((q) => [...q, item]);
          firstAdded = firstAdded ?? item.id;
        } catch {
          pushToast(`Couldn't read "${file.name}".`, "err");
        }
      }
      if (firstAdded) {
        setActiveId((cur) => cur ?? firstAdded);
        pushToast(
          list.length > 1
            ? `${list.length} photos added — same edit applies to all.`
            : "Photo added.",
          "ok"
        );
      }
    },
    [queue.length, pushToast]
  );

  const loadSample = useCallback(
    async (src: string, label: string) => {
      try {
        const img = await loadImage(src);
        const item: QueueItem = {
          id: crypto.randomUUID(),
          src,
          name: `${label.toLowerCase()}.jpg`,
          img,
          cutout: false,
        };
        setQueue((q) => [...q, item]);
        setActiveId(item.id);
      } catch {
        pushToast("Couldn't load that sample.", "err");
      }
    },
    [pushToast]
  );

  const removeItem = useCallback(
    (id: string) => {
      setQueue((q) => {
        const next = q.filter((x) => x.id !== id);
        setActiveId((cur) => (cur === id ? next[0]?.id ?? null : cur));
        return next;
      });
    },
    []
  );

  /* ---------------- pan gestures ---------------- */
  const onPointerDown = (e: React.PointerEvent) => {
    if (!active) return;
    stageRef.current?.setPointerCapture(e.pointerId);
    panRef.current = { x: e.clientX, y: e.clientY, ox: settings.offsetX, oy: settings.offsetY };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const pan = panRef.current;
    if (!pan) return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = ((e.clientX - pan.x) / rect.width) * 2;
    const dy = ((e.clientY - pan.y) / rect.height) * 2;
    setSettings((s) => ({
      ...s,
      offsetX: Math.max(-1, Math.min(1, pan.ox + dx)),
      offsetY: Math.max(-1, Math.min(1, pan.oy + dy)),
    }));
  };
  const onPointerUp = () => (panRef.current = null);

  /* ---------------- export ---------------- */
  const downloadBlob = (blob: Blob, name: string) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };

  const doExportCurrent = useCallback(async () => {
    if (!active || exporting) return;
    setExporting(true);
    try {
      const blob = await exportEdit(active.img, settings, format, quality);
      downloadBlob(blob, fileName(settings, format));
      pushToast(`Exported ${size.w}×${size.h} — no watermark, full quality.`, "ok");
    } catch {
      pushToast("Export failed — try a smaller size.", "err");
    } finally {
      setExporting(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, settings, format, quality, exporting, pushToast, size.w, size.h]);

  const doExportAll = useCallback(async () => {
    if (queue.length === 0 || batchBusy) return;
    setBatchBusy(true);
    setBatchPct(0);
    setBatchDone({});
    try {
      const entries: { name: string; blob: Blob }[] = [];
      let i = 0;
      for (const item of queue) {
        const blob = await exportEdit(item.img, settings, format, quality);
        entries.push({ name: fileName(settings, format, i), blob });
        setBatchDone((d) => ({ ...d, [item.id]: true }));
        i++;
        setBatchPct((i / (queue.length + 1)) * 100);
      }
      const zip = await zipBlobs(entries, (pct) => {
        setBatchPct((queue.length / (queue.length + 1)) * 100 + pct / (queue.length + 1));
      });
      downloadBlob(zip, "framely-batch.zip");
      pushToast(`${entries.length} photos exported as one ZIP. Free, obviously.`, "ok");
    } catch {
      pushToast("Batch export failed — try fewer photos at once.", "err");
    } finally {
      setBatchBusy(false);
    }
  }, [queue, settings, format, quality, batchBusy, pushToast]);

  /* ---------------- save to library ---------------- */
  const doSave = useCallback(async () => {
    if (!active || saving) return;
    if (!signedIn) {
      setGateOpen(true);
      return;
    }
    setSaving(true);
    try {
      const storedSource = active.src.startsWith("/samples/")
        ? active.src
        : downscaleForStorage(active.cutout && active.origImg ? active.origImg : active.img);
      const res = await fetch("/api/edits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: projectName.trim() || "Untitled edit",
          settings,
          width: size.w,
          height: size.h,
          source: storedSource,
          thumb: makeThumb(active.img, settings),
        }),
      });
      if (res.status === 401) {
        setGateOpen(true);
        return;
      }
      if (!res.ok) throw new Error();
      pushToast("Saved to your library.", "ok");
    } catch {
      pushToast("Couldn't save — check your connection.", "err");
    } finally {
      setSaving(false);
    }
  }, [active, saving, signedIn, projectName, settings, size.w, size.h, pushToast]);

  /* ---------------- AI background removal ---------------- */
  const removeBackground = useCallback(async () => {
    if (!active || bgState.phase === "loading") return;
    setBgState({ phase: "loading", pct: 0 });
    try {
      const mod = (await import(/* webpackIgnore: true */ IMGLY_CDN)) as {
        removeBackground: (
          src: Blob,
          config?: {
            publicPath?: string;
            output?: { format?: string; quality?: number };
            progress?: (key: string, current: number, total: number) => void;
          }
        ) => Promise<Blob>;
      };
      const blob = await (await fetch(active.src)).blob();
      const out = await mod.removeBackground(blob, {
        publicPath: "https://staticimgly.com/@imgly/background-removal-data/1.5.5/dist/",
        output: { format: "image/png", quality: 1 },
        progress: (key: string, current: number, total: number) => {
          if (total > 0) {
            setBgState((st) =>
              st.phase === "loading"
                ? { phase: "loading", pct: Math.min(99, Math.round((current / total) * 100)) }
                : st
            );
          }
        },
      });
      const url = URL.createObjectURL(out);
      const img = await loadImage(url);
      setQueue((q) =>
        q.map((it) =>
          it.id === active.id
            ? { ...it, origSrc: it.origSrc ?? it.src, origImg: it.origImg ?? it.img, src: url, img, cutout: true }
            : it
        )
      );
      setSettings((s) => ({
        ...s,
        aiCutout: true,
        fit: "contain",
        bg: { ...s.bg, mode: s.bg.mode === "blur" ? "gradient" : s.bg.mode },
      }));
      setBgState({ phase: "done" });
      pushToast("Background removed — right here on your device. No upload, no credits.", "ok");
    } catch {
      setBgState({
        phase: "error",
        msg: "The on-device model couldn't run this time. It needs a modern browser and ~50 MB to download on first use.",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, bgState.phase, pushToast]);

  const restoreOriginal = useCallback(() => {
    if (!active?.origImg || !active.origSrc) return;
    setQueue((q) =>
      q.map((it) =>
        it.id === active.id
          ? { ...it, src: it.origSrc!, img: it.origImg!, cutout: false }
          : it
      )
    );
    setSettings((s) => ({ ...s, aiCutout: false }));
    setBgState({ phase: "idle" });
  }, [active]);

  /* ---------------- smart enhance ---------------- */
  const smartEnhance = useCallback(() => {
    if (!active) return;
    const adj = analyzeAutoEnhance(active.img);
    setSettings((s) => ({ ...s, adj }));
    pushToast("Smart Enhance applied — exposure, contrast and color auto-balanced.", "ok");
  }, [active, pushToast]);

  /* ------------------------------ render ------------------------------ */

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      {/* -------------------- top bar -------------------- */}
      <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-lg">
        <div className="flex h-14 items-center gap-3 px-3 sm:px-5">
          <Logo />
          <div className="mx-1 hidden h-6 w-px bg-line sm:block" />
          <input
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="w-32 rounded-lg border border-transparent bg-transparent px-2 py-1.5 text-sm font-semibold outline-none transition-colors hover:border-line focus:border-signal sm:w-44"
            aria-label="Project name"
          />
          <span className="chip chip-signal hidden sm:inline-flex">Everything $0</span>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => fileRef.current?.click()}
              className="btn btn-ghost btn-sm hidden sm:inline-flex"
            >
              <ImagePlus className="size-4" aria-hidden="true" />
              Add photos
            </button>
            <button onClick={doSave} disabled={saving} className="btn btn-dark btn-sm">
              {saving ? (
                <Loader2 className="size-4 animate-spin-slow" aria-hidden="true" />
              ) : signedIn ? (
                <Save className="size-4" aria-hidden="true" />
              ) : (
                <Lock className="size-4" aria-hidden="true" />
              )}
              Save
            </button>
            <button onClick={doExportCurrent} disabled={!active || exporting} className="btn btn-primary btn-sm">
              {exporting ? (
                <Loader2 className="size-4 animate-spin-slow" aria-hidden="true" />
              ) : (
                <Download className="size-4" aria-hidden="true" />
              )}
              Export
            </button>
          </div>
        </div>
      </header>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) void addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {/* -------------------- main -------------------- */}
      <div className="flex flex-1 flex-col lg:flex-row">
        {/* -------------------- stage -------------------- */}
        <main className="flex flex-1 flex-col">
          <div className="relative flex-1">
            <div
              className="absolute inset-0 grain"
              style={{
                background:
                  "radial-gradient(120% 90% at 50% 0%, #33291d, #221c15 60%, #1a1510)",
              }}
            />
            {active ? (
              <div className="relative z-[2] flex h-full flex-col">
                <div
                  ref={stageRef}
                  role="img"
                  aria-label={`Edit preview, ${size.w} by ${size.h} pixels. Drag to reposition.`}
                  tabIndex={0}
                  className="flex min-h-[46dvh] flex-1 cursor-grab touch-none items-center justify-center overflow-hidden p-5 active:cursor-grabbing sm:p-8 lg:min-h-0"
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                  onDoubleClick={() =>
                    setSettings((s) => ({ ...s, offsetX: 0, offsetY: 0, zoom: 1 }))
                  }
                >
                  <canvas
                    ref={canvasRef}
                    className="drag-none max-h-[54dvh] max-w-full rounded-md shadow-frame lg:max-h-[62dvh]"
                    style={{ objectFit: "contain" }}
                  />
                </div>

                {/* queue strip */}
                {queue.length > 1 && (
                  <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-2">
                    {queue.map((q) => (
                      <button
                        key={q.id}
                        onClick={() => setActiveId(q.id)}
                        className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-200 ${
                          q.id === active?.id
                            ? "border-signal shadow-signal"
                            : "border-transparent opacity-60 hover:opacity-100"
                        }`}
                        aria-label={`Select ${q.name}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={q.src} alt="" className="h-full w-full object-cover" />
                        {batchDone[q.id] && (
                          <span className="absolute inset-0 grid place-items-center bg-ink/50">
                            <Check className="size-4 text-success" aria-hidden="true" />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {/* export bar */}
                <div className="relative z-[2] flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-white/10 bg-black/25 px-5 py-3.5 backdrop-blur-md">
                  <span className="font-mono text-[0.78rem] font-medium tracking-wide text-white/80 tabular">
                    {size.w} × {size.h} px
                  </span>
                  <div className="seg !border-white/15 !bg-white/10">
                    {(["png", "jpg"] as const).map((f) => (
                      <button
                        key={f}
                        aria-pressed={format === f}
                        onClick={() => setFormat(f)}
                        className={format === f ? "!bg-signal !text-white" : "!text-white/70 hover:!text-white"}
                      >
                        {f.toUpperCase()}
                      </button>
                    ))}
                  </div>
                  {format === "jpg" && (
                    <label className="flex items-center gap-2 text-[0.78rem] font-medium text-white/70">
                      Quality
                      <input
                        type="range"
                        min={0.6}
                        max={1}
                        step={0.01}
                        value={quality}
                        onChange={(e) => setQuality(Number(e.target.value))}
                        className="slider w-24"
                        style={{ ["--fill" as string]: `${((quality - 0.6) / 0.4) * 100}%` }}
                        aria-label="JPEG quality"
                      />
                      <span className="font-mono tabular">{Math.round(quality * 100)}</span>
                    </label>
                  )}
                  <label className="hidden items-center gap-2 text-[0.78rem] font-medium text-white/70 sm:flex">
                    <ZoomIn className="size-3.5" aria-hidden="true" />
                    <input
                      type="range"
                      min={1}
                      max={3}
                      step={0.01}
                      value={settings.zoom}
                      onChange={(e) =>
                        setSettings((s) => ({ ...s, zoom: Number(e.target.value) }))
                      }
                      className="slider w-24"
                      style={{ ["--fill" as string]: `${((settings.zoom - 1) / 2) * 100}%` }}
                      aria-label="Zoom"
                    />
                  </label>
                  <button
                    onClick={() =>
                      setSettings((s) => ({ ...s, offsetX: 0, offsetY: 0, zoom: 1 }))
                    }
                    className="hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.78rem] font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white sm:flex"
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    Reset frame
                  </button>
                  <span className="ml-auto hidden items-center gap-1.5 font-mono text-[0.72rem] tracking-wide text-white/60 md:flex">
                    <Check className="size-3.5 text-success" aria-hidden="true" />
                    NO WATERMARK · FULL RESOLUTION
                  </span>
                </div>
              </div>
            ) : (
              /* ---------------- empty state ---------------- */
              <div className="relative z-[2] grid h-full min-h-[70dvh] place-items-center p-6">
                <button
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    void addFiles(e.dataTransfer.files);
                  }}
                  className="group w-full max-w-lg rounded-3xl border-2 border-dashed border-white/25 bg-white/5 p-10 text-center backdrop-blur-sm transition-all duration-300 hover:border-signal hover:bg-white/10"
                >
                  <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-signal shadow-signal transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                    <ImagePlus className="size-7 text-white" aria-hidden="true" />
                  </span>
                  <span className="display-lg mt-5 block !text-[1.6rem] text-white">
                    Drop your photos here
                  </span>
                  <span className="mt-2 block text-[0.92rem] text-white/60">
                    JPG, PNG or WebP · up to 24 at once · they never leave your browser
                  </span>
                </button>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                  <span className="text-[0.8rem] font-medium text-white/50">or try a sample:</span>
                  {SAMPLES.map((s) => (
                    <button
                      key={s.src}
                      onClick={() => void loadSample(s.src, s.label)}
                      className="chip !border-white/20 !bg-white/10 !text-white/80 transition-colors hover:!bg-signal hover:!text-white"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>

        {/* -------------------- control rail -------------------- */}
        <aside className="w-full border-t border-line bg-card lg:w-[386px] lg:border-l lg:border-t-0">
          <EditorPanels
            tab={tab}
            setTab={setTab}
            settings={settings}
            setSettings={setSettings}
            active={active}
            queue={queue}
            pushToast={pushToast}
            onAddPhotos={() => fileRef.current?.click()}
            onRemoveItem={removeItem}
            onExportAll={doExportAll}
            batchBusy={batchBusy}
            batchPct={batchPct}
            batchDone={batchDone}
            bgState={bgState}
            onRemoveBg={removeBackground}
            onRestoreOriginal={active?.cutout ? restoreOriginal : null}
            onSmartEnhance={smartEnhance}
            onLoadSample={loadSample}
          />
        </aside>
      </div>

      {/* ---------------- guest save gate ---------------- */}
      {gateOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Create a free account to save"
        >
          <div className="card w-full max-w-md p-7 shadow-lg" style={{ animation: "pop 0.4s var(--ease-spring) both" }}>
            <div className="flex items-start justify-between">
              <span className="grid size-11 place-items-center rounded-xl bg-signal-tint">
                <Lock className="size-5 text-signal-deep" aria-hidden="true" />
              </span>
              <button
                onClick={() => setGateOpen(false)}
                className="grid size-8 place-items-center rounded-full text-ink-3 transition-colors hover:bg-cream hover:text-ink"
                aria-label="Close"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <h2 className="h3 mt-4">You&apos;re editing as a guest</h2>
            <p className="mt-2 text-[0.92rem] leading-relaxed text-ink-2">
              Everything here runs in your browser — nothing is uploaded. Create a free
              account to save projects to your library and reopen them anywhere. Still{" "}
              <span className="font-semibold text-ink">$0, no watermark, ever</span>.
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <Link href="/sign-up" className="btn btn-primary w-full">
                Create a free account
              </Link>
              <Link href="/sign-in" className="btn btn-ghost w-full">
                Sign in
              </Link>
              <button
                onClick={() => {
                  setGateOpen(false);
                  void doExportCurrent();
                }}
                className="mt-1 text-center text-[0.85rem] font-semibold text-ink-2 underline-offset-4 transition-colors hover:text-ink hover:underline"
              >
                or just download this edit instead
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- toasts ---------------- */}
      <div className="pointer-events-none fixed bottom-5 left-1/2 z-50 flex w-full max-w-md -translate-x-1/2 flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex items-center gap-2.5 rounded-full border px-4 py-2.5 text-[0.85rem] font-medium shadow-lg ${
              t.kind === "ok"
                ? "border-transparent bg-[#143d2c] text-[#b8f2d7]"
                : t.kind === "err"
                  ? "border-transparent bg-[#471320] text-[#ffd3da]"
                  : "border-line bg-card text-ink"
            }`}
            style={{ animation: "rise 0.4s var(--ease-out-expo) both" }}
          >
            {t.kind === "ok" ? (
              <Check className="size-4 shrink-0" aria-hidden="true" />
            ) : t.kind === "err" ? (
              <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
            ) : null}
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
