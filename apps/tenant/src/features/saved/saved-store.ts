'use client';

import { useSyncExternalStore } from 'react';

/** Only room addresses are kept, on this device. Nothing personal. */
const KEY = 'rayza:saved';
const NONE: string[] = [];
const listeners = new Set<() => void>();
let cache: string[] | undefined;

function read(): string[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    // Storage blocked or damaged: saving still works until the page is closed.
    return [];
  }
}

export function getSaved(): string[] {
  cache ??= read();
  return cache;
}

function write(next: string[]) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // See read().
  }
  listeners.forEach((listener) => listener());
}

/** Returns true if the room is saved now. */
export function toggleSaved(slug: string): boolean {
  const saved = getSaved();
  const had = saved.includes(slug);
  write(had ? saved.filter((item) => item !== slug) : [...saved, slug]);
  return !had;
}

export function removeSaved(slugs: string[]) {
  write(getSaved().filter((item) => !slugs.includes(item)));
}

export function subscribeSaved(listener: () => void) {
  // Another tab changed the list.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    cache = undefined;
    listener();
  };
  listeners.add(listener);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export const useSaved = () => useSyncExternalStore(subscribeSaved, getSaved, () => NONE);

/** False while the server's HTML is showing, before the device's list is known. */
export const useSavedReady = () =>
  useSyncExternalStore(
    subscribeSaved,
    () => true,
    () => false,
  );
