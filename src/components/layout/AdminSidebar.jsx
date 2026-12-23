import { NavLink, Link } from 'react-router-dom';

function AdminSidebar() {
    return (
        <aside className="admin-sidebar">
            <Link to="/admin" className="admin-brand">
                <span className="admin-brand-icon">S</span>
                <span>
                    <strong>ShopCart</strong>
                    <small>ADMINISTRATION</small>
                </span>
            </Link>

            <div className="admin-sidebar-section">
                <span className="admin-sidebar-label">
                    MANAGEMENT
                </span>

                <nav className="admin-sidebar-nav">
                    <NavLink
                        to="/admin"
                        end
                        className={({ isActive }) =>
                            `admin-nav-link ${isActive ? 'active' : ''}`
                        }
                    >
                        <span className="admin-nav-icon">▦</span>
                        Dashboard
                    </NavLink>

                    <NavLink
                        to="/admin/products"
                        className={({ isActive }) =>
                            `admin-nav-link ${isActive ? 'active' : ''}`
                        }
                    >
                        <span className="admin-nav-icon">▣</span>
                        Products
                    </NavLink>

                    <NavLink
                        to="/admin/orders"
                        className={({ isActive }) =>
                            `admin-nav-link ${isActive ? 'active' : ''}`
                        }
                    >
                        <span className="admin-nav-icon">▤</span>
                        Orders
                    </NavLink>

                    <NavLink
                        to="/admin/customers"
                        className={({ isActive }) =>
                            `admin-nav-link ${isActive ? 'active' : ''}`
                        }
                    >
                        <span className="admin-nav-icon">♙</span>
                        Customers
                    </NavLink>

                    <NavLink
                        to="/admin/analytics"
                        className={({ isActive }) =>
                            `admin-nav-link ${isActive ? 'active' : ''}`
                        }
                    >
                        <span className="admin-nav-icon">▥</span>
                        Analytics
                    </NavLink>
                </nav>
            </div>

            <div className="admin-sidebar-footer">
                <Link to="/" className="admin-back-to-store">
                    ← Back to ShopCart
                </Link>
                <span>ShopCart Administration</span>
            </div>
        </aside>
    );
}

export default AdminSidebar;
