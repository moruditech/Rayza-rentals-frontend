import { LISTINGS, OVERVIEW } from '@rayza/content';
import { Panel } from '@rayza/ui';
import { sortRooms, type Room } from './model';
import { RoomRows } from './room-rows';

export function RecentRooms({ rooms }: { rooms: Room[] }) {
  const top = sortRooms(rooms, { key: 'views', direction: -1 }).slice(0, 5);
  const { columns } = LISTINGS;

  return (
    <Panel
      title={OVERVIEW.yourRooms}
      extra={<a href="/listings">{OVERVIEW.viewAll(rooms.length)}</a>}
    >
      <div className="th-r cmp" aria-hidden="true">
        <span>{columns.room}</span>
        <span>{columns.status}</span>
        <span className="num">{columns.rent}</span>
        <span className="num">{columns.views}</span>
      </div>
      <RoomRows rooms={top} />
    </Panel>
  );
}
