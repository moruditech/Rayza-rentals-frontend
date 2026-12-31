import { EMAIL_CHANGE } from '@rayza/content';
import { Button, Callout } from '@rayza/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { AuthLayout } from '../../layouts/auth-layout';
import { authApi } from '../../lib/api';
import { hasCode, problemText } from '../../lib/problem';
import { SESSION_KEY } from '../../lib/query-client';

/** Opening the link changes nothing. Only the button does. */
export function Component() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const client = useQueryClient();
  const navigate = useNavigate();
  const confirm = useMutation({
    mutationFn: (held: string) => authApi.confirmEmail(held),
    onSuccess: () => {
      // The API ends every session, including one open here.
      client.setQueryData(SESSION_KEY, null);
      void navigate('/login', { replace: true, state: { flash: EMAIL_CHANGE.done } });
    },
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
    <AuthLayout title={EMAIL_CHANGE.title} lede="">
      {failed ? <Callout tone="bad">{failed}</Callout> : null}
      <Button
        variant="primary"
        block
        disabled={confirm.isPending}
        onClick={() => confirm.mutate(token)}
      >
        {EMAIL_CHANGE.confirm}
      </Button>
      {failed ? (
        <div className="lk">
          <a href="/login">{EMAIL_CHANGE.signIn}</a>
        </div>
      ) : null}
    </AuthLayout>
  );
}
