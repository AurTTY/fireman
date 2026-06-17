import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [],
    unoptimized: true,
  },
  serverExternalPackages: ['mongoose', 'bcryptjs', 'sharp'],
};

export default nextConfig;
