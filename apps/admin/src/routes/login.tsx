import { ADMIN_SIGN_IN } from '@rayza/content';
import { Callout } from '@rayza/ui';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { useSession } from '../features/session/queries';
import { SignInForm } from '../features/session/sign-in-form';
import { AuthLayout } from '../layouts/auth-layout';

export function Component() {
  const session = useSession();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/';

  if (session.data) return <Navigate to={from} replace />;
  return (
    <AuthLayout>
      {params.get('idle') ? <Callout>{ADMIN_SIGN_IN.idled}</Callout> : null}
      <SignInForm onSignedIn={() => void navigate(from, { replace: true })} />
    </AuthLayout>
  );
}
