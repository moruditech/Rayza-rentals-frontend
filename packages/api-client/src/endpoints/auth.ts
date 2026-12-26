import { createHttp, type CallOptions, type ClientOptions } from '../http';
import { statusReplySchema } from '../schemas/common';
import { accountSchema } from '../schemas/landlord';

export interface RegisterInput {
  fullName: string;
  mobile: string;
  whatsappNumber?: string;
  email: string;
  password: string;
  acceptTerms: true;
}

/** Landlord sign-up and sign-in. Admin sign-in is in admin.ts. */
export function createAuthApi(options: ClientOptions) {
  const http = createHttp({ ...options, credentials: 'include' });
  const post = (path: string, json?: unknown) => ({ method: 'POST' as const, path, json });

  return {
    register: (body: RegisterInput) =>
      http.json(statusReplySchema, post('/api/auth/register', body)),
    verifyEmail: (token: string) =>
      http.json(statusReplySchema, post('/api/auth/verify-email', { token })),
    resendVerification: (identifier: string) =>
      http.json(statusReplySchema, post('/api/auth/resend-verification', { identifier })),
    login: (body: { identifier: string; password: string; keepSignedIn?: boolean }) =>
      http.json(accountSchema, post('/api/auth/login', body)),
    logout: (call?: CallOptions) => http.send({ ...call, ...post('/api/auth/logout') }),
    forgotPassword: (identifier: string) =>
      http.json(statusReplySchema, post('/api/auth/forgot-password', { identifier })),
    resetPassword: (body: { token: string; password: string }) =>
      http.json(statusReplySchema, post('/api/auth/reset-password', body)),
  };
}

export type AuthApi = ReturnType<typeof createAuthApi>;
