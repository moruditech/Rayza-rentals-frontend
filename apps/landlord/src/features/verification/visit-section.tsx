import type { Verification } from '@rayza/api-client';
import { VERIFICATION } from '@rayza/content';
import { Button, Callout } from '@rayza/ui';
import { useState } from 'react';
import type { Room } from '../listings/model';
import { longDate } from './model';
import { VisitDialog } from './visit-dialog';

export function VisitSection({
  latest,
  rooms,
}: {
  latest: Verification | undefined;
  rooms: Room[];
}) {
  const [open, setOpen] = useState(false);
  const waiting = latest?.status === 'submitted';

  return (
    <section className="set">
      <h2>{VERIFICATION.visit}</h2>
      <div>
        <p>{VERIFICATION.visitText}</p>
        {latest?.status === 'rejected' && latest.reason ? (
          <Callout tone="bad">{VERIFICATION.visitRejected(latest.reason)}</Callout>
        ) : null}
        {waiting ? (
          <p className="d">
            {VERIFICATION.visitWaiting(latest.preferredDay ? longDate(latest.preferredDay) : null)}
          </p>
        ) : (
          <Button onClick={() => setOpen(true)}>{VERIFICATION.visit}</Button>
        )}
        {open ? (
          <VisitDialog
            rooms={rooms.filter((room) => room.listing.status === 'active')}
            onClose={() => setOpen(false)}
          />
        ) : null}
      </div>
    </section>
  );
}
