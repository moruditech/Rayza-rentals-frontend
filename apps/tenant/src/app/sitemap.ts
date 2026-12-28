import type { MetadataRoute } from 'next';
import { sitemapEntries } from '../features/seo/sitemap-data';
import { getLocations, getSitemap } from '../lib/api';
import { publicEnv } from '../lib/env';

// Built on request, so a build does not need the API.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [data, places] = await Promise.all([getSitemap(), getLocations()]);
  return sitemapEntries(data, publicEnv.NEXT_PUBLIC_SITE_URL, places);
}
