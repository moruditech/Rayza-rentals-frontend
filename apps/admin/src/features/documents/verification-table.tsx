import type { AdminVerification } from '@rayza/api-client';
import { ADMIN_DIALOG, ADMIN_OVERVIEW, ADMIN_VERIFY } from '@rayza/content';
import { Button, Stamp } from '@rayza/ui';
import { useState } from 'react';
import { adminApi } from '../../lib/api';
import { daysAgo, longDay } from '../../lib/dates';
import { GridTable } from '../../lib/grid-table';
import { STAMPS } from '../../lib/stamps';
import { ConfirmDialog } from '../review/confirm-dialog';
import { useAction } from '../review/use-action';
import { DocumentButton } from './document-button';

const COLUMNS = 'minmax(0,1.3fr) minmax(0,1.5fr) 160px 100px minmax(0,2fr)';

export function VerificationTable({ items }: { items: AdminVerification[] }) {
  const [rejecting, setRejecting] = useState<string | null>(null);

  const approve = useAction(
    async (item: AdminVerification) => {
      // The visit is recorded on the room first. Both steps are safe to repeat.
      if (item.kind === 'visit' && item.listingId) await adminApi.recordVisit(item.listingId);
      await adminApi.decideVerification(item.id, { decision: 'approve' });
    },
    (item) => (item.kind === 'visit' ? ADMIN_VERIFY.recorded : ADMIN_VERIFY.granted),
  );
  const reject = useAction(
    ({ id, reason }: { id: string; reason: string }) =>
      adminApi.decideVerification(id, { decision: 'reject', reason }),
    () => ADMIN_VERIFY.rejected,
  );

  const rows = items.map((item) => ({
    id: item.id,
    cells: [
      <b>{item.landlordName}</b>,
      item.kind === 'documents'
        ? ADMIN_VERIFY.documents
        : ADMIN_VERIFY.visit(item.preferredDay ? longDay(item.preferredDay) : ADMIN_OVERVIEW.noDay),
      <Stamp tier={STAMPS[item.tier]} />,
      daysAgo(item.createdAt),
      <div className="acts">
        {item.documents.map((document) => (
          <DocumentButton
            key={document.id}
            verificationId={item.id}
            documentId={document.id}
            name={document.name}
            available={document.available}
          />
        ))}
        <Button
          size="xs"
          variant="primary"
          disabled={approve.isPending}
          onClick={() => approve.mutate(item)}
        >
          {item.kind === 'documents' ? ADMIN_VERIFY.grant : ADMIN_VERIFY.record}
        </Button>
        <Button size="xs" variant="danger" onClick={() => setRejecting(item.id)}>
          {ADMIN_VERIFY.reject}
        </Button>
      </div>,
    ],
  }));

  return (
    <div className="pn">
      <GridTable columns={COLUMNS} heads={ADMIN_VERIFY.heads} rows={rows} />
      {rejecting ? (
        <ConfirmDialog
          title={ADMIN_VERIFY.rejectTitle}
          body={ADMIN_VERIFY.rejectBody}
          reasonLabel={ADMIN_DIALOG.reason}
          ok={ADMIN_VERIFY.reject}
          onClose={() => setRejecting(null)}
          onConfirm={(reason) => {
            reject.mutate({ id: rejecting, reason });
            setRejecting(null);
          }}
        />
      ) : null}
    </div>
  );
}
