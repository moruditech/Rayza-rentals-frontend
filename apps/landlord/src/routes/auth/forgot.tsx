import { PASSWORD_RESET } from '@rayza/content';
import { useMutation } from '@tanstack/react-query';
import { ForgotForm } from '../../features/session/forgot-form';
import type { ForgotValues } from '../../features/session/schemas';
import { AuthLayout } from '../../layouts/auth-layout';
import { authApi } from '../../lib/api';

export function Component() {
  const send = useMutation({
    mutationFn: ({ identifier }: ForgotValues) => authApi.forgotPassword(identifier),
  });

  if (send.isSuccess) {
    return (
      <AuthLayout title={PASSWORD_RESET.sentTitle} lede={PASSWORD_RESET.sentLede}>
        <div className="lk">
          <a href="/login">{PASSWORD_RESET.back}</a>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title={PASSWORD_RESET.forgotTitle} lede={PASSWORD_RESET.forgotLede}>
      <ForgotForm onSend={send.mutate} pending={send.isPending} error={send.error} />
    </AuthLayout>
  );
}
