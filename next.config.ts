import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";

// Content Security Policy: only this site (plus product photos in Vercel Blob) may supply
// scripts, styles, images and connections. 'unsafe-inline' is needed for Next.js' inline
// bootstrap scripts without nonces; 'wasm-unsafe-eval' lets the MediaPipe try-on run its
// WebAssembly. Dev mode additionally needs 'unsafe-eval' for fast refresh.
const policy = (allowEval: boolean) => [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${dev || allowEval ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.public.blob.vercel-storage.com",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  "connect-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(dev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: policy(false) },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // the camera is only for the try-on on this site; nothing else is allowed
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // loaded by Node at run time instead of bundled (its zip reader has optional cloud-storage imports)
  serverExternalPackages: ['exceljs'],
  images: {
    // product photos uploaded in the admin panel live in Vercel Blob
    remotePatterns: [{ protocol: 'https', hostname: '*.public.blob.vercel-storage.com', pathname: '/**' }],
    qualities: [75],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // MediaPipe's face model (earring try-on) builds code at run time, so only the
      // try-on page also allows eval. Later rules override the same header above.
      { source: "/try-on", headers: [{ key: "Content-Security-Policy", value: policy(true) }] },
    ];
  },
};

export default nextConfig;
