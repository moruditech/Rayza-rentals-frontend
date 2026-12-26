import { ACCOUNT } from '@rayza/content';
import { z } from 'zod';
import { toMobile } from '../session/mobile';
import { isStrongPassword } from '../session/password';

export const detailsSchema = z.object({
  fullName: z.string().trim().min(2, ACCOUNT.errors.name).max(100, ACCOUNT.errors.name),
  mobile: z.string().refine((v) => toMobile(v) !== null, ACCOUNT.errors.mobile),
  whatsapp: z
    .string()
    .refine((v) => v.trim() === '' || toMobile(v) !== null, ACCOUNT.errors.whatsapp),
});
export type DetailsValues = z.infer<typeof detailsSchema>;

export const passwordSchema = z.object({
  currentPassword: z.string().min(1, ACCOUNT.errors.current),
  password: z.string().refine(isStrongPassword, ACCOUNT.errors.weak),
});
export type PasswordValues = z.infer<typeof passwordSchema>;

/** +27821234567 as 082 123 4567. */
export function localMobile(value: string | null): string {
  const match = /^\+27(\d{2})(\d{3})(\d{4})$/.exec(value ?? '');
  return match ? `0${match[1]} ${match[2]} ${match[3]}` : (value ?? '');
}

export function detailsBody(values: DetailsValues) {
  return {
    fullName: values.fullName.trim(),
    mobile: toMobile(values.mobile) ?? values.mobile,
    whatsappNumber: values.whatsapp.trim() === '' ? null : toMobile(values.whatsapp),
  };
}
