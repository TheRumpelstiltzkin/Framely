/* Seeds the demo account + sample edits. Run: node scripts/seed.mjs */
import { scrypt, randomBytes } from "node:crypto";
import { promisify } from "node:util";
import pg from "pg";

const scryptAsync = promisify(scrypt);
const url = process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/app_db";
const pool = new pg.Pool({ connectionString: url });

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const buf = await scryptAsync(password, salt, 64);
  return `${salt}:${buf.toString("hex")}`;
}

const demoEdits = [
  {
    name: "Coastal story set",
    source: "/samples/travel.jpg",
    width: 1080,
    height: 1920,
    settings: {
      presetId: "story", customW: 1200, customH: 1200, fit: "contain", borderPct: 0.08,
      zoom: 1, offsetX: 0, offsetY: 0, rounded: 0.03, filterId: "golden",
      adj: { exposure: 4, contrast: 6, saturation: 8, warmth: 8, fade: 0 }, sharpen: 12,
      bg: { mode: "blur", colorId: "pure", gradientId: "sunset", blurAmt: 44 }, aiCutout: false,
    },
  },
  {
    name: "Portrait, golden hour",
    source: "/samples/portrait.jpg",
    width: 1080,
    height: 1350,
    settings: {
      presetId: "ig-portrait", customW: 1200, customH: 1200, fit: "contain", borderPct: 0.1,
      zoom: 1.05, offsetX: 0, offsetY: -0.1, rounded: 0.02, filterId: "lumen",
      adj: { exposure: 3, contrast: 4, saturation: 6, warmth: 5, fade: 4 }, sharpen: 8,
      bg: { mode: "blur", colorId: "pure", gradientId: "peach", blurAmt: 52 }, aiCutout: false,
    },
  },
  {
    name: "Café square post",
    source: "/samples/food.jpg",
    width: 1080,
    height: 1080,
    settings: {
      presetId: "ig-square", customW: 1200, customH: 1200, fit: "contain", borderPct: 0.12,
      zoom: 1, offsetX: 0, offsetY: 0, rounded: 0.04, filterId: "original",
      adj: { exposure: 2, contrast: 8, saturation: 10, warmth: 6, fade: 0 }, sharpen: 15,
      bg: { mode: "color", colorId: "pure", gradientId: "sunset", blurAmt: 44 }, aiCutout: false,
    },
  },
  {
    name: "Sneaker drop cutout",
    source: "/samples/product.jpg",
    width: 1080,
    height: 1080,
    settings: {
      presetId: "ig-square", customW: 1200, customH: 1200, fit: "contain", borderPct: 0.14,
      zoom: 1, offsetX: 0, offsetY: 0, rounded: 0, filterId: "velvia",
      adj: { exposure: 0, contrast: 8, saturation: 12, warmth: 0, fade: 0 }, sharpen: 18,
      bg: { mode: "gradient", colorId: "pure", gradientId: "sunset", blurAmt: 44 }, aiCutout: false,
    },
  },
];

async function main() {
  const email = "demo@framely.app";
  const client = await pool.connect();
  try {
    const existing = await client.query("SELECT id FROM users WHERE email = $1", [email]);
    let userId = existing.rows[0]?.id;
    if (!userId) {
      userId = `user_${randomBytes(12).toString("hex")}`;
      await client.query(
        "INSERT INTO users (id, email, name, password_hash) VALUES ($1, $2, $3, $4)",
        [userId, email, "Demo Creator", await hashPassword("demo1234")]
      );
      console.log("created demo user");
    } else {
      await client.query("DELETE FROM edits WHERE user_id = $1", [userId]);
      console.log("refreshed demo edits");
    }
    for (const e of demoEdits) {
      await client.query(
        "INSERT INTO edits (id, user_id, name, settings, width, height, source, thumb) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
        [`edit_${randomBytes(12).toString("hex")}`, userId, e.name, JSON.stringify(e.settings), e.width, e.height, e.source, e.source]
      );
    }
    console.log(`seeded ${demoEdits.length} edits for ${email}`);
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
