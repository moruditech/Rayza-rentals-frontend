import { ADMIN_SIGN_IN } from '@rayza/content';
import { z } from 'zod';

export const signInSchema = z.object({
  email: z.string().trim().min(1, ADMIN_SIGN_IN.missing).max(254, ADMIN_SIGN_IN.wrong),
  password: z.string().min(1, ADMIN_SIGN_IN.missing).max(1024, ADMIN_SIGN_IN.wrong),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, ADMIN_SIGN_IN.badCode),
});

export type SignInValues = z.infer<typeof signInSchema>;
