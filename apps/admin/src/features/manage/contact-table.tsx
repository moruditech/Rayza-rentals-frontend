import type { ContactRequest } from '@rayza/api-client';
import { ADMIN_CONTACT } from '@rayza/content';
import { Button } from '@rayza/ui';
import { useState } from 'react';
import { adminApi } from '../../lib/api';
import { localMobile } from '../../lib/mobile';
import { GridTable } from '../../lib/grid-table';
import { hasCode } from '../../lib/problem';
import { ConfirmDialog } from '../review/confirm-dialog';
import { actionProblem, useAction } from '../review/use-action';
import { EmailDialog, type EmailChange } from './email-dialog';

const COLUMNS = 'minmax(0,1fr) 150px minmax(0,2fr) 240px';

export function ContactTable({ items }: { items: ContactRequest[] }) {
  const [changing, setChanging] = useState<ContactRequest | null>(null);
  const [closing, setClosing] = useState<ContactRequest | null>(null);

  const change = useAction(
    async ({ request, userId, ...body }: EmailChange & { request: string; userId: string }) => {
      await adminApi.changeEmail(userId, body);
      await adminApi.closeContactRequest(request, 'resolved');
    },
    () => ADMIN_CONTACT.changed,
    (error) => (hasCode(error, 'CONFLICT') ? ADMIN_CONTACT.taken : actionProblem(error)),
  );
  const close = useAction(
    (id: string) => adminApi.closeContactRequest(id, 'rejected'),
    () => ADMIN_CONTACT.closed,
  );

  const rows = items.map((request) => ({
    id: request.id,
    cells: [
      <b>{request.name}</b>,
      localMobile(request.mobile),
      request.message,
      <div className="acts">
        {request.landlordUserId ? (
          <Button size="xs" variant="primary" onClick={() => setChanging(request)}>
            {ADMIN_CONTACT.change}
          </Button>
        ) : (
          <span className="d">{ADMIN_CONTACT.noAccount}</span>
        )}
        <Button size="xs" onClick={() => setClosing(request)}>
          {ADMIN_CONTACT.close}
        </Button>
      </div>,
    ],
  }));

  return (
    <div className="pn">
      <GridTable columns={COLUMNS} heads={ADMIN_CONTACT.heads} rows={rows} />
      {changing?.landlordUserId ? (
        <EmailDialog
          onClose={() => setChanging(null)}
          onConfirm={(body) => {
            change.mutate({
              ...body,
              request: changing.id,
              userId: changing.landlordUserId as string,
            });
            setChanging(null);
          }}
        />
      ) : null}
      {closing ? (
        <ConfirmDialog
          title={ADMIN_CONTACT.close}
          body={ADMIN_CONTACT.closeBody}
          ok={ADMIN_CONTACT.close}
          onClose={() => setClosing(null)}
          onConfirm={() => {
            close.mutate(closing.id);
            setClosing(null);
          }}
        />
      ) : null}
    </div>
  );
}
