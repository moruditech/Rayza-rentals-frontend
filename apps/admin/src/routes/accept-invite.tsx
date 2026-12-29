import { Navigate, useSearchParams } from 'react-router';
import { AcceptForm } from '../features/session/accept-form';
import { AuthLayout } from '../layouts/auth-layout';

export function Component() {
  const [params] = useSearchParams();
  const token = params.get('token');
  if (!token) return <Navigate to="/login" replace />;
  return (
    <AuthLayout>
      <AcceptForm token={token} />
    </AuthLayout>
  );
}
