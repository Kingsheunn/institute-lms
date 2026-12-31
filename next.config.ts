import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**", // Allow all for now, or restrict to specific domains like 'images.unsplash.com'
      },
    ],
  },
};

export default nextConfig;
