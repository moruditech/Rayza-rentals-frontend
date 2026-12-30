import { SiteFooter } from '@rayza/ui';
import type { ReactNode } from 'react';
import { publicEnv } from '../../lib/env';
import { SavedHeader } from '../saved/saved-header';

export function SiteShell({
  currentPath,
  children,
}: {
  currentPath?: string;
  children: ReactNode;
}) {
  return (
    <div className="site">
      <SavedHeader currentPath={currentPath} landlordUrl={publicEnv.NEXT_PUBLIC_LANDLORD_URL} />
      <main id="main" className="site-main">
        {children}
      </main>
      <SiteFooter landlordUrl={publicEnv.NEXT_PUBLIC_LANDLORD_URL} />
    </div>
  );
}
