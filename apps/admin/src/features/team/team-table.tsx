import type { Staff, StaffRole } from '@rayza/api-client';
import { STAFF_EDIT, STAFF_ROLE_LABELS, STAFF_STATUS_LABELS, TEAM } from '@rayza/content';
import { Button } from '@rayza/ui';
import { useState } from 'react';
import { adminApi } from '../../lib/api';
import { GridTable } from '../../lib/grid-table';
import { ConfirmDialog } from '../review/confirm-dialog';
import { actionProblem, useAction } from '../review/use-action';
import { useSession } from '../session/queries';
import { EditStaffDialog, type StaffEdit } from './edit-staff';
import { hasCode } from '../../lib/problem';

const COLUMNS = 'minmax(0,1.2fr) minmax(0,1.5fr) 170px 110px 300px';

const STATE = { invited: 'st-draft', active: 'st-active', disabled: 'st-suspended' } as const;

export function TeamTable({ items }: { items: Staff[] }) {
  const selfId = useSession().data?.id;
  const [disabling, setDisabling] = useState<string | null>(null);

  const update = useAction(
    ({ id, body }: { id: string; body: { role?: StaffRole; disabled?: boolean } }) =>
      adminApi.updateStaff(id, body),
    ({ body }) => (body.role ? TEAM.roleChanged : body.disabled ? TEAM.disabled : TEAM.enabled),
  );
  const [editing, setEditing] = useState<Staff | null>(null);
  const edit = useAction(
    ({ id, body }: { id: string; body: StaffEdit; active: boolean }) =>
      adminApi.updateStaff(id, body),
    ({ body, active }) => (body.email && active ? STAFF_EDIT.confirmSent : STAFF_EDIT.saved),
    (error) => (hasCode(error, 'CONFLICT') ? TEAM.emailTaken : actionProblem(error)),
  );
  const resend = useAction(
    (id: string) => adminApi.resendStaffInvite(id),
    () => TEAM.invited,
  );

  const rows = items.map((person) => {
    const self = person.id === selfId;
    return {
      id: person.id,
      cells: [
        <b>{person.fullName}</b>,
        person.email,
        self ? (
          STAFF_ROLE_LABELS[person.role]
        ) : (
          <select
            className="fi"
            aria-label={`${TEAM.role}: ${person.fullName}`}
            value={person.role}
            disabled={update.isPending}
            onChange={(event) =>
              update.mutate({ id: person.id, body: { role: event.target.value as StaffRole } })
            }
          >
            {Object.entries(STAFF_ROLE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        ),
        <span className={`state ${STATE[person.status]}`}>
          {STAFF_STATUS_LABELS[person.status]}
        </span>,
        self ? null : (
          <div className="acts">
            <Button size="xs" onClick={() => setEditing(person)}>
              {STAFF_EDIT.edit}
            </Button>
            {person.status === 'invited' ? (
              <Button size="xs" onClick={() => resend.mutate(person.id)}>
                {TEAM.resend}
              </Button>
            ) : null}
            {person.status === 'disabled' ? (
              <Button
                size="xs"
                onClick={() => update.mutate({ id: person.id, body: { disabled: false } })}
              >
                {TEAM.enable}
              </Button>
            ) : (
              <Button size="xs" variant="danger" onClick={() => setDisabling(person.id)}>
                {TEAM.disable}
              </Button>
            )}
          </div>
        ),
      ],
    };
  });

  return (
    <div className="pn">
      <GridTable columns={COLUMNS} heads={TEAM.heads} rows={rows} />
      {editing ? (
        <EditStaffDialog
          person={editing}
          onClose={() => setEditing(null)}
          onConfirm={(body) => {
            edit.mutate({ id: editing.id, body, active: editing.status !== 'invited' });
            setEditing(null);
          }}
        />
      ) : null}
      {disabling ? (
        <ConfirmDialog
          title={TEAM.disable}
          body={TEAM.disableBody}
          ok={TEAM.disable}
          onClose={() => setDisabling(null)}
          onConfirm={() => {
            update.mutate({ id: disabling, body: { disabled: true } });
            setDisabling(null);
          }}
        />
      ) : null}
    </div>
  );
}
