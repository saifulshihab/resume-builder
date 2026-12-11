import type { NextConfig } from "next";

/**
 * Security headers for every response. A Content-Security-Policy is not set:
 * Next.js inlines scripts, so a strict policy needs per-request nonces, which
 * would make every page dynamic.
 */
const securityHeaders = [
  // Don't let browsers guess content types.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Send only the origin to other sites, never the full URL.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Refuse to be embedded in frames on other sites (clickjacking).
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // The app needs none of these browser features.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  // HTTPS only, for two years. Browsers ignore this header on plain HTTP.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  // Don't advertise the framework in an X-Powered-By header.
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
