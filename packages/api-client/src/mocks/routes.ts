import * as f from './fixtures';

/** One success reply for every operation in the specification. */
export const routes = [
  { method: 'GET', path: '/api/locations', status: 200, body: { items: [f.location] } },
  { method: 'GET', path: '/api/listings', status: 200, body: f.searchPage },
  { method: 'GET', path: '/api/listings/{slug}', status: 200, body: f.publicListing },
  { method: 'GET', path: '/api/saved-listings', status: 200, body: { items: [f.publicListing] } },
  { method: 'GET', path: '/api/sitemap', status: 200, body: f.sitemap },
  { method: 'POST', path: '/api/listings/{slug}/view', status: 204, body: null },
  {
    method: 'POST',
    path: '/api/listings/{slug}/contact',
    status: 200,
    body: { url: 'https://example.com/link' },
  },
  { method: 'POST', path: '/api/listings/{slug}/reports', status: 204, body: null },
  { method: 'POST', path: '/api/listings/{slug}/unavailable', status: 204, body: null },
  { method: 'GET', path: '/api/availability/{token}', status: 200, body: f.availability },
  { method: 'POST', path: '/api/availability/{token}', status: 204, body: null },
  { method: 'POST', path: '/api/contact-admin', status: 202, body: { received: true } },
  { method: 'POST', path: '/api/auth/register', status: 201, body: { status: 'ok' } },
  { method: 'POST', path: '/api/auth/verify-email', status: 200, body: { status: 'ok' } },
  { method: 'POST', path: '/api/auth/resend-verification', status: 202, body: { status: 'ok' } },
  { method: 'POST', path: '/api/auth/login', status: 200, body: f.account },
  { method: 'POST', path: '/api/auth/logout', status: 204, body: null },
  { method: 'POST', path: '/api/auth/forgot-password', status: 202, body: { status: 'ok' } },
  { method: 'POST', path: '/api/auth/reset-password', status: 200, body: { status: 'ok' } },
  { method: 'POST', path: '/api/auth/confirm-email', status: 200, body: { status: 'ok' } },
  { method: 'POST', path: '/api/me/email', status: 202, body: { status: 'ok' } },
  { method: 'POST', path: '/api/admin/auth/confirm-email', status: 200, body: { status: 'ok' } },
  { method: 'POST', path: '/api/admin/auth/forgot-password', status: 202, body: { status: 'ok' } },
  { method: 'POST', path: '/api/admin/auth/reset-password', status: 200, body: { status: 'ok' } },
  { method: 'PATCH', path: '/api/admin/me', status: 200, body: f.account },
  { method: 'POST', path: '/api/admin/me/password', status: 200, body: { status: 'ok' } },
  { method: 'POST', path: '/api/admin/me/email', status: 202, body: { status: 'ok' } },
  { method: 'POST', path: '/api/admin/landlords/{id}/send-reset', status: 204, body: null },
  { method: 'PATCH', path: '/api/admin/landlords/{id}', status: 204, body: null },
  { method: 'GET', path: '/api/me', status: 200, body: f.account },
  { method: 'PATCH', path: '/api/me', status: 200, body: f.account },
  { method: 'DELETE', path: '/api/me', status: 204, body: null },
  { method: 'POST', path: '/api/me/password', status: 200, body: { status: 'ok' } },
  { method: 'GET', path: '/api/me/properties', status: 200, body: { items: [f.property] } },
  { method: 'POST', path: '/api/me/properties', status: 201, body: f.property },
  { method: 'GET', path: '/api/me/properties/{id}', status: 200, body: f.property },
  {
    method: 'PATCH',
    path: '/api/me/properties/{id}',
    status: 200,
    body: { property: f.property, listingsReturnedToReview: 0 },
  },
  { method: 'GET', path: '/api/me/listings', status: 200, body: { items: [f.listing] } },
  { method: 'POST', path: '/api/me/listings', status: 201, body: f.listing },
  { method: 'GET', path: '/api/me/listings/{id}', status: 200, body: f.listing },
  { method: 'PATCH', path: '/api/me/listings/{id}', status: 200, body: f.listing },
  { method: 'DELETE', path: '/api/me/listings/{id}', status: 204, body: null },
  { method: 'POST', path: '/api/me/listings/{id}/photos', status: 201, body: f.listing },
  { method: 'PATCH', path: '/api/me/listings/{id}/photos', status: 200, body: f.listing },
  {
    method: 'DELETE',
    path: '/api/me/listings/{id}/photos/{photoId}',
    status: 200,
    body: f.listing,
  },
  { method: 'POST', path: '/api/me/listings/{id}/submit', status: 200, body: f.listing },
  { method: 'POST', path: '/api/me/listings/{id}/pause', status: 200, body: f.listing },
  { method: 'POST', path: '/api/me/listings/{id}/resume', status: 200, body: f.listing },
  { method: 'POST', path: '/api/me/listings/{id}/rented', status: 200, body: f.listing },
  { method: 'POST', path: '/api/me/listings/{id}/renew', status: 200, body: f.listing },
  { method: 'POST', path: '/api/me/listings/{id}/relist', status: 200, body: f.listing },
  { method: 'POST', path: '/api/listings/{slug}/waiting-list', status: 204, body: null },
  { method: 'GET', path: '/api/receipts/{code}', status: 200, body: f.receiptCheck },
  { method: 'POST', path: '/api/waiting-list/unsubscribe', status: 204, body: null },
  { method: 'POST', path: '/api/waiting-list/confirm', status: 204, body: null },
  { method: 'POST', path: '/api/area-alerts', status: 204, body: null },
  { method: 'POST', path: '/api/me/listings/{id}/copy', status: 201, body: f.listing },
  { method: 'POST', path: '/api/me/listings/{id}/coming-soon', status: 200, body: f.listing },
  {
    method: 'GET',
    path: '/api/me/waiting-list',
    status: 200,
    body: { items: [{ listingId: f.listing.id, count: 1 }] },
  },
  { method: 'GET', path: '/api/me/rent', status: 200, body: { items: [f.rentSummary] } },
  { method: 'GET', path: '/api/me/rent-overview', status: 200, body: f.rentOverview },
  {
    method: 'GET',
    path: '/api/me/rent/{listingId}',
    status: 200,
    body: { tenancies: [f.tenancy] },
  },
  {
    method: 'POST',
    path: '/api/me/rent/{listingId}',
    status: 201,
    body: { tenancies: [f.tenancy] },
  },
  {
    method: 'PATCH',
    path: '/api/me/rent/{listingId}/tenants/{tenantId}',
    status: 200,
    body: { tenancies: [f.tenancy] },
  },
  {
    method: 'DELETE',
    path: '/api/me/rent/{listingId}/tenants/{tenantId}',
    status: 204,
    body: null,
  },
  {
    method: 'POST',
    path: '/api/me/rent/{listingId}/tenants/{tenantId}/payments',
    status: 201,
    body: { tenancies: [f.tenancy] },
  },
  {
    method: 'PATCH',
    path: '/api/me/rent/{listingId}/tenants/{tenantId}/payments/{paymentId}',
    status: 200,
    body: { tenancies: [f.tenancy] },
  },
  {
    method: 'DELETE',
    path: '/api/me/rent/{listingId}/tenants/{tenantId}/payments/{paymentId}',
    status: 200,
    body: { tenancies: [f.tenancy] },
  },
  {
    method: 'POST',
    path: '/api/me/rent/{listingId}/tenants/{tenantId}/charges',
    status: 201,
    body: { tenancies: [f.tenancy] },
  },
  {
    method: 'DELETE',
    path: '/api/me/rent/{listingId}/tenants/{tenantId}/charges/{chargeId}',
    status: 200,
    body: { tenancies: [f.tenancy] },
  },
  {
    method: 'POST',
    path: '/api/me/rent/{listingId}/tenants/{tenantId}/deposit',
    status: 201,
    body: { tenancies: [f.tenancy] },
  },
  {
    method: 'DELETE',
    path: '/api/me/rent/{listingId}/tenants/{tenantId}/deposit/{entryId}',
    status: 200,
    body: { tenancies: [f.tenancy] },
  },
  { method: 'GET', path: '/api/me/stats', status: 200, body: f.listingStats },
  {
    method: 'GET',
    path: '/api/me/verifications',
    status: 200,
    body: { items: [f.verification], tier: 'registered' },
  },
  { method: 'POST', path: '/api/me/verifications', status: 201, body: f.verification },
  {
    method: 'POST',
    path: '/api/me/verifications/visit-request',
    status: 201,
    body: f.verification,
  },
  { method: 'POST', path: '/api/admin/auth/login', status: 200, body: { twoStep: false } },
  { method: 'POST', path: '/api/auth/accept-invite', status: 204, body: null },
  { method: 'POST', path: '/api/admin/auth/accept-invite', status: 204, body: null },
  { method: 'GET', path: '/api/admin/team', status: 200, body: { items: [f.staff] } },
  { method: 'POST', path: '/api/admin/team', status: 201, body: f.staff },
  { method: 'PATCH', path: '/api/admin/team/{id}', status: 200, body: f.staff },
  { method: 'POST', path: '/api/admin/team/{id}/invite', status: 204, body: null },
  { method: 'POST', path: '/api/admin/landlords', status: 201, body: { userId: 'u1' } },
  { method: 'POST', path: '/api/admin/landlords/{id}/invite', status: 204, body: null },
  { method: 'POST', path: '/api/admin/auth/login/code', status: 200, body: { status: 'ok' } },
  { method: 'POST', path: '/api/admin/auth/login/resend', status: 200, body: { status: 'sent' } },
  { method: 'POST', path: '/api/auth/login/code', status: 200, body: f.account },
  { method: 'POST', path: '/api/auth/login/resend', status: 200, body: { status: 'sent' } },
  ...['/api/me/two-step', '/api/admin/security/two-step'].flatMap(
    (base) =>
      [
        { method: 'POST', path: `${base}/start`, status: 200, body: { challenge: 'c'.repeat(43) } },
        { method: 'POST', path: `${base}/confirm`, status: 200, body: f.account },
        { method: 'POST', path: `${base}/resend`, status: 200, body: { status: 'sent' } },
        { method: 'POST', path: `${base}/disable`, status: 200, body: f.account },
      ] as const,
  ),
  { method: 'POST', path: '/api/admin/auth/logout', status: 204, body: null },
  { method: 'GET', path: '/api/admin/me', status: 200, body: f.account },
  { method: 'GET', path: '/api/admin/stats', status: 200, body: f.adminStats },
  { method: 'GET', path: '/api/admin/system/status', status: 200, body: f.systemStatus },
  { method: 'GET', path: '/api/admin/audit-logs', status: 200, body: f.auditPage },
  {
    method: 'GET',
    path: '/api/admin/listings/queue',
    status: 200,
    body: { items: [f.adminListing] },
  },
  { method: 'POST', path: '/api/admin/listings/{id}/decision', status: 204, body: null },
  {
    method: 'POST',
    path: '/api/admin/listings/{id}/lift-suspension',
    status: 204,
    body: null,
  },
  {
    method: 'POST',
    path: '/api/admin/data-export',
    status: 200,
    body: { exportedAt: '2026-01-15T08:00:00.000Z' },
  },
  { method: 'POST', path: '/api/admin/listings/{id}/number-confirmed', status: 204, body: null },
  { method: 'POST', path: '/api/admin/listings/{id}/visit', status: 204, body: null },
  {
    method: 'GET',
    path: '/api/admin/landlords/search',
    status: 200,
    body: { items: [f.adminLandlord] },
  },
  { method: 'GET', path: '/api/admin/landlords/{id}', status: 200, body: f.adminLandlord },
  {
    method: 'GET',
    path: '/api/admin/landlords/{id}/rooms',
    status: 200,
    body: { items: [f.adminRoom] },
  },
  { method: 'POST', path: '/api/admin/landlords/{id}/change-email', status: 204, body: null },
  { method: 'POST', path: '/api/admin/landlords/{id}/suspend', status: 204, body: null },
  { method: 'POST', path: '/api/admin/landlords/{id}/reinstate', status: 204, body: null },
  { method: 'POST', path: '/api/admin/landlords/{id}/delete', status: 204, body: null },
  {
    method: 'GET',
    path: '/api/admin/contact-requests',
    status: 200,
    body: { items: [f.contactRequest] },
  },
  { method: 'POST', path: '/api/admin/contact-requests/{id}/outcome', status: 204, body: null },
  {
    method: 'GET',
    path: '/api/admin/verifications',
    status: 200,
    body: { items: [f.adminVerification] },
  },
  { method: 'POST', path: '/api/admin/verifications/{id}/decision', status: 204, body: null },
  {
    method: 'POST',
    path: '/api/admin/verifications/{id}/documents/{docId}/link',
    status: 201,
    body: { url: 'https://example.com/link' },
  },
  {
    method: 'GET',
    path: '/api/admin/verifications/{id}/documents/{docId}',
    status: 200,
    body: 'example file',
  },
  { method: 'GET', path: '/api/admin/reports', status: 200, body: { items: [f.adminReport] } },
  { method: 'POST', path: '/api/admin/reports/{id}/action', status: 204, body: null },
  { method: 'GET', path: '/api/admin/report-summary', status: 200, body: f.reportSummary },
  { method: 'GET', path: '/api/admin/blocklist', status: 200, body: { items: [f.blocklistEntry] } },
  { method: 'POST', path: '/api/admin/blocklist', status: 204, body: null },
  { method: 'DELETE', path: '/api/admin/blocklist/{id}', status: 204, body: null },
  { method: 'GET', path: '/api/admin/locations', status: 200, body: { items: [f.location] } },
  { method: 'POST', path: '/api/admin/locations', status: 201, body: f.location },
  { method: 'PATCH', path: '/api/admin/locations/{id}', status: 200, body: f.location },
] as const;

export type MockScenario = 'success' | 'error' | 'rateLimited';

export interface MockReply {
  status: number;
  /** null for an empty reply; a string is sent as a file. */
  body: unknown;
  headers: Record<string, string>;
}

export function mockReply(
  route: { status: number; body: unknown },
  scenario: MockScenario = 'success',
): MockReply {
  if (scenario === 'success') return { status: route.status, body: route.body, headers: {} };
  const limited = scenario === 'rateLimited';
  return {
    status: limited ? 429 : 500,
    headers: limited ? { 'Retry-After': '30' } : {},
    body: {
      error: {
        code: limited ? 'RATE_LIMITED' : 'INTERNAL_ERROR',
        message: 'Mock error',
        requestId: 'mock-request',
      },
    },
  };
}

export function findRoute(method: string, pathname: string) {
  const matches = routes.filter((route) => {
    const pattern = route.path.replace(/\{[^}]+\}/g, '[^/]+');
    return route.method === method && new RegExp(`^${pattern}$`).test(pathname);
  });
  // A fixed path such as /listings/queue wins over one with a parameter.
  return matches.sort((a, b) => a.path.split('{').length - b.path.split('{').length)[0];
}
