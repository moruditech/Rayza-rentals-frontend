import type { PublicListing } from '@rayza/api-client';
import { roomTitle } from '../search/card-view';

/** "<" is escaped, so text typed by a landlord cannot close the script tag. */
export const jsonLdText = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

export function roomStructuredData(
  room: PublicListing,
  siteUrl: string,
  areaSlug: string | undefined,
) {
  const url = `${siteUrl}/rooms/${encodeURIComponent(room.slug)}`;
  const trail = [
    { name: 'All rooms', item: `${siteUrl}/` },
    ...(areaSlug
      ? [{ name: room.area.name, item: `${siteUrl}/areas/${encodeURIComponent(areaSlug)}` }]
      : []),
    { name: roomTitle(room), item: url },
  ];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Accommodation',
        name: roomTitle(room),
        url,
        description: room.description || undefined,
        image: room.photos.flatMap((photo) => photo.displayUrl ?? []),
        address: {
          '@type': 'PostalAddress',
          addressLocality: `${room.area.name}, ${room.area.townName}`,
          addressCountry: 'ZA',
        },
      },
      {
        '@type': 'Offer',
        url,
        price: room.rentCents / 100,
        priceCurrency: 'ZAR',
        availability: room.taken
          ? 'https://schema.org/SoldOut'
          : room.freeFrom
            ? 'https://schema.org/PreOrder'
            : 'https://schema.org/InStock',
        itemOffered: { '@type': 'Accommodation', name: roomTitle(room) },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: trail.map((step, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          ...step,
        })),
      },
    ],
  };
}
