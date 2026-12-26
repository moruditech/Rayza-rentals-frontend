import { OVERVIEW } from '@rayza/content';
import { Panel, PanelEmpty } from '@rayza/ui';
import type { Room } from './model';

export function ViewsChart({ rooms }: { rooms: Room[] }) {
  const top = rooms
    .filter((room) => room.views > 0)
    .sort((a, b) => b.views - a.views)
    .slice(0, 6);
  const most = Math.max(1, ...top.map((room) => room.views));
  const width = (value: number) => `${Math.min(100, (value / most) * 100)}%`;

  return (
    <Panel
      title={OVERVIEW.byRoom}
      extra={
        <span className="key">
          <span>
            <i className="key-v" />
            {OVERVIEW.keyViews}
          </span>
          <span>
            <i className="key-c" />
            {OVERVIEW.keyContacts}
          </span>
        </span>
      }
    >
      {top.length === 0 ? (
        <PanelEmpty>{OVERVIEW.noNumbers}</PanelEmpty>
      ) : (
        <div className="bars">
          {top.map((room) => (
            <div className="br" key={room.listing.id}>
              <div className="t">{room.title}</div>
              <div className="n">
                <b>{room.views}</b> views
                <br />
                <b>{room.contacts}</b> contacts
              </div>
              <div className="tr" aria-hidden="true">
                <i style={{ width: width(room.views) }} />
                <i className="c" style={{ width: width(room.contacts), minWidth: '2%' }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}
