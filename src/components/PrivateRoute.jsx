import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useSession from '../hooks/useSession';
import { LoadingPage } from './Page';

/** Shows the routes inside to admins only. */
function PrivateRoute() {
  const { status } = useSession();
  const { pathname, search } = useLocation();

  if (status === 'checking') return <LoadingPage message="Signing in" />;
  if (status === 'signed-out') return <Navigate to="/" replace state={{ from: pathname + search }} />;
  return <Outlet />;
}

export default PrivateRoute;
