import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // `next dev` refuses its own scripts and HMR socket to any host but localhost, so a dev
  // server shared through a tunnel never hydrates (no gallery, lightbox, call sheet, map or 3D).
  // Allow the tunnel hosts we use for client previews. Prefer sharing `npm run build && npm start`.
  // Other tunnels: ALLOWED_DEV_ORIGINS="my-tunnel.example.com,*.trycloudflare.com" npm run dev
  allowedDevOrigins: [
    "*.ngrok-free.dev",
    "*.ngrok-free.app",
    "*.ngrok.app",
    "*.ngrok.io",
    ...(process.env.ALLOWED_DEV_ORIGINS?.split(",").map((h) => h.trim()).filter(Boolean) ?? []),
  ],
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [70, 75, 80],
    // Default steps plus 1440: a phone held upright needs the hero photo about
    // 1,350 device pixels wide (70% of the screen height × 4/3 × DPR), and
    // without this step it was served the 1920 file.
    deviceSizes: [640, 750, 828, 1080, 1200, 1440, 1920, 2048, 3840],
  },
  async headers() {
    return [
      {
        // 3D model, lightmaps, sprites and the Draco decoder: large, rarely changed.
        source: "/:dir(models|draco)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
