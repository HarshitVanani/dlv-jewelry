import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // product photos uploaded in the admin panel live in Vercel Blob
    remotePatterns: [{ protocol: 'https', hostname: '*.public.blob.vercel-storage.com', pathname: '/**' }],
    qualities: [75],
  },
};

export default nextConfig;
