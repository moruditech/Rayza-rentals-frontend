'use client';

import { SiteHeader } from '@rayza/ui';
import { useSaved } from './saved-store';

export function SavedHeader({
  currentPath,
  landlordUrl,
}: {
  currentPath?: string;
  landlordUrl: string;
}) {
  return (
    <SiteHeader
      currentPath={currentPath}
      savedCount={useSaved().length}
      landlordUrl={landlordUrl}
    />
  );
}
