import { createHttp, segment, type CallOptions, type ClientOptions } from '../http';
import {
  itemsOf,
  urlReplySchema,
  type ReportReason,
  type RoomType,
  type Term,
} from '../schemas/common';
import {
  availabilitySchema,
  locationSchema,
  publicListingSchema,
  receiptCheckSchema,
  receivedSchema,
  searchPageSchema,
  sitemapSchema,
} from '../schemas/public';

export interface SearchParams {
  areaId?: string;
  minRentCents?: number;
  maxRentCents?: number;
  roomType?: RoomType;
  terms?: Term[];
  visitedOnly?: boolean;
  /** Water and electricity included. */
  utilitiesOnly?: boolean;
  sharing?: 'private' | 'shared';
  /** YYYY-MM-DD: free on or before this day. */
  availableBy?: string;
  sort?: 'recent' | 'rent_asc' | 'rent_desc' | 'verification';
  cursor?: string;
}

/** For the tenant web server only, so limits apply per visitor. Never use in a browser. */
export function tenantServerHeaders(secret: string, clientIp: string): Record<string, string> {
  return { 'X-Server-Auth': secret, 'X-Client-IP': clientIp };
}

/** No sign-in needed. Never sends cookies. */
export function createPublicApi(options: ClientOptions) {
  const http = createHttp({ ...options, credentials: 'omit' });
  const room = (slug: string) => `/api/listings/${segment(slug)}`;
  const availability = (token: string) => `/api/availability/${segment(token)}`;

  return {
    locations: (call?: CallOptions) =>
      http.json(itemsOf(locationSchema), { ...call, method: 'GET', path: '/api/locations' }),
    search: ({ terms, ...params }: SearchParams = {}, call?: CallOptions) =>
      http.json(searchPageSchema, {
        ...call,
        method: 'GET',
        path: '/api/listings',
        query: { ...params, terms: terms?.join(',') },
      }),
    listing: (slug: string, call?: CallOptions) =>
      http.json(publicListingSchema, { ...call, method: 'GET', path: room(slug) }),
    /** Several saved rooms at once, at most 50. Rooms that no longer exist are left out. */
    saved: (slugs: string[], call?: CallOptions) =>
      http.json(itemsOf(publicListingSchema), {
        ...call,
        method: 'GET',
        path: '/api/saved-listings',
        query: { slugs: slugs.join(',') },
      }),
    sitemap: (call?: CallOptions) =>
      http.json(sitemapSchema, { ...call, method: 'GET', path: '/api/sitemap' }),
    recordView: (slug: string, body: { source?: 'search' | 'link' } = {}) =>
      http.send({ method: 'POST', path: `${room(slug)}/view`, json: body }),
    contact: (slug: string, channel: 'whatsapp' | 'call') =>
      http.json(urlReplySchema, {
        method: 'POST',
        path: `${room(slug)}/contact`,
        json: { channel },
      }),
    report: (slug: string, body: { reason: ReportReason; details?: string }) =>
      http.send({ method: 'POST', path: `${room(slug)}/reports`, json: body }),
    flagUnavailable: (slug: string) =>
      http.send({ method: 'POST', path: `${room(slug)}/unavailable` }),
    joinWaitingList: (slug: string, email: string) =>
      http.send({ method: 'POST', path: `${room(slug)}/waiting-list`, json: { email } }),
    watchArea: (body: { email: string; areaId: string; maxRentCents?: number }) =>
      http.send({ method: 'POST', path: '/api/area-alerts', json: body }),
    /** Confirms a waiting list or area alert address with the emailed link. */
    confirmEmail: (token: string) =>
      http.send({ method: 'POST', path: '/api/waiting-list/confirm', json: { token } }),
    /** Checks the code printed on a rent receipt. */
    receipt: (code: string, call?: CallOptions) =>
      http.json(receiptCheckSchema, {
        ...call,
        method: 'GET',
        path: `/api/receipts/${segment(code)}`,
      }),
    leaveWaitingList: (token: string) =>
      http.send({ method: 'POST', path: '/api/waiting-list/unsubscribe', json: { token } }),
    availability: (token: string) =>
      http.json(availabilitySchema, { method: 'GET', path: availability(token) }),
    answerAvailability: (token: string, answer: 'available' | 'rented') =>
      http.send({ method: 'POST', path: availability(token), json: { answer } }),
    contactAdmin: (body: { name: string; mobile: string; message: string }) =>
      http.json(receivedSchema, { method: 'POST', path: '/api/contact-admin', json: body }),
  };
}

export type PublicApi = ReturnType<typeof createPublicApi>;
