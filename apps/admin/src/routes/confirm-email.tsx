import { EMAIL_CHANGE } from '@rayza/content';
import { Button, Callout } from '@rayza/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Navigate, useSearchParams } from 'react-router';
import { AuthLayout } from '../layouts/auth-layout';
import { adminApi } from '../lib/api';
import { hasCode, problemText } from '../lib/problem';
import { SESSION_KEY } from '../lib/query-client';

/** Opening the link changes nothing. Only the button does. */
export function Component() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const client = useQueryClient();
  const confirm = useMutation({
    mutationFn: (held: string) => adminApi.confirmEmail(held),
    // The API ends every session, including one open here.
    onSuccess: () => client.setQueryData(SESSION_KEY, null),
  });
  if (!token) return <Navigate to="/login" replace />;

  const failed = confirm.error
    ? hasCode(confirm.error, 'LINK_INVALID', 'VALIDATION_FAILED')
      ? EMAIL_CHANGE.badLink
      : hasCode(confirm.error, 'CONFLICT')
        ? EMAIL_CHANGE.taken
        : problemText(confirm.error)
    : null;

  return (
    <AuthLayout>
      <h2>{EMAIL_CHANGE.title}</h2>
      {failed ? <Callout tone="bad">{failed}</Callout> : null}
      {confirm.isSuccess ? (
        <Callout>{EMAIL_CHANGE.done}</Callout>
      ) : (
        <Button
          variant="primary"
          block
          disabled={confirm.isPending}
          onClick={() => confirm.mutate(token)}
        >
          {EMAIL_CHANGE.confirm}
        </Button>
      )}
      <div className="lk lk-tap">
        <a href="/login">{EMAIL_CHANGE.signIn}</a>
      </div>
    </AuthLayout>
  );
}
