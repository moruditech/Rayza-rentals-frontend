import { ApiError } from '@rayza/api-client';
import { PROBLEMS, TWO_STEP } from '@rayza/content';

/** Our wording for a failed call. The API's own message is never shown. */
export function problemText(error: unknown): string {
  if (!(error instanceof ApiError)) return PROBLEMS.server;
  if (error.kind === 'rate_limited') {
    return `${PROBLEMS.limited} ${PROBLEMS.wait(error.retryAfterSeconds)}`;
  }
  if (error.kind === 'forbidden') return PROBLEMS.forbidden;
  return error.requestId
    ? `${PROBLEMS.server} ${PROBLEMS.requestId}: ${error.requestId}`
    : PROBLEMS.server;
}

export function hasCode(error: unknown, ...codes: string[]): boolean {
  return error instanceof ApiError && codes.includes(error.code);
}

/** The names of our form fields that the API refused. */
export function refusedFields<Field extends string>(
  error: unknown,
  known: readonly Field[],
): Field[] {
  if (!(error instanceof ApiError)) return [];
  return known.filter((field) => field in error.fields);
}

/** Words for a refused step while turning two-step on or off. */
export function twoStepProblem(error: unknown): string {
  if (refusedFields(error, ['password']).length) return TWO_STEP.wrongPassword;
  if (refusedFields(error, ['code']).length) return TWO_STEP.refused;
  if (hasCode(error, 'FEATURE_UNAVAILABLE', 'SERVICE_UNAVAILABLE')) return TWO_STEP.notSent;
  return problemText(error);
}

/** Words for an account that cannot be made because someone already has the email or number. */
export function takenProblem(
  error: unknown,
  words: { email: string; mobile: string },
): string | null {
  if (!hasCode(error, 'CONFLICT')) return null;
  const [field] = refusedFields(error, ['email', 'mobile']);
  return field ? words[field] : null;
}
