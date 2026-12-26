import type { AdminListing, AdminReport } from '@rayza/api-client';
import { ADMIN_LISTINGS, ROOM_TYPE_LABELS, ROOMS, TERM_LABELS } from '@rayza/content';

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
