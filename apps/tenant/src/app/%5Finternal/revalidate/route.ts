import { revalidateTag } from 'next/cache';
import { LISTINGS_TAG } from '../../../lib/api';
import { getServerEnv } from '../../../lib/env';
import { sameSecret } from '../../../lib/secret';

/**
 * POST /_internal/revalidate, header x-revalidate-secret. The API calls this when a room changes, so
 * rented and removed rooms leave the site at once. ("%5F" is how Next.js writes a leading "_".)
 */
export function POST(request: Request) {
  if (!sameSecret(request.headers.get('x-revalidate-secret'), getServerEnv().REVALIDATE_SECRET)) {
    return new Response(null, { status: 401 });
  }
  // expire: 0 means the next visitor gets fresh data, not one more stale copy.
  revalidateTag(LISTINGS_TAG, { expire: 0 });
  return new Response(null, { status: 204 });
}
