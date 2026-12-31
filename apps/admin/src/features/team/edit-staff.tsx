import type { Staff } from '@rayza/api-client';
import { STAFF_EDIT, TEAM } from '@rayza/content';
import { TextField } from '@rayza/ui';
import { useState } from 'react';
import { ConfirmDialog } from '../review/confirm-dialog';
import { inviteSchema } from './schema';

export interface StaffEdit {
  fullName?: string;
  email?: string;
}

export function EditStaffDialog({
  person,
  onConfirm,
  onClose,
}: {
  person: Staff;
  onConfirm: (body: StaffEdit) => void;
  onClose: () => void;
}) {
  const [fullName, setFullName] = useState(person.fullName);
  const [email, setEmail] = useState(person.email);
  const [errors, setErrors] = useState<{ fullName?: string; email?: string }>({});

  const check = () => {
    const name = inviteSchema.shape.fullName.safeParse(fullName);
    const address = inviteSchema.shape.email.safeParse(email);
    setErrors({
      fullName: name.success ? undefined : TEAM.badName,
      email: address.success ? undefined : TEAM.badEmail,
    });
    return name.success && address.success;
  };

  return (
    <ConfirmDialog
      title={STAFF_EDIT.title}
      body={STAFF_EDIT.body}
      ok={STAFF_EDIT.save}
      check={check}
      onClose={onClose}
      onConfirm={() => {
        const body: StaffEdit = {};
        if (fullName.trim() !== person.fullName) body.fullName = fullName.trim();
        if (email.trim().toLowerCase() !== person.email) body.email = email.trim();
        if (body.fullName === undefined && body.email === undefined) onClose();
        else onConfirm(body);
      }}
    >
      <TextField
        label={TEAM.name}
        autoComplete="off"
        error={errors.fullName}
        value={fullName}
        onChange={(event) => setFullName(event.target.value)}
      />
      <TextField
        label={TEAM.email}
        type="email"
        autoComplete="off"
        error={errors.email}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
    </ConfirmDialog>
  );
}
