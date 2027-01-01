import type { Listing } from '@rayza/api-client';
import { describe, expect, it } from 'vitest';
import { attentionFor } from './attention';
import { buildRooms, inTab, nextSort, roomActions, sortRooms } from './model';

const now = new Date('2027-01-10T10:00:00.000Z');

const listing = (id: string, changes: Partial<Listing>): Listing => ({
  id,
  slug: id,
  status: 'active',
  propertyId: 'p1',
  area: { id: 'a1', name: 'Klarinet', townName: 'Witbank' },
  roomType: 'single_room',
  rentCents: 90000,
  depositCents: 0,
  inclusions: [],
  otherInclusions: [],
  freeFrom: null,
  sharing: 'private_room',
  occupants: null,
  rules: [],
  description: '',
  terms: {
    monthToMonth: true,
    weeklyPaymentAccepted: false,
    noPayslipRequired: false,
    shortStayAccepted: false,
  },
  availableFrom: null,
  photos: [],
  expiresAt: null,
  changesPending: false,
  reviewNote: null,
  tier: 'registered',
  createdAt: '2027-01-01T00:00:00.000Z',
  updatedAt: '2027-01-01T00:00:00.000Z',
  ...changes,
});

const rooms = buildRooms(
  [
    listing('live', { expiresAt: '2027-01-12T09:00:00.000Z' }),
    listing('draft', { status: 'draft', roomType: null, rentCents: null }),
    listing('no', { status: 'rejected', reviewNote: 'Photos are blurred.' }),
  ],
  [{ listingId: 'live', views: 5, whatsapp: 2, calls: 1, totalViews: 40, totalContacts: 4 }],
  [],
  now,
);

describe('rooms', () => {
  it('names a room, counts all time numbers and days left', () => {
    expect(rooms[0]).toMatchObject({
      title: 'Single room in Klarinet',
      views: 40,
      contacts: 4,
      daysLeft: 2,
    });
    expect(rooms[1]).toMatchObject({ title: 'Room in Klarinet', daysLeft: null });
  });

  it('filters and sorts', () => {
    expect(rooms.filter((room) => inTab(room, 'more')).map((r) => r.listing.id)).toEqual(['no']);
    const sorted = sortRooms(rooms, { key: 'views', direction: -1 });
    expect(sorted[0]?.listing.id).toBe('live');
    expect(nextSort({ key: 'views', direction: -1 }, 'views').direction).toBe(1);
    expect(nextSort({ key: 'views', direction: -1 }, 'room').direction).toBe(1);
  });

  it('offers only actions the API allows', () => {
    expect(roomActions('pending_review').more.map((a) => a.action)).toEqual(['copy']);
    expect(roomActions('suspended')).toEqual({ main: null, more: [] });
    expect(roomActions('rented').main?.action).toBe('relist');
    expect(roomActions('paused').more.map((a) => a.action)).toEqual(['resume', 'edit', 'copy']);
    expect(roomActions('draft').main?.action).toBe('edit');
  });

  it('lists what needs attention', () => {
    const ids = attentionFor(rooms, 'registered', false).map((item) => item.id);
    expect(ids).toEqual(['live-confirm', 'draft-draft', 'no-rejected', 'documents']);
    expect(attentionFor([], 'registered', true)).toEqual([]);
  });
});
