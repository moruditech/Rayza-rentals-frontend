import { ADMIN_DIALOG } from '@rayza/content';
import { Button, Modal, TextAreaField } from '@rayza/ui';
import { useState, type FormEvent, type ReactNode } from 'react';
import { reasonProblem } from './reason';

/** The one dialog every destructive action goes through. */
export function ConfirmDialog({
  title,
  body,
  ok = ADMIN_DIALOG.confirm,
  reasonLabel,
  check,
  pending = false,
  onConfirm,
  onClose,
  children,
}: {
  title: string;
  body: string;
  ok?: string;
  /** Asks for a reason when given. */
  reasonLabel?: string;
  /** Checks the extra fields. False keeps the dialog open. */
  check?: () => boolean;
  pending?: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
  children?: ReactNode;
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string>();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const problem = reasonLabel ? reasonProblem(reason) : null;
    setError(problem ?? undefined);
    const extra = check ? check() : true;
    if (!problem && extra) onConfirm(reason.trim());
  };

  return (
    <Modal title={title} onClose={onClose}>
      <p className="muted">{body}</p>
      <form noValidate onSubmit={submit}>
        {children}
        {reasonLabel ? (
          <TextAreaField
            label={reasonLabel}
            maxLength={500}
            error={error}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        ) : null}
        <div className="row-e">
          <Button size="sm" onClick={onClose}>
            {ADMIN_DIALOG.cancel}
          </Button>
          <Button size="sm" variant="primary" type="submit" disabled={pending}>
            {ok}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
