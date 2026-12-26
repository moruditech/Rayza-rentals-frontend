import { OVERVIEW } from '@rayza/content';
import { Panel, PanelEmpty } from '@rayza/ui';
import type { Room } from './model';

export function AvailabilityMeters({ rooms }: { rooms: Room[] }) {
  const live = rooms
    .flatMap((room) => (room.daysLeft === null ? [] : [{ room, days: room.daysLeft }]))
    .sort((a, b) => a.days - b.days);

  return (
    <Panel
      title={OVERVIEW.availability}
      extra={<span className="d">{OVERVIEW.everyTwoWeeks}</span>}
    >
      {live.length === 0 ? <PanelEmpty>{OVERVIEW.noLive}</PanelEmpty> : null}
      {live.map(({ room, days }) => (
        <div className={days <= 3 ? 'fr low' : 'fr'} key={room.listing.id}>
          <div className="fr-t">
            <span>{room.title}</span>
            <b>{OVERVIEW.daysLeft(days)}</b>
          </div>
          <div className="m" role="img" aria-label={OVERVIEW.ofFourteen(days)}>
            <i style={{ width: `${Math.min(100, (days / 14) * 100)}%` }} />
          </div>
        </div>
      ))}
    </Panel>
  );
}
