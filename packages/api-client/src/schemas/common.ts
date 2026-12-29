import { z } from 'zod';

export const errorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    fields: z.record(z.string(), z.array(z.string())).optional(),
    requestId: z.string().optional(),
  }),
});

export const dateTime = z.iso.datetime({ offset: true });
export const date = z.iso.date();

export const roomTypeSchema = z.enum([
  'single_room',
  'bachelor_flat',
  'shared_room',
  'room_with_bathroom',
]);
export const sharingSchema = z.enum(['private_room', 'shared_with_1', 'shared_with_2_plus']);
export const inclusionSchema = z.enum([
  'water',
  'electricity',
  'own_entrance',
  'kitchen_access',
  'parking',
  'wifi',
  'security',
  'private_bathroom',
  'laundry',
]);
export const termSchema = z.enum([
  'monthToMonth',
  'weeklyPaymentAccepted',
  'noPayslipRequired',
  'shortStayAccepted',
]);
export const termFlagsSchema = z.object({
  monthToMonth: z.boolean(),
  weeklyPaymentAccepted: z.boolean(),
  noPayslipRequired: z.boolean(),
  shortStayAccepted: z.boolean(),
});
export const staffRoleSchema = z.enum(['super_admin', 'reviewer', 'field_agent']);
export type StaffRole = z.infer<typeof staffRoleSchema>;

export const tierSchema = z.enum(['registered', 'documents_checked', 'visited']);
export const listingStatusSchema = z.enum([
  'draft',
  'pending_review',
  'active',
  'flagged',
  'paused',
  'rented',
  'expired',
  'rejected',
  'suspended',
]);
export const reportReasonSchema = z.enum([
  'suspected_scam',
  'already_rented',
  'wrong_information',
  'asked_to_pay_before_viewing',
  'fake_or_reused_photos',
  'inappropriate_content',
  'other',
]);

export const photoSizeSchema = z.object({
  thumbUrl: z.string().nullable(),
  displayUrl: z.string().nullable(),
  width: z.int(),
  height: z.int(),
});

export const statusReplySchema = z.object({ status: z.string() });
export const urlReplySchema = z.object({ url: z.string() });

export const itemsOf = <Schema extends z.ZodType>(item: Schema) =>
  z.object({ items: z.array(item) });

export type RoomType = z.infer<typeof roomTypeSchema>;
export type Sharing = z.infer<typeof sharingSchema>;
export type Inclusion = z.infer<typeof inclusionSchema>;
export type Term = z.infer<typeof termSchema>;
export type ListingStatusValue = z.infer<typeof listingStatusSchema>;
export type ReportReason = z.infer<typeof reportReasonSchema>;
