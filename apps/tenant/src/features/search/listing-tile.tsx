import { Stamp } from '@rayza/ui';
import { daysAgo, formatRand } from '@rayza/utils';
import type { ReactNode } from 'react';
import type { cardView } from './card-view';

export function ListingTile({
  action,
  ...room
}: ReturnType<typeof cardView> & { action?: ReactNode }) {
  return (
    <li className="tile">
      <a href={room.href}>
        {room.image ? (
          <img loading="lazy" width="460" height="345" src={room.image.src} alt={room.image.alt} />
        ) : (
          <span className="ph-none" />
        )}
        <div className="pr">
          {formatRand(room.rentCents)} <small>per month</small>
        </div>
        <div className="t">{room.title}</div>
        <div className="meta">
          <Stamp tier={room.tier} />
        </div>
        {room.soon ? (
          <div className="d soon">{room.soon}</div>
        ) : room.confirmedDaysAgo === null ? null : (
          <div className="d">Confirmed {daysAgo(room.confirmedDaysAgo)}</div>
        )}
      </a>
      {action}
    </li>
  );
}
