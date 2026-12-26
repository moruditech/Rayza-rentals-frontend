import type { Listing } from '@rayza/api-client';
import { EDITOR, PHOTOS } from '@rayza/content';
import { Icon } from '@rayza/ui';

export function PhotoGrid({
  photos,
  busy,
  onRemove,
  onMove,
}: {
  photos: Listing['photos'];
  busy: boolean;
  onRemove: (photoId: string) => void;
  onMove: (index: number, by: -1 | 1) => void;
}) {
  if (photos.length === 0) return null;
  return (
    <div className="pgrid">
      {photos.map((photo, index) => (
        <div key={photo.id}>
          <span className="pg-im">
            {photo.thumbUrl ? (
              <img src={photo.thumbUrl} width="260" height="195" alt={EDITOR.photo(index + 1)} />
            ) : (
              <span className="pg-none" />
            )}
            {index === 0 ? <span className="cv">{EDITOR.cover}</span> : null}
          </span>
          <button
            type="button"
            className="rm-p"
            disabled={busy}
            aria-label={PHOTOS.remove(index + 1)}
            onClick={() => onRemove(photo.id)}
          >
            <Icon name="x" size={18} />
          </button>
          {photos.length > 1 ? (
            <span className="mv-p">
              <button
                type="button"
                disabled={busy || index === 0}
                aria-label={PHOTOS.earlier(index + 1)}
                onClick={() => onMove(index, -1)}
              >
                <Icon name="back" size={18} />
              </button>
              <button
                type="button"
                className="fwd"
                disabled={busy || index === photos.length - 1}
                aria-label={PHOTOS.later(index + 1)}
                onClick={() => onMove(index, 1)}
              >
                <Icon name="back" size={18} />
              </button>
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
}
