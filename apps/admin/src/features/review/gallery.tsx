import type { AdminListing } from '@rayza/api-client';
import { ADMIN_LISTINGS } from '@rayza/content';

export function Gallery({ photos }: { photos: AdminListing['photos'] }) {
  return (
    <div className="gal">
      {photos.map((photo, index) =>
        photo.displayUrl ? (
          <a key={photo.id} href={photo.displayUrl} target="_blank" rel="noreferrer">
            <img
              src={photo.thumbUrl ?? photo.displayUrl}
              width={260}
              height={195}
              alt={ADMIN_LISTINGS.photo(index + 1)}
            />
          </a>
        ) : null,
      )}
    </div>
  );
}
