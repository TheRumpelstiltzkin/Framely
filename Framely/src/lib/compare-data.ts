/* ============================================================
   Framely vs the field — honestly-researched comparison data
   Evidence: public pricing pages + user reviews, 2026.
   Claims are phrased softly on purpose ("reported", "per reviews").
   ============================================================ */

export type CellMark = "yes" | "no" | "partial";

export interface CompareCell {
  mark: CellMark;
  note: string;
}

export interface CompareRow {
  feature: string;
  framely: CompareCell;
  them: CompareCell;
}

export interface CompareFaqItem {
  q: string;
  a: string;
}

export interface Competitor {
  slug: string;
  name: string;
  color: string; // monogram tile background
  colorFg: string;
  tagline: string;
  blurb: string; // 1-2 sentence intro for hub + page intro lead
  intro: string[]; // intro paragraphs
  priceLabel: string; // headline price chip e.g. "$0–$40/mo"
  rows: CompareRow[];
  pros: string[];
  cons: string[];
  verdictTitle: string;
  verdict: string[];
  faq: CompareFaqItem[];
}

const F = {
  freePlan: { mark: "yes", note: "Everything is the free plan" },
  watermark: { mark: "yes", note: "Never — on any export" },
  batch: { mark: "yes", note: "Up to 24 photos → one ZIP" },
  aiBg: { mark: "yes", note: "On-device AI, no credits" },
  presets: { mark: "yes", note: "11 platforms + custom px" },
  browser: { mark: "yes", note: "Full editor, no install" },
  onDevice: { mark: "yes", note: "Photos never uploaded" },
  filters: { mark: "yes", note: "Filters + manual tuning, free" },
} as const;

