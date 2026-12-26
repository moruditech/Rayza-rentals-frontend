import { ADMIN_CONTACT, ADMIN_DIALOG } from '@rayza/content';
import { SelectField, TextField } from '@rayza/ui';
import { useState } from 'react';
import { ConfirmDialog } from '../review/confirm-dialog';
import { newEmailSchema } from './email-schema';

type Method = (typeof ADMIN_CONTACT.methods)[number]['value'];

export interface EmailChange {
  email: string;
  reason: string;
  identityCheck: Method;
}

export function EmailDialog({
  onConfirm,
  onClose,
}: {
  onConfirm: (change: EmailChange) => void;
  onClose: () => void;
}) {
  const [email, setEmail] = useState('');
  const [method, setMethod] = useState<Method>('video_call');
  const [error, setError] = useState<string>();

  const check = () => {
    const result = newEmailSchema.safeParse(email);
    setError(result.success ? undefined : ADMIN_CONTACT.badEmail);
    return result.success;
  };

  return (
    <ConfirmDialog
      title={ADMIN_CONTACT.title}
      body={ADMIN_CONTACT.body}
      ok={ADMIN_CONTACT.ok}
      reasonLabel={ADMIN_DIALOG.reason}
      check={check}
      onClose={onClose}
      onConfirm={(reason) => onConfirm({ email: email.trim(), reason, identityCheck: method })}
    >
      <TextField
        label={ADMIN_CONTACT.newEmail}
        type="email"
        autoComplete="off"
        error={error}
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <SelectField
        label={ADMIN_CONTACT.method}
        value={method}
        onChange={(event) => setMethod(event.target.value as Method)}
      >
        {ADMIN_CONTACT.methods.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </SelectField>
    </ConfirmDialog>
  );
}
