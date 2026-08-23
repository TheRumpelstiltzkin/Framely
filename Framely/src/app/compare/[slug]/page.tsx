import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { SiteNav, SiteFooter } from "@/components/chrome";
import {
  CompareCta,
  CompareFaq,
  Crumbs,
  ProsCons,
  Verdict,
  VsMatrix,
} from "@/components/compare-blocks";
import { COMPETITORS, getCompetitor } from "@/lib/compare-data";
import { SITE_URL } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return COMPETITORS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const comp = getCompetitor(slug);
  if (!comp) return {};
  const title = `Framely vs ${comp.name}: features, pricing, and which is better in 2026`;
  const description = `${comp.tagline}. Compare Framely vs ${comp.name} feature by feature: free tiers, watermarks, batch editing, AI background removal, and real pricing (${comp.priceLabel}). The honest ${comp.name} alternative breakdown.`;
  return {
    title,
    description,
    alternates: { canonical: `/compare/${comp.slug}` },
    openGraph: {
      title,
      description,
      type: "article",
      url: `/compare/${comp.slug}`,
    },
    keywords: [
      `${comp.name} alternative`,
      `${comp.name} vs Framely`,
      `Framely vs ${comp.name}`,
      `best photo editor for social media`,
      `${comp.name} free alternative`,
      `${comp.name} pricing`,
    ],
  };
}

export default async function ComparePage({ params }: Props) {
  const { slug } = await params;
  const comp = getCompetitor(slug);
  if (!comp) notFound();
  const user = await getCurrentUser();
  const others = COMPETITORS.filter((c) => c.slug !== comp.slug);

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Framely",
    description:
      "Free browser photo editor: platform-perfect resizing with blur backdrops, filters, on-device AI background removal, batch ZIP export, never a watermark.",
    brand: { "@type": "Brand", name: "Framely" },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/editor`,
    },
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: comp.faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  const crumbsLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Compare", item: `${SITE_URL}/compare` },
      {
        "@type": "ListItem",
        position: 3,
        name: `Framely vs ${comp.name}`,
        item: `${SITE_URL}/compare/${comp.slug}`,
      },
    ],
  };

  return (
    <div className="min-h-dvh bg-paper">
      <SiteNav user={user} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbsLd) }} />

      <main className="wrap pb-8 pt-10">
        <Crumbs name={comp.name} />

        {/* -------------------------------------------------- hero */}
        <header className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <h1 className="display-xl reveal text-balance">
              Framely vs {comp.name}
              <span className="text-signal">.</span>
            </h1>
            <p className="lead reveal mt-4 max-w-xl" style={{ ["--d" as string]: "80ms" }}>
              {comp.intro[0]}
            </p>
            {comp.intro.slice(1).map((p) => (
              <p key={p.slice(0, 20)} className="reveal mt-3 max-w-xl text-[0.95rem] leading-relaxed text-ink-2" style={{ ["--d" as string]: "140ms" }}>
                {p}
              </p>
            ))}
          </div>
          <div className="card reveal-slow p-6" style={{ ["--d" as string]: "160ms" }}>
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-signal font-display text-lg font-extrabold text-white">F</span>
              <span className="font-mono text-[0.8rem] font-bold text-ink-3">VS</span>
              <span
                className="grid size-10 place-items-center rounded-xl font-display text-lg font-extrabold"
                style={{ background: comp.color, color: comp.colorFg }}
                aria-hidden="true"
              >
                {comp.name.slice(0, 1)}
              </span>
            </div>
            <dl className="mt-5 space-y-3 text-[0.86rem]">
              <div className="flex items-baseline justify-between gap-3 border-b border-dashed border-line pb-2.5">
                <dt className="font-semibold">Framely</dt>
                <dd className="text-right font-mono text-[0.78rem] font-bold text-success">$0 · no watermark</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="font-semibold">{comp.name}</dt>
                <dd className="text-right font-mono text-[0.78rem] text-ink-2">{comp.priceLabel}</dd>
              </div>
            </dl>
            <Link href="/editor" className="btn btn-primary btn-sm mt-5 w-full">
              Skip to the editor
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </header>

        {/* ------------------------------------------------ matrix */}
        <section className="mt-16 reveal-slow" style={{ ["--d" as string]: "200ms" }} aria-label="Feature comparison">
          <h2 className="display-lg mb-6">Feature by feature</h2>
          <VsMatrix comp={comp} />
        </section>

        {/* ------------------------------------------------ pros/cons */}
        <section className="mt-16" aria-label="Pros and cons">
          <h2 className="display-lg mb-6">Fair&rsquo;s fair</h2>
          <ProsCons comp={comp} />
        </section>

        {/* ------------------------------------------------ verdict */}
        <section className="mt-16" aria-label="Verdict">
          <Verdict comp={comp} />
        </section>

        {/* ------------------------------------------------ faq */}
        <section className="mt-16" aria-label="Frequently asked questions">
          <h2 className="display-lg mb-6">
            Framely vs {comp.name}: asked &amp; answered
          </h2>
          <CompareFaq comp={comp} />
        </section>

        {/* ------------------------------------------- other comparisons */}
        <nav className="mt-16" aria-label="More comparisons">
          <p className="eyebrow mb-4">More honest comparisons</p>
          <div className="flex flex-wrap gap-2">
            {others.map((c) => (
              <Link
                key={c.slug}
                href={`/compare/${c.slug}`}
                className="chip !py-2 !pl-2.5 !pr-4 font-body text-[0.8rem] font-semibold normal-case tracking-normal text-ink transition-all hover:border-signal hover:text-signal-deep"
              >
                <span
                  className="grid size-5 place-items-center rounded-md font-display text-[0.66rem] font-extrabold"
                  style={{ background: c.color, color: c.colorFg }}
                  aria-hidden="true"
                >
                  {c.name.slice(0, 1)}
                </span>
                Framely vs {c.name}
              </Link>
            ))}
          </div>
        </nav>

        <div className="mt-16">
          <CompareCta />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
