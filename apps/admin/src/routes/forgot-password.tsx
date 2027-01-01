import { EMAIL_CHANGE, MY_ACCOUNT } from '@rayza/content';
import { Button, Callout, TextField } from '@rayza/ui';
import { useMutation } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { AuthLayout } from '../layouts/auth-layout';
import { adminApi } from '../lib/api';
import { problemText } from '../lib/problem';

export function Component() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const send = useMutation({ mutationFn: (held: string) => adminApi.forgotPassword(held) });

  function submit(event: FormEvent) {
    event.preventDefault();
    const value = email.trim();
    const ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value);
    setError(ok ? undefined : EMAIL_CHANGE.badEmail);
    if (ok) send.mutate(value);
  }

  return (
    <AuthLayout>
      <form noValidate onSubmit={submit}>
        <h2>{MY_ACCOUNT.forgotTitle}</h2>
        {send.error ? <Callout tone="bad">{problemText(send.error)}</Callout> : null}
        {send.isSuccess ? (
          <Callout>{MY_ACCOUNT.sent}</Callout>
        ) : (
          <>
            <TextField
              label={MY_ACCOUNT.email}
              type="email"
              autoComplete="username"
              error={error}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <Button type="submit" variant="primary" block disabled={send.isPending}>
              {MY_ACCOUNT.send}
            </Button>
          </>
        )}
        <div className="lk lk-tap">
          <a href="/login">{EMAIL_CHANGE.signIn}</a>
        </div>
      </form>
    </AuthLayout>
  );
}
