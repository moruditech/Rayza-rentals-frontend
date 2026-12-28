import { ApiError } from '@rayza/api-client';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { areaKey, areaPath, townOf } from '../../../../features/search/places';
import { parseSearch } from '../../../../features/search/search-params';
import { SearchView } from '../../../../features/search/search-view';
import { areaMetadata } from '../../../../features/seo/metadata';
import { ApiDown } from '../../../../features/site/api-down';
import { SiteShell } from '../../../../features/site/site-shell';
import { getLocations, searchRooms } from '../../../../lib/api';

type Props = { params: Promise<{ town: string; area: string }> };

const findPage = cache(async (town: string, slug: string) => {
  const places = await getLocations();
  const found = places.find(
    (place) =>
      place.type === 'area' &&
      place.active &&
      place.slug === slug &&
      townOf(place, places)?.slug === town,
  );
  return found && { area: found, key: areaKey(found, places), path: areaPath(found, places) ?? '' };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { town, area: slug } = await params;
  try {
    const page = await findPage(town, slug);
    if (!page) return {};
    const { total } = await searchRooms({ areaId: page.area.id });
    return areaMetadata(page.area.name, page.path, total);
  } catch (error) {
    // The page itself shows that the API cannot be reached.
    if (error instanceof ApiError) return { robots: { index: false } };
    throw error;
  }
}

export default async function AreaPage({ params }: Props) {
  const { town, area: slug } = await params;
  let found: Awaited<ReturnType<typeof findPage>>;
  try {
    found = await findPage(town, slug);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return (
      <SiteShell currentPath="/">
        <ApiDown
          error={error}
          retryHref={`/areas/${encodeURIComponent(town)}/${encodeURIComponent(slug)}`}
        />
      </SiteShell>
    );
  }
  if (!found) notFound();
  return <SearchView state={{ ...parseSearch({}), area: found.key }} areaPage />;
}
