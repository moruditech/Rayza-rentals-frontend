import { OVERVIEW, ROOMS } from '@rayza/content';
import type { Room, RoomAction, Tier } from './model';

export interface Attention {
  id: string;
  tone: 'warning' | 'bad' | 'info';
  title: string;
  text: string;
  room?: Room;
  actions: { action: RoomAction; label: string; primary?: boolean }[];
  link?: { href: string; label: string };
}

const CONFIRM_WITHIN_DAYS = 3;

export function attentionFor(rooms: Room[], tier: Tier | undefined, hasDocuments: boolean) {
  const { actions } = ROOMS;
  const items: Attention[] = [];
  for (const room of rooms) {
    const { id, status, reviewNote, photos } = room.listing;
    const add = (kind: string, item: Omit<Attention, 'id' | 'room'>) =>
      items.push({ ...item, id: `${id}-${kind}`, room });

    if (status === 'active' && room.daysLeft !== null && room.daysLeft <= CONFIRM_WITHIN_DAYS) {
      add('confirm', {
        tone: 'warning',
        title: OVERVIEW.confirmTitle(room.title),
        text: OVERVIEW.confirmText(room.daysLeft),
        actions: [
          { action: 'renew', label: actions.yesStillAvailable, primary: true },
          { action: 'rented', label: actions.itIsRented },
        ],
      });
    }
    if (status === 'flagged') {
      add('flagged', {
        tone: 'bad',
        title: OVERVIEW.flaggedTitle(room.title),
        text: OVERVIEW.flaggedText,
        actions: [{ action: 'rented', label: actions.rented }],
      });
    }
    if (status === 'rejected') {
      add('rejected', {
        tone: 'bad',
        title: OVERVIEW.rejectedTitle(room.title),
        text: reviewNote ?? '',
        actions: [{ action: 'edit', label: actions.fix, primary: true }],
      });
    } else if (reviewNote) {
      add('changes', {
        tone: 'info',
        title: OVERVIEW.changesTitle(room.title),
        text: reviewNote,
        actions: [{ action: 'edit', label: actions.editListing, primary: true }],
      });
    }
    if (status === 'draft') {
      add('draft', {
        tone: 'info',
        title: OVERVIEW.draftTitle(room.area),
        text: OVERVIEW.draftText(photos.length),
        actions: [{ action: 'edit', label: actions.continue, primary: true }],
      });
    }
  }
  if (tier === 'registered' && !hasDocuments) {
    items.push({
      id: 'documents',
      tone: 'info',
      title: OVERVIEW.documentsTitle,
      text: OVERVIEW.documentsText,
      actions: [],
      link: { href: '/verification', label: actions.startVerification },
    });
  }
  return items;
}
