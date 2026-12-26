import type { Account } from '@rayza/api-client';
import { useMutation, useQuery } from '@tanstack/react-query';
import { adminApi } from '../../lib/api';
import { hasCode } from '../../lib/problem';
import { SESSION_KEY } from '../../lib/query-client';

async function readSession(signal: AbortSignal): Promise<Account | null> {
  try {
    return await adminApi.account({ signal });
  } catch (error) {
    if (hasCode(error, 'UNAUTHENTICATED')) return null;
    throw error;
  }
}

/** The signed-in administrator, or null. Nothing is kept in browser storage. */
export function useSession() {
  return useQuery({
    queryKey: SESSION_KEY,
    queryFn: ({ signal }) => readSession(signal),
    staleTime: 60_000,
  });
}

/** A full reload afterwards, so nothing about anyone stays in memory. */
export function useSignOut() {
  return useMutation({
    mutationFn: async (reason: 'asked' | 'idle') => {
      await adminApi.logout();
      return reason;
    },
    onSuccess: (reason) => window.location.assign(reason === 'idle' ? '/login?idle=1' : '/login'),
    onError: (error) => {
      // The session had already ended.
      if (hasCode(error, 'UNAUTHENTICATED')) window.location.assign('/login');
    },
  });
}
