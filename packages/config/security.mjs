/**
 * Content Security Policy and security headers (architecture document, section 14).
 * Addresses come from each app's environment, never from this file.
 */

const list = (value) => value.split(',').filter(Boolean);
const policy = (directives) =>
  Object.entries(directives)
    .map(([name, values]) => [name, ...values].join(' '))
    .join('; ');

/** For the two dashboards: static files, so the policy is written into the page at build time. */
export function dashboardPolicy({ VITE_API_URL, VITE_IMAGE_ORIGINS }) {
  return policy({
    'default-src': ["'none'"],
    'script-src': ["'self'"],
    'style-src': ["'self'"],
    'font-src': ["'self'"],
    'img-src': ["'self'", 'blob:', ...list(VITE_IMAGE_ORIGINS)],
    'connect-src': ["'self'", VITE_API_URL],
    'manifest-src': ["'self'"],
    'base-uri': ["'none'"],
    'form-action': ["'self'"],
    'object-src': ["'none'"],
  });
}

/** The one style element: it hides buttons that need JavaScript (tenant layout). */
const NOSCRIPT_STYLE_HASH = "'sha256-C9JbZGvSUFb35gLlKSLgveRCvZdu04KjlVpSjOrodac='";

/**
 * For the tenant site. Next.js writes its own inline scripts into each page. Without a nonce,
 * which would stop pages being cached, the policy has to allow inline scripts.
 * The server-rendered price bars also need inline style attributes.
 */
export function tenantPolicy({ apiUrl, imageOrigins, dev = false }) {
  return policy({
    'default-src': ["'none'"],
    'script-src': ["'self'", "'unsafe-inline'", ...(dev ? ["'unsafe-eval'"] : [])],
    // Not both: a hash would cancel 'unsafe-inline', which developing needs.
    'style-src': ["'self'", dev ? "'unsafe-inline'" : NOSCRIPT_STYLE_HASH],
    'style-src-attr': ["'unsafe-inline'"],
    'font-src': ["'self'"],
    'img-src': ["'self'", ...list(imageOrigins)],
    'connect-src': ["'self'", apiUrl, ...(dev ? ['ws:'] : [])],
    'manifest-src': ["'self'"],
    'base-uri': ["'none'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
    'object-src': ["'none'"],
  });
}

/** Sent by every site. */
export const COMMON_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'X-Frame-Options': 'DENY',
};

/** A policy in the page cannot forbid framing, so the hosts send this as a header. */
const DASHBOARD = {
  ...COMMON_HEADERS,
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "frame-ancestors 'none'",
  'X-Robots-Tag': 'noindex, nofollow',
};

/** What render.yaml and vercel.json must list. A test keeps them in step. */
export const DASHBOARD_HEADERS = {
  landlord: DASHBOARD,
  admin: { ...DASHBOARD, 'Cache-Control': 'no-store' },
};

/** Vite plugin: adds the policy to the built page. The dev server is left alone. */
export function cspPlugin(env) {
  return {
    name: 'rayza-csp',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: dashboardPolicy(env) },
        injectTo: 'head-prepend',
      },
    ],
  };
}
