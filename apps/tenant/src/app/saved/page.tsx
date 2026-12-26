import { SAVED } from '@rayza/content';
import type { Metadata } from 'next';
import { SavedList } from '../../features/saved/saved-list';
import { SiteShell } from '../../features/site/site-shell';

export const metadata: Metadata = {
  title: 'Saved rooms | Rayza Rentals',
  robots: { index: false },
};

export default function SavedPage() {
  return (
    <SiteShell currentPath="/saved">
      <div className="wrap doc">
        <h1>{SAVED.title}</h1>
        <noscript>
          <p className="lede">{SAVED.needScript}</p>
        </noscript>
        <div className="js-only">
          <SavedList />
        </div>
      </div>
    </SiteShell>
  );
}
