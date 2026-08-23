import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone server bundle for the Docker deploy only — Vercel builds use
  // Vercel's own runtime, so this stays off unless DOCKER_BUILD is set.
  ...(process.env.DOCKER_BUILD === "1" ? { output: "standalone" as const } : {}),
};

export default nextConfig;
