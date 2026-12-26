import { PROBLEMS } from '@rayza/content';
import { Callout, IconSprite } from '@rayza/ui';
import { useSyncExternalStore } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import { useClientLinks } from '../lib/use-client-links';

function subscribe(notify: () => void): () => void {
  window.addEventListener('online', notify);
  window.addEventListener('offline', notify);
  return () => {
    window.removeEventListener('online', notify);
    window.removeEventListener('offline', notify);
  };
}

export function RootLayout() {
  useClientLinks();
  const online = useSyncExternalStore(subscribe, () => navigator.onLine);

  return (
    <>
      <IconSprite />
      {online ? null : (
        <div className="offline">
          <Callout>{PROBLEMS.offline}</Callout>
        </div>
      )}
      <Outlet />
      <ScrollRestoration />
    </>
  );
}
