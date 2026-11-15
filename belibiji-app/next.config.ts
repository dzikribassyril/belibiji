import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "shostgmkrgwxbiqnnqhv.supabase.co",
      },
      {
        protocol: "https",
        hostname: "hplvjolfjlbucbwqpixy.supabase.co",
      },
      {
        protocol: "https",
        hostname: "cdn.example.com",
      },
    ],
  },
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
