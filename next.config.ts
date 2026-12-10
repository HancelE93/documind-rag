import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['openloops', 'openloops-secret-guards', 'unpdf'],
};

export default nextConfig;
