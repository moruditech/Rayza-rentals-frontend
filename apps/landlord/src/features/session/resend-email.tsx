import { VERIFY } from '@rayza/content';
import { Button, Callout, useToast } from '@rayza/ui';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../lib/api';
import { problemText } from '../../lib/problem';

export function ResendEmail({ identifier }: { identifier: string }) {
  const toast = useToast();
  const resend = useMutation({
    mutationFn: () => authApi.resendVerification(identifier),
    onSuccess: () => toast(VERIFY.resent),
  });

  return (
    <>
      {resend.error ? <Callout tone="bad">{problemText(resend.error)}</Callout> : null}
      <Button block disabled={resend.isPending} onClick={() => resend.mutate()}>
        {VERIFY.resend}
      </Button>
    </>
  );
}
