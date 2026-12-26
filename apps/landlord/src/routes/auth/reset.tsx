import { PASSWORD_RESET } from '@rayza/content';
import { Navigate, useSearchParams } from 'react-router';
import { ResetForm } from '../../features/session/reset-form';
import { AuthLayout } from '../../layouts/auth-layout';

export function Component() {
  const [params] = useSearchParams();
  const token = params.get('token');
  if (!token) return <Navigate to="/forgot-password" replace />;

  return (
    <AuthLayout title={PASSWORD_RESET.resetTitle} lede={PASSWORD_RESET.resetLede}>
      <ResetForm token={token} />
    </AuthLayout>
  );
}
