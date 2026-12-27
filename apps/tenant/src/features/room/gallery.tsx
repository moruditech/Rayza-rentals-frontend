'use client';

import { Icon } from '@rayza/ui';
import { useRef, useState, type MouseEvent } from 'react';
import { PhotoViewer } from './photo-viewer';

export interface GalleryPhoto {
  large: string;
  small: string;
  width: number;
  height: number;
}

/** Each control is a link, so photos can be changed without JavaScript. */
export function Gallery({ photos, initial }: { photos: GalleryPhoto[]; initial: number }) {
  const [index, setIndex] = useState(initial);
  const [full, setFull] = useState(false);
  const touch = useRef<number | null>(null);
  const count = photos.length;
  const photo = photos[index];
  if (!photo) return <div className="g-main g-none">No photos to show.</div>;

  const href = (i: number) => `?photo=${((i + count) % count) + 1}`;
  const show = (i: number) => (event?: MouseEvent) => {
    // Let "open in new tab" work as usual.
    if (event && (event.ctrlKey || event.metaKey || event.shiftKey)) return;
    event?.preventDefault();
    setIndex((i + count) % count);
  };

  return (
    <>
      <div
        className="g-main"
        onTouchStart={(event) => (touch.current = event.touches[0]?.clientX ?? null)}
        onTouchEnd={(event) => {
          const end = event.changedTouches[0]?.clientX;
          if (touch.current === null || end === undefined) return;
          const moved = end - touch.current;
          touch.current = null;
          if (Math.abs(moved) > 40) show(index + (moved < 0 ? 1 : -1))();
        }}
      >
        {/* Without JavaScript this opens the photo itself. */}
        <a
          className="g-open"
          href={photo.large}
          aria-label={`View photo ${index + 1} full screen`}
          onClick={(event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            setFull(true);
          }}
        >
          <img
            src={photo.large}
            srcSet={`${photo.small} 480w, ${photo.large} 1200w`}
            sizes="(min-width: 960px) 816px, 100vw"
            width={photo.width}
            height={photo.height}
            alt={`Photo ${index + 1} of the room`}
          />
        </a>
        {count > 1 ? (
          <>
            <a
              className="gb prev"
              href={href(index - 1)}
              onClick={show(index - 1)}
              aria-label="Previous photo"
            >
              <Icon name="back" />
            </a>
            <a
              className="gb next"
              href={href(index + 1)}
              onClick={show(index + 1)}
              aria-label="Next photo"
            >
              <Icon name="next" />
            </a>
          </>
        ) : null}
        <span className="cnt">
          {index + 1} / {count}
        </span>
      </div>
      {full ? (
        <PhotoViewer
          photos={photos}
          index={index}
          onIndex={setIndex}
          onClose={() => setFull(false)}
        />
      ) : null}
      <div className="g-th">
        {photos.map((thumb, i) => (
          <a
            key={thumb.small}
            href={href(i)}
            onClick={show(i)}
            aria-current={i === index ? 'true' : undefined}
            aria-label={`Show photo ${i + 1}`}
          >
            <img loading="lazy" src={thumb.small} alt="" width="92" height="69" />
          </a>
        ))}
      </div>
    </>
  );
}
