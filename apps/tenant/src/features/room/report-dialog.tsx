'use client';

import type { ReportReason } from '@rayza/api-client';
import { CONTACT, REPORT } from '@rayza/content';
import { Modal } from '@rayza/ui';
import { useState, type FormEvent } from 'react';

export function ReportDialog({
  busy,
  onSend,
  onClose,
}: {
  busy: boolean;
  onSend: (reason: ReportReason, details: string) => void;
  onClose: () => void;
}) {
  const [reason, setReason] = useState<ReportReason>(REPORT.reasons[0].value);
  const [details, setDetails] = useState('');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!busy) onSend(reason, details.trim());
  };
  return (
    <Modal title={REPORT.title} onClose={onClose}>
      <p className="muted">{REPORT.body}</p>
      <form onSubmit={submit}>
        <fieldset className="plain-set">
          <legend className="vh">Reason</legend>
          {REPORT.reasons.map((item) => (
            <div className="chk" key={item.value}>
              <input
                type="radio"
                name="reason"
                id={`reason-${item.value}`}
                checked={reason === item.value}
                onChange={() => setReason(item.value)}
              />
              <label htmlFor={`reason-${item.value}`}>{item.label}</label>
            </div>
          ))}
        </fieldset>
        <div className="field">
          <label htmlFor="report-details">{REPORT.detailsLabel}</label>
          <textarea
            className="fi"
            id="report-details"
            maxLength={500}
            value={details}
            onChange={(event) => setDetails(event.target.value)}
          />
        </div>
        <div className="row-e">
          <button type="button" className="btn sm" onClick={onClose}>
            {CONTACT.cancel}
          </button>
          <button type="submit" className="btn sm pri" disabled={busy}>
            {REPORT.send}
          </button>
        </div>
      </form>
    </Modal>
  );
}
