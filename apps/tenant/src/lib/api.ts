import { createPublicApi, tenantServerHeaders } from '@rayza/api-client';
import { cache } from 'react';
import { getServerEnv } from './env';

// Public reads are shared by every visitor, so they are cached and carry no visitor headers.
const api = () => createPublicApi({ baseUrl: getServerEnv().API_INTERNAL_URL, timeoutMs: 5_000 });

// The API asks for this tag to be dropped when something public changes (app/%5Finternal).
export const LISTINGS_TAG = 'listings';
const SEARCH = { next: { revalidate: 60, tags: [LISTINGS_TAG] } };
const ROOM = { next: { revalidate: 300, tags: [LISTINGS_TAG] } };

export const getLocations = cache(async () => (await api().locations(ROOM)).items);
export const searchRooms = (params: Parameters<ReturnType<typeof api>['search']>[0]) =>
  api().search(params, SEARCH);
export const getRoom = cache((slug: string) => api().listing(slug, ROOM));
export const getSitemap = () => api().sitemap(ROOM);

/** Never cached. The visitor's address goes with it, so the API's limit applies per visitor. */
export function checkReceipt(code: string, visitorIp: string | null) {
  const env = getServerEnv();
  return createPublicApi({
    baseUrl: env.API_INTERNAL_URL,
    timeoutMs: 5_000,
    headers: visitorIp ? tenantServerHeaders(env.TENANT_SERVER_SECRET, visitorIp) : {},
  }).receipt(code, { cache: 'no-store' });
}
