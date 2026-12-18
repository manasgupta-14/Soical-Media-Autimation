import { Navigate, useLocation } from 'react-router-dom';
import ErrorState from '../components/common/ErrorState.jsx';
import { PageLoader } from '../components/common/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children }) {
  const { user, status, error, reload } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <PageLoader />;
  if (status === 'error') {
    return <div className="grid min-h-dvh place-items-center p-6"><ErrorState error={error} onRetry={reload} /></div>;
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return children;
}
