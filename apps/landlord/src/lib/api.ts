import { createAuthApi, createLandlordApi, createPublicApi } from '@rayza/api-client';
import { env } from './env';
import { queryClient, SESSION_KEY } from './query-client';

const options = {
  baseUrl: env.VITE_API_URL,
  // A 401 on any call ends the session once; RequireSession then sends the visitor to sign in.
  onUnauthenticated: () => queryClient.setQueryData(SESSION_KEY, null),
};

export const authApi = createAuthApi(options);
export const landlordApi = createLandlordApi(options);
export const publicApi = createPublicApi({ baseUrl: env.VITE_API_URL });
