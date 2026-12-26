'use client';

import { ACTIONS } from '@rayza/content';
import { SaveButton, useToast } from '@rayza/ui';
import { toggleSaved, useSaved } from './saved-store';

export function useSaveToggle(slug: string) {
  const saved = useSaved().includes(slug);
  const toast = useToast();
  const toggle = () => toast(toggleSaved(slug) ? ACTIONS.savedToast : ACTIONS.removedToast);
  return { saved, toggle };
}

/** The bookmark on rows and tiles. */
export function RoomSave({ slug, title }: { slug: string; title: string }) {
  const { saved, toggle } = useSaveToggle(slug);
  return <SaveButton saved={saved} title={title} onToggle={toggle} />;
}
