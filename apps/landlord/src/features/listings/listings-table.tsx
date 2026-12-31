import { LISTINGS, ROOMS } from '@rayza/content';
import { buttonClass, Callout, Icon, Tabs } from '@rayza/ui';
import { useState } from 'react';
import {
  inTab,
  nextSort,
  sortRooms,
  type Room,
  type RoomAction,
  type Sort,
  type SortKey,
  type TabId,
} from './model';
import { RoomRows } from './room-rows';

const TABS = Object.keys(LISTINGS.tabs) as TabId[];
const COLUMNS = Object.keys(LISTINGS.columns) as SortKey[];
const NUMERIC: SortKey[] = ['rent', 'views', 'contacts', 'expires'];

export function ListingsTable({
  rooms,
  busy,
  onAction,
}: {
  rooms: Room[];
  busy: boolean;
  onAction: (id: string, action: RoomAction) => void;
}) {
  const [tab, setTab] = useState<TabId>('all');
  const [sort, setSort] = useState<Sort>({ key: 'views', direction: -1 });
  const rows = sortRooms(
    rooms.filter((room) => inTab(room, tab)),
    sort,
  );
  const notes = rows.filter(
    ({ listing }) => listing.status === 'rejected' || listing.reviewNote !== null,
  );

  return (
    <>
      <section className="pn">
        <Tabs
          label={LISTINGS.tabsLabel}
          selected={tab}
          onSelect={setTab}
          tabs={TABS.map((id) => ({
            id,
            label: LISTINGS.tabs[id],
            count: rooms.filter((room) => inTab(room, id)).length,
          }))}
        />
        <div className="th-r">
          {COLUMNS.map((key) => (
            <button
              key={key}
              type="button"
              className={NUMERIC.includes(key) ? 'num' : undefined}
              aria-pressed={sort.key === key}
              data-sort={
                sort.key === key ? (sort.direction > 0 ? 'ascending' : 'descending') : undefined
              }
              onClick={() => setSort(nextSort(sort, key))}
            >
              {LISTINGS.columns[key]}
              <Icon name="sort" size={14} />
            </button>
          ))}
          <span />
        </div>
        {rows.length > 0 ? (
          <RoomRows rooms={rows} busy={busy} onAction={onAction} />
        ) : (
          <div className="empty-a">
            {rooms.length > 0 ? LISTINGS.noneInView : LISTINGS.noneAtAll}{' '}
            <a className={buttonClass({ variant: 'primary', size: 'xs' })} href="/listings/new">
              {ROOMS.newListing}
            </a>
          </div>
        )}
      </section>
      {notes.map((room) => (
        <div className="row-note" key={room.listing.id}>
          <Callout tone="bad">
            <b>{room.title}:</b> {room.listing.reviewNote}
          </Callout>
        </div>
      ))}
    </>
  );
}
