import { TEAM } from '@rayza/content';
import { z } from 'zod';

export const inviteSchema = z.object({
  fullName: z.string().trim().min(2, TEAM.badName).max(100, TEAM.badName),
  email: z
    .string()
    .trim()
    .max(254, TEAM.badEmail)
    .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, TEAM.badEmail),
  role: z.enum(['super_admin', 'reviewer', 'field_agent']),
});

export type InviteValues = z.infer<typeof inviteSchema>;
