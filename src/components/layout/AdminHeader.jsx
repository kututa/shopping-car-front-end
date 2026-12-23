import { useNavigate } from 'react-router-dom';

import { useAuth } from '../../context/useAuth';

function AdminHeader() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const displayName =
        [user?.first_name || user?.firstName, user?.last_name || user?.lastName]
            .filter(Boolean)
            .join(' ') ||
        user?.email ||
        'Administrator';

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    return (
        <header className="admin-header">
            <div className="admin-header-title">
                <h1>Administration</h1>
                <p>Manage your ShopCart store</p>
            </div>

            <div className="admin-header-actions">
                <div className="admin-account">
                    <div className="admin-avatar">
                        {displayName.charAt(0).toUpperCase()}
                    </div>

                    <div className="admin-account-info">
                        <strong>{displayName}</strong>
                        <span>Administrator</span>
                    </div>
                </div>

                <button
                    type="button"
                    className="admin-logout-button"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </div>
        </header>
    );
}

export default AdminHeader;
