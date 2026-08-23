# Framely

**The free photo editor that fits every photo, everywhere.**
Platform-perfect resizing with signature blur backdrops, filters, on-device AI background removal, and batch ZIP export — no watermark, no credits, no uploads to a server.

Built as an honest, elevated answer to Instasize-style tools: the same core promise, kept — with the features reviews keep asking for (batch mode, un-metered AI cutouts, clean full-quality exports) offered completely free.

---

## Deploy in one step

The app **self-initializes its database on boot** — tables are created and a demo account is seeded automatically on first start. No manual migrations, no seed scripts, no SSH. Pick one:

### Option A — Docker (everything, one command)

```bash
docker compose up --build
```

That's it → **http://localhost:3000**. The compose stack brings up PostgreSQL + the app; the app waits for the database, creates its schema, and seeds `demo@framely.app / demo1234`. Works identically on a VPS, Railway, Fly.io, or your laptop.

Already have Postgres? Just the app:

```bash
docker build -t framely .
docker run -p 3000:3000 -e DATABASE_URL="postgresql://user:pass@host:5432/db" framely
```

### Option B — Vercel (dashboard, ~2 minutes)

**1. Push this repo to GitHub** (see above), then deploy straight from Vercel's import page:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FYOUR-USERNAME%2Fframely&project-name=framely&repository-name=framely&env=DATABASE_URL&envDescription=PostgreSQL%20connection%20string%20from%20Neon%2C%20Supabase%2C%20or%20Railway.%20You%20can%20also%20attach%20Vercel%20Postgres%20later%20%E2%80%94%20its%20auto-injected%20POSTGRES_URL%20is%20read%20automatically.)

> Replace `YOUR-USERNAME/framely` in the button's `repository-url` (edit the link) after pushing, or just use **Vercel → Add New → Project → Import** and pick the repo.

**2. Give it a database — either way:**

- **Fastest:** in your new project, go to **Storage → Create Database → Postgres (Neon)** and accept defaults. Vercel injects `POSTGRES_URL` into every deployment — the app reads it automatically, no env var to paste.
- **Or bring your own:** in the import screen (or **Settings → Environment Variables**), add `DATABASE_URL` pointing at Neon / Supabase / Railway. Append `sslmode=require` when the provider asks for SSL.

**3. Deploy.** The first production boot creates the tables and seeds the demo account by itself — there is no migration step, nothing to run, nothing in CI. Open the URL, sign in with `demo@framely.app / demo1234` to see the seeded library (or `SEED_DEMO=false` before going public).

**CLI alternative** (from your machine):

```bash
npm i -g vercel
vercel login
vercel                      # preview deploy; link or create the project
vercel env add DATABASE_URL # paste your Postgres URL (or attach Storage in the dashboard)
vercel --prod               # production deploy
```

### Deployment knobs

| Variable | Default | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | — | PostgreSQL connection string (or `POSTGRES_URL`) |
| `SEED_DEMO` | `true` | Set to `false` to skip the demo account on first boot |
| `PORT` | `3000` | Server port (Docker runner) |

---

## Features

