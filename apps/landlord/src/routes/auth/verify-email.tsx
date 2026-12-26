import { VERIFY } from '@rayza/content';
import { Navigate, useLocation, useSearchParams } from 'react-router';
import { ConfirmEmail } from '../../features/session/confirm-email';
import { ResendEmail } from '../../features/session/resend-email';
import { authState } from '../../features/session/return-to';
import { AuthLayout } from '../../layouts/auth-layout';

/** With a token: the link in the email. Without: just after registering. */
export function Component() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const { identifier } = authState(useLocation().state);

  if (token) {
    return (
      <AuthLayout title={VERIFY.confirmTitle} lede={VERIFY.confirmLede}>
        <ConfirmEmail token={token} />
      </AuthLayout>
    );
  }
  if (!identifier) return <Navigate to="/login" replace />;

  const email = identifier.includes('@') ? identifier : VERIFY.yourEmail;
  return (
    <AuthLayout
      title={VERIFY.checkTitle}
      lede={
        <>
          {VERIFY.checkLedeStart} <b>{email}</b>. {VERIFY.checkLedeEnd}
        </>
      }
    >
      <ResendEmail identifier={identifier} />
    </AuthLayout>
  );
}
