import type { ListingCard, PublicListing } from '@rayza/api-client';
import { TERM_LABELS } from '@rayza/content';

/** A full room as the list shape. In a full room the terms are flags, not a list. */
export function toCard(room: PublicListing): ListingCard {
  const terms = Object.keys(TERM_LABELS) as (keyof typeof TERM_LABELS)[];
  return { ...room, terms: terms.filter((term) => room.terms[term]) };
}
