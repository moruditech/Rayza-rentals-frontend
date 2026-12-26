import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    // The API client already retries a GET. 'always' shows an error instead of pausing offline.
    queries: {
      retry: false,
      staleTime: 30_000,
      // Another administrator may have acted while this tab was in the background.
      refetchOnWindowFocus: true,
      networkMode: 'always',
    },
    mutations: { retry: false, networkMode: 'always' },
  },
});

export const SESSION_KEY = ['session'] as const;
