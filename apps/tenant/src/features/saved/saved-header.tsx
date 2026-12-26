'use client';

import { SiteHeader } from '@rayza/ui';
import { useSaved } from './saved-store';

export function SavedHeader({ currentPath }: { currentPath?: string }) {
  return <SiteHeader currentPath={currentPath} savedCount={useSaved().length} />;
}
