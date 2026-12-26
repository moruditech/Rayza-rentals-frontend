import { Navigate, Outlet, useLocation } from 'react-router';
import { Problem } from '../../layouts/problem';
import { useSession } from './queries';

/** Pages under this need a signed-in landlord. */
export function RequireSession() {
  const session = useSession();
  const location = useLocation();

  if (session.isPending) return null;
  if (session.isError && session.data === undefined) {
    return <Problem error={session.error} onRetry={() => void session.refetch()} />;
  }
  if (!session.data) {
    const from = `${location.pathname}${location.search}`;
    return <Navigate to="/login" replace state={{ from }} />;
  }
  return <Outlet />;
}
