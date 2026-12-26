import type { Location } from '@rayza/api-client';

export interface Town {
  id: string;
  title: string;
  areas: Location[];
}

/** Each town with its province and the areas that are switched on. */
export function towns(locations: Location[]): Town[] {
  const byId = new Map(locations.map((location) => [location.id, location]));
  return locations
    .filter((location) => location.type === 'town' && location.active)
    .map((town) => ({
      id: town.id,
      title: [byId.get(town.parentId ?? '')?.name, town.name].filter(Boolean).join(', '),
      areas: locations
        .filter((area) => area.type === 'area' && area.parentId === town.id && area.active)
        .sort((a, b) => a.name.localeCompare(b.name)),
    }));
}

/** True when the town already has this area, switched off ones included. */
export function hasArea(locations: Location[], townId: string, name: string): boolean {
  const wanted = name.trim().toLowerCase();
  return locations.some(
    (area) => area.parentId === townId && area.name.trim().toLowerCase() === wanted,
  );
}
