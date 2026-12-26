import { ACCOUNT, SIGN_IN } from '@rayza/content';
import { Navigate, useLocation } from 'react-router';
import { useSession } from '../../features/session/queries';
import { authState, returnTo } from '../../features/session/return-to';
import { SignInForm } from '../../features/session/sign-in-form';
import { AuthLayout } from '../../layouts/auth-layout';

export function Component() {
  const { state, search } = useLocation();
  const session = useSession();
  if (session.data) return <Navigate to={returnTo(state)} replace />;

  return (
    <AuthLayout
      title={SIGN_IN.title}
      lede={SIGN_IN.lede}
      flash={new URLSearchParams(search).has('deleted') ? ACCOUNT.deleted : authState(state).flash}
      benefits
    >
      <SignInForm />
    </AuthLayout>
  );
}
