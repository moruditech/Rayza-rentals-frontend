import type { PublicListing } from '@rayza/api-client';

/** The API takes this many slugs in one request. */
const BATCH = 50;

interface SavedApi {
  saved(slugs: string[]): Promise<{ items: PublicListing[] }>;
}

/** The saved rooms still open, by slug. */
export async function loadSaved(
  api: SavedApi,
  slugs: string[],
): Promise<Record<string, PublicListing>> {
  const batches = [];
  for (let at = 0; at < slugs.length; at += BATCH) batches.push(slugs.slice(at, at + BATCH));
  const replies = await Promise.all(batches.map((batch) => api.saved(batch)));
  const open = replies.flatMap((reply) => reply.items).filter((room) => !room.taken);
  return Object.fromEntries(open.map((room) => [room.slug, room]));
}
