import { parseEnv } from '@rayza/config/env';
import { COMMON_HEADERS, tenantPolicy } from '@rayza/config/security';
import type { NextConfig } from 'next';
import { publicEnvSpec, serverEnvSpec } from './env.spec.mjs';

// Stops dev, build and start early when a variable is missing.
const env = parseEnv('tenant', { ...publicEnvSpec, ...serverEnvSpec }, process.env);

const headers = {
  ...COMMON_HEADERS,
  'Content-Security-Policy': tenantPolicy({
    apiUrl: env.NEXT_PUBLIC_API_URL,
    imageOrigins: env.IMAGE_ORIGINS,
    dev: process.env.NODE_ENV === 'development',
  }),
};

const nextConfig: NextConfig = {
  transpilePackages: ['@rayza/api-client', '@rayza/content', '@rayza/ui', '@rayza/utils'],
  poweredByHeader: false,
  headers: async () => [
    {
      source: '/:path*',
      headers: Object.entries(headers).map(([key, value]) => ({ key, value })),
    },
  ],
};

export default nextConfig;
