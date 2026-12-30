import type { NextConfig } from "next";

const config: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 88] },
  turbopack: { root: __dirname },
};

export default config;
