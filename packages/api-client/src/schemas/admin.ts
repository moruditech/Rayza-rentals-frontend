import { z } from 'zod';
import {
  date,
  dateTime,
  listingStatusSchema,
  photoSizeSchema,
  reportReasonSchema,
  roomTypeSchema,
  staffRoleSchema,
  tierSchema,
} from './common';
import { listingSchema, verificationSchema } from './landlord';

export const numberCheckSchema = z.object({
  confirmedAt: dateTime.nullable(),
  otherAccount: z.boolean(),
  blocked: z.boolean(),
});

export const approvedVersionSchema = z.object({
  rentCents: z.int().nullable(),
  areaName: z.string(),
  exactAddress: z.string(),
  mobile: z.string().nullable(),
  whatsappNumber: z.string().nullable(),
  photos: z.array(photoSizeSchema.extend({ id: z.string() })),
});

export const adminListingSchema = listingSchema.extend({
  landlordUserId: z.string(),
  landlordName: z.string(),
  mobile: z.string().nullable(),
  whatsappNumber: z.string().nullable(),
  exactAddress: z.string(),
  landlordChecked: z.boolean(),
  mobileCheck: numberCheckSchema.nullable(),
  whatsappCheck: numberCheckSchema.nullable(),
  previous: approvedVersionSchema.nullable(),
});

export const adminVerificationSchema = verificationSchema.extend({
  landlordUserId: z.string(),
  landlordName: z.string(),
  tier: tierSchema,
});

export const contactRequestSchema = z.object({
  id: z.string(),
  name: z.string(),
  mobile: z.string(),
  message: z.string(),
  landlordUserId: z.string().nullable(),
  createdAt: dateTime,
});

export const adminLandlordSchema = z.object({
  userId: z.string(),
  fullName: z.string(),
  email: z.string(),
  mobile: z.string().nullable(),
  whatsappNumber: z.string().nullable(),
  tier: tierSchema,
  suspended: z.boolean(),
  invited: z.boolean(),
});

export const staffSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  email: z.string(),
  role: staffRoleSchema,
  status: z.enum(['invited', 'active', 'disabled']),
});

export const createdLandlordSchema = z.object({ userId: z.string() });

export const adminRoomSchema = z.object({
  id: z.string(),
  status: listingStatusSchema,
  areaName: z.string(),
  exactAddress: z.string(),
});

export const adminReportSchema = z.object({
  id: z.string(),
  kind: z.enum(['report', 'unavailable', 'reused_photo', 'blocklist']),
  reason: reportReasonSchema.nullable(),
  details: z.string(),
  flagCount: z.int(),
  flagThreshold: z.int(),
  photoHash: z.string().nullable(),
  createdAt: dateTime,
  overdue: z.boolean(),
  landlordUserId: z.string(),
  room: z
    .object({
      id: z.string(),
      slug: z.string(),
      status: listingStatusSchema,
      areaName: z.string(),
      roomType: roomTypeSchema.nullable(),
      rentCents: z.int().nullable(),
      removed: z.boolean(),
    })
    .nullable(),
  relatedRoomId: z.string().nullable(),
});

export const reportSummarySchema = z.object({ open: z.int(), overdue: z.int(), total: z.int() });

export const blocklistEntrySchema = z.object({
  id: z.string(),
  type: z.enum(['mobile', 'email', 'photo_hash']),
  hashPreview: z.string(),
  reason: z.string(),
  createdAt: dateTime,
});

export const adminStatsSchema = z.object({
  days: z.int(),
  listings: z.record(z.string(), z.int()),
  views: z.int(),
  contacts: z.int(),
  daily: z.array(z.object({ date, views: z.int(), contacts: z.int() })),
});

const health = z.enum(['ready', 'not_configured', 'failing']);

export const systemStatusSchema = z.object({
  database: health,
  email: health,
  storage: health,
  encryption: health,
  emailLookup: health,
  nameSearch: health,
  publicSiteUrl: health,
  landlordAppUrl: health,
  adminAppUrl: health,
  assetsUrl: health,
  storageProvider: z.enum(['cloudinary', 'r2']).nullable(),
  heldEmails: z.int(),
});

export const auditPageSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      at: dateTime,
      actorId: z.string().nullable(),
      actorRole: z.enum(['admin', 'landlord', 'system']),
      action: z.string(),
      entity: z.object({ type: z.string(), id: z.string().nullable() }),
      fields: z.array(z.string()),
      meta: z.record(z.string(), z.unknown()),
    }),
  ),
  nextCursor: z.string().nullable(),
});

export const adminLoginReplySchema = z.object({
  twoStep: z.boolean(),
  challenge: z.string().optional(),
});

export type AdminListing = z.infer<typeof adminListingSchema>;
export type AdminVerification = z.infer<typeof adminVerificationSchema>;
export type ContactRequest = z.infer<typeof contactRequestSchema>;
export type AdminLandlord = z.infer<typeof adminLandlordSchema>;
export type AdminRoom = z.infer<typeof adminRoomSchema>;
export type AdminReport = z.infer<typeof adminReportSchema>;
export type ReportSummary = z.infer<typeof reportSummarySchema>;
export type BlocklistEntry = z.infer<typeof blocklistEntrySchema>;
export type AdminStats = z.infer<typeof adminStatsSchema>;
export type SystemStatus = z.infer<typeof systemStatusSchema>;
export type AuditPage = z.infer<typeof auditPageSchema>;
export type Staff = z.infer<typeof staffSchema>;

/** Everything held about one person. The shape depends on what they have, so it is passed on as it is. */
export const dataExportSchema = z.looseObject({ exportedAt: z.string() });
