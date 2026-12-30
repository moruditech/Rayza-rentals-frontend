import type { AdminLandlord } from '@rayza/api-client';
import { ADD_LANDLORD, ADMIN_DIALOG, ADMIN_LANDLORDS, ADMIN_REPORTS } from '@rayza/content';
import { Button, Stamp, State } from '@rayza/ui';
import { useState } from 'react';
import { adminApi } from '../../lib/api';
import { localMobile } from '../../lib/mobile';
import { GridTable } from '../../lib/grid-table';
import { STAMPS } from '../../lib/stamps';
import { ConfirmDialog } from '../review/confirm-dialog';
import { actionProblem, useAction } from '../review/use-action';
import { useRole } from '../session/use-role';
import { canAddLandlords } from '../../lib/roles';

const COLUMNS = 'minmax(0,1.2fr) minmax(0,1.5fr) 140px 170px 110px 250px';

export function LandlordTable({
  items,
  onChanged,
  onRemoved,
}: {
  items: AdminLandlord[];
  onChanged: (userId: string, suspended: boolean) => void;
  onRemoved: (userId: string) => void;
}) {
  const [suspending, setSuspending] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const remove = useAction(
    async (id: string) => {
      // The list may be old: a confirmed account is never deleted from here.
      if (!(await adminApi.landlord(id)).invited) {
        throw new Error(ADD_LANDLORD.alreadyConfirmed);
      }
      await adminApi.deleteLandlord(id);
      onRemoved(id);
    },
    () => ADD_LANDLORD.removed,
    (error) =>
      error instanceof Error && error.message === ADD_LANDLORD.alreadyConfirmed
        ? error.message
        : actionProblem(error),
  );

  const suspend = useAction(
    async ({ id, reason }: { id: string; reason: string }) => {
      await adminApi.suspendLandlord(id, reason);
      onChanged(id, true);
    },
    () => ADMIN_LANDLORDS.suspended,
  );
  const reinstate = useAction(
    async (id: string) => {
      await adminApi.reinstateLandlord(id);
      onChanged(id, false);
    },
    () => ADMIN_LANDLORDS.reinstated,
  );

  const role = useRole();
  const resend = useAction(
    (id: string) => adminApi.resendLandlordInvite(id),
    () => ADD_LANDLORD.resent,
  );

  if (items.length === 0) {
    return (
      <div className="pn">
        <p className="empty-a">{ADMIN_LANDLORDS.none}</p>
      </div>
    );
  }

  const rows = items.map((landlord) => ({
    id: landlord.userId,
    cells: [
      <b>{landlord.fullName}</b>,
      landlord.email,
      landlord.mobile === null ? '' : localMobile(landlord.mobile),
      <Stamp tier={STAMPS[landlord.tier]} />,
      landlord.invited ? (
        <span className="state st-draft">{ADD_LANDLORD.invited}</span>
      ) : (
        <State status={landlord.suspended ? 'suspended' : 'active'} />
      ),
      landlord.invited ? (
        canAddLandlords(role) ? (
          <div className="acts">
            <Button size="xs" onClick={() => resend.mutate(landlord.userId)}>
              {ADD_LANDLORD.resend}
            </Button>
            {role === 'super_admin' ? (
              <Button size="xs" variant="danger" onClick={() => setDeleting(landlord.userId)}>
                {ADD_LANDLORD.remove}
              </Button>
            ) : null}
          </div>
        ) : null
      ) : role !== 'super_admin' ? null : (
        <div className="acts">
          {landlord.suspended ? (
            <Button size="xs" onClick={() => reinstate.mutate(landlord.userId)}>
              {ADMIN_LANDLORDS.reinstate}
            </Button>
          ) : (
            <Button size="xs" variant="danger" onClick={() => setSuspending(landlord.userId)}>
              {ADMIN_LANDLORDS.suspend}
            </Button>
          )}
        </div>
      ),
    ],
  }));

  return (
    <div className="pn">
      <GridTable columns={COLUMNS} heads={ADMIN_LANDLORDS.heads} rows={rows} />
      {deleting ? (
        <ConfirmDialog
          title={ADD_LANDLORD.removeTitle}
          body={ADD_LANDLORD.removeBody}
          ok={ADD_LANDLORD.remove}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            remove.mutate(deleting);
            setDeleting(null);
          }}
        />
      ) : null}
      {suspending ? (
        <ConfirmDialog
          title={ADMIN_REPORTS.suspendLandlord}
          body={ADMIN_LANDLORDS.suspendBody}
          reasonLabel={ADMIN_DIALOG.reason}
          ok={ADMIN_LANDLORDS.suspend}
          onClose={() => setSuspending(null)}
          onConfirm={(reason) => {
            suspend.mutate({ id: suspending, reason });
            setSuspending(null);
          }}
        />
      ) : null}
    </div>
  );
}
