import { ADMIN_DIALOG } from '@rayza/content';

/** What is wrong with a reason, or null. The API needs 3 characters to 500. */
export function reasonProblem(reason: string): string | null {
  const text = reason.trim();
  if (!text) return ADMIN_DIALOG.needReason;
  return text.length < 3 ? ADMIN_DIALOG.shortReason : null;
}
