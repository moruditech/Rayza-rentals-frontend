import type { Account } from '@rayza/api-client';
import { useMutation, useQuery } from '@tanstack/react-query';
import { authApi, landlordApi } from '../../lib/api';
import { hasCode } from '../../lib/problem';
import { SESSION_KEY } from '../../lib/query-client';

async function readSession(signal: AbortSignal): Promise<Account | null> {
  try {
    return await landlordApi.account({ signal });
  } catch (error) {
    if (hasCode(error, 'UNAUTHENTICATED')) return null;
    throw error;
  }
}

/** The signed-in landlord from /api/me, or null. Nothing is kept in browser storage. */
export function useSession() {
  return useQuery({
    queryKey: SESSION_KEY,
    queryFn: ({ signal }) => readSession(signal),
    staleTime: 60_000,
  });
}

/** A full reload afterwards, so nothing about this landlord stays in memory. */
export function useSignOut() {
  const leave = () => window.location.assign('/login');
  return useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: leave,
    onError: (error) => {
      // The session had already ended.
      if (hasCode(error, 'UNAUTHENTICATED')) leave();
    },
  });
}
