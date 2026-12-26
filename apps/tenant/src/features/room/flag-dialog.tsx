'use client';

import { CONTACT, FLAG } from '@rayza/content';
import { Modal } from '@rayza/ui';

export function FlagDialog({
  busy,
  onSend,
  onClose,
}: {
  busy: boolean;
  onSend: () => void;
  onClose: () => void;
}) {
  return (
    <Modal title={FLAG.title} onClose={onClose}>
      <p className="muted">{FLAG.body}</p>
      <div className="row-e">
        <button type="button" className="btn sm" onClick={onClose}>
          {CONTACT.cancel}
        </button>
        <button type="button" className="btn sm pri" onClick={onSend} disabled={busy}>
          {FLAG.send}
        </button>
      </div>
    </Modal>
  );
}
