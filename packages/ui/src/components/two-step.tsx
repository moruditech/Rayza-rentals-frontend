'use client';

import { TWO_STEP } from '@rayza/content';
import { useState, type FormEvent } from 'react';
import { Button } from './button';
import { Callout } from './callout';
import { TextField } from './field';
import { useToast } from './toast';

/** The 6-digit code from the email, with a way to ask for a new one. */
export function CodeForm({
  submitLabel,
  pending,
  error,
  onSubmit,
  onResend,
  onCancel,
}: {
  submitLabel: string;
  pending: boolean;
  error: string | null;
  onSubmit: (code: string) => void;
  onResend: () => void;
  onCancel?: () => void;
}) {
  const [code, setCode] = useState('');
  const [bad, setBad] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    const value = code.trim();
    const valid = /^\d{6}$/.test(value);
    setBad(!valid);
    if (valid) onSubmit(value);
  }

  const message = bad ? TWO_STEP.badCode : error;
  return (
    <form noValidate onSubmit={submit}>
      {message ? <Callout tone="bad">{message}</Callout> : null}
      <TextField
        label={TWO_STEP.code}
        inputMode="numeric"
        maxLength={6}
        autoComplete="one-time-code"
        autoFocus
        value={code}
        onChange={(event) => setCode(event.target.value)}
      />
      <div className="two-acts">
        <Button type="submit" variant="primary" disabled={pending}>
          {submitLabel}
        </Button>
        <Button disabled={pending} onClick={onResend}>
          {TWO_STEP.resend}
        </Button>
        {onCancel ? <Button onClick={onCancel}>{TWO_STEP.cancel}</Button> : null}
      </div>
    </form>
  );
}

function PasswordStep({
  submitLabel,
  pending,
  error,
  onSubmit,
  onCancel,
}: {
  submitLabel: string;
  pending: boolean;
  error: string | null;
  onSubmit: (password: string) => void;
  onCancel: () => void;
}) {
  const [password, setPassword] = useState('');
  const [empty, setEmpty] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    setEmpty(password === '');
    if (password !== '') onSubmit(password);
  }

  const message = empty ? TWO_STEP.needPassword : error;
  return (
    <form noValidate onSubmit={submit}>
      {message ? <Callout tone="bad">{message}</Callout> : null}
      <TextField
        label={TWO_STEP.password}
        type="password"
        autoComplete="current-password"
        autoFocus
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <div className="two-acts">
        <Button type="submit" variant="primary" disabled={pending}>
          {submitLabel}
        </Button>
        <Button onClick={onCancel}>{TWO_STEP.cancel}</Button>
      </div>
    </form>
  );
}

export interface TwoStepActions {
  /** Checks the password and emails a code. Resolves to the challenge. */
  start: (password: string) => Promise<string>;
  confirm: (challenge: string, code: string) => Promise<void>;
  resend: (challenge: string) => Promise<void>;
  disable: (password: string) => Promise<void>;
}

type Step = { at: 'idle' } | { at: 'password' } | { at: 'code'; challenge: string };

/** Turning the emailed code on and off, for the signed-in person. */
export function TwoStepPanel({
  on,
  actions,
  problem,
}: {
  on: boolean;
  actions: TwoStepActions;
  /** The words for a failed call. */
  problem: (error: unknown) => string;
}) {
  const [step, setStep] = useState<Step>({ at: 'idle' });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  async function run(work: () => Promise<void>) {
    setPending(true);
    setError(null);
    try {
      await work();
    } catch (failed) {
      setError(problem(failed));
    } finally {
      setPending(false);
    }
  }

  function go(next: Step) {
    setError(null);
    setStep(next);
  }

  if (step.at === 'code') {
    const { challenge } = step;
    return (
      <CodeForm
        submitLabel={TWO_STEP.confirm}
        pending={pending}
        error={error}
        onSubmit={(code) =>
          void run(async () => {
            await actions.confirm(challenge, code);
            toast(TWO_STEP.enabled);
            go({ at: 'idle' });
          })
        }
        onResend={() =>
          void run(async () => {
            await actions.resend(challenge);
            toast(TWO_STEP.sent);
          })
        }
        onCancel={() => go({ at: 'idle' })}
      />
    );
  }
  if (step.at === 'password') {
    return (
      <PasswordStep
        submitLabel={on ? TWO_STEP.turnOff : TWO_STEP.sendCode}
        pending={pending}
        error={error}
        onSubmit={(password) =>
          void run(async () => {
            if (on) {
              await actions.disable(password);
              toast(TWO_STEP.disabled);
              go({ at: 'idle' });
            } else {
              go({ at: 'code', challenge: await actions.start(password) });
            }
          })
        }
        onCancel={() => go({ at: 'idle' })}
      />
    );
  }
  return (
    <>
      <p>
        <b>{on ? TWO_STEP.on : TWO_STEP.off}</b>
      </p>
      <div className="two-acts">
        <Button onClick={() => go({ at: 'password' })}>
          {on ? TWO_STEP.turnOff : TWO_STEP.turnOn}
        </Button>
      </div>
    </>
  );
}
