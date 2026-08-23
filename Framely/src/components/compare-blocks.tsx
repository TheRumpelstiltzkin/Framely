import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Minus,
  Scale,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import type { CompareCell, Competitor } from "@/lib/compare-data";

/* ------------------------------------------------------------ crumbs */

export function Crumbs({ name }: { name: string }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-mono text-[0.72rem] uppercase tracking-wider text-ink-3">
      <Link href="/" className="transition-colors hover:text-ink">Home</Link>
      <span aria-hidden="true">/</span>
      <Link href="/compare" className="transition-colors hover:text-ink">Compare</Link>
      <span aria-hidden="true">/</span>
      <span className="text-ink-2">{name}</span>
    </nav>
  );
}

/* ------------------------------------------------------------- marks */

function Mark({ cell, ours }: { cell: CompareCell; ours?: boolean }) {
  const styles =
    cell.mark === "yes"
      ? "bg-success-tint text-success"
      : cell.mark === "partial"
        ? "bg-warning-tint text-warning"
        : "bg-cream text-ink-3";
  const Icon = cell.mark === "yes" ? Check : cell.mark === "partial" ? Minus : X;
  return (
    <div className="flex items-start gap-2.5">
      <span className={`mt-0.5 grid size-5.5 shrink-0 place-items-center rounded-full ${styles}`}>
        <Icon className="size-3.5" strokeWidth={3} aria-hidden="true" />
      </span>
      <span className={`text-[0.82rem] leading-snug ${ours ? "font-semibold text-ink" : "text-ink-2"}`}>
        {cell.note}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------ matrix */

export function VsMatrix({ comp }: { comp: Competitor }) {
  return (
    <div className="card overflow-hidden shadow-md">
      {/* header */}
      <div className="grid grid-cols-[1.05fr_1fr_1fr] items-stretch border-b border-line max-md:grid-cols-[0.9fr_1fr_1fr]">
        <div className="flex items-end p-4 sm:p-5">
          <span className="flex items-center gap-1.5 font-mono text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-ink-3">
            <Scale className="size-3.5" aria-hidden="true" />
            Feature
          </span>
        </div>
        <div className="border-x border-line bg-signal-tint/70 p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-md bg-signal">
              <svg viewBox="0 0 64 64" className="size-4" aria-hidden="true">
                <path d="M20 26v-4a2 2 0 0 1 2-2h4M38 20h4a2 2 0 0 1 2 2v4M44 38v4a2 2 0 0 1-2 2h-4M26 44h-4a2 2 0 0 1-2-2v-4" stroke="#fffdf9" strokeWidth="6" strokeLinecap="round" fill="none" />
                <circle cx="32" cy="32" r="6" fill="#fffdf9" />
              </svg>
            </span>
            <span className="text-[0.95rem] font-extrabold">Framely</span>
          </div>
          <span className="chip chip-success mt-2.5 !text-[0.62rem]">$0 — everything free</span>
        </div>
        <div className="p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <span
              className="grid size-7 place-items-center rounded-md font-display text-[0.8rem] font-extrabold"
              style={{ background: comp.color, color: comp.colorFg }}
              aria-hidden="true"
            >
              {comp.name.slice(0, 1)}
            </span>
            <span className="text-[0.95rem] font-extrabold">{comp.name}</span>
          </div>
          <span className="chip mt-2.5 !text-[0.62rem]">{comp.priceLabel.split("·")[0].trim()}</span>
        </div>
      </div>

      {/* rows */}
      {comp.rows.map((row, i) => (
        <div
          key={row.feature}
          className={`grid grid-cols-[1.05fr_1fr_1fr] max-md:grid-cols-[0.9fr_1fr_1fr] ${
            i !== comp.rows.length - 1 ? "border-b border-line" : ""
          } ${i % 2 === 1 ? "bg-paper/60" : ""}`}
        >
          <div className="p-4 text-[0.83rem] font-bold leading-snug sm:p-5">{row.feature}</div>
          <div className="border-x border-line bg-signal-tint/25 p-4 sm:p-5">
            <Mark cell={row.framely} ours />
          </div>
          <div className="p-4 sm:p-5">
            <Mark cell={row.them} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------- pros/cons */

export function ProsCons({ comp }: { comp: Competitor }) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="card p-6">
        <p className="flex items-center gap-2 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-success">
          <ThumbsUp className="size-4" aria-hidden="true" />
          Where {comp.name} wins
        </p>
        <ul className="mt-4 space-y-3">
          {comp.pros.map((p) => (
            <li key={p} className="flex items-start gap-2.5 text-[0.88rem] leading-snug">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success-tint text-success">
                <Check className="size-3" strokeWidth={3.5} aria-hidden="true" />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div className="card p-6">
        <p className="flex items-center gap-2 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ink-3">
          <ThumbsDown className="size-4" aria-hidden="true" />
          Where it falls short for this job
        </p>
        <ul className="mt-4 space-y-3">
          {comp.cons.map((c) => (
            <li key={c} className="flex items-start gap-2.5 text-[0.88rem] leading-snug">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-cream text-ink-3">
                <Minus className="size-3" strokeWidth={3.5} aria-hidden="true" />
              </span>
              {c}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ verdict */

export function Verdict({ comp }: { comp: Competitor }) {
  return (
    <div className="grain relative overflow-hidden rounded-[28px] bg-ink p-8 text-paper shadow-lg sm:p-10">
      <span
        className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full opacity-60"
        style={{ background: "radial-gradient(circle, rgb(255 37 58 / 0.45), transparent 65%)" }}
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full opacity-40"
        style={{ background: "radial-gradient(circle, rgb(255 180 58 / 0.35), transparent 65%)" }}
        aria-hidden="true"
      />
      <p className="eyebrow !text-paper/50">The verdict</p>
      <h2 className="display-lg relative mt-3 !text-paper">{comp.verdictTitle}</h2>
      <div className="relative mt-4 max-w-2xl space-y-3.5 text-[0.95rem] leading-relaxed text-paper/75">
        {comp.verdict.map((v) => (
          <p key={v.slice(0, 24)}>{v}</p>
        ))}
      </div>
      <Link href="/editor" className="btn btn-primary relative mt-7">
        Try Framely free
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

/* ---------------------------------------------------------------- faq */

export function CompareFaq({ comp }: { comp: Competitor }) {
  return (
    <div className="space-y-3">
      {comp.faq.map((item) => (
        <details key={item.q} className="card group !rounded-2xl px-6 py-5 open:shadow-md">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[0.98rem] font-bold [&::-webkit-details-marker]:hidden">
            {item.q}
            <ChevronDown
              className="size-4.5 shrink-0 text-ink-3 transition-transform duration-300 group-open:rotate-180 group-open:text-signal-deep"
              aria-hidden="true"
            />
          </summary>
          <p className="mt-3 text-[0.9rem] leading-relaxed text-ink-2">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- cta */

export function CompareCta() {
  return (
    <div className="card grain relative overflow-hidden p-8 text-center sm:p-12">
      <span
        className="pointer-events-none absolute inset-x-0 top-0 h-1.5"
        style={{ background: "linear-gradient(90deg, var(--color-signal), var(--color-sun))" }}
        aria-hidden="true"
      />
      <span className="mx-auto grid size-13 place-items-center rounded-2xl bg-signal shadow-signal" style={{ width: 52, height: 52 }}>
        <Sparkles className="size-6 text-white" aria-hidden="true" />
      </span>
      <h2 className="display-lg mx-auto mt-5 max-w-md text-balance">
        Read enough? Beauty is truth, truth is free.
      </h2>
      <p className="mx-auto mt-3 max-w-md text-[0.92rem] leading-relaxed text-ink-2">
        Ninety seconds with your own photos will tell you more than any comparison page.
        No sign-up, no watermark, no card.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/editor" className="btn btn-primary">
          Open the editor — free
        </Link>
        <Link href="/sign-up" className="btn btn-ghost">
          Create a free account
        </Link>
      </div>
    </div>
  );
}
