import { RENT } from '@rayza/content';
import { sastDate } from '@rayza/utils';
import { z } from 'zod';
import { toMobile } from '../session/mobile';

/** "2 200" or "2200.50" in rand, as cents. Null when it is not an amount. */
export function toCents(value: string): number | null {
  const clean = value.replace(/[\sR]/g, '').replace(',', '.');
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(clean)) return null;
  const cents = Math.round(Number(clean) * 100);
  return cents > 0 ? cents : null;
}

const amount = z.string().refine((v) => toCents(v) !== null, RENT.errors.amount);
/** Empty means none. */
const optionalAmount = z
  .string()
  .refine((v) => v.trim() === '' || v.trim() === '0' || toCents(v) !== null, RENT.errors.amount);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, RENT.errors.date);

export const tenantSchema = z.object({
  name: z.string().trim().min(2, RENT.errors.name).max(100, RENT.errors.name),
  mobile: z.string().refine((v) => toMobile(v) !== null, RENT.errors.mobile),
  rent: amount,
  dueDay: z.string().refine((v) => /^\d{1,2}$/.test(v) && +v >= 1 && +v <= 31, RENT.errors.dueDay),
  moveInDate: date,
  opening: optionalAmount,
  deposit: optionalAmount,
});
export type TenantValues = z.infer<typeof tenantSchema>;

export const paymentSchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, RENT.errors.month),
  amount,
  paidOn: date.refine((v) => v <= sastDate(), RENT.errors.future),
  method: z.enum(['cash', 'eft']),
});
export type PaymentValues = z.infer<typeof paymentSchema>;
