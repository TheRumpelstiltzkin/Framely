/**
 * Next.js instrumentation hook — runs once when the server process boots,
 * before it starts serving requests. Self-initializes the database so a
 * fresh deployment needs nothing but a DATABASE_URL.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { ensureDatabase } = await import("@/db/bootstrap");
    await ensureDatabase();
  }
}
