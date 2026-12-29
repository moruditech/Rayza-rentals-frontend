import type { AdminReport } from '@rayza/api-client';
import { ADMIN_DIALOG, ADMIN_LANDLORDS, ADMIN_REPORTS } from '@rayza/content';
import { Button, Menu, MenuItem, State } from '@rayza/ui';
import { useState } from 'react';
import { adminApi } from '../../lib/api';
import { useRole } from '../session/use-role';
import { GridTable } from '../../lib/grid-table';
import { ConfirmDialog } from '../review/confirm-dialog';
import { useAction } from '../review/use-action';
import { byDeadline, due } from './due';
import { reportActions, reportReason, reportTitle } from './model';
import { suspendFromReport } from './suspend-landlord';

const COLUMNS = 'minmax(0,1.6fr) minmax(0,1.6fr) 150px 110px minmax(0,1.4fr)';

type Action = 'dismiss' | 'restore' | 'suspend' | 'remove' | 'landlord';

const DONE: Record<Action, string> = {
  dismiss: ADMIN_REPORTS.dismissed,
  restore: ADMIN_REPORTS.cleared,
  suspend: ADMIN_REPORTS.suspended,
  remove: ADMIN_REPORTS.removed,
  landlord: ADMIN_LANDLORDS.suspended,
};

const DIALOGS = {
  suspend: {
    title: ADMIN_REPORTS.suspend,
    body: ADMIN_REPORTS.suspendBody,
    ok: ADMIN_REPORTS.suspendOk,
  },
  remove: {
    title: ADMIN_REPORTS.remove,
    body: ADMIN_REPORTS.removeBody,
    ok: ADMIN_REPORTS.remove,
  },
  landlord: {
    title: ADMIN_REPORTS.suspendLandlord,
    body: ADMIN_LANDLORDS.suspendBody,
    ok: ADMIN_REPORTS.suspendLandlord,
  },
};

export function ReportTable({ items }: { items: AdminReport[] }) {
  const [asking, setAsking] = useState<{
    kind: keyof typeof DIALOGS;
    report: AdminReport;
  } | null>(null);
  const role = useRole();

  const act = useAction(
    ({ action, report, reason }: { action: Action; report: AdminReport; reason?: string }) =>
      action === 'landlord'
        ? suspendFromReport(report, reason ?? '')
        : adminApi.actOnReport(report.id, { action, reason }),
    ({ action }) => DONE[action],
  );

  const rows = byDeadline(items).map((report) => {
    const left = due(report.createdAt);
    const { reason, details } = reportReason(report);
    const can = reportActions(report);
    return {
      id: report.id,
      cells: [
        <b>{reportTitle(report)}</b>,
        <>
          <b>{reason}</b>
          {details ? <div className="d">{details}</div> : null}
        </>,
        report.room ? <State status={report.room.status} /> : null,
        <b className={left.soon ? 'bad-text' : 'ink'}>{left.label}</b>,
        <div className="acts">
          <Button size="xs" onClick={() => act.mutate({ action: 'dismiss', report })}>
            {ADMIN_REPORTS.dismiss}
          </Button>
          {can.clear ? (
            <Button size="xs" onClick={() => act.mutate({ action: 'restore', report })}>
              {ADMIN_REPORTS.clear}
            </Button>
          ) : null}
          <Menu label={ADMIN_REPORTS.more}>
            {can.suspend ? (
              <MenuItem danger onClick={() => setAsking({ kind: 'suspend', report })}>
                {ADMIN_REPORTS.suspend}
              </MenuItem>
            ) : null}
            {can.remove ? (
              <MenuItem danger onClick={() => setAsking({ kind: 'remove', report })}>
                {ADMIN_REPORTS.remove}
              </MenuItem>
            ) : null}
            {role === 'super_admin' ? (
              <MenuItem danger onClick={() => setAsking({ kind: 'landlord', report })}>
                {ADMIN_REPORTS.suspendLandlord}
              </MenuItem>
            ) : null}
          </Menu>
        </div>,
      ],
    };
  });

  return (
    <div className="pn">
      <GridTable columns={COLUMNS} heads={ADMIN_REPORTS.heads} rows={rows} />
      {asking ? (
        <ConfirmDialog
          {...DIALOGS[asking.kind]}
          reasonLabel={ADMIN_DIALOG.reason}
          onClose={() => setAsking(null)}
          onConfirm={(reason) => {
            act.mutate({ action: asking.kind, report: asking.report, reason });
            setAsking(null);
          }}
        />
      ) : null}
    </div>
  );
}
