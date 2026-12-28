import type { Location, Sitemap } from '@rayza/api-client';
import { AREA_INDEX_MIN_ROOMS } from '@rayza/content';
import { areaPath } from '../search/places';

const PAGES = ['/', '/safety', '/about', '/terms', '/privacy', '/popia'];

export function sitemapEntries(data: Sitemap, siteUrl: string, places: Location[]) {
  return [
    ...PAGES.map((path) => ({ url: `${siteUrl}${path}` })),
    ...data.areas
      .filter((area) => area.rooms >= AREA_INDEX_MIN_ROOMS)
      .flatMap(({ id }) => {
        const area = places.find((place) => place.id === id);
        const path = area && areaPath(area, places);
        return path ? [{ url: `${siteUrl}${path}` }] : [];
      }),
    ...data.rooms.map((room) => ({
      url: `${siteUrl}/rooms/${encodeURIComponent(room.slug)}`,
      lastModified: room.updatedAt,
    })),
  ];
}
