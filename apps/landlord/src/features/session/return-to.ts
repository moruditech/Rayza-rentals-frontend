/** Where to go after signing in. Only paths inside this site are accepted. */
export function returnTo(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from;
  if (typeof from !== 'string') return '/';
  if (!from.startsWith('/') || from.startsWith('//') || from.startsWith('/\\')) return '/';
  return from === '/login' || from.startsWith('/login?') ? '/' : from;
}

/** What one sign-in page tells the next one. */
export interface AuthState {
  from?: string;
  flash?: string;
  identifier?: string;
}

export const authState = (state: unknown): AuthState => (state ?? {}) as AuthState;
