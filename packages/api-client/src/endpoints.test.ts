import { describe, expect, it } from 'vitest';
import { createAdminApi } from './endpoints/admin';
import { createAuthApi } from './endpoints/auth';
import { createLandlordApi } from './endpoints/landlord';
import { createPublicApi } from './endpoints/public';
import { ApiError } from './errors';
import { ID } from './mocks/fixtures';
import { createMockFetch } from './mocks/mock-fetch';
import { findRoute, type MockScenario } from './mocks/routes';
import { operations, validate } from './testing/spec';

const TOKEN = 'abcdefghijklmnopqrstuvwxyz';
const file = new Blob(['x'], { type: 'application/pdf' });

function apis(scenario: MockScenario) {
  const mock = createMockFetch(scenario);
  const options = { baseUrl: 'https://api.example.com', fetch: mock.fetch, retryDelayMs: 0 };
  return {
    calls: mock.calls,
    pub: createPublicApi(options),
    auth: createAuthApi(options),
    me: createLandlordApi(options),
    admin: createAdminApi(options),
  };
}

type Apis = ReturnType<typeof apis>;

const cases: Record<string, (api: Apis) => Promise<unknown>> = {
  'GET /api/locations': (a) => a.pub.locations(),
  'GET /api/listings': (a) =>
    a.pub.search({
      areaId: ID,
      minRentCents: 0,
      maxRentCents: 300000,
      roomType: 'single_room',
      terms: ['monthToMonth', 'noPayslipRequired'],
      visitedOnly: true,
      utilitiesOnly: true,
      sharing: 'private',
      availableBy: '2027-02-01',
      sort: 'rent_asc',
      cursor: 'next',
    }),
  'GET /api/saved-listings': (a) => a.pub.saved(['example-room']),
  'GET /api/listings/{slug}': (a) => a.pub.listing('example-room'),
  'GET /api/sitemap': (a) => a.pub.sitemap(),
  'POST /api/listings/{slug}/view': (a) => a.pub.recordView('example-room', { source: 'link' }),
  'POST /api/listings/{slug}/contact': (a) => a.pub.contact('example-room', 'whatsapp'),
  'POST /api/listings/{slug}/reports': (a) => a.pub.report('example-room', { reason: 'other' }),
  'POST /api/listings/{slug}/unavailable': (a) => a.pub.flagUnavailable('example-room'),
  'GET /api/availability/{token}': (a) => a.pub.availability(TOKEN),
  'POST /api/availability/{token}': (a) => a.pub.answerAvailability(TOKEN, 'available'),
  'POST /api/contact-admin': (a) =>
    a.pub.contactAdmin({ name: 'Example', mobile: '0000000000', message: 'An example message.' }),
  'POST /api/auth/register': (a) =>
    a.auth.register({
      fullName: 'Example',
      mobile: '0000000000',
      email: 'landlord@example.com',
      password: 'example-password',
      acceptTerms: true,
    }),
  'POST /api/auth/verify-email': (a) => a.auth.verifyEmail(TOKEN),
  'POST /api/auth/resend-verification': (a) => a.auth.resendVerification('landlord@example.com'),
  'POST /api/auth/login': (a) =>
    a.auth.login({ identifier: 'landlord@example.com', password: 'example-password' }),
  'POST /api/auth/logout': (a) => a.auth.logout(),
  'POST /api/auth/forgot-password': (a) => a.auth.forgotPassword('landlord@example.com'),
  'POST /api/auth/reset-password': (a) =>
    a.auth.resetPassword({ token: TOKEN, password: 'example-password' }),
  'GET /api/me': (a) => a.me.account(),
  'PATCH /api/me': (a) => a.me.updateAccount({ whatsappNumber: null }),
  'DELETE /api/me': (a) => a.me.deleteAccount('example-password'),
  'POST /api/me/email': (a) =>
    a.me.changeEmail({ email: 'new@example.com', password: 'example-password' }),
  'POST /api/auth/confirm-email': (a) => a.auth.confirmEmail(TOKEN),
  'POST /api/admin/auth/confirm-email': (a) => a.admin.confirmEmail(TOKEN),
  'POST /api/admin/auth/forgot-password': (a) => a.admin.forgotPassword('admin@example.com'),
  'POST /api/admin/auth/reset-password': (a) =>
    a.admin.resetPassword({ token: TOKEN, password: 'example-password' }),
  'PATCH /api/admin/me': (a) => a.admin.updateProfile({ fullName: 'Ann Admin' }),
  'POST /api/admin/me/password': (a) =>
    a.admin.changePassword({ currentPassword: 'old-password', password: 'new-password' }),
  'POST /api/admin/me/email': (a) =>
    a.admin.changeOwnEmail({ email: 'new@example.com', password: 'example-password' }),
  'POST /api/admin/landlords/{id}/send-reset': (a) => a.admin.sendLandlordReset(ID),
  'PATCH /api/admin/landlords/{id}': (a) =>
    a.admin.editLandlord(ID, { fullName: 'Lee Land', reason: 'Example reason' }),
  'POST /api/me/password': (a) =>
    a.me.changePassword({ currentPassword: 'old-password', password: 'new-password' }),
  'GET /api/me/properties': (a) => a.me.properties(),
  'POST /api/me/properties': (a) =>
    a.me.createProperty({ areaId: ID, exactAddress: '1 Example Street' }),
  'GET /api/me/properties/{id}': (a) => a.me.property(ID),
  'PATCH /api/me/properties/{id}': (a) => a.me.updateProperty(ID, { livesOnProperty: false }),
  'GET /api/me/listings': (a) => a.me.listings(),
  'POST /api/me/listings': (a) => a.me.createListing(ID),
  'GET /api/me/listings/{id}': (a) => a.me.listing(ID),
  'PATCH /api/me/listings/{id}': (a) =>
    a.me.updateListing(ID, { rentCents: 180000, availableFrom: null }),
  'DELETE /api/me/listings/{id}': (a) => a.me.deleteListing(ID),
  'POST /api/me/listings/{id}/photos': (a) => a.me.addPhoto(ID, file),
  'PATCH /api/me/listings/{id}/photos': (a) => a.me.orderPhotos(ID, [ID]),
  'DELETE /api/me/listings/{id}/photos/{photoId}': (a) => a.me.deletePhoto(ID, ID),
  'POST /api/me/listings/{id}/submit': (a) => a.me.listingAction(ID, 'submit'),
  'POST /api/me/listings/{id}/pause': (a) => a.me.listingAction(ID, 'pause'),
  'POST /api/me/listings/{id}/resume': (a) => a.me.listingAction(ID, 'resume'),
  'POST /api/me/listings/{id}/rented': (a) => a.me.listingAction(ID, 'rented'),
  'POST /api/me/listings/{id}/renew': (a) => a.me.listingAction(ID, 'renew'),
  'POST /api/me/listings/{id}/relist': (a) => a.me.listingAction(ID, 'relist'),
  'GET /api/me/stats': (a) => a.me.stats(30),
  'POST /api/listings/{slug}/waiting-list': (a) =>
    a.pub.joinWaitingList('example-room', 'tenant@example.com'),
  'GET /api/receipts/{code}': (a) => a.pub.receipt('K7QM4XRD92TF'),
  'POST /api/waiting-list/unsubscribe': (a) => a.pub.leaveWaitingList(TOKEN),
  'POST /api/waiting-list/confirm': (a) => a.pub.confirmEmail(TOKEN),
  'POST /api/area-alerts': (a) =>
    a.pub.watchArea({ email: 'tenant@example.com', areaId: ID, maxRentCents: 200000 }),
  'POST /api/me/listings/{id}/copy': (a) => a.me.copyListing(ID),
  'POST /api/me/listings/{id}/coming-soon': (a) => a.me.comingSoon(ID, '2026-02-01'),
  'GET /api/me/waiting-list': (a) => a.me.waitingCounts(),
  'GET /api/me/rent': (a) => a.me.rentSummaries(),
  'GET /api/me/rent-overview': (a) => a.me.rentOverview(),
  'GET /api/me/rent/{listingId}': (a) => a.me.tenancies(ID),
  'POST /api/me/rent/{listingId}': (a) =>
    a.me.addTenant(ID, {
      name: 'Example Tenant',
      mobile: '+27821234567',
      rentCents: 180000,
      dueDay: 1,
      moveInDate: '2026-01-01',
      openingCents: 0,
      depositCents: 0,
    }),
  'PATCH /api/me/rent/{listingId}/tenants/{tenantId}': (a) =>
    a.me.editTenant(ID, ID, {
      name: 'Example Tenant',
      mobile: '+27821234567',
      rentCents: 180000,
      dueDay: 1,
      moveInDate: '2026-01-01',
      openingCents: 0,
      depositCents: 0,
    }),
  'DELETE /api/me/rent/{listingId}/tenants/{tenantId}': (a) => a.me.movedOut(ID, ID),
  'POST /api/me/rent/{listingId}/tenants/{tenantId}/payments': (a) =>
    a.me.addPayment(ID, ID, {
      kind: 'rent',
      month: '2026-01',
      amountCents: 180000,
      paidOn: '2026-01-01',
      method: 'cash',
    }),
  'PATCH /api/me/rent/{listingId}/tenants/{tenantId}/payments/{paymentId}': (a) =>
    a.me.editPayment(ID, ID, ID, {
      kind: 'rent',
      month: '2026-01',
      amountCents: 180000,
      paidOn: '2026-01-01',
      method: 'cash',
    }),
  'DELETE /api/me/rent/{listingId}/tenants/{tenantId}/payments/{paymentId}': (a) =>
    a.me.deletePayment(ID, ID, ID),
  'POST /api/me/rent/{listingId}/tenants/{tenantId}/charges': (a) =>
    a.me.addCharge(ID, ID, { month: '2026-01', amountCents: 5000, label: 'Water' }),
  'DELETE /api/me/rent/{listingId}/tenants/{tenantId}/charges/{chargeId}': (a) =>
    a.me.deleteCharge(ID, ID, ID),
  'POST /api/me/rent/{listingId}/tenants/{tenantId}/deposit': (a) =>
    a.me.addDepositOut(ID, ID, {
      kind: 'refund',
      amountCents: 5000,
      date: '2026-01-01',
      note: '',
    }),
  'DELETE /api/me/rent/{listingId}/tenants/{tenantId}/deposit/{entryId}': (a) =>
    a.me.deleteDepositOut(ID, ID, ID),
  'GET /api/me/verifications': (a) => a.me.verifications(),
  'POST /api/me/verifications': (a) => a.me.submitDocuments([file]),
  'POST /api/me/verifications/visit-request': (a) =>
    a.me.requestVisit({ listingId: ID, preferredDay: '2026-02-01' }),
  'POST /api/admin/auth/login': (a) =>
    a.admin.login({ email: 'admin@example.com', password: 'example-password' }),
  'POST /api/auth/accept-invite': (a) =>
    a.auth.acceptInvite({ token: TOKEN, password: 'example-password', acceptTerms: true }),
  'POST /api/admin/auth/accept-invite': (a) =>
    a.admin.acceptInvite({ token: TOKEN, password: 'example-password' }),
  'GET /api/admin/team': (a) => a.admin.team(),
  'POST /api/admin/team': (a) =>
    a.admin.inviteStaff({ fullName: 'Ann Agent', email: 'ann@example.com', role: 'reviewer' }),
  'PATCH /api/admin/team/{id}': (a) => a.admin.updateStaff('s1', { disabled: true }),
  'POST /api/admin/team/{id}/invite': (a) => a.admin.resendStaffInvite('s1'),
  'POST /api/admin/landlords': (a) =>
    a.admin.createLandlord({
      fullName: 'Lee Land',
      email: 'lee@example.com',
      mobile: '0821234567',
    }),
  'POST /api/admin/landlords/{id}/invite': (a) => a.admin.resendLandlordInvite('u1'),
  'POST /api/admin/auth/login/code': (a) => a.admin.loginCode(TOKEN, '000000'),
  'POST /api/admin/auth/login/resend': (a) => a.admin.loginResend(TOKEN),
  'POST /api/admin/security/two-step/start': (a) => a.admin.twoStep.start('example-password'),
  'POST /api/admin/security/two-step/confirm': (a) => a.admin.twoStep.confirm(TOKEN, '000000'),
  'POST /api/admin/security/two-step/resend': (a) => a.admin.twoStep.resend(TOKEN),
  'POST /api/admin/security/two-step/disable': (a) => a.admin.twoStep.disable('example-password'),
  'POST /api/auth/login/code': (a) => a.auth.loginCode(TOKEN, '000000'),
  'POST /api/auth/login/resend': (a) => a.auth.loginResend(TOKEN),
  'POST /api/me/two-step/start': (a) => a.me.twoStep.start('example-password'),
  'POST /api/me/two-step/confirm': (a) => a.me.twoStep.confirm(TOKEN, '000000'),
  'POST /api/me/two-step/resend': (a) => a.me.twoStep.resend(TOKEN),
  'POST /api/me/two-step/disable': (a) => a.me.twoStep.disable('example-password'),
  'POST /api/admin/auth/logout': (a) => a.admin.logout(),
  'GET /api/admin/me': (a) => a.admin.account(),
  'GET /api/admin/stats': (a) => a.admin.stats(),
  'GET /api/admin/system/status': (a) => a.admin.systemStatus(),
  'GET /api/admin/audit-logs': (a) =>
    a.admin.auditLogs({
      limit: 10,
      cursor: 'next',
      action: 'example',
      actorId: ID,
      entityType: 'listing',
      entityId: ID,
    }),
  'GET /api/admin/listings/queue': (a) => a.admin.listingQueue(),
  'POST /api/admin/listings/{id}/lift-suspension': (a) => a.admin.liftSuspension(ID),
  'POST /api/admin/data-export': (a) => a.admin.exportData({ email: 'person@example.com' }),
  'POST /api/admin/listings/{id}/decision': (a) =>
    a.admin.decideListing(ID, { decision: 'approve', seenUpdatedAt: '2026-01-15T08:00:00.000Z' }),
  'POST /api/admin/listings/{id}/number-confirmed': (a) =>
    a.admin.confirmNumber(ID, { channel: 'mobile', number: '+27825550000' }),
  'POST /api/admin/listings/{id}/visit': (a) => a.admin.recordVisit(ID),
  'GET /api/admin/landlords/search': (a) => a.admin.searchLandlords('example'),
  'GET /api/admin/landlords/{id}': (a) => a.admin.landlord(ID),
  'GET /api/admin/landlords/{id}/rooms': (a) => a.admin.landlordRooms(ID),
  'POST /api/admin/landlords/{id}/change-email': (a) =>
    a.admin.changeEmail(ID, {
      email: 'new@example.com',
      reason: 'Example reason',
      identityCheck: 'in_person',
    }),
  'POST /api/admin/landlords/{id}/suspend': (a) => a.admin.suspendLandlord(ID, 'Example reason'),
  'POST /api/admin/landlords/{id}/reinstate': (a) => a.admin.reinstateLandlord(ID),
  'POST /api/admin/landlords/{id}/delete': (a) => a.admin.deleteLandlord(ID),
  'GET /api/admin/contact-requests': (a) => a.admin.contactRequests(),
  'POST /api/admin/contact-requests/{id}/outcome': (a) =>
    a.admin.closeContactRequest(ID, 'resolved'),
  'GET /api/admin/verifications': (a) => a.admin.verifications(ID),
  'POST /api/admin/verifications/{id}/decision': (a) =>
    a.admin.decideVerification(ID, { decision: 'approve' }),
  'POST /api/admin/verifications/{id}/documents/{docId}/link': (a) => a.admin.documentLink(ID, ID),
  'GET /api/admin/verifications/{id}/documents/{docId}': (a) => a.admin.document(ID, ID, TOKEN),
  'GET /api/admin/reports': (a) => a.admin.reports(),
  'POST /api/admin/reports/{id}/action': (a) => a.admin.actOnReport(ID, { action: 'dismiss' }),
  'GET /api/admin/report-summary': (a) => a.admin.reportSummary(),
  'GET /api/admin/blocklist': (a) => a.admin.blocklist(),
  'POST /api/admin/blocklist': (a) =>
    a.admin.addToBlocklist({ type: 'email', value: 'bad@example.com', reason: 'Example' }),
  'DELETE /api/admin/blocklist/{id}': (a) => a.admin.removeFromBlocklist(ID),
  'GET /api/admin/locations': (a) => a.admin.locations(),
  'POST /api/admin/locations': (a) =>
    a.admin.createLocation({ type: 'area', name: 'Example', parentId: ID }),
  'PATCH /api/admin/locations/{id}': (a) => a.admin.updateLocation(ID, { active: false }),
};

