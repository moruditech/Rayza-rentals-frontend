import type { Sitemap } from '@rayza/api-client';
import { AREA_INDEX_MIN_ROOMS } from '@rayza/content';

const PAGES = ['/', '/safety', '/about', '/terms', '/privacy', '/popia'];

export function sitemapEntries(data: Sitemap, siteUrl: string) {
  return [
    ...PAGES.map((path) => ({ url: `${siteUrl}${path}` })),
    ...data.areas
      .filter((area) => area.rooms >= AREA_INDEX_MIN_ROOMS)
      .map((area) => ({ url: `${siteUrl}/areas/${encodeURIComponent(area.slug)}` })),
    ...data.rooms.map((room) => ({
      url: `${siteUrl}/rooms/${encodeURIComponent(room.slug)}`,
      lastModified: room.updatedAt,
    })),
  ];
}
