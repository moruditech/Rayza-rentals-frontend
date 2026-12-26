import type { Listing } from '@rayza/api-client';
import { EDITOR, PHOTOS } from '@rayza/content';
import { Callout } from '@rayza/ui';
import { PhotoManager } from '../photos/photo-manager';

export function PhotosStep({
  listing,
  onListing,
}: {
  listing: Listing | undefined;
  onListing: (listing: Listing) => void;
}) {
  return (
    <>
      <p className="d">{EDITOR.photosIntro}</p>
      {listing ? (
        <PhotoManager key={listing.id} listing={listing} onListing={onListing} />
      ) : (
        <Callout tone="info">{PHOTOS.needPlace}</Callout>
      )}
      <p className="hint">{EDITOR.photoCount(listing?.photos.length ?? 0)}</p>
    </>
  );
}
