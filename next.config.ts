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
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: `
    default-src 'self';
    script-src 'self' 'unsafe-inline' 'unsafe-eval';
    style-src 'self' 'unsafe-inline';
    img-src 'self' https://lh3.googleusercontent.com https://utfs.io data:;
    font-src 'self';
    connect-src 'self';
    frame-ancestors 'none';
  `.replace(/\n/g, ""),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
