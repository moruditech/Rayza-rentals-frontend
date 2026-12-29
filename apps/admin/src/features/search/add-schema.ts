import { ADD_LANDLORD } from '@rayza/content';
import { z } from 'zod';

/** 0821234567 or +27821234567, spaces allowed. The API normalises it. */
const isMobile = (value: string) => /^(\+27|27|0)[6-8]\d{8}$/.test(value.replace(/[\s()-]/g, ''));

export const addLandlordSchema = z.object({
  fullName: z.string().trim().min(2, ADD_LANDLORD.badName).max(100, ADD_LANDLORD.badName),
  email: z
    .string()
    .trim()
    .max(254, ADD_LANDLORD.badEmail)
    .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, ADD_LANDLORD.badEmail),
  mobile: z.string().refine(isMobile, ADD_LANDLORD.badMobile),
  whatsappNumber: z
    .string()
    .refine((value) => value.trim() === '' || isMobile(value), ADD_LANDLORD.badMobile),
});

export type AddLandlordValues = z.infer<typeof addLandlordSchema>;
