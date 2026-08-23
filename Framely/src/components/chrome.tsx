import Link from "next/link";
import type { User } from "@/db/schema";
import { ArrowUpRight, Menu, Sparkles } from "lucide-react";

/* ---------------------------------------------------------------- logo */

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="Framely home">
      <span className="relative grid size-9 place-items-center rounded-[10px] bg-signal shadow-signal transition-transform duration-300 ease-[cubic-bezier(0.34,1.45,0.64,1)] group-hover:-rotate-6">
        <svg viewBox="0 0 64 64" className="size-5.5" aria-hidden="true">
          <path
            d="M20 26v-4a2 2 0 0 1 2-2h4M38 20h4a2 2 0 0 1 2 2v4M44 38v4a2 2 0 0 1-2 2h-4M26 44h-4a2 2 0 0 1-2-2v-4"
            stroke="#fffdf9" strokeWidth="5" strokeLinecap="round" fill="none"
          />
          <circle cx="32" cy="32" r="5" fill="#fffdf9" />
        </svg>
      </span>
      <span
        className={`font-display text-[1.35rem] font-800 tracking-[-0.02em] ${
          dark ? "text-paper" : "text-ink"
        }`}
        style={{ fontWeight: 800 }}
      >
        framely
      </span>
    </Link>
  );
}

/* ---------------------------------------------------------------- nav */

const NAV = [
  { href: "/editor", label: "Editor" },
  { href: "/library", label: "Library" },
  { href: "/compare", label: "Compare" },
  { href: "/#features", label: "Features" },
];

export function SiteNav({ user }: { user: User | null }) {
  return (
    <header className="sticky top-0 z-40">
      <div className="mx-auto max-w-[1220px] px-4 sm:px-6">
        <div className="mt-3 rounded-2xl border border-line bg-card/85 shadow-sm backdrop-blur-xl">
          <div className="flex h-15 items-center justify-between gap-3 px-4 sm:px-5" style={{ height: 60 }}>
            <Logo />

            <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-full px-4 py-2 text-[0.92rem] font-medium text-ink-2 transition-colors duration-200 hover:bg-cream hover:text-ink"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="hidden items-center gap-2.5 md:flex">
              {user ? (
                <Link
                  href="/library"
                  className="flex items-center gap-2 rounded-full border border-line bg-paper py-1.5 pl-1.5 pr-4 text-sm font-semibold transition-colors hover:border-line-2"
                >
                  <span className="grid size-7 place-items-center rounded-full bg-ink text-[0.72rem] font-bold text-paper">
                    {user.name.slice(0, 1).toUpperCase()}
                  </span>
                  {user.name.split(" ")[0]}
                </Link>
              ) : (
                <Link
                  href="/sign-in"
                  className="rounded-full px-4 py-2 text-[0.92rem] font-semibold text-ink-2 transition-colors hover:text-ink"
                >
                  Sign in
                </Link>
              )}
              <Link href="/editor" className="btn btn-primary btn-sm">
                <Sparkles className="size-4" aria-hidden="true" />
                Open editor
              </Link>
            </div>

            {/* zero-JS mobile menu */}
            <details className="group relative md:hidden">
              <summary
                className="grid size-10 cursor-pointer list-none place-items-center rounded-full border border-line bg-paper text-ink [&::-webkit-details-marker]:hidden"
                aria-label="Menu"
              >
                <Menu className="size-5" aria-hidden="true" />
              </summary>
              <div className="absolute right-0 top-12 w-60 rounded-2xl border border-line bg-card p-2 shadow-lg">
                {NAV.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block rounded-xl px-4 py-3 text-[0.95rem] font-semibold hover:bg-cream"
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="my-2 h-px bg-line" />
                {user ? (
                  <div className="px-4 py-2 text-sm text-ink-2">
                    Signed in as <span className="font-semibold text-ink">{user.name}</span>
                  </div>
                ) : (
                  <Link href="/sign-in" className="block rounded-xl px-4 py-3 text-[0.95rem] font-semibold hover:bg-cream">
                    Sign in
                  </Link>
                )}
                <Link href="/editor" className="btn btn-primary btn-sm mt-1 w-full">
                  Open editor — free
                </Link>
              </div>
            </details>
          </div>
        </div>
      </div>
    </header>
  );
}

/* ---------------------------------------------------------------- footer */

export function SiteFooter() {
  const compares = [
    ["Instasize", "/compare/instasize"],
    ["Canva", "/compare/canva"],
    ["Picsart", "/compare/picsart"],
    ["Photoroom", "/compare/photoroom"],
    ["VSCO", "/compare/vsco"],
  ] as const;

  return (
    <footer className="mt-28 border-t border-line bg-cream/60 grain">
      <div className="wrap py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-[0.92rem] leading-relaxed text-ink-2">
              The free photo editor that fits every photo, everywhere. On-device AI,
              batch export, no watermark — your photos never leave your browser.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="chip chip-success">No watermark</span>
              <span className="chip chip-signal">Everything $0</span>
            </div>
          </div>

          <nav aria-label="Product">
            <p className="eyebrow mb-4">Product</p>
            <ul className="space-y-2.5 text-[0.93rem] font-medium">
              <li><Link className="text-ink-2 transition-colors hover:text-ink" href="/editor">Editor</Link></li>
              <li><Link className="text-ink-2 transition-colors hover:text-ink" href="/library">Library</Link></li>
              <li><Link className="text-ink-2 transition-colors hover:text-ink" href="/editor?tab=batch">Batch export</Link></li>
              <li><Link className="text-ink-2 transition-colors hover:text-ink" href="/#pricing">Pricing</Link></li>
            </ul>
          </nav>

          <nav aria-label="Compare">
            <p className="eyebrow mb-4">Framely vs</p>
            <ul className="space-y-2.5 text-[0.93rem] font-medium">
              {compares.map(([name, href]) => (
                <li key={href}>
                  <Link className="group inline-flex items-center gap-1 text-ink-2 transition-colors hover:text-ink" href={href}>
                    {name}
                    <ArrowUpRight className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                  </Link>
                </li>
              ))}
              <li><Link className="font-semibold text-signal-deep" href="/compare">All comparisons</Link></li>
            </ul>
          </nav>

          <nav aria-label="Learn">
            <p className="eyebrow mb-4">Learn</p>
            <ul className="space-y-2.5 text-[0.93rem] font-medium">
              <li><Link className="text-ink-2 transition-colors hover:text-ink" href="/#how">How it works</Link></li>
              <li><Link className="text-ink-2 transition-colors hover:text-ink" href="/#features">What&apos;s free</Link></li>
              <li><Link className="text-ink-2 transition-colors hover:text-ink" href="/#faq">FAQ</Link></li>
              <li><Link className="text-ink-2 transition-colors hover:text-ink" href="/sign-up">Create account</Link></li>
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-[0.8rem] text-ink-3 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Framely. Made for creators who ship daily.</p>
          <p>
            Independent project. Not affiliated with Instasize, Instagram, TikTok, Canva, or any
            compared product. Trademarks belong to their owners.
          </p>
        </div>
      </div>
    </footer>
  );
}
