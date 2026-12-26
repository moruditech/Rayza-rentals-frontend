import { SiteFooter } from '@rayza/ui';
import type { ReactNode } from 'react';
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
      <SavedHeader currentPath={currentPath} />
      <main id="main" className="site-main">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
