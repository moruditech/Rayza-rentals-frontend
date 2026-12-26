import { ADMIN_CONTACT } from '@rayza/content';
import { z } from 'zod';

export const newEmailSchema = z
  .string()
  .trim()
  .max(254, ADMIN_CONTACT.badEmail)
  .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, ADMIN_CONTACT.badEmail);
