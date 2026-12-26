import { ApiError, type Listing } from '@rayza/api-client';
import { PHOTOS } from '@rayza/content';
import { useToast } from '@rayza/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { landlordApi } from '../../lib/api';
import { hasCode, problemText } from '../../lib/problem';
import { createUploadQueue, type Upload } from './queue';
import { MAX_ORIGINAL_BYTES, PHOTO_TYPES, shrinkPhoto, UnreadablePhoto } from './resize';

const MAX_PHOTOS = 12;

function explain(error: unknown): string {
  if (error instanceof UnreadablePhoto) return PHOTOS.unreadable;
  if (hasCode(error, 'CONFLICT')) return PHOTOS.full;
  if (hasCode(error, 'FEATURE_UNAVAILABLE')) return PHOTOS.unavailable;
  if (error instanceof ApiError && [400, 413, 415].includes(error.status)) return PHOTOS.refused;
  return problemText(error);
}

export function usePhotos(listing: Listing, onListing: (listing: Listing) => void) {
  const toast = useToast();
  const client = useQueryClient();
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [done, setDone] = useState(0);
  const [changing, setChanging] = useState(false);
  const latest = useRef(onListing);
  useEffect(() => {
    latest.current = onListing;
  });

  const [queue] = useState(() => {
    const { id } = listing;
    let count = listing.photos.length;
    const accept = (next: Listing) => latest.current(next);
    return createUploadQueue({
      send: async (file) => {
        const reply = await landlordApi.addPhoto(id, await shrinkPhoto(file));
        // With two at once, an older answer can arrive last.
        if (reply.photos.length >= count) {
          count = reply.photos.length;
          accept(reply);
        }
      },
      explain,
      onChange: (next, sent) => {
        setUploads(next);
        setDone(sent);
      },
      onIdle: (sent) => {
        if (sent === 0) return;
        toast(PHOTOS.done);
        void landlordApi.listing(id).then((fresh) => {
          count = fresh.photos.length;
          accept(fresh);
          client.invalidateQueries({ queryKey: ['listings'] });
        });
      },
    });
  });

  async function change(work: () => Promise<Listing>) {
    setChanging(true);
    try {
      onListing(await work());
      client.invalidateQueries({ queryKey: ['listings'] });
    } catch (error) {
      toast(explain(error), 'bad');
    } finally {
      setChanging(false);
    }
  }

  const order = listing.photos.map((photo) => photo.id);

  return {
    uploads,
    done,
    busy: changing || uploads.some((item) => item.status !== 'failed'),
    retry: queue.retry,
    dismiss: queue.remove,
    add(files: File[]) {
      let room = MAX_PHOTOS - listing.photos.length - uploads.length;
      const accepted = files.filter((file) => {
        if (!PHOTO_TYPES.includes(file.type)) toast(PHOTOS.wrongType(file.name), 'bad');
        else if (file.size > MAX_ORIGINAL_BYTES) toast(PHOTOS.tooLarge(file.name), 'bad');
        else if (room <= 0) toast(PHOTOS.full, 'bad');
        else {
          room -= 1;
          return true;
        }
        return false;
      });
      queue.add(accepted);
    },
    remove: (photoId: string) => change(() => landlordApi.deletePhoto(listing.id, photoId)),
    move(index: number, by: -1 | 1) {
      const next = [...order];
      const [moved] = next.splice(index, 1);
      if (moved === undefined) return Promise.resolve();
      next.splice(index + by, 0, moved);
      return change(() => landlordApi.orderPhotos(listing.id, next));
    },
  };
}
