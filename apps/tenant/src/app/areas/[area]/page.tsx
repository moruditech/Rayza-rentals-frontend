import { ApiError } from '@rayza/api-client';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { parseSearch } from '../../../features/search/search-params';
import { SearchView } from '../../../features/search/search-view';
import { areaMetadata } from '../../../features/seo/metadata';
import { ApiDown } from '../../../features/site/api-down';
import { SiteShell } from '../../../features/site/site-shell';
import { getLocations, searchRooms } from '../../../lib/api';

type Props = { params: Promise<{ area: string }> };

const findAreaBySlug = cache(async (slug: string) =>
  (await getLocations()).find(
    (place) => place.type === 'area' && place.active && place.slug === slug,
  ),
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area: slug } = await params;
  try {
    const area = await findAreaBySlug(slug);
    if (!area) return {};
    const { total } = await searchRooms({ areaId: area.id });
    return areaMetadata(area.name, area.slug, total);
  } catch (error) {
    // The page itself shows that the API cannot be reached.
    if (error instanceof ApiError) return { robots: { index: false } };
    throw error;
  }
}

export default async function AreaPage({ params }: Props) {
  const { area: slug } = await params;
  let found: Awaited<ReturnType<typeof findAreaBySlug>>;
  try {
    found = await findAreaBySlug(slug);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return (
      <SiteShell currentPath="/">
        <ApiDown error={error} retryHref={`/areas/${encodeURIComponent(slug)}`} />
      </SiteShell>
    );
  }
  if (!found) notFound();
  return <SearchView state={{ ...parseSearch({}), area: found.slug }} areaPage />;
}
