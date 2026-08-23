import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ChevronDown,
  Download,
  Frame,
  Gem,
  Layers,
  MousePointer2,
  ShieldCheck,
  Sparkles,
  Upload,
  Wand2,
  Zap,
} from "lucide-react";
import type { User } from "@/db/schema";
import { SITE_URL } from "@/lib/site";
import { SiteNav, SiteFooter } from "@/components/chrome";
import HeroDemo from "@/components/hero-demo";
import { PLATFORMS } from "@/lib/image/presets";

/* ------------------------------------------------------------------ */

export default function Landing({ user }: { user: User | null }) {
  return (
    <div className="min-h-dvh bg-paper">
      <JsonLd />
      <SiteNav user={user} />
      <Hero />
      <PlatformMarquee />
      <WhyWeExist />
      <Features />
      <HowItWorks />
      <CompareTeaser />
      <Pricing />
      <Faq />
      <FinalCta />
      <SiteFooter />
    </div>
  );
}

/* ------------------------------------------------------------- hero */

function Hero() {
  return (
    <section className="sunray grain relative overflow-hidden">
      <div className="wrap grid gap-14 pb-24 pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pb-32 lg:pt-24">
        <div>
          <div className="reveal flex flex-wrap gap-2" style={{ ["--d" as string]: "0ms" }}>
            <span className="chip chip-signal">Free forever</span>
            <span className="chip">No watermark</span>
            <span className="chip">No daily credits</span>
          </div>

          <h1
            className="display-2xl reveal mt-6 text-balance"
            style={{ ["--d" as string]: "80ms" }}
          >
            Every photo.
            <br />
            Perfect fit<span className="text-signal">.</span>
            <br />
            <span className="text-ink-3">Zero dollars.</span>
          </h1>

          <p className="lead reveal mt-6 max-w-md" style={{ ["--d" as string]: "160ms" }}>
            Framely sizes, frames, and finishes your photos for Instagram, TikTok, YouTube —
            everywhere — with the blur backdrop you know, batch export you&apos;ve wanted,
            and AI background removal that runs on your device. Free. Actually.
          </p>

          <div
            className="reveal mt-8 flex flex-wrap items-center gap-3"
            style={{ ["--d" as string]: "240ms" }}
          >
            <Link href="/editor" className="btn btn-primary">
              Open the editor
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <a href="#features" className="btn btn-ghost">
              See what&apos;s free
            </a>
          </div>

          <dl
            className="reveal mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6"
            style={{ ["--d" as string]: "320ms" }}
          >
            {[
              ["11", "platform sizes"],
              ["$0", "every feature"],
              ["0", "uploads to servers"],
            ].map(([n, l]) => (
              <div key={l}>
                <dt className="font-display text-3xl font-extrabold tabular">{n}</dt>
                <dd className="mt-1 text-[0.78rem] font-medium leading-snug text-ink-2">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="reveal-slow" style={{ ["--d" as string]: "200ms" }}>
          <HeroDemo />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------- platform marquee */

function PlatformMarquee() {
  const items = PLATFORMS.filter((p) => !["original", "custom"].includes(p.id));
  const row = [...items, ...items];
  return (
    <section aria-label="Supported platforms" className="overflow-hidden border-y border-line bg-card py-5">
      <div className="group flex w-max animate-marquee gap-3 hover:[animation-play-state:paused]">
        {row.map((p, i) => (
          <span
            key={`${p.id}-${i}`}
            className="flex items-center gap-2.5 rounded-full border border-line bg-paper px-5 py-2.5"
          >
            <span className="text-[0.85rem] font-bold">{p.platform}</span>
            <span className="text-ink-3" aria-hidden="true">·</span>
            <span className="text-[0.82rem] font-medium text-ink-2">{p.label}</span>
            <span className="font-mono text-[0.68rem] text-ink-3 tabular">
              {p.id === "original" ? "src" : `${p.w}×${p.h}`}
            </span>
          </span>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------ why we exist */

function WhyWeExist() {
  const gripes = [
    ["Watermark on free exports", "App Store reviews, 2026"],
    ["5-second unskippable upgrade pop-ups", "user reviews"],
    ["No batch mode — one photo at a time", "Play Store review"],
    ["AI tools behind daily credits + $40/mo web plan", "instasize.com/pricing"],
    ["Blurry, color-shifted exports", "user reviews"],
  ];
  return (
    <section className="wrap py-24 lg:py-32">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="eyebrow reveal">Why Framely exists</p>
          <h2 className="display-xl reveal mt-3" style={{ ["--d" as string]: "60ms" }}>
            The original put a tollbooth on your photos.
          </h2>
          <p className="lead reveal mt-5" style={{ ["--d" as string]: "120ms" }}>
            Instasize taught the internet that photos should fit. Millions still love that idea —
            we do too. But somewhere along the way, saving your own picture became a series of
            pop-ups, watermarks, and a $40-a-month turnstile.
          </p>
          <p className="lead reveal mt-4" style={{ ["--d" as string]: "160ms" }}>
            Framely is the same promise, kept: <span className="font-bold text-ink">every photo,
            perfectly fit, everywhere</span> — with everything free, and your photos never leaving
            your device.
          </p>
        </div>

        <div className="card reveal-slow grain relative overflow-hidden p-7 shadow-md" style={{ ["--d" as string]: "160ms" }}>
          <div className="absolute right-0 top-0 h-24 w-24 rounded-bl-[40px] bg-signal-tint" aria-hidden="true" />
          <p className="eyebrow">Field notes from reviews* — 2026</p>
          <ul className="mt-5 space-y-3.5">
            {gripes.map(([g, src]) => (
              <li key={g} className="flex items-start gap-3 border-b border-dashed border-line pb-3.5 last:border-0 last:pb-0">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-signal-tint font-mono text-[0.62rem] font-bold text-signal-deep">
                  ✕
                </span>
                <div>
                  <p className="text-[0.92rem] font-semibold leading-snug">{g}</p>
                  <p className="font-mono text-[0.66rem] uppercase tracking-wider text-ink-3">{src}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[0.72rem] leading-relaxed text-ink-3">
            *Drawn from public reviews and Instasize&apos;s live pricing page. Nothing invented —
            we just built the version people keep asking for.{" "}
            <Link href="/compare/instasize" className="font-semibold text-signal-deep underline-offset-4 hover:underline">
              Full comparison →
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- features */

function Features() {
  const big = [
    {
      icon: Layers,
      tag: "01 / Batch",
      title: "One edit. Twenty photos. One ZIP.",
      body: "Queue a whole shoot — the size, filter, and backdrop apply to everything. Export once, download one ZIP. Instasize has no batch mode at all; Photoroom locks bulk behind Pro. Ours just exists, free.",
      points: ["Up to 24 photos per batch", "Same settings across the set", "Per-file progress + one ZIP"],
    },
    {
      icon: Sparkles,
      tag: "02 / AI",
      title: "Background removal that costs nothing.",
      body: "A real neural network cuts out your subject — running entirely in your browser. No upload, no queue, no daily credits counted against you. What Instasize charges up to $40/mo for, your device does free.",
      points: ["Real ML model, on-device", "PNG transparency", "Swap any color or gradient behind"],
    },
    {
      icon: Gem,
      tag: "03 / Quality",
      title: "Full-resolution exports. Never a watermark.",
      body: "Pick PNG or JPG and dial your own quality — the export matches the source, pixel for pixel. No surprise softening, no logo stamped in the corner, no \"HD is a premium feature\" nonsense.",
      points: ["Quality dial for JPG", "True pixel dimensions", "Watermark: legally impossible here"],
    },
  ];
  const small = [
    { icon: Wand2, t: "Smart Enhance", d: "Reads the histogram, balances exposure, contrast & color in one tap." },
    { icon: Frame, t: "Signature blur backdrop", d: "The fit-the-whole-photo look that started it all — refined, with gradients and solids too." },
    { icon: MousePointer2, t: "Drag, zoom, nudge", d: "Precise framing with pointer gestures and live rendering. Double-tap to recenter." },
    { icon: ShieldCheck, t: "Private by architecture", d: "Edits render on your device. Your photos literally never touch our servers." },
  ];

  return (
    <section id="features" className="scroll-mt-24 bg-cream/50 py-24 lg:py-32">
      <div className="wrap">
        <div className="max-w-2xl">
          <p className="eyebrow reveal">What&apos;s free here — and not there</p>
          <h2 className="display-xl reveal mt-3" style={{ ["--d" as string]: "60ms" }}>
            The three things reviews begged for.
          </h2>
          <p className="lead reveal mt-4" style={{ ["--d" as string]: "120ms" }}>
            We read the one-star reviews so you don&apos;t have to. Batch mode, affordable AI,
            clean exports — the most-requested upgrades to this category, built in properly.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {big.map((f, i) => (
            <article
              key={f.title}
              className="card card-hover reveal grain relative flex flex-col overflow-hidden p-7"
              style={{ ["--d" as string]: `${i * 90}ms` }}
            >
              <div className="flex items-center justify-between">
                <span className="grid size-12 place-items-center rounded-2xl bg-ink text-paper">
                  <f.icon className="size-5.5" aria-hidden="true" />
                </span>
                <span className="font-mono text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-ink-3">
                  {f.tag}
                </span>
              </div>
              <h3 className="display-lg mt-5 !text-[1.45rem]">{f.title}</h3>
              <p className="mt-3 flex-1 text-[0.9rem] leading-relaxed text-ink-2">{f.body}</p>
              <ul className="mt-5 space-y-2 border-t border-line pt-4">
                {f.points.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-[0.82rem] font-semibold">
                    <BadgeCheck className="size-4 shrink-0 text-success" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {small.map((f, i) => (
            <article
              key={f.t}
              className="card card-hover reveal p-5"
              style={{ ["--d" as string]: `${i * 70 + 150}ms` }}
            >
              <f.icon className="size-5 text-signal-deep" aria-hidden="true" />
              <h3 className="mt-3 text-[0.95rem] font-bold">{f.t}</h3>
              <p className="mt-1.5 text-[0.82rem] leading-relaxed text-ink-2">{f.d}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------- how it works */

function HowItWorks() {
  const steps = [
    {
      n: "01",
      icon: Upload,
      t: "Drop your photos in",
      d: "One or twenty-four. They open instantly — nothing uploads, nothing compresses on a server.",
      img: "/samples/portrait.jpg",
      alt: "Portrait photo sample for editing",
      caption: "Batch a whole shoot",
    },
    {
      n: "02",
      icon: Wand2,
      t: "Dial in the look",
      d: "Pick the platform, pull the blur backdrop, tap Smart Enhance, cut out the subject with on-device AI.",
      img: "/samples/food.jpg",
      alt: "Food photo sample with warm tones",
      caption: "Fit it for the feed",
    },
    {
      n: "03",
      icon: Download,
      t: "Export & post",
      d: "Exact pixels, your format, your quality — one file or one ZIP. Watermark never enters the chat.",
      img: "/samples/product.jpg",
      alt: "Product photo sample on a bold backdrop",
      caption: "Cut out the subject",
    },
  ];
  return (
    <section id="how" className="wrap scroll-mt-24 py-24 lg:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-xl">
          <p className="eyebrow reveal">The flow</p>
          <h2 className="display-xl reveal mt-3" style={{ ["--d" as string]: "60ms" }}>
            Three steps. About ninety seconds.
          </h2>
        </div>
        <Link href="/editor" className="btn btn-dark reveal" style={{ ["--d" as string]: "120ms" }}>
          <Zap className="size-4" aria-hidden="true" />
          Start now — no sign-up
        </Link>
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {steps.map((s, i) => (
          <article
            key={s.n}
            className="group reveal-slow"
            style={{ ["--d" as string]: `${i * 110}ms` }}
          >
            <div className="relative overflow-hidden rounded-[26px] shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.img}
                alt={s.alt}
                loading="lazy"
                className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
              />
              <span className="absolute left-4 top-4 rounded-full bg-black/45 px-3.5 py-1.5 font-mono text-[0.72rem] font-bold text-white backdrop-blur-sm">
                {s.n}
              </span>
              <span className="absolute bottom-4 left-4 rounded-full bg-paper/90 px-3.5 py-1.5 text-[0.74rem] font-bold text-ink backdrop-blur-sm">
                {s.caption}
              </span>
            </div>
            <div className="px-2 pt-5">
              <h3 className="h3 flex items-center gap-2">
                <s.icon className="size-5 text-signal-deep" aria-hidden="true" />
                {s.t}
              </h3>
              <p className="mt-2 text-[0.9rem] leading-relaxed text-ink-2">{s.d}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------- compare teaser */

const COMPARE_TILES = [
  { name: "Instasize", slug: "instasize", note: "the OG resizer", bg: "#0a0a0a", fg: "#ffffff" },
  { name: "Canva", slug: "canva", note: "design suite", bg: "#00c4cc", fg: "#062b2d" },
  { name: "Picsart", slug: "picsart", note: "creative playground", bg: "#c209c1", fg: "#ffffff" },
  { name: "Photoroom", slug: "photoroom", note: "product photos", bg: "#5948e2", fg: "#ffffff" },
  { name: "VSCO", slug: "vsco", note: "film presets", bg: "#2b2b2b", fg: "#ffffff" },
  { name: "Snapseed", slug: "snapseed", note: "Google's darkroom", bg: "#4d8f3c", fg: "#ffffff" },
  { name: "Fotor", slug: "fotor", note: "quick online edits", bg: "#ff7a1a", fg: "#3d1c00" },
  { name: "Adobe Express", slug: "adobe-express", note: "adobe's quick side", bg: "#fa0f00", fg: "#ffffff" },
];

function CompareTeaser() {
  return (
    <section className="border-y border-line bg-card py-24 lg:py-28">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="eyebrow reveal">Switching guides</p>
            <h2 className="display-xl reveal mt-3" style={{ ["--d" as string]: "60ms" }}>
              Coming from somewhere else?
            </h2>
            <p className="lead reveal mt-4" style={{ ["--d" as string]: "120ms" }}>
              Honest, feature-by-feature comparisons — pricing, free tiers, watermarks, batch —
              so you can switch with your eyes open.
            </p>
          </div>
          <Link href="/compare" className="btn btn-ghost reveal" style={{ ["--d" as string]: "160ms" }}>
            All comparisons
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {COMPARE_TILES.map((c, i) => (
            <Link
              key={c.slug}
              href={`/compare/${c.slug}`}
              className="card card-hover reveal group flex items-center gap-3.5 !rounded-2xl p-4"
              style={{ ["--d" as string]: `${i * 60}ms` }}
            >
              <span
                className="grid size-11 shrink-0 place-items-center rounded-xl font-display text-lg font-extrabold"
                style={{ background: c.bg, color: c.fg }}
                aria-hidden="true"
              >
                {c.name.slice(0, 1)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[0.92rem] font-bold">Framely vs {c.name}</span>
                <span className="block truncate text-[0.76rem] text-ink-2">{c.note}</span>
              </span>
              <ArrowRight
                className="ml-auto size-4 shrink-0 text-ink-3 transition-all duration-300 group-hover:translate-x-1 group-hover:text-signal-deep"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ pricing */

function Pricing() {
  const freeList = [
    "All 11 platform sizes + custom pixels",
    "Every filter & adjustment, unlocked",
    "Blur, solid, gradient & transparent backdrops",
    "Batch export to ZIP — up to 24 photos",
    "On-device AI background removal",
    "Smart Enhance auto-correction",
    "Full-resolution PNG/JPG, your quality",
    "No watermark. No ads. No pop-ups. No credits.",
  ];
  const field = [
    ["Instasize Pro (web)", "$40/mo", "AI credits system; free tier watermarks per reviews"],
    ["Instasize Premium (app)", "$4.99/mo", "reported in App Store reviews"],
    ["Photoroom / Picsart / Canva paid tiers", "~$5–15/mo", "batch & bg-removal sit in paid plans"],
  ];
  return (
    <section id="pricing" className="wrap scroll-mt-24 py-24 lg:py-32">
      <div className="mx-auto max-w-3xl text-center">
        <p className="eyebrow reveal">Pricing</p>
        <h2 className="display-xl reveal mt-3" style={{ ["--d" as string]: "60ms" }}>
          The shortest pricing page on the internet.
        </h2>
      </div>

      <div className="mx-auto mt-12 grid max-w-4xl gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="card reveal grain relative overflow-hidden p-8 shadow-md">
          <span className="chip chip-signal">The only plan</span>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-7xl font-extrabold tracking-tight tabular">$0</span>
            <span className="text-ink-2">/ forever</span>
          </div>
          <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {freeList.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-[0.86rem] font-medium leading-snug">
                <BadgeCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/editor" className="btn btn-primary">Open the editor</Link>
            <Link href="/sign-up" className="btn btn-ghost">Save edits — free account</Link>
          </div>
        </div>

        <div className="card reveal-slow flex flex-col p-8" style={{ ["--d" as string]: "140ms" }}>
          <p className="eyebrow">The field, for context*</p>
          <div className="mt-5 flex-1 space-y-5">
            {field.map(([name, price, note]) => (
              <div key={name} className="border-b border-dashed border-line pb-4 last:border-0">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[0.9rem] font-bold">{name}</p>
                  <p className="font-mono text-[0.85rem] font-semibold text-signal-deep tabular">{price}</p>
                </div>
                <p className="mt-1 text-[0.78rem] leading-relaxed text-ink-2">{note}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[0.72rem] leading-relaxed text-ink-3">
            *Prices from their live pricing pages and public reviews, 2026 — they change, so check
            before you judge. Our $0 won&apos;t.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- faq */

const FAQ_ITEMS = [
  {
    q: "Is Framely really free? What's the catch?",
    a: "Everything in the editor is free — batch export, AI background removal, filters, full-quality downloads. There's no card, no credits, no trial cliff. The optional free account only adds a saved library.",
  },
  {
    q: "Do my photos get uploaded anywhere?",
    a: "No. Editing, AI background removal, and export all run in your browser on your device. We never see your photos. Sign in only if you want edits saved to your library.",
  },
  {
    q: "Is Framely a good Instasize alternative?",
    a: "If what you loved was sizing photos perfectly for social: yes — same signature blur fit, plus batch export, free AI background removal, and never a watermark. We publish a full, honest comparison at /compare/instasize.",
  },
  {
    q: "How does the AI background remover work without a server?",
    a: "It runs a real neural network (downloads once, about 50 MB, then it's cached) using your browser's machine learning runtime. Your photo is processed locally and the result is a transparent PNG.",
  },
  {
    q: "What platforms and sizes are supported?",
    a: "Instagram (square, portrait, landscape, story), TikTok, YouTube thumbnails, X, Pinterest, Facebook, LinkedIn — plus custom dimensions up to 8000×8000 px and 'original' to keep source size.",
  },
  {
    q: "Can I batch edit photos for free?",
    a: "Yes — queue up to 24 photos, apply one size/filter/backdrop to all, and download a single ZIP. No per-photo pop-ups, no paywall.",
  },
];

function Faq() {
  return (
    <section id="faq" className="scroll-mt-24 border-t border-line bg-cream/50 py-24">
      <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="eyebrow reveal">FAQ</p>
          <h2 className="display-xl reveal mt-3" style={{ ["--d" as string]: "60ms" }}>
            Asked, answered.
          </h2>
          <p className="lead reveal mt-4 !text-[1.05rem]" style={{ ["--d" as string]: "120ms" }}>
            Everything people usually find out the hard way — up front instead.
          </p>
        </div>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item, i) => (
            <details
              key={item.q}
              className="card reveal group !rounded-2xl px-6 py-5 open:shadow-md"
              style={{ ["--d" as string]: `${i * 60}ms` }}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[1rem] font-bold [&::-webkit-details-marker]:hidden">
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
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ final cta */

function FinalCta() {
  return (
    <section className="wrap py-24 lg:py-32">
      <div className="grain relative overflow-hidden rounded-[36px] bg-ink px-8 py-16 text-center text-paper shadow-lg sm:px-16 sm:py-20">
        <span
          className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full opacity-60"
          style={{ background: "radial-gradient(circle, rgb(255 37 58 / 0.5), transparent 65%)" }}
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -bottom-28 -left-20 size-80 rounded-full opacity-50"
          style={{ background: "radial-gradient(circle, rgb(255 180 58 / 0.4), transparent 65%)" }}
          aria-hidden="true"
        />
        <p className="eyebrow !text-paper/50">No card. No credits. No watermark.</p>
        <h2 className="display-xl mx-auto mt-4 max-w-2xl text-balance !text-paper">
          Your next post fits perfectly. Make it in ninety seconds.
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/editor" className="btn btn-primary">
            Open the editor
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/compare/instasize"
            className="btn border-white/25 bg-transparent text-paper hover:border-paper"
          >
            Why we beat Instasize
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- json-ld */

function JsonLd() {
  const app = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Framely",
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any (web browser)",
    url: SITE_URL,
    description:
      "Free browser photo editor: platform-perfect resizing with blur backdrops, filters, on-device AI background removal, batch ZIP export, and no watermark.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    featureList:
      "Social media photo resize, blur background fit, batch export ZIP, AI background removal on-device, photo filters, smart enhance, watermark-free export",
  };
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(app) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
    </>
  );
}
