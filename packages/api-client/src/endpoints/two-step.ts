import type { createHttp } from '../http';
import { statusReplySchema } from '../schemas/common';
import { accountSchema, challengeSchema } from '../schemas/landlord';

/** Turning the emailed code on and off. Landlords and administrators have their own paths. */
export function twoStepApi(http: ReturnType<typeof createHttp>, base: string) {
  const post = (path: string, json: unknown) => ({
    method: 'POST' as const,
    path: `${base}/${path}`,
    json,
  });

  return {
    start: (password: string) => http.json(challengeSchema, post('start', { password })),
    confirm: (challenge: string, code: string) =>
      http.json(accountSchema, post('confirm', { challenge, code })),
    resend: (challenge: string) => http.json(statusReplySchema, post('resend', { challenge })),
    disable: (password: string) => http.json(accountSchema, post('disable', { password })),
  };
}
