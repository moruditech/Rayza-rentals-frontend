import { LANDLORD_NAV, VERIFY } from '@rayza/content';
import { Button, Callout } from '@rayza/ui';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { authApi } from '../../lib/api';
import { hasCode, problemText } from '../../lib/problem';

/** Opening the link records nothing. Only the button does. */
export function ConfirmEmail({ token }: { token: string }) {
  const navigate = useNavigate();
  const confirm = useMutation({
    mutationFn: () => authApi.verifyEmail(token),
    onSuccess: () => void navigate('/login', { state: { flash: VERIFY.confirmed } }),
  });
  const failed = confirm.error
    ? hasCode(confirm.error, 'LINK_INVALID', 'VALIDATION_FAILED')
      ? VERIFY.badLink
      : problemText(confirm.error)
    : null;

  return (
    <>
      {failed ? (
        <Callout tone="bad">{failed}</Callout>
      ) : (
        <Callout tone="info">
          <b>{VERIFY.confirmNoteStrong}</b> {VERIFY.confirmNote}
        </Callout>
      )}
      <Button variant="primary" block disabled={confirm.isPending} onClick={() => confirm.mutate()}>
        {VERIFY.confirm}
      </Button>
      {failed ? (
        <div className="lk">
          <a href="/login">{LANDLORD_NAV.signIn}</a>
        </div>
      ) : null}
    </>
  );
}
