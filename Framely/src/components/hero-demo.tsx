"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { DEFAULT_SETTINGS, EditSettings, PLATFORMS, outputSize } from "@/lib/image/presets";
import { loadImage, renderEdit } from "@/lib/image/engine";

const CYCLE = ["ig-portrait", "ig-square", "story", "yt-thumb", "pinterest"] as const;
const CYCLE_MS = 2600;

type DemoBg = "blur" | "gradient" | "color";

export default function HeroDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [presetIdx, setPresetIdx] = useState(0);
  const [bg, setBg] = useState<DemoBg>("blur");
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadImage("/samples/travel.jpg")
      .then((i) => !cancelled && setImg(i))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (paused) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const t = window.setInterval(() => setPresetIdx((i) => (i + 1) % CYCLE.length), CYCLE_MS);
    return () => window.clearInterval(t);
  }, [paused]);

  const presetId = CYCLE[presetIdx];
  const preset = PLATFORMS.find((p) => p.id === presetId)!;

  useEffect(() => {
    if (!img || !canvasRef.current) return;
    const s: EditSettings = {
      ...DEFAULT_SETTINGS,
      presetId,
      borderPct: 0.11,
      rounded: 0.03,
      bg: { ...DEFAULT_SETTINGS.bg, mode: bg },
    };
    renderEdit(canvasRef.current, img, s, { cap: 760 });
  }, [img, presetId, bg]);

  const size = img
    ? outputSize(
        { ...DEFAULT_SETTINGS, presetId },
        img.naturalWidth,
        img.naturalHeight
      )
      : null;

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* frame card */}
      <div className="card relative overflow-hidden !rounded-[26px] p-3 shadow-lg">
        <div className="grain relative grid aspect-[5/6] place-items-center overflow-hidden rounded-[18px] bg-dark checker">
          {failed ? (
            <p className="px-8 text-center text-sm text-white/60">
              Live demo needs the sample photo — open the editor to try your own.
            </p>
          ) : (
            <canvas
              key={presetId}
              ref={canvasRef}
              className="max-h-[86%] max-w-[86%] rounded-md shadow-frame"
              style={{ animation: "pop 0.5s var(--ease-spring) both" }}
              aria-label={`Live demo: photo resized for ${preset.platform} ${preset.label}`}
            />
          )}
          {/* platform badge */}
          <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 backdrop-blur-sm">
            <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
            <span className="font-mono text-[0.68rem] font-medium tracking-wide text-white/90 tabular">
              {preset.platform.toUpperCase()} · {size ? `${size.w}×${size.h}` : ""}
            </span>
          </div>
        </div>

        {/* backdrop switcher */}
        <div className="flex items-center justify-between gap-2 px-2 pb-1 pt-3">
          <div className="seg">
            {(["blur", "gradient", "color"] as const).map((m) => (
              <button
                key={m}
                aria-pressed={bg === m}
                onClick={() => setBg(m)}
                className="!px-3.5 capitalize"
              >
                {m === "color" ? "solid" : m}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Cycle platform presets">
            {CYCLE.map((id, i) => (
              <button
                key={id}
                role="tab"
                aria-selected={i === presetIdx}
                aria-label={PLATFORMS.find((p) => p.id === id)?.label}
                onClick={() => setPresetIdx(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === presetIdx ? "w-6 bg-signal" : "w-1.5 bg-line-2 hover:bg-ink-3"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* floating chips */}
      <div
        className="absolute -left-4 top-10 hidden lg:block"
        style={{ animation: "floaty 7s ease-in-out infinite", ["--float-rot" as string]: "-3deg" }}
      >
        <span className="chip !bg-card shadow-md">Batch ZIP export</span>
      </div>
      <div
        className="absolute -right-5 top-1/3 hidden lg:block"
        style={{ animation: "floaty 8s ease-in-out 0.8s infinite", ["--float-rot" as string]: "2deg" }}
      >
        <span className="chip chip-signal shadow-md">AI cutout — free</span>
      </div>
      <div
        className="absolute -bottom-4 left-1/4 hidden lg:block"
        style={{ animation: "floaty 6.5s ease-in-out 1.6s infinite", ["--float-rot" as string]: "-1deg" }}
      >
        <span className="chip chip-success shadow-md">No watermark</span>
      </div>

      <Link
        href="/editor"
        className="group absolute -bottom-6 right-4 hidden items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-paper shadow-lg transition-transform duration-300 hover:-translate-y-0.5 sm:flex"
      >
        Try it live
        <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
      </Link>
    </div>
  );
}
