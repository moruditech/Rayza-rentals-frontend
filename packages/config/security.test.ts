import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DASHBOARD_HEADERS, dashboardPolicy, tenantPolicy } from './security.mjs';

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

describe('dashboardPolicy', () => {
  const policy = dashboardPolicy({
    VITE_API_URL: 'https://api.example.test',
    VITE_IMAGE_ORIGINS: 'https://a.example.test,https://b.example.test',
  });

  it('allows no inline script or style', () => {
    expect(policy).toContain("script-src 'self';");
    expect(policy).not.toContain('unsafe');
  });

  it('allows the API and the photo hosts from the environment', () => {
    expect(policy).toContain("connect-src 'self' https://api.example.test");
    expect(policy).toContain("img-src 'self' blob: https://a.example.test https://b.example.test");
  });
});

describe('tenantPolicy', () => {
  it('allows eval only while developing', () => {
    const options = { apiUrl: 'https://api.example.test', imageOrigins: 'https://i.example.test' };
    expect(tenantPolicy(options)).not.toContain('unsafe-eval');
    expect(tenantPolicy({ ...options, dev: true })).toContain('unsafe-eval');
  });
});

describe('the no-JavaScript style', () => {
  it('is allowed by its hash, so the two change together', () => {
    const layout = read('apps/tenant/src/app/layout.tsx');
    const style = /<style>\{'([^']+)'\}<\/style>/.exec(layout)?.[1] ?? '';
    const hash = createHash('sha256').update(style).digest('base64');
    const options = { apiUrl: 'https://api.example.test', imageOrigins: 'https://i.example.test' };
    expect(tenantPolicy(options)).toContain(`'sha256-${hash}'`);
  });
});

describe('host configuration', () => {
  it('sends every dashboard header on Render and on Vercel', () => {
    const render = read('render.yaml');
    for (const app of ['landlord', 'admin'] as const) {
      const vercel = JSON.parse(read(`apps/${app}/vercel.json`)) as {
        headers: { headers: { key: string; value: string }[] }[];
      };
      const sent = Object.fromEntries(
        (vercel.headers[0]?.headers ?? []).map(({ key, value }) => [key, value]),
      );
      expect(sent).toEqual(DASHBOARD_HEADERS[app]);
      for (const name of Object.keys(DASHBOARD_HEADERS[app])) {
        expect(render).toContain(`name: ${name}`);
      }
    }
  });
});
