import { parseEnv } from '@rayza/config/env';
import { envSpec } from '../../env.spec.mjs';

export const env = parseEnv('admin', envSpec, {
  VITE_API_URL: import.meta.env.VITE_API_URL,
  VITE_SITE_URL: import.meta.env.VITE_SITE_URL,
  VITE_IMAGE_ORIGINS: import.meta.env.VITE_IMAGE_ORIGINS,
  VITE_IDLE_MINUTES: import.meta.env.VITE_IDLE_MINUTES,
});
