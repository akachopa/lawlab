import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@lawlab/config",
    "@lawlab/auth",
    "@lawlab/ai",
    "@lawlab/legal-engine",
    "@lawlab/search",
    "@lawlab/database",
  ],
  experimental: {
    serverActions: {
      bodySizeLimit: "8mb",
    },
  },
};

export default nextConfig;
