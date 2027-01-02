import { z } from 'zod';
import {
  date,
  dateTime,
  inclusionSchema,
  photoSizeSchema,
  roomTypeSchema,
  sharingSchema,
  termFlagsSchema,
  termSchema,
} from './common';

export const locationSchema = z.object({
  id: z.string(),
  type: z.enum(['province', 'town', 'area']),
  name: z.string(),
  slug: z.string(),
  parentId: z.string().nullable(),
  active: z.boolean(),
});

export const listingCardSchema = z.object({
  slug: z.string(),
  roomType: roomTypeSchema.nullable(),
  rentCents: z.int(),
  area: z.object({ name: z.string(), townName: z.string() }),
  terms: z.array(termSchema),
  inclusions: z.array(inclusionSchema),
  otherInclusions: z.array(z.string()),
  tier: z.enum(['documents_checked', 'visited']),
  lastConfirmedAvailableAt: dateTime.nullable(),
  freeFrom: date.nullable(),
  thumbUrl: z.string().nullable(),
  thumbWidth: z.int().nullable(),
  thumbHeight: z.int().nullable(),
});

const counts = z.record(z.string(), z.int());

export const searchPageSchema = z.object({
  items: z.array(listingCardSchema),
  nextCursor: z.string().nullable(),
  total: z.int(),
  facets: z.object({
    areas: counts,
    roomTypes: counts,
    terms: counts,
    utilities: z.int(),
    sharing: z.object({ private: z.int(), shared: z.int() }),
    visited: z.int(),
    rentHistogram: z.array(z.int()),
    withoutMaxRent: z.int(),
  }),
});

export const publicListingSchema = listingCardSchema.extend({
  taken: z.boolean(),
  terms: termFlagsSchema,
  depositCents: z.int().nullable(),
  sharing: sharingSchema.nullable(),
  occupants: z.int().nullable(),
  rules: z.array(z.string()),
  description: z.string(),
  availableFrom: date.nullable(),
  photos: z.array(photoSizeSchema),
  landlordName: z.string(),
  shareImageUrl: z.string().nullable(),
  landmarks: z.string().nullable(),
  approximateLocation: z.object({ lat: z.number(), lng: z.number() }).nullable(),
});

export const sitemapSchema = z.object({
  rooms: z.array(z.object({ slug: z.string(), updatedAt: dateTime })),
  areas: z.array(z.object({ id: z.string(), slug: z.string(), name: z.string(), rooms: z.int() })),
});

export const availabilitySchema = z.object({
  areaName: z.string(),
  roomType: roomTypeSchema.nullable(),
  rentCents: z.int().nullable(),
  expiresAt: dateTime,
});
export const receivedSchema = z.object({ received: z.boolean() });

export const receiptCheckSchema = z.object({
  receiptNumber: z.string(),
  status: z.enum(['recorded', 'cancelled']),
  month: z.string(),
  amountCents: z.int(),
  paidOn: z.iso.date(),
  method: z.enum(['cash', 'eft']),
  landlord: z.string(),
  tenantInitials: z.string(),
  room: z.string(),
  changedOn: z.iso.date().nullable(),
  kind: z.enum(['rent', 'deposit']),
  balanceCents: z.int().nullable(),
});
export type ReceiptCheck = z.infer<typeof receiptCheckSchema>;

export type Location = z.infer<typeof locationSchema>;
export type ListingCard = z.infer<typeof listingCardSchema>;
export type SearchPage = z.infer<typeof searchPageSchema>;
export type PublicListing = z.infer<typeof publicListingSchema>;
export type Sitemap = z.infer<typeof sitemapSchema>;
export type Availability = z.infer<typeof availabilitySchema>;
