import type { PublicListing } from '@rayza/api-client';
import { INCLUSION_LABELS, SAVED } from '@rayza/content';
import { Stamp } from '@rayza/ui';
import { availability, daysAgo, daysSince, formatRand } from '@rayza/utils';
import type { ReactNode } from 'react';
import { roomTitle, termsText, toTier } from '../search/card-view';
import { toCard } from './to-card';

export function CompareTable({ rooms }: { rooms: PublicListing[] }) {
  const row = (heading: string, cell: (room: PublicListing) => ReactNode) => (
    <tr>
      <th scope="row">{heading}</th>
      {rooms.map((room) => (
        <td key={room.slug}>{cell(room)}</td>
      ))}
    </tr>
  );
  const labels = SAVED.rows;
  return (
    <div className="cmp" tabIndex={0} role="region" aria-label={SAVED.compareLabel}>
      <table>
        <thead>
          <tr>
            <th scope="col">
              <span className="vh">{labels.detail}</span>
            </th>
            {rooms.map((room) => (
              <th scope="col" key={room.slug}>
                {room.thumbUrl ? <img alt="" src={room.thumbUrl} width="140" height="105" /> : null}
                <a href={`/rooms/${encodeURIComponent(room.slug)}`}>{roomTitle(room)}</a>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {row(labels.rent, (room) => (
            <span className="rent">{formatRand(room.rentCents)}</span>
          ))}
          {row(labels.deposit, (room) =>
            room.depositCents === null ? 'Not stated' : formatRand(room.depositCents),
          )}
          {row(labels.verification, (room) => (
            <Stamp tier={toTier(room.tier)} />
          ))}
          {row(labels.confirmed, (room) => {
            if (!room.lastConfirmedAvailableAt) return 'Not yet';
            const days = daysSince(room.lastConfirmedAvailableAt);
            return <span className={days > 10 ? 'late' : undefined}>{daysAgo(days)}</span>;
          })}
          {row(labels.available, (room) => availability(room.availableFrom))}
          {row(labels.terms, (room) => termsText(toCard(room).terms) || labels.noTerms)}
          {row(labels.included, (room) => (
            <ul>
              {room.inclusions.map((item) => (
                <li key={item}>{INCLUSION_LABELS[item]}</li>
              ))}
              {room.otherInclusions.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          ))}
        </tbody>
      </table>
    </div>
  );
}
