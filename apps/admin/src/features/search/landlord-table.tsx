import type { AdminLandlord } from '@rayza/api-client';
import {
  ADD_LANDLORD,
  ADMIN_CONTACT,
  ADMIN_DIALOG,
  ADMIN_LANDLORDS,
  ADMIN_REPORTS,
  LANDLORD_SUPPORT,
} from '@rayza/content';
import { Button, Stamp, State, TextField } from '@rayza/ui';
import { useState } from 'react';
import { adminApi } from '../../lib/api';
import { localMobile } from '../../lib/mobile';
import { GridTable } from '../../lib/grid-table';
import { STAMPS } from '../../lib/stamps';
import { EmailDialog, type EmailChange } from '../manage/email-dialog';
import { ConfirmDialog } from '../review/confirm-dialog';
import { actionProblem, useAction } from '../review/use-action';
import { useRole } from '../session/use-role';
import { canAddLandlords } from '../../lib/roles';
import { hasCode } from '../../lib/problem';
import { EditLandlordDialog, type LandlordEdit } from './edit-landlord';
import { RoomsDialog } from './rooms-dialog';

const COLUMNS = 'minmax(0,1.2fr) minmax(0,1.5fr) 140px 170px 110px 330px';

export function LandlordTable({
  items,
  onChanged,
  onEdited,
  onRemoved,
}: {
  items: AdminLandlord[];
  onChanged: (userId: string, suspended: boolean) => void;
  onEdited: (userId: string, patch: Partial<AdminLandlord>) => void;
  onRemoved: (userId: string) => void;
}) {
  const [resetting, setResetting] = useState<string | null>(null);
  const [emailing, setEmailing] = useState<string | null>(null);
  const [editing, setEditing] = useState<AdminLandlord | null>(null);
  const [suspending, setSuspending] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [closing, setClosing] = useState<string | null>(null);
  const [typed, setTyped] = useState('');
  const [roomsOf, setRoomsOf] = useState<string | null>(null);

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

  const destroy = useAction(
    async (id: string) => {
      await adminApi.deleteLandlord(id);
      onRemoved(id);
    },
    () => ADMIN_LANDLORDS.removed,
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

  const sendReset = useAction(
    (id: string) => adminApi.sendLandlordReset(id),
    () => LANDLORD_SUPPORT.resetSent,
  );
  const changeEmail = useAction(
    async ({ id, change }: { id: string; change: EmailChange }) => {
      await adminApi.changeEmail(id, change);
      onEdited(id, { email: change.email });
    },
    () => ADMIN_CONTACT.changed,
    (error) => (hasCode(error, 'CONFLICT') ? ADMIN_CONTACT.taken : actionProblem(error)),
  );
  const edit = useAction(
    async ({ id, body }: { id: string; body: LandlordEdit }) => {
      await adminApi.editLandlord(id, body);
      onEdited(id, {
        ...(body.fullName === undefined ? {} : { fullName: body.fullName }),
        ...(body.mobile === undefined ? {} : { mobile: body.mobile }),
        ...(body.whatsappNumber === undefined ? {} : { whatsappNumber: body.whatsappNumber }),
      });
    },
    () => LANDLORD_SUPPORT.saved,
    (error) => (hasCode(error, 'CONFLICT') ? LANDLORD_SUPPORT.numberTaken : actionProblem(error)),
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
      ) : role === 'reviewer' ? (
        <div className="acts">
          <Button size="xs" onClick={() => setRoomsOf(landlord.userId)}>
            {ADMIN_LANDLORDS.rooms}
          </Button>
        </div>
      ) : role !== 'super_admin' ? null : (
        <div className="acts">
          <Button size="xs" onClick={() => setRoomsOf(landlord.userId)}>
            {ADMIN_LANDLORDS.rooms}
          </Button>
          <Button size="xs" onClick={() => setEditing(landlord)}>
            {LANDLORD_SUPPORT.edit}
          </Button>
          <Button size="xs" onClick={() => setEmailing(landlord.userId)}>
            {LANDLORD_SUPPORT.changeEmail}
          </Button>
          <Button size="xs" onClick={() => setResetting(landlord.userId)}>
            {LANDLORD_SUPPORT.sendReset}
          </Button>
          {landlord.suspended ? (
            <Button size="xs" onClick={() => reinstate.mutate(landlord.userId)}>
              {ADMIN_LANDLORDS.reinstate}
            </Button>
          ) : (
            <Button size="xs" variant="danger" onClick={() => setSuspending(landlord.userId)}>
              {ADMIN_LANDLORDS.suspend}
            </Button>
          )}
          <Button
            size="xs"
            variant="danger"
            onClick={() => {
              setTyped('');
              setClosing(landlord.userId);
            }}
          >
            {ADMIN_LANDLORDS.remove}
          </Button>
        </div>
      ),
    ],
  }));

  return (
    <div className="pn">
      <GridTable columns={COLUMNS} heads={ADMIN_LANDLORDS.heads} rows={rows} />
      {resetting ? (
        <ConfirmDialog
          title={LANDLORD_SUPPORT.sendReset}
          body={LANDLORD_SUPPORT.sendResetBody}
          ok={LANDLORD_SUPPORT.sendReset}
          onClose={() => setResetting(null)}
          onConfirm={() => {
            sendReset.mutate(resetting);
            setResetting(null);
          }}
        />
      ) : null}
      {emailing ? (
        <EmailDialog
          onClose={() => setEmailing(null)}
          onConfirm={(change) => {
            changeEmail.mutate({ id: emailing, change });
            setEmailing(null);
          }}
        />
      ) : null}
      {editing ? (
        <EditLandlordDialog
          landlord={editing}
          onClose={() => setEditing(null)}
          onConfirm={(body) => {
            edit.mutate({ id: editing.userId, body });
            setEditing(null);
          }}
        />
      ) : null}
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
      {roomsOf ? <RoomsDialog userId={roomsOf} onClose={() => setRoomsOf(null)} /> : null}
      {closing ? (
        <ConfirmDialog
          title={ADMIN_LANDLORDS.remove}
          body={ADMIN_LANDLORDS.removeBody}
          ok={ADMIN_LANDLORDS.remove}
          check={() => typed.trim() === ADMIN_LANDLORDS.removeWord}
          onClose={() => setClosing(null)}
          onConfirm={() => {
            destroy.mutate(closing);
            setClosing(null);
          }}
        >
          <TextField
            label={ADMIN_LANDLORDS.removeType}
            autoComplete="off"
            autoCapitalize="characters"
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
          />
        </ConfirmDialog>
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
