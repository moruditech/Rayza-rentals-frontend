import type { AdminListing } from '@rayza/api-client';
import { ADMIN_LISTINGS } from '@rayza/content';
import { Gallery } from './gallery';
import { changesOf, photosChanged } from './model';

/** What differs from the version an administrator last approved. */
export function Changes({ listing }: { listing: AdminListing }) {
  const rows = changesOf(listing);
  const photos = photosChanged(listing);
  if (!listing.previous || (!rows.length && !photos)) return null;

  return (
    <section className="diff" aria-label={ADMIN_LISTINGS.whatChanged}>
      <h3 className="h3">{ADMIN_LISTINGS.whatChanged}</h3>
      {rows.map((row) => (
        <div className="diff-row" key={row.label}>
          <b>{row.label}</b>
          <span>
            <span className="d">{ADMIN_LISTINGS.approvedValue}</span>
            {row.before || ADMIN_LISTINGS.none}
          </span>
          <span>
            <span className="d">{ADMIN_LISTINGS.newValue}</span>
            {row.after || ADMIN_LISTINGS.none}
          </span>
        </div>
      ))}
      {photos ? (
        <>
          <b>{ADMIN_LISTINGS.approvedPhotos}</b>
          <Gallery photos={listing.previous.photos} />
          <b>{ADMIN_LISTINGS.newPhotos}</b>
        </>
      ) : null}
    </section>
  );
}