- **Platform-perfect sizing** — Instagram (square/portrait/landscape/story), TikTok, YouTube, X, Pinterest, Facebook, LinkedIn, custom pixels up to 8000×8000, or keep original.
- **Signature backdrops** — the classic blur-fill (made from your own photo), solid colors, gradients, or clean transparency.
- **10 live-rendered filters + manual tuning** — exposure, contrast, saturation, warmth, fade, and real convolution sharpen.
- **Smart Enhance** — one-tap auto-correction driven by real histogram analysis (percentile stretch + gray-world balance), computed in the browser.
- **AI background removal, on-device** — a real neural network ([`@imgly/background-removal-js`](https://img.ly)) loaded from CDN and executed in the user's browser. No upload, no account, no credits.
- **Batch export** — one edit applied to up to 24 photos, rendered at full resolution, downloaded as a single ZIP.
- **Never a watermark** — PNG/JPG at your chosen quality, exact pixel dimensions.
- **Accounts & library** — email/password auth (scrypt + session cookies), save edits, reopen them anywhere. Editing works fully as a guest; accounts only add persistence.
- **SEO comparison pages** — `/compare` hub plus honest, structured-data-rich pages vs Instasize, Canva, Picsart, Photoroom, VSCO, Snapseed, Fotor, and Adobe Express.

Everything runs client-side where possible: the canvas engine, filters, histogram analysis, batch rendering, and the AI cutout all execute on the user's device.

## Tech stack

- **Next.js 16 (App Router, standalone output)** + React 19 + TypeScript
- **Tailwind CSS v4** with a custom token-driven design system ("Sunlit Signal": warm paper, ink, one signal red)
- **PostgreSQL + Drizzle ORM** for users, sessions, and saved edits — schema auto-provisioned on boot via `src/instrumentation.ts`
- **JSZip** for batch ZIP export; **`@imgly/background-removal-js`** (CDN, dynamic import) for on-device ML
- **next/font** — Bricolage Grotesque, Instrument Sans, JetBrains Mono

## Local development

```bash
npm install
cp .env.example .env          # point DATABASE_URL at any Postgres
npm run dev                   # http://localhost:3000 — tables + demo seed auto-create
```

The database is still auto-initialized in dev, so there's nothing else to run. When you *change* the schema during development, apply it with `npx drizzle-kit push` (config: `drizzle.config.json`). `node scripts/seed.mjs` remains available if you want to re-seed manually.

### Useful scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | dev server |
| `npm run build` / `npm run start` | production build / serve |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npx drizzle-kit push` | apply schema edits during development |
| `node scripts/seed.mjs` | manually re-create the demo account + edits |

## Project structure

```
src/
  app/
    page.tsx                 # landing (hero runs the real render engine live)
    editor/                  # the editor (guest-friendly)
    library/                 # saved edits (auth)
    sign-in/ sign-up/        # auth screens
    compare/                 # SEO hub + [slug] per competitor
    api/                     # auth + edits routes, health check
    sitemap.ts robots.ts     # SEO plumbing
  components/
    chrome.tsx               # logo / nav / footer
    landing.tsx hero-demo.tsx
    editor/                  # editor app + tab panels
    compare-blocks.tsx       # designed comparison matrix, verdict, FAQ
  lib/
    auth.ts                  # scrypt hashing + session cookies
    image/engine.ts          # canvas render pipeline, auto-enhance, ZIP
    image/presets.ts         # platforms, filters, backdrops, settings model
    compare-data.ts          # honestly-researched competitor data
  db/
    index.ts                 # pool (DATABASE_URL / POSTGRES_URL)
    bootstrap.ts             # self-initializing schema + demo seed
  instrumentation.ts         # runs bootstrap once at server boot
scripts/seed.mjs             # optional manual reseed
Dockerfile docker-compose.yml .dockerignore   # one-step deploy
```

## Post-deploy checklist

1. **Domain (optional)** — canonical URLs in metadata, sitemap, robots, and JSON-LD resolve automatically on Vercel (via `VERCEL_PROJECT_PRODUCTION_URL`). On any other host, or for a custom domain, set `NEXT_PUBLIC_SITE_URL=https://your-domain.com` — one variable, everything updates.
2. **Cookies** — sessions are `Secure` automatically in production; serve the app over HTTPS.
3. **Demo account** — deployed publicly? Either change the demo password or deploy with `SEED_DEMO=false`.

## Notes

- **Privacy by architecture**: editing, AI, and export happen in the browser; uploaded photos never leave the device. Only saved-library sources/thumbnails (user-initiated) touch the database.
- **Comparisons are honest on purpose**: competitor pricing/features come from their live pricing pages and public reviews, phrased with sources. `/compare` pages exist to inform, not to trash-talk.
- Framely is an independent project, not affiliated with Instasize, Instagram, TikTok, Canva, or any compared product. Trademarks belong to their owners.

## License

MIT — see [LICENSE](./LICENSE).
