import { EMAIL_CHANGE, MY_ACCOUNT, PASSWORD_RESET } from '@rayza/content';
import { Button, Callout, isStrongPassword, PasswordRules, TextField } from '@rayza/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { AuthLayout } from '../layouts/auth-layout';
import { adminApi } from '../lib/api';
import { hasCode, problemText, refusedFields } from '../lib/problem';
import { SESSION_KEY } from '../lib/query-client';

export function Component() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const client = useQueryClient();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const save = useMutation({
    mutationFn: (held: string) => adminApi.resetPassword({ token: held, password }),
    // The API ends every session, including one open here.
    onSuccess: () => client.setQueryData(SESSION_KEY, null),
    onError: (failure) => {
      if (refusedFields(failure, ['password']).length > 0) setError(PASSWORD_RESET.weak);
    },
  });
  if (!token) return <Navigate to="/forgot-password" replace />;

  function submit(event: FormEvent, held: string) {
    event.preventDefault();
    const ok = isStrongPassword(password);
    setError(ok ? undefined : PASSWORD_RESET.weak);
    if (ok) save.mutate(held);
  }

  const failed =
    save.error && refusedFields(save.error, ['password']).length === 0
      ? hasCode(save.error, 'LINK_INVALID')
        ? PASSWORD_RESET.badLink
        : problemText(save.error)
      : null;

  return (
    <AuthLayout>
      <form noValidate onSubmit={(event) => submit(event, token)}>
        <h2>{PASSWORD_RESET.resetTitle}</h2>
        {failed ? <Callout tone="bad">{failed}</Callout> : null}
        {save.isSuccess ? (
          <Callout>{PASSWORD_RESET.changed}</Callout>
        ) : (
          <>
            <TextField
              label={PASSWORD_RESET.newPassword}
              type="password"
              autoComplete="new-password"
              below={<PasswordRules password={password} />}
              error={error}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <Button type="submit" variant="primary" block disabled={save.isPending}>
              {PASSWORD_RESET.save}
            </Button>
          </>
        )}
        <div className="lk lk-tap">
          {hasCode(save.error, 'LINK_INVALID') ? (
            <a href="/forgot-password">{MY_ACCOUNT.forgotTitle}</a>
          ) : (
            <a href="/login">{EMAIL_CHANGE.signIn}</a>
          )}
        </div>
      </form>
    </AuthLayout>
  );
}
