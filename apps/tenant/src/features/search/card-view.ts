import type { ListingCard } from '@rayza/api-client';
import {
  INCLUSION_LABELS,
  ROOM_TYPE_LABELS,
  SOON,
  TERM_LABELS,
  type Tier,
} from '@rayza/content';
import { daysSince, dayText } from '@rayza/utils';

export const roomTitle = (card: Pick<ListingCard, 'roomType' | 'area'>) =>
  `${card.roomType ? ROOM_TYPE_LABELS[card.roomType] : 'Room'} in ${card.area.name}`;

export const toTier = (tier: ListingCard['tier']): Tier =>
  tier === 'visited' ? 'visited' : 'documents';

/** "Month-to-month, no payslip required" */
export const termsText = (terms: ListingCard['terms']) =>
  terms
    .map((term, index) => (index ? TERM_LABELS[term].toLowerCase() : TERM_LABELS[term]))
    .join(', ');

export function cardView(card: ListingCard) {
  const title = roomTitle(card);
  const confirmed = card.lastConfirmedAvailableAt;
  return {
    href: `/rooms/${encodeURIComponent(card.slug)}`,
    title,
    image: card.thumbUrl ? { src: card.thumbUrl, alt: `Photo of the ${title}` } : null,
    rentCents: card.rentCents,
    terms: termsText(card.terms),
    inclusions: [
      ...card.inclusions.map((item) => INCLUSION_LABELS[item]),
      ...card.otherInclusions,
    ],
    tier: toTier(card.tier),
    confirmedDaysAgo: confirmed ? daysSince(confirmed) : null,
    soon: card.freeFrom ? SOON.label(dayText(card.freeFrom)) : null,
  };
}
