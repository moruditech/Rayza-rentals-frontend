import { Navigate, Outlet, useLocation } from 'react-router';
import { canOpen, isPage } from '../../lib/roles';
import { Problem } from '../../layouts/problem';
import { IdleWarning } from './idle-warning';
import { useSession } from './queries';

/** Pages under this need a signed-in administrator. */
export function RequireSession() {
  const session = useSession();
  const location = useLocation();

  if (session.isPending) return null;
  if (session.isError && session.data === undefined) {
    return <Problem error={session.error} onRetry={() => void session.refetch()} />;
  }
  if (!session.data) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  const path = location.pathname.replace(/\/$/, '') || '/';
  // Only pages that exist are redirected; anything else still says it does not exist.
  if (isPage(path) && !canOpen(session.data.staffRole ?? 'field_agent', path)) {
    return <Navigate to="/" replace />;
  }
  return (
    <>
      <Outlet />
      <IdleWarning />
    </>
  );
}
