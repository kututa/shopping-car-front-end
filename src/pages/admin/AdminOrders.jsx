import { useEffect, useState } from 'react';

import {
    getAdminOrders,
    getAdminOrderById,
    updateAdminOrderStatus
} from '../../services/adminOrderService';

import './AdminOrders.css';

const ORDERS_PER_PAGE = 10;

const STATUSES = [
    'pending',
    'processing',
    'shipped',
    'delivered',
    'cancelled'
];

const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-KE', {
        style: 'currency',
        currency: 'KES'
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
        timeStyle: 'short'
    });
};

const getErrorMessage = (error) => {
    return (
        error.response?.data?.message ||
        error.message ||
        'Something went wrong. Please try again.'
    );
};

const formatStatus = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
};

// Order details modal.
function OrderDetailsModal({ order, onClose }) {
    const orderItems = Array.isArray(order.items) ? order.items : [];

    const nextStatuses = {
        pending: ['processing'],
        processing: ['shipped'],
        shipped: ['delivered'],
        delivered: [],
        cancelled: []
    };

    return (
        <div className="admin-modal-overlay">
            <div
                className="admin-order-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="order-details-title"
            >
                <div className="admin-order-modal-header">
                    <div>
                        <h2 id="order-details-title">
                            Order #{order.id}
                        </h2>

                        <p>Complete order information</p>
                    </div>

                    <button
                        type="button"
                        className="admin-order-close"
                        onClick={() => onClose()}
                        aria-label="Close order details"
                    >
                        &times;
                    </button>
                </div>

                <div className="admin-order-details-grid">
                    <section>
                        <h3>Customer information</h3>

                        <p>
                            <strong>Name:</strong>{' '}
                            {order.first_name} {order.last_name}
                        </p>

                        <p>
                            <strong>Email:</strong> {order.email}
                        </p>

                        <p>
                            <strong>Customer ID:</strong> {order.user_id}
                        </p>
                    </section>

                    <section>
                        <h3>Order information</h3>

                        <p>
                            <strong>Order date:</strong>{' '}
                            {formatDate(order.created_at)}
                        </p>

                        <p>
                            <strong>Status:</strong>{' '}
                            <span className={`admin-order-status status-${order.status}`}>
                                {formatStatus(order.status)}
                            </span>
                        </p>

                        <p>
                            <strong>Total:</strong>{' '}
                            {formatCurrency(order.total_amount)}
                        </p>
                    </section>
                </div>

                <section className="admin-order-items-section">
                    <h3>Purchased products</h3>

                    {orderItems.length === 0 ? (
                        <p>No purchased items found.</p>
                    ) : (
                        <div className="admin-order-items-table-wrapper">
                            <table className="admin-order-items-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Quantity</th>
                                        <th>Unit price</th>
                                        <th>Subtotal</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {orderItems.map((item) => (
                                        <tr key={item.id}>
                                            <td>{item.name}</td>
                                            <td>{item.quantity}</td>
                                            <td>
                                                {formatCurrency(item.unit_price)}
                                            </td>
                                            <td>
                                                {formatCurrency(item.subtotal)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                <div className="admin-order-total">
                    <span>Order total</span>
                    <strong>{formatCurrency(order.total_amount)}</strong>
                </div>

                {nextStatuses[order.status]?.length > 0 && (
                    <div className="admin-order-status-actions">
                        <h3>Update order status</h3>

                        <div>
                            {nextStatuses[order.status].map((status) => (
                                <button
                                    key={status}
                                    type="button"
                                    onClick={() => {
                                        // The parent handles the update.
                                        onClose(status);
                                    }}
                                >
                                    Mark as {formatStatus(status)}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [pagination, setPagination] = useState(null);

    const [page, setPage] = useState(1);
    const [status, setStatus] = useState('');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [selectedOrder, setSelectedOrder] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState('');

    const [updatingId, setUpdatingId] = useState(null);
    const [actionMessage, setActionMessage] = useState('');

    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        let active = true;

        const loadOrders = async () => {
            try {
                setLoading(true);
                setError('');

                const result = await getAdminOrders(
                    page,
                    ORDERS_PER_PAGE,
                    status
                );

                if (active) {
                    setOrders(result.orders);
                    setPagination(result.pagination);
                }
            } catch (requestError) {
                if (active) {
                    setError(getErrorMessage(requestError));
                    setOrders([]);
                    setPagination(null);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadOrders();

        return () => {
            active = false;
        };
    }, [page, status, reloadKey]);

    const handleStatusFilter = (event) => {
        setStatus(event.target.value);
        setPage(1);
        setActionMessage('');
    };

    const handleViewOrder = async (orderId) => {
        try {
            setDetailsLoading(true);
            setDetailsError('');
            setSelectedOrder(null);

            const result = await getAdminOrderById(orderId);

            setSelectedOrder(result);
        } catch (requestError) {
            setDetailsError(getErrorMessage(requestError));
        } finally {
            setDetailsLoading(false);
        }
    };

    const handleUpdateStatus = async (newStatus) => {
        if (!selectedOrder) return;

        try {
            setUpdatingId(selectedOrder.id);
            setActionMessage('');

            await updateAdminOrderStatus(
                selectedOrder.id,
                newStatus
            );

            setSelectedOrder(null);

            setActionMessage(
                `Order #${selectedOrder.id} updated to ${formatStatus(newStatus)}.`
            );

            setReloadKey((previous) => previous + 1);
        } catch (requestError) {
            setDetailsError(getErrorMessage(requestError));
        } finally {
            setUpdatingId(null);
        }
    };

    const handleRetry = () => {
        setReloadKey((previous) => previous + 1);
    };

    return (
        <div className="admin-orders-page">
            <div className="admin-orders-header">
                <div>
                    <h1>Order Management</h1>

                    <p>
                        Monitor customer orders and manage their progress.
                    </p>
                </div>
            </div>

            {actionMessage && (
                <div className="admin-orders-success" role="status">
                    {actionMessage}
                </div>
            )}

            <section className="admin-orders-panel">
                <div className="admin-orders-toolbar">
                    <div>
                        <h2>Customer Orders</h2>

                        <p>
                            {pagination?.totalItems ?? 0} orders found
                        </p>
                    </div>

                    <select
                        value={status}
                        onChange={handleStatusFilter}
                        aria-label="Filter orders by status"
                    >
                        <option value="">All statuses</option>

                        {STATUSES.map((item) => (
                            <option key={item} value={item}>
                                {formatStatus(item)}
                            </option>
                        ))}
                    </select>
                </div>

                {loading && (
                    <div className="admin-orders-message">
                        Loading orders...
                    </div>
                )}

                {!loading && error && (
                    <div className="admin-orders-error" role="alert">
                        <p>{error}</p>

                        <button type="button" onClick={handleRetry}>
                            Try again
                        </button>
                    </div>
                )}

                {!loading && !error && orders.length === 0 && (
                    <div className="admin-orders-empty">
                        <h3>No orders found</h3>
                        <p>There are no orders matching this filter.</p>
                    </div>
                )}

                {!loading && !error && orders.length > 0 && (
                    <>
                        <div className="admin-orders-table-wrapper">
                            <table className="admin-orders-table">
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Email</th>
                                        <th>Total</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {orders.map((order) => (
                                        <tr key={order.id}>
                                            <td>#{order.id}</td>

                                            <td>
                                                {order.first_name}{' '}
                                                {order.last_name}
                                            </td>

                                            <td>{order.email}</td>

                                            <td>
                                                {formatCurrency(order.total_amount)}
                                            </td>

                                            <td>
                                                <span
                                                    className={`admin-order-status status-${order.status}`}
                                                >
                                                    {formatStatus(order.status)}
                                                </span>
                                            </td>

                                            <td>
                                                {formatDate(order.created_at)}
                                            </td>

                                            <td>
                                                <button
                                                    type="button"
                                                    className="admin-view-order-button"
                                                    onClick={() =>
                                                        handleViewOrder(order.id)
                                                    }
                                                >
                                                    View details
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {pagination && pagination.totalPages > 1 && (
                            <div className="admin-orders-pagination">
                                <button
                                    type="button"
                                    disabled={!pagination.hasPreviousPage}
                                    onClick={() =>
                                        setPage((previous) => previous - 1)
                                    }
                                >
                                    Previous
                                </button>

                                <span>
                                    Page {pagination.currentPage} of{' '}
                                    {pagination.totalPages}
                                </span>

                                <button
                                    type="button"
                                    disabled={!pagination.hasNextPage}
                                    onClick={() =>
                                        setPage((previous) => previous + 1)
                                    }
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </section>

            {detailsLoading && (
                <div className="admin-modal-overlay">
                    <div className="admin-order-modal">
                        Loading order details...
                    </div>
                </div>
            )}

            {detailsError && !selectedOrder && (
                <div className="admin-orders-error" role="alert">
                    {detailsError}

                    <button
                        type="button"
                        onClick={() => setDetailsError('')}
                    >
                        Close
                    </button>
                </div>
            )}

            {selectedOrder && (
                <OrderDetailsModal
                    order={selectedOrder}
                    onClose={(newStatus) => {
                        if (typeof newStatus === 'string') {
                            handleUpdateStatus(newStatus);
                        } else {
                            setSelectedOrder(null);
                        }
                    }}
                />
            )}

            {updatingId && (
                <div className="admin-orders-updating">
                    Updating order #{updatingId}...
                </div>
            )}
        </div>
    );
}

export default AdminOrders;
