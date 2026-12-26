import { createAdminApi } from '@rayza/api-client';
import { env } from './env';
import { queryClient, SESSION_KEY } from './query-client';

export const adminApi = createAdminApi({
  baseUrl: env.VITE_API_URL,
  // A 401 on any call ends the session once; RequireSession then sends the visitor to sign in.
  onUnauthenticated: () => queryClient.setQueryData(SESSION_KEY, null),
});
