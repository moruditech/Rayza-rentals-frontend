import type { AdminListing, AdminReport } from '@rayza/api-client';
import { ADMIN_LISTINGS, ROOM_TYPE_LABELS, ROOMS, TERM_LABELS } from '@rayza/content';
import { formatRand } from '@rayza/utils';

export function roomTitle(room: {
  roomType: AdminListing['roomType'];
  areaName: string | null;
}): string {
  const type = room.roomType ? ROOM_TYPE_LABELS[room.roomType] : ROOMS.genericRoom;
  return `${type} in ${room.areaName ?? ROOMS.yourArea}`;
}

/** "Month to month, water included" */
export function termsText(terms: AdminListing['terms']): string {
  const stated = (Object.keys(TERM_LABELS) as (keyof typeof TERM_LABELS)[])
    .filter((term) => terms[term])
    .map((term, index) => (index ? TERM_LABELS[term].toLowerCase() : TERM_LABELS[term]));
  return stated.join(', ') || ADMIN_LISTINGS.noTerms;
}

/** An open "photo used elsewhere" item about this room, on either side of the match. */
export function hasPhotoMatch(listingId: string, reports: AdminReport[]): boolean {
  return reports.some(
    (report) =>
      report.kind === 'reused_photo' &&
      (report.room?.id === listingId || report.relatedRoomId === listingId),
  );
}

export interface Change {
  label: string;
  before: string;
  after: string;
}

/** The values that differ from the approved version. Photos are compared separately. */
export function changesOf(listing: AdminListing): Change[] {
  const { previous } = listing;
  if (!previous) return [];
  const money = (cents: number | null) => (cents === null ? '' : formatRand(cents));
  const rows: Change[] = [
    {
      label: ADMIN_LISTINGS.rent,
      before: money(previous.rentCents),
      after: money(listing.rentCents),
    },
    { label: ADMIN_LISTINGS.area, before: previous.areaName, after: listing.area?.name ?? '' },
    { label: ADMIN_LISTINGS.address, before: previous.exactAddress, after: listing.exactAddress },
    { label: ADMIN_LISTINGS.phone, before: previous.mobile ?? '', after: listing.mobile ?? '' },
    {
      label: ADMIN_LISTINGS.whatsapp,
      before: previous.whatsappNumber ?? '',
      after: listing.whatsappNumber ?? '',
    },
  ];
  return rows.filter((row) => row.before !== row.after);
}

export function photosChanged(listing: AdminListing): boolean {
  if (!listing.previous) return false;
  const ids = (photos: { id: string }[]) =>
    photos
      .map((photo) => photo.id)
      .sort()
      .join();
  return ids(listing.photos) !== ids(listing.previous.photos);
}
