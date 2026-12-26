export function dashboardPolicy(env: { VITE_API_URL: string; VITE_IMAGE_ORIGINS: string }): string;

export function tenantPolicy(options: {
  apiUrl: string;
  imageOrigins: string;
  dev?: boolean;
}): string;

export const COMMON_HEADERS: Record<string, string>;
export const DASHBOARD_HEADERS: Record<'landlord' | 'admin', Record<string, string>>;

export function cspPlugin(env: { VITE_API_URL: string; VITE_IMAGE_ORIGINS: string }): {
  name: string;
  apply: 'build';
  transformIndexHtml: () => {
    tag: string;
    attrs: Record<string, string>;
    injectTo: 'head-prepend';
  }[];
};
