import type { AdminListing, AdminReport } from '@rayza/api-client';
import { ADMIN_LISTINGS } from '@rayza/content';
import { formatRand } from '@rayza/utils';
import { waited } from '../../lib/dates';
import { hasPhotoMatch, roomTitle } from './model';

export function Queue({
  listings,
  reports,
  selectedId,
  onSelect,
}: {
  listings: AdminListing[];
  reports: AdminReport[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="pn mq">
      <div className="ph2">
        <h2>{ADMIN_LISTINGS.queue}</h2>
        <span className="nct">{listings.length}</span>
      </div>
      {listings.map((listing) => {
        const cover = listing.photos[0]?.thumbUrl;
        return (
          <button
            type="button"
            className="qi"
            key={listing.id}
            aria-current={listing.id === selectedId ? true : undefined}
            onClick={() => onSelect(listing.id)}
          >
            {cover ? (
              <img src={cover} width={64} height={48} alt="" />
            ) : (
              <i className="qi-none" aria-hidden="true" />
            )}
            <span>
              <b>
                {roomTitle({ roomType: listing.roomType, areaName: listing.area?.name ?? null })}
              </b>
              <span className="d">
                {listing.landlordName}
                {listing.rentCents === null ? '' : `, ${formatRand(listing.rentCents)}`}
              </span>
              <span className="d">
                {!listing.landlordChecked ? (
                  <span className="bad-text">{ADMIN_LISTINGS.notVerified}</span>
                ) : hasPhotoMatch(listing.id, reports) ? (
                  <span className="warn-text">{ADMIN_LISTINGS.match}</span>
                ) : (
                  (listing.changesPending ? ADMIN_LISTINGS.changesWaiting : ADMIN_LISTINGS.waiting)(
                    waited(listing.updatedAt),
                  )
                )}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
