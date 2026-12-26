import { ADMIN_BLOCKLIST } from '@rayza/content';
import { z } from 'zod';

export const blocklistSchema = z.object({
  type: z.enum(['mobile', 'email', 'photo_hash']),
  value: z
    .string()
    .trim()
    .min(1, ADMIN_BLOCKLIST.missing)
    .min(5, ADMIN_BLOCKLIST.refused)
    .max(254, ADMIN_BLOCKLIST.refused),
  reason: z
    .string()
    .trim()
    .min(1, ADMIN_BLOCKLIST.missing)
    .min(3, ADMIN_BLOCKLIST.refused)
    .max(200, ADMIN_BLOCKLIST.refused),
});

export type BlocklistValues = z.infer<typeof blocklistSchema>;
