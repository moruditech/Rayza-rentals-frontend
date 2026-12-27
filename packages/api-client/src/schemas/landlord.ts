import { z } from 'zod';
import {
  date,
  dateTime,
  inclusionSchema,
  listingStatusSchema,
  photoSizeSchema,
  roomTypeSchema,
  sharingSchema,
  termFlagsSchema,
  tierSchema,
} from './common';

export const accountSchema = z.object({
  id: z.string(),
  role: z.enum(['landlord', 'admin']),
  fullName: z.string(),
  email: z.string(),
  mobile: z.string().nullable(),
  whatsappNumber: z.string().nullable(),
  twoStep: z.boolean(),
});

/** Stands for a sign-in, or a change, that is waiting for its emailed code. */
export const challengeSchema = z.object({ challenge: z.string() });

/** The account, or a challenge when a code is needed first. */
export const loginReplySchema = z.union([challengeSchema, accountSchema]);

export const propertySchema = z.object({
  id: z.string(),
  areaId: z.string(),
  areaName: z.string(),
  townName: z.string(),
  exactAddress: z.string(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  landmarks: z.string().nullable(),
  livesOnProperty: z.boolean(),
});

export const propertyUpdateSchema = z.object({
  property: propertySchema,
  listingsReturnedToReview: z.int(),
});

export const listingSchema = z.object({
  id: z.string(),
  slug: z.string(),
  status: listingStatusSchema,
  propertyId: z.string(),
  area: z.object({ id: z.string(), name: z.string(), townName: z.string() }).nullable(),
  roomType: roomTypeSchema.nullable(),
  rentCents: z.int().nullable(),
  depositCents: z.int().nullable(),
  inclusions: z.array(inclusionSchema),
  otherInclusions: z.array(z.string()).default([]),
  sharing: sharingSchema.nullable(),
  occupants: z.int().nullable(),
  rules: z.array(z.string()),
  description: z.string(),
  terms: termFlagsSchema,
  availableFrom: date.nullable(),
  photos: z.array(photoSizeSchema.extend({ id: z.string() })),
  expiresAt: dateTime.nullable(),
  reviewNote: z.string().nullable(),
  tier: tierSchema,
  createdAt: dateTime,
  updatedAt: dateTime,
});

export const listingStatsSchema = z.object({
  days: z.int(),
  items: z.array(
    z.object({
      listingId: z.string(),
      views: z.int(),
      whatsapp: z.int(),
      calls: z.int(),
      totalViews: z.int(),
      totalContacts: z.int(),
    }),
  ),
});

export const verificationSchema = z.object({
  id: z.string(),
  kind: z.enum(['documents', 'visit']),
  status: z.enum(['submitted', 'approved', 'rejected']),
  listingId: z.string().nullable(),
  preferredDay: date.nullable(),
  note: z.string(),
  reason: z.string().nullable(),
  documents: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      contentType: z.string(),
      size: z.int(),
      available: z.boolean(),
    }),
  ),
  createdAt: dateTime,
  decidedAt: dateTime.nullable(),
});

export const verificationListSchema = z.object({
  items: z.array(verificationSchema),
  tier: tierSchema,
});

export type Account = z.infer<typeof accountSchema>;
export type LoginReply = z.infer<typeof loginReplySchema>;
export type Property = z.infer<typeof propertySchema>;
export type Listing = z.infer<typeof listingSchema>;
export type ListingStats = z.infer<typeof listingStatsSchema>;
export type Verification = z.infer<typeof verificationSchema>;
export type VerificationList = z.infer<typeof verificationListSchema>;
