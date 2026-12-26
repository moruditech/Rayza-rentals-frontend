import type { Listing } from '@rayza/api-client';
import { PHOTOS } from '@rayza/content';
import { Button, Icon, Modal } from '@rayza/ui';
import { useId, useState } from 'react';
import { PhotoGrid } from './photo-grid';
import { UploadList } from './upload-list';
import { usePhotos } from './use-photos';

const SHOWN_TO_REVIEWERS: readonly Listing['status'][] = ['active', 'flagged', 'paused', 'expired'];

export function PhotoManager({
  listing,
  onListing,
}: {
  listing: Listing;
  onListing: (listing: Listing) => void;
}) {
  const inputId = useId();
  const photos = usePhotos(listing, onListing);
  const [asked, setAsked] = useState<{ run: () => void } | null>(null);
  const [agreed, setAgreed] = useState(false);

  // Changing the photos of a published room hides it, so that is asked first.
  const guard = (run: () => void) => {
    if (agreed || !SHOWN_TO_REVIEWERS.includes(listing.status)) run();
    else setAsked({ run });
  };

  return (
    <>
      <PhotoGrid
        photos={listing.photos}
        busy={photos.busy}
        onRemove={(id) => guard(() => void photos.remove(id))}
        onMove={(index, by) => guard(() => void photos.move(index, by))}
      />
      <UploadList
        uploads={photos.uploads}
        done={photos.done}
        onRetry={photos.retry}
        onDismiss={photos.dismiss}
      />
      <div className="drop">
        <label htmlFor={inputId}>
          <Icon name="camera" size={16} /> {PHOTOS.add}
        </label>
        <input
          className="fi"
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(event) => {
            const input = event.target;
            const files = Array.from(input.files ?? []);
            input.value = '';
            if (files.length > 0) guard(() => photos.add(files));
          }}
        />
      </div>
      {asked ? (
        <Modal title={PHOTOS.liveTitle} onClose={() => setAsked(null)}>
          <p>{PHOTOS.liveBody}</p>
          <div className="acts">
            <Button onClick={() => setAsked(null)}>{PHOTOS.cancel}</Button>
            <Button
              variant="primary"
              onClick={() => {
                setAgreed(true);
                setAsked(null);
                asked.run();
              }}
            >
              {PHOTOS.liveOk}
            </Button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
