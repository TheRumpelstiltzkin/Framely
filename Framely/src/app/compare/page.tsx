import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Scale } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { SiteNav, SiteFooter } from "@/components/chrome";
import { CompareCta } from "@/components/compare-blocks";
import { COMPETITORS } from "@/lib/compare-data";

export const metadata: Metadata = {
  title: "Framely vs competitors — honest photo editor comparisons (2026)",
  description:
    "Thinking of switching? Honest, feature-by-feature comparisons of Framely vs Instasize, Canva, Picsart, Photoroom, VSCO, Snapseed, Fotor and Adobe Express — pricing, free tiers, watermarks, batch editing.",
  alternates: { canonical: "/compare" },
};

export default async function CompareHubPage() {
  const user = await getCurrentUser();
  return (
    <div className="min-h-dvh bg-paper">
      <SiteNav user={user} />
      <main className="wrap pb-8 pt-14">
        <div className="max-w-2xl">
          <p className="eyebrow reveal flex items-center gap-2">
            <Scale className="size-3.5" aria-hidden="true" />
            Switching guides
          </p>
          <h1 className="display-xl reveal mt-3 text-balance" style={{ ["--d" as string]: "60ms" }}>
            Framely vs everyone — honestly<span className="text-signal">.</span>
          </h1>
          <p className="lead reveal mt-5" style={{ ["--d" as string]: "140ms" }}>
            Every photo editor claims to be the best Instasize alternative, the best Canva
            alternative, the best free photo resizer. We&apos;d rather show the receipts:
            side-by-side features, real pricing, watermark policy, and where the other tool
            genuinely wins — because sometimes it does.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {COMPETITORS.map((c, i) => (
            <Link
              key={c.slug}
              href={`/compare/${c.slug}`}
              className="card card-hover reveal group relative overflow-hidden p-6"
              style={{ ["--d" as string]: `${Math.min(i, 6) * 70}ms` }}
            >
              <div className="flex items-center gap-3.5">
                <span
                  className="grid size-12 shrink-0 place-items-center rounded-xl font-display text-xl font-extrabold"
                  style={{ background: c.color, color: c.colorFg }}
                  aria-hidden="true"
                >
                  {c.name.slice(0, 1)}
                </span>
                <div>
                  <h2 className="text-[1.05rem] font-extrabold">Framely vs {c.name}</h2>
                  <p className="text-[0.78rem] font-medium text-ink-2">{c.tagline}</p>
                </div>
                <ArrowRight
                  className="ml-auto size-5 shrink-0 text-ink-3 transition-all duration-300 group-hover:translate-x-1 group-hover:text-signal-deep"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-4 text-[0.88rem] leading-relaxed text-ink-2">{c.blurb}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="chip !text-[0.64rem]">{c.priceLabel}</span>
                <span className="chip chip-signal !text-[0.64rem]">Framely: $0</span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-14 max-w-3xl rounded-2xl border border-dashed border-line-2 bg-cream/40 p-6 text-[0.85rem] leading-relaxed text-ink-2">
          <p className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ink-3">
            How we compare
          </p>
          <p className="mt-2">
            Prices and features come from each product&apos;s live pricing page and current
            public reviews (2026). Where users report something we didn&apos;t verify firsthand —
            watermarks, pop-ups — we say exactly that. Where a competitor genuinely wins, we say
            that too. Comparisons get stale; check their sites for the latest, and tell us if
            we got something wrong.
          </p>
        </div>

        <div className="mt-14">
          <CompareCta />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
