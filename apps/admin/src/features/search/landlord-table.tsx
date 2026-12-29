import type { AdminLandlord } from '@rayza/api-client';
import { ADD_LANDLORD, ADMIN_DIALOG, ADMIN_LANDLORDS, ADMIN_REPORTS } from '@rayza/content';
import { Button, Stamp, State } from '@rayza/ui';
import { useState } from 'react';
import { adminApi } from '../../lib/api';
import { localMobile } from '../../lib/mobile';
import { GridTable } from '../../lib/grid-table';
import { STAMPS } from '../../lib/stamps';
import { ConfirmDialog } from '../review/confirm-dialog';
import { useAction } from '../review/use-action';
import { useRole } from '../session/use-role';
import { canAddLandlords } from '../../lib/roles';

const COLUMNS = 'minmax(0,1.2fr) minmax(0,1.5fr) 140px 170px 110px 120px';

export function LandlordTable({
  items,
  onChanged,
}: {
  items: AdminLandlord[];
  onChanged: (userId: string, suspended: boolean) => void;
}) {
  const [suspending, setSuspending] = useState<string | null>(null);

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
      localMobile(landlord.mobile),
      <Stamp tier={STAMPS[landlord.tier]} />,
      landlord.invited ? (
        <span className="state st-draft">{ADD_LANDLORD.invited}</span>
      ) : (
        <State status={landlord.suspended ? 'suspended' : 'active'} />
      ),
      landlord.invited ? (
        canAddLandlords(role) ? (
          <Button size="xs" onClick={() => resend.mutate(landlord.userId)}>
            {ADD_LANDLORD.resend}
          </Button>
        ) : null
      ) : role !== 'super_admin' ? null : landlord.suspended ? (
        <Button size="xs" onClick={() => reinstate.mutate(landlord.userId)}>
          {ADMIN_LANDLORDS.reinstate}
        </Button>
      ) : (
        <Button size="xs" variant="danger" onClick={() => setSuspending(landlord.userId)}>
          {ADMIN_LANDLORDS.suspend}
        </Button>
      ),
    ],
  }));

  return (
    <div className="pn">
      <GridTable columns={COLUMNS} heads={ADMIN_LANDLORDS.heads} rows={rows} />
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
