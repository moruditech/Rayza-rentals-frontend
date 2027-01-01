import { ApiError, type Listing, type Property } from '@rayza/api-client';
import { EDITOR } from '@rayza/content';
import { useToast } from '@rayza/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { landlordApi } from '../../lib/api';
import { problemText } from '../../lib/problem';
import type { EditorValues } from './form';
import { saveDraft, savesAsYouGo, type Draft } from './save';

const FIELD_TEXT: Record<string, string> = {
  photos: EDITOR.errors.photos,
  documents: EDITOR.errors.documents,
  areaId: EDITOR.errors.area,
};

function failureText(error: unknown): string {
  if (!(error instanceof ApiError) || error.kind !== 'validation') return problemText(error);
  const known = Object.keys(error.fields).flatMap((field) => FIELD_TEXT[field] ?? []);
  return known.length > 0 ? known.join(' ') : EDITOR.checkFields;
}

const stamp = () =>
  new Date().toLocaleString('en-ZA', {
    timeZone: 'Africa/Johannesburg',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

export function useEditorSave(
  listing: Listing | undefined,
  properties: Property[],
  onProperty: (id: string) => void,
) {
  const client = useQueryClient();
  const navigate = useNavigate();
  const toast = useToast();
  const draft = useRef<Draft>({ listing, properties });
  const running = useRef(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [current, setCurrent] = useState(listing);

  const refresh = () => {
    for (const key of ['listings', 'properties', 'stats']) {
      client.invalidateQueries({ queryKey: [key] });
    }
  };

  /** One save at a time, so a double tap cannot make two rooms. */
  async function alone(work: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setFailed(null);
    try {
      await work();
    } catch (error) {
      setFailed(failureText(error));
    } finally {
      running.current = false;
      setBusy(false);
      setCurrent(draft.current.listing);
      refresh();
    }
  }

  async function write(values: EditorValues) {
    const result = await saveDraft(landlordApi, draft.current, values, onProperty);
    if (result.saved) setSavedAt(stamp());
    return result;
  }

  return {
    busy,
    failed,
    listing: current,
    /** After a photo change, which the API applies straight away. */
    setListing: (next: Listing) => {
      draft.current.listing = next;
      setCurrent(next);
    },
    properties: draft.current.properties,
    savedText: !savesAsYouGo(current)
      ? EDITOR.savedAt(EDITOR.whenYouSubmit)
      : savedAt
        ? EDITOR.savedAt(savedAt)
        : EDITOR.notSaved,

    /** On moving between steps. */
    keep: (values: EditorValues) =>
      alone(async () => {
        if (savesAsYouGo(draft.current.listing)) await write(values);
      }),

    save: (values: EditorValues) =>
      alone(async () => {
        if (!savesAsYouGo(draft.current.listing)) return toast(EDITOR.savedOnSubmit);
        const result = await write(values);
        toast(result.saved ? EDITOR.savedToast : EDITOR.needPlace);
      }),

    submit: (values: EditorValues) =>
      alone(async () => {
        const before = draft.current.listing?.status ?? 'draft';
        const result = await write(values);
        if (!result.saved) return toast(EDITOR.needPlace);
        const { listing: saved } = result;
        if (before === 'draft' || before === 'rejected') {
          draft.current.listing = await landlordApi.listingAction(saved.id, 'submit');
          toast(EDITOR.submitted);
        } else if (before === 'rented') {
          toast(EDITOR.savedRented);
        } else if (saved.changesPending) {
          toast(EDITOR.sentBack);
        } else {
          toast(
            before === 'active' && result.roomsReturned === 0 ? EDITOR.liveSaved : EDITOR.saved,
          );
        }
        await navigate('/listings');
      }),
  };
}
