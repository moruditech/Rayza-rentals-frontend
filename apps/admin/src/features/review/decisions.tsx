import type { AdminListing } from '@rayza/api-client';
import { ADMIN_DIALOG, ADMIN_LISTINGS } from '@rayza/content';
import { Button } from '@rayza/ui';
import { useState } from 'react';
import { adminApi } from '../../lib/api';
import { useSystemStatus } from '../oversight/queries';
import { ConfirmDialog } from './confirm-dialog';
import { useAction } from './use-action';

type Decision = 'approve' | 'reject' | 'request_changes';

export function Decisions({ listing }: { listing: AdminListing }) {
  const [asking, setAsking] = useState<'reject' | 'request_changes' | null>(null);
  const emailReady = useSystemStatus().data?.email === 'ready';

  const decide = useAction(
    ({ decision, reason }: { decision: Decision; reason?: string }) =>
      adminApi.decideListing(listing.id, {
        decision,
        reason,
        // Refused if the landlord changed the room since this screen was read.
        seenUpdatedAt: listing.updatedAt,
      }),
    ({ decision }) => {
      if (listing.changesPending) {
        return decision === 'approve'
          ? ADMIN_LISTINGS.changesApproved
          : ADMIN_LISTINGS.changesRefused;
      }
      if (decision === 'reject') return ADMIN_LISTINGS.rejected;
      if (decision === 'request_changes') return ADMIN_LISTINGS.sentBack;
      return `${ADMIN_LISTINGS.approved} ${emailReady ? ADMIN_LISTINGS.queued : ADMIN_LISTINGS.held}`;
    },
  );
  const close = () => setAsking(null);

  return (
    <div className="bar-a">
      <Button variant="danger" onClick={() => setAsking('reject')}>
        {ADMIN_LISTINGS.reject}
      </Button>
      <Button onClick={() => setAsking('request_changes')}>{ADMIN_LISTINGS.changes}</Button>
      <Button
        variant="primary"
        disabled={!listing.landlordChecked || decide.isPending}
        onClick={() => decide.mutate({ decision: 'approve' })}
      >
        {ADMIN_LISTINGS.approve}
      </Button>
      {asking ? (
        <ConfirmDialog
          title={asking === 'reject' ? ADMIN_LISTINGS.rejectTitle : ADMIN_LISTINGS.changes}
          body={
            listing.changesPending
              ? ADMIN_LISTINGS.keepBody
              : asking === 'reject'
                ? ADMIN_LISTINGS.rejectBody
                : ADMIN_LISTINGS.changesBody
          }
          reasonLabel={asking === 'reject' ? ADMIN_DIALOG.reason : ADMIN_LISTINGS.changesLabel}
          ok={asking === 'reject' ? ADMIN_LISTINGS.reject : ADMIN_LISTINGS.changesOk}
          onClose={close}
          onConfirm={(reason) => {
            decide.mutate({ decision: asking, reason });
            close();
          }}
        />
      ) : null}
    </div>
  );
}
