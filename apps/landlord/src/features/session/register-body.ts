import type { RegisterInput } from '@rayza/api-client';
import { toMobile } from './mobile';
import type { RegisterValues } from './schemas';

export function registerBody(values: RegisterValues): RegisterInput {
  return {
    fullName: values.fullName.trim(),
    mobile: toMobile(values.mobile) ?? values.mobile,
    ...(values.differentWhatsApp
      ? { whatsappNumber: toMobile(values.whatsappNumber) ?? values.whatsappNumber }
      : {}),
    email: values.email.trim(),
    password: values.password,
    acceptTerms: true,
  };
}
