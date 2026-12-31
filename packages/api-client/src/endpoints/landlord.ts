import {
  createHttp,
  segment,
  UPLOAD_TIMEOUT_MS,
  type CallOptions,
  type ClientOptions,
} from '../http';
import { twoStepApi } from './two-step';
import {
  itemsOf,
  statusReplySchema,
  type Inclusion,
  type RoomType,
  type Sharing,
  type Term,
} from '../schemas/common';
import {
  accountSchema,
  listingSchema,
  listingStatsSchema,
  propertySchema,
  propertyUpdateSchema,
  rentSummarySchema,
  tenancyReplySchema,
  waitingCountSchema,
  type PaymentMethod,
  verificationListSchema,
  verificationSchema,
} from '../schemas/landlord';

export interface PropertyInput {
  areaId: string;
  exactAddress: string;
  latitude?: number;
  longitude?: number;
  landmarks?: string;
  livesOnProperty?: boolean;
}

export interface ListingInput {
  propertyId?: string;
  roomType?: RoomType;
  rentCents?: number;
  depositCents?: number;
  inclusions?: Inclusion[];
  otherInclusions?: string[];
  sharing?: Sharing;
  occupants?: number;
  rules?: string[];
  description?: string;
  terms?: Partial<Record<Term, boolean>>;
  availableFrom?: string | null;
}

export type ListingAction = 'submit' | 'pause' | 'resume' | 'rented' | 'renew' | 'relist';

export interface TenantInput {
  name: string;
  mobile: string;
  rentCents: number;
  dueDay: number;
  moveInDate: string;
}

export interface PaymentInput {
  month: string;
  amountCents: number;
  paidOn: string;
  method: PaymentMethod;
}

export function createLandlordApi(options: ClientOptions) {
  const http = createHttp({ ...options, credentials: 'include' });
  const property = (id: string) => `/api/me/properties/${segment(id)}`;
  const listing = (id: string) => `/api/me/listings/${segment(id)}`;
  const rent = (id: string) => `/api/me/rent/${segment(id)}`;
  const get = (path: string, call?: CallOptions) => ({ ...call, method: 'GET' as const, path });

  return {
    twoStep: twoStepApi(http, '/api/me/two-step'),
    account: (call?: CallOptions) => http.json(accountSchema, get('/api/me', call)),
    updateAccount: (body: { fullName?: string; mobile?: string; whatsappNumber?: string | null }) =>
      http.json(accountSchema, { method: 'PATCH', path: '/api/me', json: body }),
    deleteAccount: (password: string) =>
      http.send({ method: 'DELETE', path: '/api/me', json: { confirm: 'DELETE', password } }),
    changeEmail: (body: { email: string; password: string }) =>
      http.json(statusReplySchema, { method: 'POST', path: '/api/me/email', json: body }),
    changePassword: (body: { currentPassword: string; password: string }) =>
      http.json(statusReplySchema, { method: 'POST', path: '/api/me/password', json: body }),

    properties: (call?: CallOptions) =>
      http.json(itemsOf(propertySchema), get('/api/me/properties', call)),
    property: (id: string, call?: CallOptions) =>
      http.json(propertySchema, get(property(id), call)),
    createProperty: (body: PropertyInput) =>
      http.json(propertySchema, { method: 'POST', path: '/api/me/properties', json: body }),
    updateProperty: (id: string, body: Partial<PropertyInput>) =>
      http.json(propertyUpdateSchema, { method: 'PATCH', path: property(id), json: body }),

    listings: (call?: CallOptions) =>
      http.json(itemsOf(listingSchema), get('/api/me/listings', call)),
    listing: (id: string, call?: CallOptions) => http.json(listingSchema, get(listing(id), call)),
    createListing: (propertyId: string) =>
      http.json(listingSchema, { method: 'POST', path: '/api/me/listings', json: { propertyId } }),
    updateListing: (id: string, body: ListingInput) =>
      http.json(listingSchema, { method: 'PATCH', path: listing(id), json: body }),
    deleteListing: (id: string) => http.send({ method: 'DELETE', path: listing(id) }),
    listingAction: (id: string, action: ListingAction) =>
      http.json(listingSchema, { method: 'POST', path: `${listing(id)}/${action}` }),

    addPhoto: (id: string, photo: Blob) => {
      const form = new FormData();
      form.append('photo', photo);
      return http.json(listingSchema, {
        method: 'POST',
        path: `${listing(id)}/photos`,
        form,
        timeoutMs: UPLOAD_TIMEOUT_MS,
      });
    },
    orderPhotos: (id: string, photoIds: string[]) =>
      http.json(listingSchema, {
        method: 'PATCH',
        path: `${listing(id)}/photos`,
        json: { photoIds },
      }),
    deletePhoto: (id: string, photoId: string) =>
      http.json(listingSchema, {
        method: 'DELETE',
        path: `${listing(id)}/photos/${segment(photoId)}`,
      }),

    comingSoon: (id: string, freeFrom: string | null) =>
      http.json(listingSchema, {
        method: 'POST',
        path: `${listing(id)}/coming-soon`,
        json: { freeFrom },
      }),
    waitingCounts: (call?: CallOptions) =>
      http.json(itemsOf(waitingCountSchema), get('/api/me/waiting-list', call)),

    rentSummaries: (call?: CallOptions) =>
      http.json(itemsOf(rentSummarySchema), get('/api/me/rent', call)),
    tenancy: (id: string, call?: CallOptions) => http.json(tenancyReplySchema, get(rent(id), call)),
    addTenant: (id: string, body: TenantInput) =>
      http.json(tenancyReplySchema, { method: 'POST', path: rent(id), json: body }),
    addPayment: (id: string, body: PaymentInput) =>
      http.json(tenancyReplySchema, { method: 'POST', path: `${rent(id)}/payments`, json: body }),
    editTenant: (id: string, body: TenantInput) =>
      http.json(tenancyReplySchema, { method: 'PATCH', path: rent(id), json: body }),
    editPayment: (id: string, paymentId: string, body: PaymentInput) =>
      http.json(tenancyReplySchema, {
        method: 'PATCH',
        path: `${rent(id)}/payments/${encodeURIComponent(paymentId)}`,
        json: body,
      }),
    deletePayment: (id: string, paymentId: string) =>
      http.json(tenancyReplySchema, {
        method: 'DELETE',
        path: `${rent(id)}/payments/${encodeURIComponent(paymentId)}`,
      }),
    movedOut: (id: string) => http.send({ method: 'DELETE', path: rent(id) }),

    stats: (days?: number, call?: CallOptions) =>
      http.json(listingStatsSchema, { ...get('/api/me/stats', call), query: { days } }),

    verifications: (call?: CallOptions) =>
      http.json(verificationListSchema, get('/api/me/verifications', call)),
    submitDocuments: (documents: Blob[]) => {
      const form = new FormData();
      for (const document of documents) form.append('documents', document);
      return http.json(verificationSchema, {
        method: 'POST',
        path: '/api/me/verifications',
        form,
        timeoutMs: UPLOAD_TIMEOUT_MS,
      });
    },
    requestVisit: (body: { listingId: string; note?: string; preferredDay?: string }) =>
      http.json(verificationSchema, {
        method: 'POST',
        path: '/api/me/verifications/visit-request',
        json: body,
      }),
  };
}

export type LandlordApi = ReturnType<typeof createLandlordApi>;
