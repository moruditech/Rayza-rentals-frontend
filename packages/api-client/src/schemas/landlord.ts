import { z } from 'zod';
import {
  date,
  dateTime,
  inclusionSchema,
  listingStatusSchema,
  photoSizeSchema,
  roomTypeSchema,
  staffRoleSchema,
  sharingSchema,
  termFlagsSchema,
  tierSchema,
} from './common';

export const accountSchema = z.object({
  id: z.string(),
  role: z.enum(['landlord', 'admin']),
  staffRole: staffRoleSchema.nullable(),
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
  otherInclusions: z.array(z.string()),
  sharing: sharingSchema.nullable(),
  occupants: z.int().nullable(),
  rules: z.array(z.string()),
  description: z.string(),
  terms: termFlagsSchema,
  availableFrom: date.nullable(),
  photos: z.array(photoSizeSchema.extend({ id: z.string() })),
  changesPending: z.boolean(),
  expiresAt: dateTime.nullable(),
  reviewNote: z.string().nullable(),
  freeFrom: date.nullable(),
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

export const waitingCountSchema = z.object({ listingId: z.string(), count: z.int() });

export const rentStateSchema = z.enum(['paid', 'part_paid', 'late', 'due']);
export const paymentMethodSchema = z.enum(['cash', 'eft']);

const rentSummary = {
  listingId: z.string(),
  state: rentStateSchema,
  month: z.string(),
  dueDate: date,
  balanceCents: z.int(),
};
export const paymentKindSchema = z.enum(['rent', 'deposit']);
export const depositOutKindSchema = z.enum(['deduction', 'refund']);
export const rentSummarySchema = z.object({
  ...rentSummary,
  tenantId: z.string(),
  name: z.string(),
});
export const rentOverviewSchema = z.object({
  month: z.string(),
  expectedCents: z.int(),
  receivedCents: z.int(),
  owedCents: z.int(),
  items: z.array(
    z.object({
      listingId: z.string(),
      tenantId: z.string(),
      name: z.string(),
      room: z.string(),
      state: rentStateSchema,
      expectedCents: z.int(),
      receivedCents: z.int(),
      owedCents: z.int(),
    }),
  ),
});
export const waitingCountsSchema = z.object({ items: z.array(waitingCountSchema) });
export const rentSummariesSchema = z.object({ items: z.array(rentSummarySchema) });

export const paymentSchema = z.object({
  id: z.string(),
  receiptNumber: z.string(),
  code: z.string(),
  landlord: z.string(),
  room: z.string(),
  changedOn: date.nullable(),
  month: z.string(),
  amountCents: z.int(),
  paidOn: date,
  method: paymentMethodSchema,
  kind: paymentKindSchema,
  balanceCents: z.int().nullable(),
});

export const tenancySchema = z.object({
  ...rentSummary,
  name: z.string(),
  mobile: z.string(),
  rentCents: z.int(),
  dueDay: z.int(),
  moveInDate: date,
  tenantId: z.string(),
  openingCents: z.int(),
  depositCents: z.int(),
  depositPaidCents: z.int(),
  depositHeldCents: z.int(),
  creditCents: z.int(),
  owedCents: z.int(),
  statement: z.array(
    z.object({
      month: z.string().nullable(),
      rentCents: z.int(),
      chargesCents: z.int(),
      paidCents: z.int(),
      owingCents: z.int(),
    }),
  ),
  charges: z.array(
    z.object({ id: z.string(), month: z.string(), amountCents: z.int(), label: z.string() }),
  ),
  depositOut: z.array(
    z.object({
      id: z.string(),
      kind: depositOutKindSchema,
      amountCents: z.int(),
      date,
      note: z.string(),
    }),
  ),
  payments: z.array(paymentSchema),
});
export const tenancyReplySchema = z.object({ tenancies: z.array(tenancySchema) });

export type WaitingCount = z.infer<typeof waitingCountSchema>;
export type RentState = z.infer<typeof rentStateSchema>;
export type PaymentMethod = z.infer<typeof paymentMethodSchema>;
export type RentSummary = z.infer<typeof rentSummarySchema>;
export type Payment = z.infer<typeof paymentSchema>;
export type Tenancy = z.infer<typeof tenancySchema>;
export type RentOverview = z.infer<typeof rentOverviewSchema>;
export type PaymentKind = z.infer<typeof paymentKindSchema>;
export type DepositOutKind = z.infer<typeof depositOutKindSchema>;
export type Account = z.infer<typeof accountSchema>;
export type LoginReply = z.infer<typeof loginReplySchema>;
export type Property = z.infer<typeof propertySchema>;
export type Listing = z.infer<typeof listingSchema>;
export type ListingStats = z.infer<typeof listingStatsSchema>;
export type Verification = z.infer<typeof verificationSchema>;
export type VerificationList = z.infer<typeof verificationListSchema>;
