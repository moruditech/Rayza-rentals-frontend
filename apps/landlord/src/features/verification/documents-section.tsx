import { ApiError, type Verification } from '@rayza/api-client';
import { VERIFICATION } from '@rayza/content';
import { Button, Callout, useToast } from '@rayza/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { landlordApi } from '../../lib/api';
import { hasCode, problemText } from '../../lib/problem';
import { fileProblem } from './model';

function failure(error: unknown): string {
  if (hasCode(error, 'CONFLICT')) return VERIFICATION.alreadySent;
  if (hasCode(error, 'FEATURE_UNAVAILABLE')) {
    return `${VERIFICATION.unavailable} ${VERIFICATION.tryLater}`;
  }
  if (error instanceof ApiError && [400, 413, 415].includes(error.status)) {
    return VERIFICATION.refused;
  }
  return problemText(error);
}

export function DocumentsSection({ latest }: { latest: Verification | undefined }) {
  const client = useQueryClient();
  const toast = useToast();
  const idField = useId();
  const proofField = useId();
  const [identity, setIdentity] = useState<File | null>(null);
  const [proof, setProof] = useState<File | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const waiting = latest?.status === 'submitted';

  const send = useMutation({
    mutationFn: (files: File[]) => landlordApi.submitDocuments(files),
    onSuccess: () => {
      toast(VERIFICATION.uploaded);
      setIdentity(null);
      setProof(null);
      client.invalidateQueries({ queryKey: ['verifications'] });
    },
  });

  function submit() {
    if (!identity || !proof) return setProblem(VERIFICATION.chooseBoth);
    const wrong = fileProblem(identity) ?? fileProblem(proof);
    if (wrong) {
      return setProblem(wrong === 'type' ? VERIFICATION.wrongFile : VERIFICATION.bigFile);
    }
    setProblem(null);
    send.mutate([identity, proof]);
  }

  const message = problem ?? (send.error ? failure(send.error) : null);

  return (
    <section className="set">
      <h2>{VERIFICATION.send}</h2>
      <div>
        {latest?.status === 'rejected' && latest.reason ? (
          <Callout tone="bad">{VERIFICATION.rejected(latest.reason)}</Callout>
        ) : null}
        {waiting ? (
          <p className="d">
            {VERIFICATION.sent(latest.documents.map((document) => document.name).join(', '))}
          </p>
        ) : (
          <>
            <div className="field">
              <label htmlFor={idField}>{VERIFICATION.id}</label>
              <input
                className="fi"
                id={idField}
                type="file"
                accept="image/*,application/pdf"
                onChange={(event) => setIdentity(event.target.files?.[0] ?? null)}
              />
            </div>
            <div className="field">
              <label htmlFor={proofField}>{VERIFICATION.proof}</label>
              <input
                className="fi"
                id={proofField}
                type="file"
                accept="image/*,application/pdf"
                aria-describedby={`${proofField}-hint`}
                onChange={(event) => setProof(event.target.files?.[0] ?? null)}
              />
              <div className="hint" id={`${proofField}-hint`}>
                {VERIFICATION.proofHint}
              </div>
            </div>
          </>
        )}
        <Callout>{VERIFICATION.safe}</Callout>
        {message ? <Callout tone="bad">{message}</Callout> : null}
        {waiting ? null : (
          <p className="retry">
            <Button variant="primary" disabled={send.isPending} onClick={submit}>
              {send.isPending ? VERIFICATION.sending : VERIFICATION.sendButton}
            </Button>
          </p>
        )}
      </div>
    </section>
  );
}
