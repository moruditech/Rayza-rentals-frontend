/** The warning shows for this long before the administrator is signed out. */
export const WARNING_SECONDS = 60;

export type IdleState = { kind: 'active' } | { kind: 'warn'; seconds: number } | { kind: 'out' };

export function idleState(lastActive: number, now: number, idleMinutes: number): IdleState {
  const left = Math.ceil((lastActive + idleMinutes * 60_000 - now) / 1000);
  if (left <= 0) return { kind: 'out' };
  return left <= WARNING_SECONDS ? { kind: 'warn', seconds: left } : { kind: 'active' };
}
