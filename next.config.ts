import type { NextConfig } from "next";
const backend = new URL(process.env.BACKEND_URL ?? "http://127.0.0.1:8080");
if (
  !["http:", "https:"].includes(backend.protocol) ||
  backend.username ||
  backend.password ||
  backend.search ||
  backend.hash ||
  backend.pathname !== "/"
) {
  throw new Error(
    "BACKEND_URL must be an HTTP(S) origin without credentials, path, query or fragment.",
  );
}
const config: NextConfig = {
  poweredByHeader: false,
  logging: { incomingRequests: false },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: backend.origin + "/api/:path*",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "no-referrer" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          ...(process.env.NODE_ENV === "production"
            ? [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]
            : []),
        ],
      },
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      },
    ];
  },
};
export default config;