export const COMPETITORS: Competitor[] = [
  {
    slug: "instasize",
    name: "Instasize",
    color: "#0a0a0a",
    colorFg: "#ffffff",
    tagline: "The OG social photo resizer",
    blurb:
      "The app that made fitting photos famous — now an AI-tools subscription with web plans up to $40/mo.",
    intro: [
      "Instasize basically invented this category: fitting your whole photo onto Instagram with a blur or border fill. For a decade it was the default answer to 'how do I post this without cropping?'.",
      "Today's Instasize looks different. The web product has pivoted to AI generation with plans from $40 to $259 per month and a daily-credits system, while app-store reviewers regularly mention watermarks on the free tier and frequent upgrade pop-ups. The core resizing craft is still in there — so we kept that heart, removed the tollbooth, and added the two things reviews ask for most: batch mode and un-metered AI background removal.",
    ],
    priceLabel: "$0 web editor · Pro $40/mo · app premium ~$4.99/mo",
    rows: [
      { feature: "Genuinely usable free tier", framely: F.freePlan, them: { mark: "partial", note: "Free tier w/ watermark + pop-ups, per reviews" } },
      { feature: "Watermark-free exports", framely: F.watermark, them: { mark: "no", note: "Free-tier watermark reported in 2026 reviews" } },
      { feature: "Batch editing & export", framely: F.batch, them: { mark: "no", note: "One photo at a time" } },
      { feature: "AI background removal", framely: F.aiBg, them: { mark: "partial", note: "Metered — draws daily AI credits" } },
      { feature: "Social platform presets", framely: F.presets, them: { mark: "yes", note: "Strong preset coverage" } },
      { feature: "Runs fully in the browser", framely: F.browser, them: { mark: "partial", note: "Web tools exist; full app is mobile-first" } },
      { feature: "Photos stay on your device", framely: F.onDevice, them: { mark: "no", note: "AI tools are server-processed" } },
      { feature: "Paid entry point", framely: { mark: "yes", note: "$0 — no paid tier" }, them: { mark: "no", note: "$40/mo Pro (web) per their pricing page" } },
    ],
    pros: [
      "The original fit-your-photo concept, refined for a decade",
      "Large filter and border library",
      "Mobile apps are fast for single-photo edits",
    ],
    cons: [
      "Free exports carry a watermark, per current user reviews",
      "No batch mode — reviewers ask for it by name",
      "Web Pro is $40/mo with an AI credits system",
      "Frequent upgrade pop-ups in the free flow",
    ],
    verdictTitle: "Same promise, kept honestly",
    verdict: [
      "Instasize deserves respect — it defined the problem. But the 2026 version solves a different one: selling AI credits. Framely is deliberately the opposite bet: the resizing craft people actually come for, made excellent and free, with the requested extras (batch, un-metered background removal, clean exports) built into the core.",
      "If you want AI image generation and video models, Instasize's expensive tiers go there and we don't. If you want your photo to fit every platform, look great, and stay yours — that's Framely, exactly what the reviews keep asking for.",
    ],
    faq: [
      {
        q: "Is Framely a good Instasize alternative?",
        a: "Yes, if photo resizing and finishing is what you use Instasize for. Framely has the same signature blur-fit for every platform, plus batch export and AI background removal — all free, without watermarks or upgrade pop-ups. Instasize leads on its newer generative AI tools, which are a different product.",
      },
      {
        q: "Does Instasize add a watermark on the free plan?",
        a: "Multiple App Store reviews in 2025–2026 report that the free version adds a watermark and gates saving behind premium prompts. Instasize's web pricing page says the editor is free and AI features use daily credits. Framely never watermarks, on any plan (there is only one plan — free).",
      },
      {
        q: "Instasize vs Framely — which is better in 2026?",
        a: "For social photo prep — sizing, backdrops, filters, batch — Framely is the better deal by a wide margin because everything is free and nothing is watermarked. For AI image generation and AI video, Instasize's paid tiers do things Framely deliberately doesn't attempt.",
      },
      {
        q: "Can I batch-resize photos like Instasize but faster?",
        a: "Yes. Framely's batch mode applies one size, filter, and backdrop to up to 24 photos and downloads a single ZIP — a feature Instasize reviewers repeatedly request. It runs entirely on your device.",
      },
    ],
  },
  {
    slug: "canva",
    name: "Canva",
    color: "#00c4cc",
    colorFg: "#062b2d",
    tagline: "The do-everything design suite",
    blurb:
      "Enormous template and stock universe. Photo-specific tools like background remover and one-click resize sit in Pro.",
    intro: [
      "Canva is the everything-app of design: presentations, docs, videos, social posts, print. If your job is 'make all the marketing things', it's hard to beat.",
      "But that breadth is exactly why quick photo prep feels heavier than it should. The tools this category lives on — background remover, one-click magic resize, bulk workflows — are Pro features (about $13/mo), and a simple 'fit this photo for five platforms' flow means templates, canvases, and menus that were built for a bigger job.",
    ],
    priceLabel: "Free tier · Pro ~$13/mo",
    rows: [
      { feature: "Genuinely usable free tier", framely: F.freePlan, them: { mark: "yes", note: "Generous free design suite" } },
      { feature: "Watermark-free exports", framely: F.watermark, them: { mark: "yes", note: "No watermark on own content" } },
      { feature: "Batch editing & export", framely: F.batch, them: { mark: "partial", note: "Magic Switch resize is Pro" } },
      { feature: "AI background removal", framely: F.aiBg, them: { mark: "partial", note: "Background Remover is a Pro tool" } },
      { feature: "Social platform presets", framely: F.presets, them: { mark: "yes", note: "Thousands of sized templates" } },
      { feature: "Runs fully in the browser", framely: F.browser, them: { mark: "yes", note: "Browser + desktop + mobile" } },
      { feature: "Photos stay on your device", framely: F.onDevice, them: { mark: "no", note: "Cloud-processed uploads" } },
      { feature: "Paid entry point", framely: { mark: "yes", note: "$0 — no paid tier" }, them: { mark: "no", note: "~$13/mo Pro for resize + bg tools" } },
    ],
    pros: [
      "Unmatched template, stock and brand-kit ecosystem",
      "Real team collaboration",
      "Free tier is genuinely generous for design work",
    ],
    cons: [
      "Background remover and one-click resize are locked in Pro",
      "Overkill for 'just fit my photo' — slower to the same result",
      "Photos upload to the cloud for processing",
    ],
    verdictTitle: "Different jobs, honest answer",
    verdict: [
      "For designing a carousel, a deck, or a brand system, pick Canva and don't look back. Framely doesn't compete with that and won't pretend to.",
      "For the daily creator loop — twenty photos, five platforms, consistent look, zero friction — Framely gets you from camera roll to posted in a fraction of the time, free, with no uploads. Many people will rightly use both.",
    ],
    faq: [
      {
        q: "Is Framely a good Canva alternative?",
        a: "For photo resizing, batch prep, and background removal — yes, and it's free where Canva charges Pro for those specific tools. For full graphic design with templates, stock, and teams, Canva is the better product; Framely deliberately doesn't do layouts or documents.",
      },
      {
        q: "Canva vs Framely — which is better for Instagram posts?",
        a: "Framely for prepping photos (exact pixels, blur-fit, batch ZIP). Canva for composing designed posts with text, templates, and brand kits. They complement each other well.",
      },
      {
        q: "Is Canva's background remover free?",
        a: "Background Remover is listed as a Canva Pro feature (Pro starts around $13/mo depending on region and billing). Framely's AI background removal is free and runs on-device.",
      },
      {
        q: "Can Canva batch-resize photos?",
        a: "Canva's resize/bulk features (Magic Switch, Bulk Create) are part of Pro. Framely's batch export — one edit applied to up to 24 photos, one ZIP — is free.",
      },
    ],
  },
  {
    slug: "picsart",
    name: "Picsart",
    color: "#c209c1",
    colorFg: "#ffffff",
    tagline: "AI playground & creative suite",
    blurb:
      "Huge creative toolbox with strong AI toys. The free tier is ad-supported and many headline features are paid.",
    intro: [
      "Picsart is the maximalist option: stickers, collages, AI avatars, generators, replays — a creativity playground with a giant community.",
      "The trade-offs are well documented in reviews: an ad-supported free tier, aggressive premium upsells, and headline tools (bulk editing, many AI features, premium content) behind Plus/Gold-style plans that range roughly $5–$13/mo depending on region and billing.",
    ],
    priceLabel: "Free w/ ads · paid tiers ~$5–13/mo",
    rows: [
      { feature: "Genuinely usable free tier", framely: F.freePlan, them: { mark: "partial", note: "Ad-supported free tier" } },
      { feature: "Watermark-free exports", framely: F.watermark, them: { mark: "partial", note: "Premium content/tools can add branding" } },
      { feature: "Batch editing & export", framely: F.batch, them: { mark: "partial", note: "Batch editor tied to paid plans" } },
      { feature: "AI background removal", framely: F.aiBg, them: { mark: "yes", note: "Included; simple cuts free" } },
      { feature: "Social platform presets", framely: F.presets, them: { mark: "yes", note: "Sized canvases & templates" } },
      { feature: "Runs fully in the browser", framely: F.browser, them: { mark: "partial", note: "Web tools exist; full power is the app" } },
      { feature: "Photos stay on your device", framely: F.onDevice, them: { mark: "no", note: "Cloud processing" } },
      { feature: "Paid entry point", framely: { mark: "yes", note: "$0 — no paid tier" }, them: { mark: "no", note: "~$5–13/mo paid tiers" } },
    ],
    pros: [
      "Enormous creative toolbox beyond photo prep",
      "Active community, replays and sticker culture",
      "Background remover is quick and competent",
    ],
    cons: [
      "Ad-supported free tier with persistent upsells",
      "Bulk/batch and premium AI tools sit behind paid tiers",
      "Interface noise for a task that should take seconds",
    ],
    verdictTitle: "Playground vs workbench",
    verdict: [
      "Picsart is where you go to experiment — mashups, memes, AI tricks. If that's your creative life and the ads don't bother you, it delivers.",
      "Framely is the focused workbench: size, frame, enhance, cut out, batch, export — every single day, entirely free, with none of the noise. For repeatable social workflows, focus wins.",
    ],
    faq: [
      {
        q: "Is Framely a good Picsart alternative?",
        a: "If you use Picsart mainly to size photos for social platforms, yes — Framely does that faster, with batch export and no ads, for free. If you love Picsart's stickers, collages, and AI playground, that's a different product and worth keeping.",
      },
      {
        q: "Picsart vs Framely — which is better in 2026?",
        a: "For repeatable photo prep (fit, filter, cut out, batch), Framely: no ads, no $5–13/mo tier gates, nothing watermarked, nothing uploaded. For creative experimentation and community features, Picsart.",
      },
      {
        q: "Is Picsart free?",
        a: "Picsart has a free, ad-supported tier; reviews consistently note upsells and many premium assets and tools require paid plans. Pricing varies by region — roughly $5–13/mo. Framely is fully free.",
      },
      {
        q: "Which has better batch editing, Picsart or Framely?",
        a: "Picsart offers a batch editor but ties it to paid tiers. Framely's batch — one edit across up to 24 photos, one ZIP — is unlimited and free.",
      },
    ],
  },
  {
    slug: "photoroom",
    name: "Photoroom",
    color: "#5948e2",
    colorFg: "#ffffff",
    tagline: "Product-photo specialist",
    blurb:
      "The go-to for commerce cutouts and product scenes. Batch mode and high-res exports are Pro; free exports are limited.",
    intro: [
      "Photoroom owns a niche it deserves: product photography. Instant backgrounds, realistic shadows, marketplace presets — sellers love it for good reason.",
      "Its limits are also its model: batch editing and HD exports are Pro features (around $13/mo), free exports come with restrictions (and watermarks on some outputs like batch and API), and it's built for products first — not the everyday creator's 'make my photo fit everywhere' loop.",
    ],
    priceLabel: "Limited free · Pro ~$13/mo",
    rows: [
      { feature: "Genuinely usable free tier", framely: F.freePlan, them: { mark: "partial", note: "Low-res & feature-limited free exports" } },
      { feature: "Watermark-free exports", framely: F.watermark, them: { mark: "partial", note: "Watermark on some modes (batch/API)" } },
      { feature: "Batch editing & export", framely: F.batch, them: { mark: "partial", note: "Batch mode is a Pro feature" } },
      { feature: "AI background removal", framely: F.aiBg, them: { mark: "yes", note: "Excellent product cutouts" } },
      { feature: "Social platform presets", framely: F.presets, them: { mark: "partial", note: "Marketplace-first sizing" } },
      { feature: "Runs fully in the browser", framely: F.browser, them: { mark: "yes", note: "Web + mobile apps" } },
      { feature: "Photos stay on your device", framely: F.onDevice, them: { mark: "no", note: "Cloud-processed" } },
      { feature: "Paid entry point", framely: { mark: "yes", note: "$0 — no paid tier" }, them: { mark: "no", note: "~$13/mo Pro" } },
    ],
    pros: [
      "Best-in-class product cutouts and synthetic shadows",
      "Marketplace templates sellers genuinely need",
      "Fast, polished mobile experience",
    ],
    cons: [
      "Batch mode and HD exports require Pro (~$13/mo)",
      "Watermark appears in some free workflows",
      "Built for products, not the instagram-everything creator",
    ],
    verdictTitle: "Specialist vs daily driver",
    verdict: [
      "Selling on Amazon or Depop at volume? Photoroom Pro is worth every cent — its product scenes are a real advantage we don't replicate.",
      "For the everyday social loop — portraits, travel, food, life — Framely covers background removal, sizing, batch, and clean full-res exports free, on-device. Sellers use Photoroom; creators will live here.",
    ],
    faq: [
      {
        q: "Is Framely a good Photoroom alternative?",
        a: "For background removal plus social sizing and batch, yes — free and on-device where Photoroom gates batch and HD behind Pro. For dedicated product photography scenes and marketplace templates, Photoroom Pro is the specialist and better suited.",
      },
      {
        q: "Does Photoroom watermark free exports?",
        a: "Photoroom's free tier is limited, and watermarks appear in some workflows (batch and API use, historically also on certain free exports). Framely never watermarks anything.",
      },
      {
        q: "Photoroom vs Framely — which is better?",
        a: "Photoroom for e-commerce product visuals. Framely for creators formatting everyday photos for every platform, in batches, for free. Overlapping superpower: AI background removal — ours just costs nothing.",
      },
      {
        q: "Is Photoroom's batch feature free?",
        a: "Batch Mode is a Photoroom Pro feature (Pro is around $13/mo, region-dependent). Framely's batch export to ZIP is unlimited and free.",
      },
    ],
  },
  {
    slug: "vsco",
    name: "VSCO",
    color: "#2b2b2b",
    colorFg: "#ffffff",
    tagline: "Film souls & photo culture",
    blurb:
      "Beautiful film-emulation presets and a tasteful community — but no resize toolset, no batch export, no background removal.",
    intro: [
      "VSCO is a mood. Its film presets defined a photography aesthetic, and the app remains a lovely place to edit slowly and share quietly.",
      "What it isn't: a photo-formatting tool. There's no platform-preset sizing, no batch export of any kind, no background removal, and the full preset library lives behind membership ($29.99/yr for Plus). Mobile-first, by design.",
    ],
    priceLabel: "Free (15 presets) · $29.99/yr Plus",
    rows: [
      { feature: "Genuinely usable free tier", framely: F.freePlan, them: { mark: "partial", note: "Free = 15 presets, basic tools" } },
      { feature: "Watermark-free exports", framely: F.watermark, them: { mark: "yes", note: "No watermarks" } },
      { feature: "Batch editing & export", framely: F.batch, them: { mark: "partial", note: "Copy/paste edits per photo only" } },
      { feature: "AI background removal", framely: F.aiBg, them: { mark: "no", note: "Not offered" } },
      { feature: "Social platform presets", framely: F.presets, them: { mark: "no", note: "Manual crop only" } },
      { feature: "Runs fully in the browser", framely: F.browser, them: { mark: "no", note: "Mobile app first" } },
      { feature: "Photos stay on your device", framely: F.onDevice, them: { mark: "yes", note: "Edits are local to the app" } },
      { feature: "Paid entry point", framely: { mark: "yes", note: "$0 — no paid tier" }, them: { mark: "partial", note: "$29.99/yr Plus" } },
    ],
    pros: [
      "Some of the best film-emulation looks ever made",
      "A thoughtful, ad-free creative community",
      "Excellent manual editing controls on mobile",
    ],
    cons: [
      "No platform sizing, blur-fit, or batch export",
      "No background removal or AI tooling",
      "The best presets require membership",
    ],
    verdictTitle: "Aesthetic vs workflow",
    verdict: [
      "VSCO edits for the gallery; Framely ships for the feed. They're barely the same product — and that's fine.",
      "If the film look is your religion, VSCO's membership earns it. For getting those photos perfectly sized, cut out, and exported in batches for every platform free, VSCO simply doesn't go there — Framely does only that.",
    ],
    faq: [
      {
        q: "Is Framely a good VSCO alternative?",
        a: "For formatting photos for social media, yes — VSCO has no platform presets or batch export at all. For film-emulation presets and a photo community, VSCO remains unmatched; many people will use both.",
      },
      {
        q: "VSCO vs Framely — which is better?",
        a: "Different goals: VSCO is an aesthetic editor and community ($29.99/yr for full presets). Framely is a free formatting workbench — sizing, backdrops, batch, AI cutouts. For publishing workflows, Framely; for film looks, VSCO.",
      },
      {
        q: "Is VSCO free?",
        a: "VSCO's free tier includes about 15 presets and basic editing; the full preset library and extras need Plus ($29.99/yr) or Pro ($59.99/yr). Framely is entirely free.",
      },
      {
        q: "Can VSCO resize photos for Instagram posts?",
        a: "Only via manual cropping — there are no platform-pixel presets or blur-fit backdrops. Framely is built for exactly this, free in your browser.",
      },
    ],
  },
  {
    slug: "snapseed",
    name: "Snapseed",
    color: "#4d8f3c",
    colorFg: "#ffffff",
    tagline: "Google's pocket darkroom",
    blurb:
      "Powerful, totally free mobile darkroom. No platform presets, no batch, no background removal, no web version.",
    intro: [
      "Snapseed is the rare totally-free tool with no asterisk: Google's mobile darkroom, beloved by photographers for selective adjustments, curves, and healing — all $0, no ads.",
      "Its gaps are category-shaped rather than paywall-shaped: no platform-size presets, no blur-fit, no true batch export (you can reapply an edit stack photo by photo), no background removal, and no desktop or web version.",
    ],
    priceLabel: "$0 · completely free",
    rows: [
      { feature: "Genuinely usable free tier", framely: F.freePlan, them: { mark: "yes", note: "Everything free, no ads" } },
      { feature: "Watermark-free exports", framely: F.watermark, them: { mark: "yes", note: "Never" } },
      { feature: "Batch editing & export", framely: F.batch, them: { mark: "partial", note: "Reapply edit stacks one photo at a time" } },
      { feature: "AI background removal", framely: F.aiBg, them: { mark: "no", note: "Not offered" } },
      { feature: "Social platform presets", framely: F.presets, them: { mark: "no", note: "Crop ratios, no pixel targets" } },
      { feature: "Runs fully in the browser", framely: F.browser, them: { mark: "no", note: "Android/iOS only" } },
      { feature: "Photos stay on your device", framely: F.onDevice, them: { mark: "yes", note: "Local editing" } },
      { feature: "Paid entry point", framely: { mark: "yes", note: "$0 — no paid tier" }, them: { mark: "yes", note: "$0 — also fully free" } },
    ],
    pros: [
      "Completely free with zero monetization pressure",
      "Pro-grade selective adjustments and healing",
      "Fast, offline, respected by photographers",
    ],
    cons: [
      "No platform presets or pixel-exact social sizing",
      "No true batch export and no background removal",
      "No browser/desktop version — mobile only, and rarely updated",
    ],
    verdictTitle: "Two kinds of free",
    verdict: [
      "Snapseed is the one competitor whose pricing we can't beat because it matches ours: free. It's also the best manual darkroom on a phone, full stop.",
      "The workflows don't overlap much: Snapseed perfects one photo at a time; Framely formats many photos for many platforms fast — with presets, blur backdrops, AI cutouts, and ZIP batch export in any browser. Keep Snapseed on your phone; keep Framely in your bookmarks bar.",
    ],
    faq: [
      {
        q: "Is Framely a good Snapseed alternative?",
        a: "They solve different problems. Snapseed is a superb free mobile darkroom for manual editing. Framely is a free formatting tool — platform sizing, backdrops, batch export, background removal — running in any browser, including desktop.",
      },
      {
        q: "Snapseed vs Framely — which is better?",
        a: "For deep manual retouching on a phone: Snapseed. For getting photos exactly sized and finished for every social platform, in batches, free: Framely. Both are $0, so use both.",
      },
      {
        q: "Does Snapseed have Instagram size presets?",
        a: "No — Snapseed offers aspect-ratio crops but not pixel-exact platform presets or blur-fit backdrops. Framely's entire core is exactly that, free.",
      },
      {
        q: "Can Snapseed batch-edit photos?",
        a: "Snapseed lets you reapply a previous edit stack to one photo at a time; there's no queue-and-export-alls batch mode. Framely renders up to 24 photos with one edit and downloads a single ZIP.",
      },
    ],
  },
  {
    slug: "fotor",
    name: "Fotor",
    color: "#ff7a1a",
    colorFg: "#3d1c00",
    tagline: "Quick online edits & AI tools",
    blurb:
      "A long-running online editor with lots of one-click AI. Free tier is ad-supported; Pro (~$9/mo) unlocks the good stuff.",
    intro: [
      "Fotor has been around forever in internet years: a browser editor covering quick fixes, collages, and lately a pile of one-click AI tools.",
      "User sentiment is consistent: the free tier works but is heavily ad-supported with premium assets and many AI tools metered or locked behind Pro (around $9/mo). Export quality and watermarked premium elements are recurring review themes.",
    ],
    priceLabel: "Free w/ ads · Pro ~$9/mo",
    rows: [
      { feature: "Genuinely usable free tier", framely: F.freePlan, them: { mark: "partial", note: "Ad-supported, premium-locked" } },
      { feature: "Watermark-free exports", framely: F.watermark, them: { mark: "partial", note: "Premium items watermark on free" } },
      { feature: "Batch editing & export", framely: F.batch, them: { mark: "partial", note: "Batch tools gated in Pro" } },
      { feature: "AI background removal", framely: F.aiBg, them: { mark: "partial", note: "Limited free uses; often Pro" } },
      { feature: "Social platform presets", framely: F.presets, them: { mark: "partial", note: "Size templates exist" } },
      { feature: "Runs fully in the browser", framely: F.browser, them: { mark: "yes", note: "Browser-first" } },
      { feature: "Photos stay on your device", framely: F.onDevice, them: { mark: "no", note: "Server processing" } },
      { feature: "Paid entry point", framely: { mark: "yes", note: "$0 — no paid tier" }, them: { mark: "no", note: "~$9/mo Pro" } },
    ],
    pros: [
      "Very broad one-click tool coverage",
      "Familiar, long-standing web editor",
      "Frequent template and AI additions",
    ],
    cons: [
      "Free tier is ad-heavy with premium lockouts",
      "Background remover and batch are effectively Pro",
      "Export quality complaints recur in reviews",
    ],
    verdictTitle: "Familiar, but metered",
    verdict: [
      "Fotor works, and its sheer tool count is real. But nearly every tool this category cares about is metered, watermarked, or Pro on the free tier.",
      "Framely is the same browser convenience with the meter removed: batch, AI cutouts, filters, full-res exports — all free, all local. Unless you're deep in Fotor templates, there's no bill here at all.",
    ],
    faq: [
      {
        q: "Is Framely a good Fotor alternative?",
        a: "For photo formatting, background removal, and batch work — yes, and it's free where Fotor meters or locks those in Pro (~$9/mo). Fotor's collage and template catalog is broader; Framely's core workflow is cleaner, private, and $0.",
      },
      {
        q: "Fotor vs Framely — which is better?",
        a: "For the daily resize-filter-export loop, Framely: no ads, no watermarked premium items, no upload. Fotor has more one-click novelty tools if you enjoy that style of editing and don't mind the free tier's trade-offs.",
      },
      {
        q: "Is Fotor free?",
        a: "Fotor has a free, ad-supported tier; Pro (~$9/mo depending on billing) unlocks premium tools, assets and higher-quality exports. Framely is entirely free with no paid tier at all.",
      },
      {
        q: "Does Fotor watermark exports?",
        a: "Own-content exports are generally clean, but premium assets/tools used on the free plan can carry watermarks — a recurring complaint in reviews. Framely never adds a watermark to anything.",
      },
    ],
  },
  {
    slug: "adobe-express",
    name: "Adobe Express",
    color: "#fa0f00",
    colorFg: "#ffffff",
    tagline: "Adobe's quick content app",
    blurb:
      "Adobe polish with Firefly AI built in. Resize and background quick-actions are limited free; full power needs Premium ($9.99/mo).",
    intro: [
      "Adobe Express is the 'fast' Adobe — social graphics, quick video, Firefly generative AI, and a fountain of templates with Adobe's design DNA.",
      "The catch is the familiar one: several quick actions (one-click resize, background removal beyond trial credits, premium templates and assets) sit behind Premium at $9.99/mo, and the app is a generalist's canvas rather than a photo-formatting workbench.",
    ],
    priceLabel: "Free tier · Premium $9.99/mo",
    rows: [
      { feature: "Genuinely usable free tier", framely: F.freePlan, them: { mark: "yes", note: "Solid free tier for graphics" } },
      { feature: "Watermark-free exports", framely: F.watermark, them: { mark: "yes", note: "No watermarks on exports" } },
      { feature: "Batch editing & export", framely: F.batch, them: { mark: "no", note: "No multi-photo batch export" } },
      { feature: "AI background removal", framely: F.aiBg, them: { mark: "partial", note: "Quick action, gated after free credits" } },
      { feature: "Social platform presets", framely: F.presets, them: { mark: "yes", note: "Sized templates & canvases" } },
      { feature: "Runs fully in the browser", framely: F.browser, them: { mark: "yes", note: "Browser + mobile" } },
      { feature: "Photos stay on your device", framely: F.onDevice, them: { mark: "no", note: "Adobe cloud processing" } },
      { feature: "Paid entry point", framely: { mark: "yes", note: "$0 — no paid tier" }, them: { mark: "no", note: "$9.99/mo Premium" } },
    ],
    pros: [
      "Adobe design quality with strong templates",
      "Firefly generative AI integrated",
      "Respectable free tier for graphics work",
    ],
    cons: [
      "Resize/bg-removal quick actions are credit-limited free",
      "No real multi-photo batch workflow",
      "A design canvas, not a focused photo-formatting tool",
    ],
    verdictTitle: "Adobe gravity, zero gravity",
    verdict: [
      "If you live in Adobe's world — brand kits, Firefly, hand-off to Photoshop — Express is the obvious fast lane and its Premium price is fair.",
      "If you just want photos to fit every platform beautifully, Framely skips the ecosystem entirely: no account walls, no credits batching against you, and a batch ZIP that Express simply doesn't do. Free travels light.",
    ],
    faq: [
      {
        q: "Is Framely a good Adobe Express alternative?",
        a: "For photo formatting and batch export, yes — focused, free, and private with on-device AI. For template-driven graphic design with Adobe's ecosystem and Firefly, Express is stronger and worth its Premium tier for many.",
      },
      {
        q: "Adobe Express vs Framely — which is better?",
        a: "Express for designed social graphics; Framely for prepping actual photography — exact sizing, blur-fit backdrops, AI cutouts, batch ZIP — all free without credits.",
      },
      {
        q: "Is Adobe Express's background remover free?",
        a: "It's available as a quick action with free-tier limits, metered against credits; Premium ($9.99/mo) removes the caps. Framely's background removal is unlimited, on-device, and free.",
      },
      {
        q: "Can Adobe Express batch-edit photos?",
        a: "Not really — Express works design-by-design with no multi-photo apply-one-edit export flow. Framely applies one edit to up to 24 photos and downloads a ZIP, free.",
      },
    ],
  },
];

export function getCompetitor(slug: string): Competitor | undefined {
  return COMPETITORS.find((c) => c.slug === slug);
}
