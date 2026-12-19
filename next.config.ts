import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  output: "standalone",
  // Disable Next.js server-side image optimizer so <Image> works on Cloudflare Workers
  // without requiring an IMAGES binding.
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
