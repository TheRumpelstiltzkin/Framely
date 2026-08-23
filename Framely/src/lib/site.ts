/* Canonical site URL — resolves automatically on Vercel, override anywhere
   with NEXT_PUBLIC_SITE_URL. Used for metadata, sitemap, robots, JSON-LD. */

const fromVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : undefined;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? fromVercel ?? "https://framely.app";
