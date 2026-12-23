import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '../../context/useAuth';
import { getAdminDashboard } from '../../services/adminService';

import './Dashboard.css';

const formatNumber = (value) => {
    return new Intl.NumberFormat('en-KE').format(Number(value) || 0);
};

const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-KE', {
        style: 'currency',
        currency: 'KES',
    }).format(Number(value) || 0);
};

const formatDate = (value) => {
    if (!value) return 'Date unavailable';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return 'Date unavailable';
    }

    return date.toLocaleString('en-KE', {
        dateStyle: 'medium',
        timeStyle: 'short',
    });
};

const getStatusClass = (status) => {
    return `admin-order-status status-${String(status).toLowerCase()}`;
};

function StatCard({ title, value, description, icon, variant }) {
    return (
        <article className={`admin-stat-card ${variant}`}>
            <div className="admin-stat-top">
                <div>
                    <span className="admin-stat-title">{title}</span>
                    <strong className="admin-stat-value">{value}</strong>
                </div>

                <span className="admin-stat-icon" aria-hidden="true">
                    {icon}
                </span>
            </div>

            <p className="admin-stat-description">{description}</p>
        </article>
    );
}

function Dashboard() {
    const { user } = useAuth();

    const [retryCount, setRetryCount] = useState(0);

    const [request, setRequest] = useState({
        key: null,
        data: null,
        error: '',
    });

    const requestKey = String(retryCount);

    useEffect(() => {
        let isActive = true;

        const loadDashboard = async () => {
            try {
                const result = await getAdminDashboard();

                if (
                    !result?.statistics ||
                    !Array.isArray(result.recentOrders)
                ) {
                    throw new Error(
                        'Invalid dashboard data received from the server.'
                    );
                }

                if (isActive) {
                    setRequest({
                        key: requestKey,
                        data: result,
                        error: '',
                    });
                }
            } catch (err) {
                if (isActive) {
                    setRequest({
                        key: requestKey,
                        data: null,
                        error:
                            err.response?.data?.message ||
                            err.message ||
                            'Unable to load dashboard information.',
                    });
                }
            }
        };

        loadDashboard();

        return () => {
            isActive = false;
        };
    }, [requestKey]);

    const loading = request.key !== requestKey;
    const dashboard = loading ? null : request.data;
    const error = loading ? '' : request.error;

    const statistics = dashboard?.statistics;
    const recentOrders = dashboard?.recentOrders || [];

    const displayName =
        [
            user?.first_name || user?.firstName,
            user?.last_name || user?.lastName,
        ]
            .filter(Boolean)
            .join(' ') ||
        user?.email ||
        'Administrator';

    const handleRetry = () => {
        setRetryCount((previousCount) => previousCount + 1);
    };

    return (
        <div className="admin-dashboard">
            {/* Dashboard heading */}
            <div className="admin-page-heading">
                <div>
                    <h1>Dashboard Overview</h1>

                    <p>
                        Welcome back, {displayName}.
                        Here's what's happening in your store.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-refresh-button"
                    onClick={handleRetry}
                    disabled={loading}
                >
                    {loading ? 'Loading...' : '↻ Refresh'}
                </button>
            </div>

            {/* Loading state */}
            {loading && (
                <div className="admin-dashboard-message" role="status">
                    Loading dashboard statistics...
                </div>
            )}

            {/* Error state */}
            {!loading && error && (
                <div className="admin-dashboard-error" role="alert">
                    <h2>Unable to load dashboard</h2>
                    <p>{error}</p>

                    <button type="button" onClick={handleRetry}>
                        Try again
                    </button>
                </div>
            )}

            {/* Dashboard content */}
            {!loading && !error && statistics && (
                <>
                    <section className="admin-welcome-card">
                        <div>
                            <span className="admin-welcome-label">
                                SHOPCART ADMINISTRATION
                            </span>

                            <h2>Manage your online store</h2>

                            <p>
                                Monitor products, customers, orders and
                                overall store performance from one place.
                            </p>
                        </div>

                        <div className="admin-welcome-symbol">
                            S
                        </div>
                    </section>

                    {/* Statistics cards */}
                    <section className="admin-statistics-section">
                        <div className="admin-section-heading">
                            <div>
                                <h2>Store Statistics</h2>
                                <p>Live information from your database.</p>
                            </div>
                        </div>

                        <div className="admin-statistics-grid">
                            <StatCard
                                title="Total Products"
                                value={formatNumber(
                                    statistics.total_products
                                )}
                                description="Active products in store"
                                icon="▣"
                                variant="products-stat"
                            />

                            <StatCard
                                title="Total Customers"
                                value={formatNumber(
                                    statistics.total_customers
                                )}
                                description="Registered customer accounts"
                                icon="♙"
                                variant="customers-stat"
                            />

                            <StatCard
                                title="Total Orders"
                                value={formatNumber(
                                    statistics.total_orders
                                )}
                                description="All recorded orders"
                                icon="▤"
                                variant="orders-stat"
                            />

                            <StatCard
                                title="Pending Orders"
                                value={formatNumber(
                                    statistics.pending_orders
                                )}
                                description="Awaiting processing"
                                icon="◷"
                                variant="pending-stat"
                            />

                            <StatCard
                                title="Delivered Orders"
                                value={formatNumber(
                                    statistics.delivered_orders
                                )}
                                description="Successfully delivered"
                                icon="✓"
                                variant="delivered-stat"
                            />

                            <StatCard
                                title="Non-cancelled Order Value"
                                value={formatCurrency(
                                    statistics.non_cancelled_order_value
                                )}
                                description="Excludes cancelled orders"
                                icon="₭"
                                variant="sales-stat"
                            />
                        </div>
                    </section>

                    {/* Order status breakdown */}
                    <section className="admin-status-section">
                        <div className="admin-section-heading">
                            <div>
                                <h2>Order Status Overview</h2>
                                <p>Current distribution of customer orders.</p>
                            </div>
                        </div>

                        <div className="admin-status-grid">
                            <div className="admin-status-card">
                                <span className="status-dot pending-dot" />
                                <div>
                                    <strong>
                                        {formatNumber(statistics.pending_orders)}
                                    </strong>
                                    <span>Pending</span>
                                </div>
                            </div>

                            <div className="admin-status-card">
                                <span className="status-dot processing-dot" />
                                <div>
                                    <strong>
                                        {formatNumber(statistics.processing_orders)}
                                    </strong>
                                    <span>Processing</span>
                                </div>
                            </div>

                            <div className="admin-status-card">
                                <span className="status-dot shipped-dot" />
                                <div>
                                    <strong>
                                        {formatNumber(statistics.shipped_orders)}
                                    </strong>
                                    <span>Shipped</span>
                                </div>
                            </div>

                            <div className="admin-status-card">
                                <span className="status-dot delivered-dot" />
                                <div>
                                    <strong>
                                        {formatNumber(statistics.delivered_orders)}
                                    </strong>
                                    <span>Delivered</span>
                                </div>
                            </div>

                            <div className="admin-status-card">
                                <span className="status-dot cancelled-dot" />
                                <div>
                                    <strong>
                                        {formatNumber(statistics.cancelled_orders)}
                                    </strong>
                                    <span>Cancelled</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Recent orders */}
                    <section className="admin-recent-orders-section">
                        <div className="admin-section-heading">
                            <div>
                                <h2>Recent Orders</h2>
                                <p>The five most recently placed orders.</p>
                            </div>

                            <Link
                                to="/admin/orders"
                                className="admin-view-all-link"
                            >
                                View all orders →
                            </Link>
                        </div>

                        <div className="admin-table-container">
                            <table className="admin-recent-orders-table">
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Date</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {recentOrders.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan="5"
                                                className="admin-empty-table"
                                            >
                                                No orders have been placed yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        recentOrders.map((order) => (
                                            <tr key={order.id}>
                                                <td>
                                                    <strong>
                                                        #{order.id}
                                                    </strong>
                                                </td>

                                                <td>
                                                    <div className="admin-customer-name">
                                                        {order.first_name}{' '}
                                                        {order.last_name}
                                                    </div>

                                                    <span className="admin-customer-email">
                                                        {order.email}
                                                    </span>
                                                </td>

                                                <td>
                                                    {formatDate(
                                                        order.created_at
                                                    )}
                                                </td>

                                                <td>
                                                    <strong>
                                                        {formatCurrency(
                                                            order.total_amount
                                                        )}
                                                    </strong>
                                                </td>

                                                <td>
                                                    <span
                                                        className={getStatusClass(
                                                            order.status
                                                        )}
                                                    >
                                                        {order.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <p className="admin-statistics-disclaimer">
                        Order value represents all non-cancelled orders,
                        including pending and processing orders. It is not
                        a record of payments collected.
                    </p>
                </>
            )}
        </div>
    );
}

export default Dashboard;
