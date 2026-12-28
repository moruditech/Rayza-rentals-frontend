import type { Location, PublicListing } from '@rayza/api-client';

/** Areas and the towns they belong to. Two towns may each have an area with the same name. */

export const townOf = (area: Location, places: Location[]) =>
  places.find((place) => place.type === 'town' && place.id === area.parentId);

const isArea = (place: Location) => place.type === 'area' && place.active;

/** The area's value in a search address: its slug, with the town in front only when two share it. */
export function areaKey(area: Location, places: Location[]): string {
  const shared = places.some(
    (other) => isArea(other) && other.id !== area.id && other.slug === area.slug,
  );
  const town = shared ? townOf(area, places) : undefined;
  return town ? `${town.slug}.${area.slug}` : area.slug;
}

/** Without a town, the oldest area wins, so that addresses shared before keep working. */
export function findArea(places: Location[], key: string | undefined): Location | undefined {
  if (!key) return undefined;
  const [first = '', second] = key.split('.');
  const slug = second ?? first;
  return places
    .filter(
      (place) =>
        isArea(place) &&
        place.slug === slug &&
        (second === undefined || townOf(place, places)?.slug === first),
    )
    .sort((a, b) => a.id.localeCompare(b.id))[0];
}

/** /areas/witbank/klarinet. */
export function areaPath(area: Location, places: Location[]): string | undefined {
  const town = townOf(area, places);
  return town
    ? `/areas/${encodeURIComponent(town.slug)}/${encodeURIComponent(area.slug)}`
    : undefined;
}

/** The area a public room is in. A room names its area and town, not their ids. */
export const areaOfRoom = (places: Location[], at: PublicListing['area']) =>
  places.find(
    (place) =>
      isArea(place) && place.name === at.name && townOf(place, places)?.name === at.townName,
  );
