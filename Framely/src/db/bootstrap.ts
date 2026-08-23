/* ============================================================
   One-step deployment: self-initializing database.
   Runs once per server process at boot (see instrumentation.ts).
   Creates tables if missing, waits for the DB to accept
   connections, and seeds the demo account when requested.
   Idempotent and race-tolerant — safe for concurrent boots.
   ============================================================ */

import { randomBytes, scrypt as _scrypt } from "node:crypto";
import { promisify } from "node:util";
import { pool } from "@/db";

const scrypt = promisify(_scrypt);

const DDL = [
  `CREATE TABLE IF NOT EXISTS users (
    id text PRIMARY KEY,
    email text NOT NULL UNIQUE,
    name text NOT NULL,
    password_hash text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id text PRIMARY KEY,
    token_hash text NOT NULL UNIQUE,
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS edits (
    id text PRIMARY KEY,
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name text NOT NULL,
    settings jsonb NOT NULL,
    width integer NOT NULL DEFAULT 1080,
    height integer NOT NULL DEFAULT 1080,
    source text NOT NULL,
    thumb text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id)`,
  `CREATE INDEX IF NOT EXISTS edits_user_idx ON edits(user_id)`,
];

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scrypt(password, salt, 64)) as unknown as Buffer;
  return `${salt}:${buf.toString("hex")}`;
}

const DEMO_EDITS = [
  {
    name: "Coastal story set", source: "/samples/travel.jpg", width: 1080, height: 1920,
    settings: {
      presetId: "story", customW: 1200, customH: 1200, fit: "contain", borderPct: 0.08,
      zoom: 1, offsetX: 0, offsetY: 0, rounded: 0.03, filterId: "golden",
      adj: { exposure: 4, contrast: 6, saturation: 8, warmth: 8, fade: 0 }, sharpen: 12,
      bg: { mode: "blur", colorId: "pure", gradientId: "sunset", blurAmt: 44 }, aiCutout: false,
    },
  },
  {
    name: "Portrait, golden hour", source: "/samples/portrait.jpg", width: 1080, height: 1350,
    settings: {
      presetId: "ig-portrait", customW: 1200, customH: 1200, fit: "contain", borderPct: 0.1,
      zoom: 1.05, offsetX: 0, offsetY: -0.1, rounded: 0.02, filterId: "lumen",
      adj: { exposure: 3, contrast: 4, saturation: 6, warmth: 5, fade: 4 }, sharpen: 8,
      bg: { mode: "blur", colorId: "pure", gradientId: "peach", blurAmt: 52 }, aiCutout: false,
    },
  },
  {
    name: "Café square post", source: "/samples/food.jpg", width: 1080, height: 1080,
    settings: {
      presetId: "ig-square", customW: 1200, customH: 1200, fit: "contain", borderPct: 0.12,
      zoom: 1, offsetX: 0, offsetY: 0, rounded: 0.04, filterId: "original",
      adj: { exposure: 2, contrast: 8, saturation: 10, warmth: 6, fade: 0 }, sharpen: 15,
      bg: { mode: "color", colorId: "pure", gradientId: "sunset", blurAmt: 44 }, aiCutout: false,
    },
  },
  {
    name: "Sneaker drop cutout", source: "/samples/product.jpg", width: 1080, height: 1080,
    settings: {
      presetId: "ig-square", customW: 1200, customH: 1200, fit: "contain", borderPct: 0.14,
      zoom: 1, offsetX: 0, offsetY: 0, rounded: 0, filterId: "velvia",
      adj: { exposure: 0, contrast: 8, saturation: 12, warmth: 0, fade: 0 }, sharpen: 18,
      bg: { mode: "gradient", colorId: "pure", gradientId: "sunset", blurAmt: 44 }, aiCutout: false,
    },
  },
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function isBenignDuplicate(err: unknown): boolean {
  const code = (err as { code?: string })?.code;
  // duplicate_table / duplicate_object from a concurrent boot racing us — fine
  return code === "42P07" || code === "42710";
}

async function bootstrap(): Promise<void> {
  // wait for Postgres to accept connections (covers compose/k8s cold starts)
  let lastErr: unknown = null;
  let ready = false;
  for (let attempt = 0; attempt < 20 && !ready; attempt++) {
    try {
      for (const stmt of DDL) {
        try {
          await pool.query(stmt);
        } catch (err) {
          if (!isBenignDuplicate(err)) throw err;
        }
      }
      ready = true;
    } catch (err) {
      lastErr = err;
      await sleep(1500);
    }
  }
  if (!ready) throw lastErr ?? new Error("database unreachable");

  if (process.env.SEED_DEMO === "false") {
    console.log("[framely] database tables ready (demo seeding disabled)");
    return;
  }
  const { rows } = await pool.query<{ c: number }>(
    `SELECT COUNT(*)::int AS c FROM users`
  );
  if (rows[0].c > 0) {
    console.log("[framely] database ready");
    return;
  }

  const userId = `user_${randomBytes(12).toString("hex")}`;
  await pool.query(
    `INSERT INTO users (id, email, name, password_hash) VALUES ($1, $2, $3, $4)
     ON CONFLICT (email) DO NOTHING`,
    [userId, "demo@framely.app", "Demo Creator", await hashPassword("demo1234")]
  );
  for (const e of DEMO_EDITS) {
    await pool.query(
      `INSERT INTO edits (id, user_id, name, settings, width, height, source, thumb)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [`edit_${randomBytes(12).toString("hex")}`, userId, e.name, JSON.stringify(e.settings), e.width, e.height, e.source, e.source]
    );
  }
  console.log("[framely] database ready + demo account seeded (demo@framely.app / demo1234)");
}

const globalKey = "__framelyBootstrap";

/** Fire-and-forget safe: shared single promise per process, never rejects out. */
export function ensureDatabase(): Promise<void> {
  const g = globalThis as typeof globalThis & Record<string, Promise<void> | undefined>;
  let task = g[globalKey];
  if (!task) {
    task = bootstrap().catch((err) => {
      console.error(
        "[framely] database bootstrap skipped:",
        err instanceof Error ? err.message : err
      );
    });
    g[globalKey] = task;
  }
  return task;
}
