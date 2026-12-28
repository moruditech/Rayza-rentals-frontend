import type { ListingCard } from '@rayza/api-client';

/** Same area first, then the closest rent. */
export function similarRooms(
  candidates: ListingCard[],
  room: Pick<ListingCard, 'slug' | 'rentCents' | 'area'>,
  count = 3,
): ListingCard[] {
  const unique = new Map(candidates.map((card) => [card.slug, card]));
  unique.delete(room.slug);
  const elsewhere = (card: ListingCard) =>
    Number(card.area.name !== room.area.name || card.area.townName !== room.area.townName);
  const gap = (card: ListingCard) => Math.abs(card.rentCents - room.rentCents);
  return [...unique.values()]
    .sort((a, b) => elsewhere(a) - elsewhere(b) || gap(a) - gap(b))
    .slice(0, count);
}
