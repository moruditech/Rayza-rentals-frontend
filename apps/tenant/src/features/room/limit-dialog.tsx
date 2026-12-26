'use client';

import { CONTACT } from '@rayza/content';
import { Modal } from '@rayza/ui';
import { retryText } from './contact-link';

export function LimitDialog({
  text,
  retryAfterSeconds,
  onClose,
}: {
  text: string;
  retryAfterSeconds: number | undefined;
  onClose: () => void;
}) {
  return (
    <Modal title={CONTACT.limitTitle} onClose={onClose}>
      <p>
        {text}
        {retryText(retryAfterSeconds)}
      </p>
      <div className="row-e">
        <button type="button" className="btn sm pri" onClick={onClose}>
          {CONTACT.close}
        </button>
      </div>
    </Modal>
  );
}
