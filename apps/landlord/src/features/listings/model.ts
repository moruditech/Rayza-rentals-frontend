import type {
  Listing,
  ListingStats,
  Property,
  RentState,
  RentSummary,
  WaitingCount,
} from '@rayza/api-client';
import {
  LISTING_STATUS_LABELS,
  RENT,
  ROOM_TYPE_LABELS,
  ROOMS,
  SOON,
  WAITING,
} from '@rayza/content';
import { dayText, sastDate } from '@rayza/utils';

export interface Room {
  listing: Listing;
  title: string;
  area: string;
  landmark: string;
  views: number;
  contacts: number;
  /** Null unless the room is live. */
  daysLeft: number | null;
  /** People on the waiting list. */
  waiting: number;
  /** Null when no tenant is recorded. */
  rent: RentState | null;
}

/** With several tenants, the room shows the one most in need of attention. */
const RENT_ORDER: RentState[] = ['late', 'part_paid', 'due', 'paid'];
const worstRent = (items: RentSummary[]): RentState | null =>
  RENT_ORDER.find((state) => items.some((item) => item.state === state)) ?? null;

/** "Coming soon: 1 February 2027 · 3 waiting · Rent: Late", or nothing. */
export function roomNote({ listing, waiting, rent }: Room, today = sastDate()): string {
  const soon = listing.freeFrom && listing.freeFrom >= today ? listing.freeFrom : null;
  return [
    listing.changesPending ? ROOMS.changesInReview : '',
    soon ? SOON.label(dayText(soon)) : '',
    waiting > 0 ? WAITING.count(waiting) : '',
    rent ? RENT.line(RENT.states[rent]) : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

const DAY_MS = 86_400_000;

export function daysLeft(expiresAt: string | null, now: Date): number | null {
  if (expiresAt === null) return null;
  return Math.max(0, Math.ceil((Date.parse(expiresAt) - now.getTime()) / DAY_MS));
}

export function buildRooms(
  listings: Listing[],
  stats: ListingStats['items'],
  properties: Property[],
  now: Date,
  waiting: WaitingCount[] = [],
  rent: RentSummary[] = [],
): Room[] {
  return listings.map((listing) => {
    const counted = stats.find((item) => item.listingId === listing.id);
    const property = properties.find((item) => item.id === listing.propertyId);
    const area = listing.area?.name ?? property?.areaName ?? ROOMS.yourArea;
    const type = listing.roomType ? ROOM_TYPE_LABELS[listing.roomType] : ROOMS.genericRoom;
    return {
      listing,
      title: `${type} in ${area}`,
      area,
      landmark: property?.landmarks || ROOMS.noLandmark,
      views: counted?.totalViews ?? 0,
      contacts: counted?.totalContacts ?? 0,
      daysLeft: listing.status === 'active' ? daysLeft(listing.expiresAt, now) : null,
      waiting: waiting.find((item) => item.listingId === listing.id)?.count ?? 0,
      rent: worstRent(rent.filter((item) => item.listingId === listing.id)),
    };
  });
}

export type TabId = 'all' | 'active' | 'pending_review' | 'draft' | 'more';

const NEEDS_ACTION: readonly Listing['status'][] = ['rejected', 'flagged', 'paused', 'expired'];

export function inTab(room: Room, tab: TabId): boolean {
  if (tab === 'all') return true;
  if (tab === 'more') return NEEDS_ACTION.includes(room.listing.status);
  // A live room with changes waiting is in review as well.
  if (tab === 'pending_review' && room.listing.changesPending) return true;
  return room.listing.status === tab;
}

export type SortKey = 'room' | 'status' | 'rent' | 'views' | 'contacts' | 'expires';
export interface Sort {
  key: SortKey;
  direction: 1 | -1;
}

const SORT_VALUE: Record<SortKey, (room: Room) => string | number> = {
  room: (room) => room.title,
  status: (room) => LISTING_STATUS_LABELS[room.listing.status],
  rent: (room) => room.listing.rentCents ?? 0,
  views: (room) => room.views,
  contacts: (room) => room.contacts,
  expires: (room) => room.daysLeft ?? 999,
};

export function sortRooms(rooms: Room[], { key, direction }: Sort): Room[] {
  const value = SORT_VALUE[key];
  return [...rooms].sort((a, b) => {
    const x = value(a);
    const y = value(b);
    return (x > y ? 1 : x < y ? -1 : 0) * direction;
  });
}

/** The same column again reverses it. Text starts A to Z, numbers start high. */
export function nextSort(current: Sort, key: SortKey): Sort {
  if (current.key === key) return { key, direction: current.direction === 1 ? -1 : 1 };
  return { key, direction: key === 'room' || key === 'status' ? 1 : -1 };
}

export type RoomAction =
  | 'edit'
  | 'delete'
  | 'pause'
  | 'resume'
  | 'rented'
  | 'renew'
  | 'relist'
  | 'comingSoon'
  | 'rent'
  | 'copy';
export interface ActionButton {
  action: RoomAction;
  label: string;
  danger?: boolean;
}

/** Only what the API allows from each status. */
export function roomActions(
  status: Listing['status'],
  hasTenant = false,
): { main: ActionButton | null; more: ActionButton[] } {
  const actions = statusActions(status);
  // A tenant can still be on record after the room is listed again.
  if (hasTenant && status !== 'rented') actions.more.push({ action: 'rent', label: RENT.title });
  if (!['draft', 'rejected', 'suspended'].includes(status)) {
    actions.more.push({ action: 'copy', label: ROOMS.actions.copy });
  }
  return actions;
}

function statusActions(status: Listing['status']): {
  main: ActionButton | null;
  more: ActionButton[];
} {
  const { actions } = ROOMS;
  const remove: ActionButton = { action: 'delete', label: actions.delete, danger: true };
  const edit: ActionButton = { action: 'edit', label: actions.edit };
  const rented: ActionButton = { action: 'rented', label: actions.rented };
  const renew: ActionButton = { action: 'renew', label: actions.renew };
  switch (status) {
    case 'draft':
    case 'rejected':
      return { main: { action: 'edit', label: actions.continue }, more: [remove] };
    case 'active':
      return { main: edit, more: [{ action: 'pause', label: actions.pause }, rented] };
    case 'paused':
      return { main: renew, more: [{ action: 'resume', label: actions.resume }, edit] };
    case 'expired':
      return { main: renew, more: [edit] };
    case 'flagged':
      return { main: edit, more: [rented] };
    case 'rented':
      return {
        main: { action: 'relist', label: actions.relist },
        more: [
          edit,
          { action: 'comingSoon', label: SOON.action },
          { action: 'rent', label: RENT.title },
          remove,
        ],
      };
    default:
      return { main: null, more: [] };
  }
}

export type Tier = 'registered' | 'documents_checked' | 'visited';