async function failure(run: Promise<unknown>): Promise<ApiError> {
  try {
    await run;
  } catch (error) {
    if (error instanceof ApiError) return error;
    throw error;
  }
  throw new Error('Expected the call to fail');
}

describe('every endpoint', () => {
  it('has a test case', () => {
    expect(Object.keys(cases).sort()).toEqual(
      operations.map((o) => `${o.method} ${o.path}`).sort(),
    );
  });

  for (const operation of operations) {
    const key = `${operation.method} ${operation.path}`;
    const run = (api: Apis) => {
      const call = cases[key];
      if (!call) throw new Error(`No case for ${key}`);
      return call(api);
    };

    it(`${key} sends what the specification asks and reads the reply`, async () => {
      const api = apis('success');
      await run(api);
      const sent = api.calls[0];
      if (!sent) throw new Error('Nothing was sent');
      const method = sent.init.method ?? '';
      expect(findRoute(method, sent.url.pathname)?.path).toBe(operation.path);
      expect(method).toBe(operation.method);
      for (const name of sent.url.searchParams.keys()) expect(operation.query).toContain(name);

      const guarded = method !== 'GET' && /^\/api\/(auth|me|admin)\b/.test(operation.path);
      const headers = new Headers(sent.init.headers);
      expect(headers.has('X-Rayza-Request')).toBe(guarded);
      const dashboard = /^\/api\/(auth|me|admin)\b/.test(operation.path);
      expect(sent.init.credentials).toBe(dashboard ? 'include' : 'omit');

      const content = operation.requestBody?.content;
      const json = content?.['application/json']?.schema;
      if (json && typeof sent.init.body === 'string') {
        expect(validate(json, JSON.parse(sent.init.body))).toEqual([]);
      }
      const multipart = content?.['multipart/form-data']?.schema;
      if (multipart) {
        const form = sent.init.body as FormData;
        expect([...new Set(form.keys())]).toEqual(Object.keys(multipart.properties ?? {}));
      }
    });

    it(`${key} reports a server error and a rate limit`, async () => {
      const broken = await failure(run(apis('error')));
      expect(broken.kind).toBe('server');
      expect(broken.requestId).toBe('mock-request');

      const limited = apis('rateLimited');
      const error = await failure(run(limited));
      expect(error.kind).toBe('rate_limited');
      expect(error.retryAfterSeconds).toBe(30);
      expect(limited.calls.length).toBe(1);
    });
  }
});
