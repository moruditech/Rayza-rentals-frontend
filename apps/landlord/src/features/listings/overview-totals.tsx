import { OVERVIEW } from '@rayza/content';
import { KpiStrip } from '@rayza/ui';
import { inTab, type Room } from './model';

export function OverviewTotals({ rooms }: { rooms: Room[] }) {
  const views = rooms.reduce((sum, room) => sum + room.views, 0);
  const contacts = rooms.reduce((sum, room) => sum + room.contacts, 0);
  const count = (status: string) => rooms.filter((r) => r.listing.status === status).length;

  return (
    <KpiStrip
      items={[
        { label: OVERVIEW.views, value: views, note: OVERVIEW.acrossRooms(rooms.length) },
        {
          label: OVERVIEW.contactTaps,
          value: contacts,
          note: OVERVIEW.ofViews(views ? Math.round((contacts / views) * 100) : 0),
        },
        {
          label: OVERVIEW.liveRooms,
          value: count('active'),
          note: OVERVIEW.visibleToTenants,
        },
        {
          label: OVERVIEW.inReview,
          value: rooms.filter((room) => inTab(room, 'pending_review')).length,
          note: OVERVIEW.workingDay,
        },
      ]}
    />
  );
}
