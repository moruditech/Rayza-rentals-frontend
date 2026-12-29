'use client';

import type { PublicListing } from '@rayza/api-client';
import { CONTACT, SAVED } from '@rayza/content';
import { ListingRow, ListingRows } from '@rayza/ui';
import { plural } from '@rayza/utils';
import { useEffect, useState } from 'react';
import { browserApi } from '../../lib/browser-api';
import { cardView } from '../search/card-view';
import { CompareTable } from './compare-table';
import { loadSaved } from './load-saved';
import { RoomSave } from './room-save';
import { removeSaved, useSaved, useSavedReady } from './saved-store';
import { toCard } from './to-card';

export function SavedList() {
  const saved = useSaved();
  const ready = useSavedReady();
  const [rooms, setRooms] = useState<Record<string, PublicListing>>({});
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const missing = saved.filter((slug) => !rooms[slug]);
  const wanted = missing.join(' ');

  useEffect(() => {
    if (!wanted) return;
    let stale = false;
    void (async () => {
      const api = await browserApi();
      const slugs = wanted.split(' ');
      try {
        const found = await loadSaved(api, slugs);
        if (stale) return;
        setRooms((current) => ({ ...current, ...found }));
        setFailed(false);
        // Rented or removed rooms leave the list.
        const gone = slugs.filter((slug) => !found[slug]);
        if (gone.length) removeSaved(gone);
      } catch {
        if (!stale) setFailed(true);
      }
    })();
    return () => {
      stale = true;
    };
  }, [wanted, attempt]);

  const shown = saved.flatMap((slug) => rooms[slug] ?? []);
  const loading = !ready || (missing.length > 0 && !failed);

  if (ready && saved.length === 0) {
    return (
      <>
        <p className="lede">{SAVED.emptyLede}</p>
        <a className="btn pri" href="/">
          {SAVED.browse}
        </a>
      </>
    );
  }
  if (loading) {
    return (
      <p className="lede" role="status">
        Loading
      </p>
    );
  }
  return (
    <>
      <p className="lede">
        {plural(shown.length, 'room')}
        {SAVED.savedSuffix}
        {shown.length > 1 ? SAVED.compareHint : ''}
      </p>
      {failed ? (
        <p role="alert">
          {CONTACT.failed}{' '}
          <button
            type="button"
            className="btn sm"
            onClick={() => {
              setFailed(false);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </p>
      ) : null}
      <div className="saved-rows">
        <ListingRows>
          {shown.map((room) => {
            const view = cardView(toCard(room));
            return (
              <ListingRow
                key={room.slug}
                {...view}
                action={<RoomSave slug={room.slug} title={view.title} />}
              />
            );
          })}
        </ListingRows>
      </div>
      {shown.length > 1 ? (
        <>
          <h2 className="more-h">{SAVED.compare}</h2>
          <CompareTable rooms={shown.slice(0, 4)} />
          {shown.length > 4 ? <p className="hint cmp-hint">{SAVED.firstFour}</p> : null}
        </>
      ) : null}
    </>
  );
}
