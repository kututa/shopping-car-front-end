import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { getOrderById } from '../services/orderService';
import './OrderConfirmation.css';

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

function OrderConfirmation() {
    const { id } = useParams();

    const [retryCount, setRetryCount] = useState(0);
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let isActive = true;

        const loadOrder = async () => {
            setLoading(true);
            setError('');

            try {
                const result = await getOrderById(id);

                if (isActive) {
                    setOrder(result);
                }
            } catch (err) {
                if (isActive) {
                    setOrder(null);
                    setError(
                        err.response?.data?.message ||
                        'Unable to retrieve your order. Please try again.'
                    );
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        loadOrder();

        return () => {
            isActive = false;
        };
    }, [id, retryCount]);

    if (loading) {
        return (
            <section className="page-container confirmation-page">
                <div className="confirmation-loading" role="status">
                    Loading your order confirmation...
                </div>
            </section>
        );
    }

    if (error || !order) {
        return (
            <section className="page-container confirmation-page">
                <div className="confirmation-error" role="alert">
                    <h1>Order unavailable</h1>
                    <p>
                        {error || 'The requested order could not be found.'}
                    </p>

                    <button
                        type="button"
                        onClick={() => setRetryCount((count) => count + 1)}
                    >
                        Try again
                    </button>

                    <Link to="/orders" className="confirmation-back-link">
                        View my orders
                    </Link>
                </div>
            </section>
        );
    }

    const orderItems = Array.isArray(order.items) ? order.items : [];

    return (
        <section className="page-container confirmation-page">
            <div className="confirmation-card">
                <div className="confirmation-success-icon">
                    &#10003;
                </div>

                <h1>Order placed successfully!</h1>

                <p className="confirmation-introduction">
                    Thank you for shopping with ShopCart.
                    Your order has been successfully received.
                </p>

                <div className="confirmation-details">
                    <div className="confirmation-detail-row">
                        <span>Order number</span>
                        <strong>#{order.id}</strong>
                    </div>

                    <div className="confirmation-detail-row">
                        <span>Order status</span>
                        <strong className={`confirmation-status status-${order.status}`}>
                            {order.status}
                        </strong>
                    </div>

                    <div className="confirmation-detail-row">
                        <span>Order date</span>
                        <strong>{formatDate(order.created_at)}</strong>
                    </div>
                </div>

                <div className="confirmation-items-section">
                    <h2>Purchased Products</h2>

                    {orderItems.length === 0 ? (
                        <p>Order item details are unavailable.</p>
                    ) : (
                        <div className="confirmation-items">
                            {orderItems.map((item) => (
                                <div
                                    className="confirmation-item"
                                    key={item.id || item.product_id}
                                >
                                    <div>
                                        <h3>{item.name}</h3>

                                        <p>
                                            {formatCurrency(item.unit_price)}
                                            {' '}× {item.quantity}
                                        </p>
                                    </div>

                                    <strong>
                                        {formatCurrency(item.subtotal)}
                                    </strong>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="confirmation-total">
                    <span>Order total</span>
                    <strong>
                        {formatCurrency(order.total_amount)}
                    </strong>
                </div>

                <div className="confirmation-actions">
                    <Link
                        to="/orders"
                        className="confirmation-primary-button"
                    >
                        View my orders
                    </Link>

                    <Link
                        to="/products"
                        className="confirmation-secondary-button"
                    >
                        Continue shopping
                    </Link>
                </div>
            </div>
        </section>
    );
}

export default OrderConfirmation;
