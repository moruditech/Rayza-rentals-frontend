import type { RegisterValues } from './schemas';

const EMPTY: RegisterValues = {
  fullName: '',
  mobile: '',
  differentWhatsApp: false,
  whatsappNumber: '',
  email: '',
  password: '',
  acceptTerms: false,
};

/** Keeps the form while the visitor reads the terms. In memory only, never stored. */
let draft = EMPTY;

export const readDraft = (): RegisterValues => draft;
export const saveDraft = (values: RegisterValues): void => {
  draft = values;
};
export const clearDraft = (): void => {
  draft = EMPTY;
};
