'use client';

import { WAITING } from '@rayza/content';
import { TextField } from '@rayza/ui';
import { useRef, useState, type FormEvent } from 'react';
import { errorInfo } from '../../lib/browser-api';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Leave an email address to be told about rooms. The address is confirmed by email. */
export function EmailForm({
  title,
  kept,
  send,
}: {
  title: string;
  kept: string;
  send: (email: string) => Promise<unknown>;
}) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [done, setDone] = useState(false);
  const sending = useRef(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL.test(value)) return setError(WAITING.badEmail);
    if (sending.current) return;
    sending.current = true;
    setError(undefined);
    try {
      await send(value);
      setDone(true);
    } catch (failure) {
      const { kind } = errorInfo(failure);
      setError(
        kind === 'rate_limited'
          ? WAITING.limited
          : kind === 'conflict'
            ? WAITING.full
            : kind === 'validation'
              ? WAITING.badEmail
              : WAITING.failed,
      );
    } finally {
      sending.current = false;
    }
  }

  if (done) {
    return (
      <p className="wait" role="status">
        <b>{WAITING.done}</b>
      </p>
    );
  }
  return (
    <form className="wait" noValidate onSubmit={(event) => void submit(event)}>
      <h2>{title}</h2>
      <TextField
        label={WAITING.email}
        type="email"
        autoComplete="email"
        value={email}
        error={error}
        onChange={(event) => setEmail(event.target.value)}
      />
      <button type="submit" className="btn pri">
        {WAITING.send}
      </button>
      <p className="hint">
        {kept} <a href="/privacy">{WAITING.privacy}</a>
      </p>
    </form>
  );
}
