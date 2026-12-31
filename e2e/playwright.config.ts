import { defineConfig, devices } from '@playwright/test';
import { APP_ENV, PORTS, URLS } from './env';

const app = (name: 'tenant' | 'landlord' | 'admin', serve: 'start' | 'preview') => ({
  command: `npm run build -w @rayza/${name} && npm run ${serve} -w @rayza/${name} -- --port ${String(PORTS[name])}`,
  cwd: '..',
  url: URLS[name],
  env: APP_ENV,
  timeout: 240_000,
  stdout: 'pipe' as const,
  reuseExistingServer: false,
});

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.e2e.ts',
  // The mock API keeps one set of data, so journeys run one at a time.
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { trace: 'retain-on-failure' },
  projects: [
    { name: 'android', use: { ...devices['Pixel 7'] } },
    { name: 'desktop-chrome', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'iphone-safari', use: { ...devices['iPhone 13'] } },
    { name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge' } },
  ],
  webServer: [
    {
      command: 'node mock-api.mjs',
      url: `${URLS.api}/api/locations`,
      env: { E2E_API_PORT: String(PORTS.api) },
      reuseExistingServer: false,
    },
    app('tenant', 'start'),
    app('landlord', 'preview'),
    app('admin', 'preview'),
  ],
});
