import { ApiError, type ListingCard, type PublicListing } from '@rayza/api-client';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RoomView } from '../../../features/room/room-view';
import { areaOfRoom, areaPath } from '../../../features/search/places';
import { similarRooms } from '../../../features/room/similar';
import { JsonLd } from '../../../features/seo/json-ld';
import { roomMetadata } from '../../../features/seo/metadata';
import { roomStructuredData } from '../../../features/seo/structured-data';
import { ApiDown } from '../../../features/site/api-down';
import { SiteShell } from '../../../features/site/site-shell';
import { getLocations, getRoom, searchRooms } from '../../../lib/api';
import { publicEnv } from '../../../lib/env';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    return roomMetadata(await getRoom((await params).slug));
  } catch (error) {
    // A missing room shows the not-found page, which search engines do not index.
    if (error instanceof ApiError) return { robots: { index: false } };
    throw error;
  }
}

async function roomAreaPath(at: PublicListing['area']) {
  try {
    const places = await getLocations();
    const area = areaOfRoom(places, at);
    return area && areaPath(area, places);
  } catch (error) {
    if (error instanceof ApiError) return undefined;
    throw error;
  }
}

/** Extra content: if it cannot be loaded, the room page still shows. */
async function findSimilar(room: PublicListing): Promise<ListingCard[]> {
  try {
    const area = areaOfRoom(await getLocations(), room.area);
    const [nearby, any] = await Promise.all([
      area ? searchRooms({ areaId: area.id }) : null,
      searchRooms({}),
    ]);
    return similarRooms([...(nearby?.items ?? []), ...any.items], room);
  } catch (error) {
    if (error instanceof ApiError) return [];
    throw error;
  }
}

export default async function RoomPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ photo?: string }>;
}) {
  const { slug } = await params;
  let room: PublicListing;
  try {
    room = await getRoom(slug);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    if (error.kind === 'not_found') notFound();
    return (
      <SiteShell currentPath="/">
        <ApiDown error={error} retryHref={`/rooms/${encodeURIComponent(slug)}`} />
      </SiteShell>
    );
  }
  const photo = Number((await searchParams).photo ?? 1) - 1;
  return (
    <SiteShell currentPath="/">
      <JsonLd
        data={roomStructuredData(
          room,
          publicEnv.NEXT_PUBLIC_SITE_URL,
          await roomAreaPath(room.area),
        )}
      />
      <RoomView room={room} similar={await findSimilar(room)} photo={Math.trunc(photo)} />
    </SiteShell>
  );
}
