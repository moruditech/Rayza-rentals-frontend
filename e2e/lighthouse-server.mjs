/** Starts the mock API and a production build of the tenant site for Lighthouse. */
import { spawn, spawnSync } from 'node:child_process';

const api = process.env.E2E_API_PORT ?? '4010';
const at = (port) => `http://localhost:${port}`;
const env = {
  ...process.env,
  NEXT_PUBLIC_SITE_URL: at(3001),
  NEXT_PUBLIC_API_URL: at(api),
  NEXT_PUBLIC_LANDLORD_URL: at(5173),
  API_INTERNAL_URL: at(api),
  IMAGE_ORIGINS: at(api),
  REVALIDATE_SECRET: 'e2e-placeholder-not-a-secret',
  TENANT_SERVER_SECRET: 'e2e-placeholder-not-a-secret',
};
const npm = (...args) => ['npm', args, { cwd: '..', env, stdio: 'inherit' }];

spawn('node', ['mock-api.mjs'], { env, stdio: 'inherit' });
if (spawnSync(...npm('run', 'build', '-w', '@rayza/tenant')).status !== 0) process.exit(1);
spawn(...npm('run', 'start', '-w', '@rayza/tenant', '--', '--port', '3001'));
