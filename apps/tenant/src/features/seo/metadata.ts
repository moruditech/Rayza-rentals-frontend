import type { PublicListing } from '@rayza/api-client';
import { AREA_INDEX_MIN_ROOMS } from '@rayza/content';
import { formatRand } from '@rayza/utils';
import type { Metadata } from 'next';
import { roomTitle } from '../search/card-view';

const SITE = 'Rayza Rentals';

/** Title, description, canonical address and share tags for one page. */
export function pageMetadata({
  title,
  description,
  path,
  image,
  index = true,
}: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  index?: boolean;
}): Metadata {
  return {
    title: `${title} | ${SITE}`,
    description,
    alternates: index ? { canonical: path } : undefined,
    robots: index ? undefined : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE,
      locale: 'en_ZA',
      type: 'website',
      images: image ? [image] : undefined,
    },
  };
}

/** Filtered, sorted and later pages of the search are followed but not indexed. */
export const searchMetadata = (params: Record<string, unknown>): Metadata =>
  pageMetadata({
    title: 'Rooms to rent in Witbank',
    description:
      'Verified rooms to rent in Witbank (eMalahleni). Free for tenants, no account needed.',
    path: '/',
    index: Object.keys(params).length === 0,
  });

export const areaMetadata = (name: string, slug: string, rooms: number): Metadata =>
  pageMetadata({
    title: `Rooms to rent in ${name}, Witbank`,
    description: `Verified rooms to rent in ${name}, Witbank (eMalahleni). Contact landlords directly, free.`,
    path: `/areas/${encodeURIComponent(slug)}`,
    index: rooms >= AREA_INDEX_MIN_ROOMS,
  });

export function roomMetadata(room: PublicListing): Metadata {
  const rent = `${formatRand(room.rentCents)} per month`;
  const summary = room.description.replace(/\s+/g, ' ').trim();
  const description = summary
    ? summary.length > 155
      ? `${summary.slice(0, 154).trimEnd()}…`
      : summary
    : `${roomTitle(room)}, ${rent}. See photos and contact the landlord.`;
  return pageMetadata({
    title: `${roomTitle(room)}, ${rent}`,
    description,
    path: `/rooms/${encodeURIComponent(room.slug)}`,
    image: room.shareImageUrl ?? room.photos[0]?.displayUrl,
    index: !room.taken,
  });
}
