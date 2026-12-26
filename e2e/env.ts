/**
 * Addresses used only by these tests. Every app is built against the mock API,
 * so the tests never depend on the backend.
 */
const port = (name: string, fallback: number) => Number(process.env[name] ?? fallback);

export const PORTS = {
  api: port('E2E_API_PORT', 4010),
  tenant: 3001,
  landlord: 5173,
  admin: 5174,
};

const at = (value: number) => `http://localhost:${value}`;

export const URLS = {
  api: at(PORTS.api),
  tenant: at(PORTS.tenant),
  landlord: at(PORTS.landlord),
  admin: at(PORTS.admin),
};

export const APP_ENV = {
  NEXT_PUBLIC_SITE_URL: URLS.tenant,
  NEXT_PUBLIC_API_URL: URLS.api,
  NEXT_PUBLIC_LANDLORD_URL: URLS.landlord,
  API_INTERNAL_URL: URLS.api,
  IMAGE_ORIGINS: URLS.api,
  REVALIDATE_SECRET: 'e2e-placeholder-not-a-secret',
  TENANT_SERVER_SECRET: 'e2e-placeholder-not-a-secret',
  VITE_API_URL: URLS.api,
  VITE_SITE_URL: URLS.tenant,
  VITE_IMAGE_ORIGINS: URLS.api,
  VITE_IDLE_MINUTES: '15',
};
