import { CONTACT_ADMIN, PASSWORD_RESET, REGISTER, SIGN_IN } from '@rayza/content';
import { z } from 'zod';
import { toMobile } from './mobile';
import { isStrongPassword } from './password';

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const signInSchema = z.object({
  identifier: z.string().trim().min(1, SIGN_IN.missing).max(254, SIGN_IN.wrong),
  password: z.string().min(1, SIGN_IN.missing).max(1024, SIGN_IN.wrong),
  keepSignedIn: z.boolean(),
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, REGISTER.errors.fullName).max(100, REGISTER.errors.fullName),
    mobile: z.string().refine((value) => toMobile(value) !== null, REGISTER.errors.mobile),
    differentWhatsApp: z.boolean(),
    whatsappNumber: z.string(),
    email: z.string().trim().max(254, REGISTER.errors.email).regex(EMAIL, REGISTER.errors.email),
    password: z.string().refine(isStrongPassword, REGISTER.errors.password),
    acceptTerms: z.boolean().refine((value) => value, REGISTER.errors.acceptTerms),
  })
  .refine((value) => !value.differentWhatsApp || toMobile(value.whatsappNumber) !== null, {
    path: ['whatsappNumber'],
    message: REGISTER.errors.whatsappNumber,
    // Runs even when another field is wrong, so every mistake shows at once.
    when: () => true,
  });

export const forgotSchema = z.object({
  identifier: z.string().trim().min(1, PASSWORD_RESET.missing).max(254, PASSWORD_RESET.missing),
});

export const newPasswordSchema = z.object({
  password: z.string().refine(isStrongPassword, PASSWORD_RESET.weak),
});

export const contactAdminSchema = z.object({
  name: z.string().trim().min(2, CONTACT_ADMIN.errors.name).max(100, CONTACT_ADMIN.errors.name),
  mobile: z.string().refine((value) => toMobile(value) !== null, CONTACT_ADMIN.errors.mobile),
  message: z
    .string()
    .trim()
    .min(1, CONTACT_ADMIN.errors.message)
    .min(10, CONTACT_ADMIN.errors.short)
    .max(1000),
});

export type SignInValues = z.infer<typeof signInSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ForgotValues = z.infer<typeof forgotSchema>;
export type NewPasswordValues = z.infer<typeof newPasswordSchema>;
export type ContactAdminValues = z.infer<typeof contactAdminSchema>;
