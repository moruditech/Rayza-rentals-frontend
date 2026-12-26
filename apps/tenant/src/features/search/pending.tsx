'use client';

import { useLinkStatus } from 'next/link';

/** Shows that a link is loading. Put inside a Link. */
export function Pending() {
  const { pending } = useLinkStatus();
  return pending ? (
    <span className="pending" role="status">
      <span className="vh">Loading</span>
    </span>
  ) : null;
}
