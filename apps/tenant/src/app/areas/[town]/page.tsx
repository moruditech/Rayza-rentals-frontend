import { ApiError } from '@rayza/api-client';
import { notFound, permanentRedirect } from 'next/navigation';
import { areaPath, findArea } from '../../../features/search/places';
import { ApiDown } from '../../../features/site/api-down';
import { SiteShell } from '../../../features/site/site-shell';
import { getLocations } from '../../../lib/api';

/**
 * Area links used to be /areas/{area}. They are sent on to /areas/{town}/{area}.
 * The segment is named "town" because Next.js needs one name at this level.
 */
export default async function OldAreaLink({ params }: { params: Promise<{ town: string }> }) {
  const { town: slug } = await params;
  let path: string | undefined;
  try {
    const places = await getLocations();
    const area = findArea(places, slug);
    path = area && areaPath(area, places);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return (
      <SiteShell currentPath="/">
        <ApiDown error={error} retryHref={`/areas/${encodeURIComponent(slug)}`} />
      </SiteShell>
    );
  }
  if (!path) notFound();
  permanentRedirect(path);
}
