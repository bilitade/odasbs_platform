import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Only for the Docker image; Vercel does its own packaging.
  output: process.env.DOCKER_BUILD ? "standalone" : undefined,
  async redirects() {
    return [{ source: "/jobs", destination: "/opportunities", permanent: true }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
