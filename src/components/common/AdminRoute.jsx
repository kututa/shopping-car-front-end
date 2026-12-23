
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '../../context/useAuth';

function AdminRoute() {
    const { isAuthenticated, user } = useAuth();
    const location = useLocation();

    // Guests must authenticate first.
    if (!isAuthenticated) {
        return (
            <Navigate
                to="/login"
                replace
                state={{ from: location }}
            />
        );
    }

    // Only administrators can access admin pages.
    if (user?.role !== 'admin') {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default AdminRoute;
