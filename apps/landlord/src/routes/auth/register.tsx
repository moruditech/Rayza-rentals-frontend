import { REGISTER } from '@rayza/content';
import { Navigate } from 'react-router';
import { useSession } from '../../features/session/queries';
import { RegisterForm } from '../../features/session/register-form';
import { AuthLayout } from '../../layouts/auth-layout';

export function Component() {
  const session = useSession();
  if (session.data) return <Navigate to="/" replace />;

  return (
    <AuthLayout title={REGISTER.title} lede={REGISTER.lede} benefits>
      <RegisterForm />
    </AuthLayout>
  );
}
