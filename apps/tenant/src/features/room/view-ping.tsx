'use client';

import { useEffect } from 'react';
import { browserApi } from '../../lib/browser-api';

/** Counted from the browser, so cached pages and crawlers do not inflate the number. */
export function ViewPing({ slug }: { slug: string }) {
  useEffect(() => {
    const source = document.referrer.startsWith(`${window.location.origin}/`) ? 'search' : 'link';
    // A lost view count is not worth telling the visitor about.
    void browserApi()
      .then((api) => api.recordView(slug, { source }))
      .catch(() => undefined);
  }, [slug]);
  return null;
}
