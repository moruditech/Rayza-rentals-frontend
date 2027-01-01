import { createHttp, segment, type CallOptions, type ClientOptions } from '../http';
import { itemsOf, statusReplySchema, urlReplySchema, type StaffRole } from '../schemas/common';
import {
  adminLandlordSchema,
  adminListingSchema,
  adminReportSchema,
  adminRoomSchema,
  adminStatsSchema,
  adminVerificationSchema,
  auditPageSchema,
  blocklistEntrySchema,
  contactRequestSchema,
  createdLandlordSchema,
  dataExportSchema,
  staffSchema,
  adminLoginReplySchema,
  reportSummarySchema,
  systemStatusSchema,
} from '../schemas/admin';
import { accountSchema } from '../schemas/landlord';
import { twoStepApi } from './two-step';
import { locationSchema, type Location } from '../schemas/public';

export interface AuditQuery {
  limit?: number;
  cursor?: string;
  action?: string;
  actorId?: string;
  entityType?: string;
  entityId?: string;
}

export function createAdminApi(options: ClientOptions) {
  const http = createHttp({ ...options, credentials: 'include' });
  const id = segment;
  const landlord = (userId: string) => `/api/admin/landlords/${id(userId)}`;
  const get = (path: string, call?: CallOptions) => ({ ...call, method: 'GET' as const, path });
  const post = (path: string, json?: unknown) => ({ method: 'POST' as const, path, json });

  return {
    login: (body: { email: string; password: string }) =>
      http.json(adminLoginReplySchema, post('/api/admin/auth/login', body)),
    loginCode: (challenge: string, code: string) =>
      http.json(statusReplySchema, post('/api/admin/auth/login/code', { challenge, code })),
    loginResend: (challenge: string) =>
      http.json(statusReplySchema, post('/api/admin/auth/login/resend', { challenge })),
    twoStep: twoStepApi(http, '/api/admin/security/two-step'),
    acceptInvite: (body: { token: string; password: string }) =>
      http.send(post('/api/admin/auth/accept-invite', body)),
    team: (call?: CallOptions) => http.json(itemsOf(staffSchema), get('/api/admin/team', call)),
    inviteStaff: (body: { fullName: string; email: string; role: StaffRole }) =>
      http.json(staffSchema, post('/api/admin/team', body)),
    updateStaff: (
      staffId: string,
      body: { role?: StaffRole; disabled?: boolean; fullName?: string; email?: string },
    ) =>
      http.json(staffSchema, {
        method: 'PATCH',
        path: `/api/admin/team/${id(staffId)}`,
        json: body,
      }),
    resendStaffInvite: (staffId: string) =>
      http.send(post(`/api/admin/team/${id(staffId)}/invite`)),
    createLandlord: (body: {
      fullName: string;
      email: string;
      mobile: string;
      whatsappNumber?: string;
    }) => http.json(createdLandlordSchema, post('/api/admin/landlords', body)),
    resendLandlordInvite: (userId: string) => http.send(post(`${landlord(userId)}/invite`)),
    confirmEmail: (token: string) =>
      http.json(statusReplySchema, post('/api/admin/auth/confirm-email', { token })),
    forgotPassword: (identifier: string) =>
      http.json(statusReplySchema, post('/api/admin/auth/forgot-password', { identifier })),
    resetPassword: (body: { token: string; password: string }) =>
      http.json(statusReplySchema, post('/api/admin/auth/reset-password', body)),
    logout: () => http.send(post('/api/admin/auth/logout')),
    account: (call?: CallOptions) => http.json(accountSchema, get('/api/admin/me', call)),
    updateProfile: (body: { fullName: string }) =>
      http.json(accountSchema, { method: 'PATCH', path: '/api/admin/me', json: body }),
    changePassword: (body: { currentPassword: string; password: string }) =>
      http.json(statusReplySchema, post('/api/admin/me/password', body)),
    changeOwnEmail: (body: { email: string; password: string }) =>
      http.json(statusReplySchema, post('/api/admin/me/email', body)),

    stats: (call?: CallOptions) => http.json(adminStatsSchema, get('/api/admin/stats', call)),
    systemStatus: (call?: CallOptions) =>
      http.json(systemStatusSchema, get('/api/admin/system/status', call)),
    auditLogs: (query: AuditQuery = {}, call?: CallOptions) =>
      http.json(auditPageSchema, { ...get('/api/admin/audit-logs', call), query: { ...query } }),

    listingQueue: (call?: CallOptions) =>
      http.json(itemsOf(adminListingSchema), get('/api/admin/listings/queue', call)),
    decideListing: (
      listingId: string,
      body: {
        decision: 'approve' | 'reject' | 'request_changes';
        reason?: string;
        seenUpdatedAt: string;
      },
    ) => http.send(post(`/api/admin/listings/${id(listingId)}/decision`, body)),
    confirmNumber: (listingId: string, body: { channel: 'mobile' | 'whatsapp'; number: string }) =>
      http.send(post(`/api/admin/listings/${id(listingId)}/number-confirmed`, body)),
    recordVisit: (listingId: string) =>
      http.send(post(`/api/admin/listings/${id(listingId)}/visit`)),

    searchLandlords: (q: string, call?: CallOptions) =>
      http.json(itemsOf(adminLandlordSchema), {
        ...get('/api/admin/landlords/search', call),
        query: { q },
      }),
    landlord: (userId: string, call?: CallOptions) =>
      http.json(adminLandlordSchema, get(landlord(userId), call)),
    landlordRooms: (userId: string, call?: CallOptions) =>
      http.json(itemsOf(adminRoomSchema), get(`${landlord(userId)}/rooms`, call)),
    liftSuspension: (listingId: string) =>
      http.send(post(`/api/admin/listings/${id(listingId)}/lift-suspension`)),
    exportData: (body: { email: string; mobile?: string }) =>
      http.json(dataExportSchema, post('/api/admin/data-export', body)),
    changeEmail: (
      userId: string,
      body: {
        email: string;
        reason: string;
        identityCheck: 'video_call' | 'known_account_details' | 'in_person';
      },
    ) => http.send(post(`${landlord(userId)}/change-email`, body)),
    sendLandlordReset: (userId: string) => http.send(post(`${landlord(userId)}/send-reset`)),
    editLandlord: (
      userId: string,
      body: {
        fullName?: string;
        mobile?: string;
        whatsappNumber?: string | null;
        reason: string;
      },
    ) => http.send({ method: 'PATCH', path: landlord(userId), json: body }),
    suspendLandlord: (userId: string, reason: string) =>
      http.send(post(`${landlord(userId)}/suspend`, { reason })),
    reinstateLandlord: (userId: string) => http.send(post(`${landlord(userId)}/reinstate`)),
    deleteLandlord: (userId: string) =>
      http.send(post(`${landlord(userId)}/delete`, { confirm: 'DELETE' })),

    contactRequests: (call?: CallOptions) =>
      http.json(itemsOf(contactRequestSchema), get('/api/admin/contact-requests', call)),
    closeContactRequest: (requestId: string, outcome: 'resolved' | 'rejected') =>
      http.send(post(`/api/admin/contact-requests/${id(requestId)}/outcome`, { outcome })),

    verifications: (landlordId?: string, call?: CallOptions) =>
      http.json(itemsOf(adminVerificationSchema), {
        ...get('/api/admin/verifications', call),
        query: { landlord: landlordId },
      }),
    decideVerification: (
      verificationId: string,
      body: { decision: 'approve' | 'reject'; reason?: string },
    ) => http.send(post(`/api/admin/verifications/${id(verificationId)}/decision`, body)),
    documentLink: (verificationId: string, documentId: string) =>
      http.json(
        urlReplySchema,
        post(`/api/admin/verifications/${id(verificationId)}/documents/${id(documentId)}/link`),
      ),
    document: (verificationId: string, documentId: string, token: string) =>
      http.blob({
        ...get(`/api/admin/verifications/${id(verificationId)}/documents/${id(documentId)}`),
        query: { token },
      }),

    reports: (call?: CallOptions) =>
      http.json(itemsOf(adminReportSchema), get('/api/admin/reports', call)),
    reportSummary: (call?: CallOptions) =>
      http.json(reportSummarySchema, get('/api/admin/report-summary', call)),
    actOnReport: (
      reportId: string,
      body: { action: 'dismiss' | 'restore' | 'suspend' | 'remove'; reason?: string },
    ) => http.send(post(`/api/admin/reports/${id(reportId)}/action`, body)),

    blocklist: (call?: CallOptions) =>
      http.json(itemsOf(blocklistEntrySchema), get('/api/admin/blocklist', call)),
    addToBlocklist: (body: {
      type: 'mobile' | 'email' | 'photo_hash';
      value: string;
      reason: string;
    }) => http.send(post('/api/admin/blocklist', body)),
    removeFromBlocklist: (entryId: string) =>
      http.send({ method: 'DELETE', path: `/api/admin/blocklist/${id(entryId)}` }),

    locations: (call?: CallOptions) =>
      http.json(itemsOf(locationSchema), get('/api/admin/locations', call)),
    createLocation: (body: {
      type: Location['type'];
      name: string;
      parentId?: string | null;
      latitude?: number;
      longitude?: number;
    }) => http.json(locationSchema, post('/api/admin/locations', body)),
    updateLocation: (
      locationId: string,
      body: { name?: string; active?: boolean; latitude?: number; longitude?: number },
    ) =>
      http.json(locationSchema, {
        method: 'PATCH',
        path: `/api/admin/locations/${id(locationId)}`,
        json: body,
      }),
  };
}

export type AdminApi = ReturnType<typeof createAdminApi>;
