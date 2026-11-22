import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Workspace packages ship TypeScript source; Next must transpile them.
  transpilePackages: [
    'tamagui',
    '@tamagui/core',
    '@tamagui/web',
    '@ghost/ui',
    '@ghost/api',
    '@ghost/contracts',
    '@ghost/core',
  ],
};

export default nextConfig;
