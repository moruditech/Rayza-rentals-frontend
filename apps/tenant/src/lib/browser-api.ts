import type { PublicApi } from '@rayza/api-client';
import { publicEnv } from './env';

let api: Promise<PublicApi> | undefined;

/**
 * The API as the visitor's browser reaches it. Loaded on first use, so the client code is not part of
 * the first page load.
 */
export function browserApi(): Promise<PublicApi> {
  api ??= import('@rayza/api-client').then(({ createPublicApi }) =>
    createPublicApi({ baseUrl: publicEnv.NEXT_PUBLIC_API_URL }),
  );
  return api;
}

/** Reads an ApiError without loading the client into the page. */
export function errorInfo(error: unknown) {
  const { kind, retryAfterSeconds } = (error ?? {}) as {
    kind?: string;
    retryAfterSeconds?: number;
  };
  return { kind, retryAfterSeconds };
}
