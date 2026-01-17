import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Prevent Next.js from inferring a higher workspace root when multiple lockfiles exist.
    root: __dirname,
  },
};

export default nextConfig;
