
import { Link, NavLink, useNavigate } from 'react-router-dom';

import { useAuth } from '../../context/useAuth';
import './Navbar.css';

function Navbar() {
    const navigate = useNavigate();

    const { user, isAuthenticated, logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/', { replace: true });
    };

    const displayName =
        user?.firstName ||
        user?.first_name ||
        user?.email ||
        'Account';

    return (
        <header className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-logo">
                    ShopCart
                </Link>

                <nav
                    className="navbar-links"
                    aria-label="Main navigation"
                >
                    <NavLink to="/" end>
                        Home
                    </NavLink>

                    <NavLink to="/products">
                        Products
                    </NavLink>

                    {isAuthenticated && (
                        <>
                            <NavLink to="/cart">
                                Cart
                            </NavLink>

                            <NavLink to="/orders">
                                Orders
                            </NavLink>
                        </>
                    )}

                    {isAuthenticated && user?.role === 'admin' && (
                        <NavLink to="/admin">
                            Admin
                        </NavLink>
                    )}
                </nav>

                <div className="navbar-actions">
                    {isAuthenticated ? (
                        <>
                            <span className="navbar-user">
                                Welcome, {displayName}
                            </span>

                            <button
                                type="button"
                                className="logout-button"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="login-link"
                            >
                                Login
                            </Link>

                            <Link
                                to="/register"
                                className="register-link"
                            >
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Navbar;
