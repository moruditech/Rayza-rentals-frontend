import { parseEnv } from '@rayza/config/env';
import { publicEnvSpec, serverEnvSpec } from '../../env.spec.mjs';

// Next.js only inlines NEXT_PUBLIC_ values that are written out in full.
export const publicEnv = parseEnv('tenant', publicEnvSpec, {
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_LANDLORD_URL: process.env.NEXT_PUBLIC_LANDLORD_URL,
});

/** Call from server code only. */
export function getServerEnv() {
  return parseEnv('tenant', serverEnvSpec, process.env);
}
