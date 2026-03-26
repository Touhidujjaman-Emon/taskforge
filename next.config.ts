import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */

  //Experimental server actions need no config in Next 15+ but keep for clarity

  experimental: {
    typedRoutes: true, //Catch bad hrefs at build time
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      }, // Google avatars
      {
        protocol: "https",
        hostname: "utfs.io",
      }, // UploadThing CDN
    ],
  },
  // WHY: Security headers — protect against XSS, clickjacking, MIME sniffing
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
