import { fileURLToPath } from 'node:url';
import { parseEnv } from '@rayza/config/env';
import { cspPlugin } from '@rayza/config/security';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { envSpec } from './env.spec.mjs';

export default defineConfig(({ mode }) => {
  const root = fileURLToPath(new URL('.', import.meta.url));
  // Stops the dev server and the build early when a variable is missing.
  const env = parseEnv('landlord', envSpec, loadEnv(mode, root, 'VITE_'));

  return {
    plugins: [react(), cspPlugin(env)],
    // Nothing is inlined as a data: address, which the policy would block.
    build: { assetsInlineLimit: 0 },
    server: { port: 5173, strictPort: true },
    preview: { port: 5173, strictPort: true },
  };
});
