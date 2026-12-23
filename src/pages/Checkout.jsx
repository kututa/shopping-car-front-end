
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useCart } from '../context/useCart';
import { checkoutOrder } from '../services/orderService';

import './Checkout.css';

const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-KE', {
        style: 'currency',
        currency: 'KES',
    }).format(Number(value) || 0);
};

function Checkout() {
    const navigate = useNavigate();

    const {
        items,
        total,
        itemCount,
        loading,
        error,
        refreshCart,
    } = useCart();

    const [submitting, setSubmitting] = useState(false);
    const [checkoutError, setCheckoutError] = useState('');

    const handlePlaceOrder = async () => {
        if (items.length === 0 || submitting) return;

        try {
            setSubmitting(true);
            setCheckoutError('');

            const order = await checkoutOrder();

            // Refresh the cart because checkout clears it on the backend.
            try {
                await refreshCart();
            } catch {
                // Order creation has already succeeded.
            }

            // Open the permanent order confirmation URL.
            navigate(`/orders/confirmation/${order.id}`, {
                replace: true,
            });
        } catch (err) {
            setCheckoutError(
                err.response?.data?.message ||
                'Unable to place your order. Please try again.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleRetry = async () => {
        try {
            setSubmitting(true);
            await refreshCart();
        } catch {
            // The CartContext maintains the error state.
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <section className="page-container checkout-page">
                <div className="checkout-loading" role="status">
                    Loading checkout information...
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section className="page-container checkout-page">
                <div className="checkout-error" role="alert">
                    <h2>Unable to load your cart</h2>
                    <p>{error}</p>

                    <button
                        type="button"
                        onClick={handleRetry}
                        disabled={submitting}
                    >
                        Try again
                    </button>
                </div>
            </section>
        );
    }

    if (items.length === 0) {
        return (
            <section className="page-container checkout-page">
                <div className="checkout-empty">
                    <h1>Your cart is empty</h1>

                    <p>
                        Add some products to your cart before proceeding
                        to checkout.
                    </p>

                    <Link
                        to="/products"
                        className="checkout-primary-button"
                    >
                        Browse products
                    </Link>
                </div>
            </section>
        );
    }

    return (
        <section className="page-container checkout-page">
            <div className="checkout-header">
                <h1>Checkout</h1>
                <p>Review your order before confirming your purchase.</p>
            </div>

            {checkoutError && (
                <div className="checkout-error-message" role="alert">
                    {checkoutError}
                </div>
            )}

            <div className="checkout-layout">
                <div className="checkout-review">
                    <div className="checkout-section-heading">
                        <h2>Order Items</h2>
                        <span>
                            {itemCount} {itemCount === 1 ? 'item' : 'items'}
                        </span>
                    </div>

                    <div className="checkout-items">
                        {items.map((item) => {
                            const quantity = Number(item.quantity);

                            const subtotal =
                                item.subtotal ??
                                Number(item.price) * quantity;

                            return (
                                <article
                                    className="checkout-item"
                                    key={item.id}
                                >
                                    <div className="checkout-item-info">
                                        <Link
                                            to={`/products/${item.product_id}`}
                                            className="checkout-item-name"
                                        >
                                            {item.name}
                                        </Link>

                                        <p>
                                            {formatCurrency(item.price)} each
                                        </p>

                                        <span>
                                            Quantity: {quantity}
                                        </span>
                                    </div>

                                    <strong className="checkout-item-subtotal">
                                        {formatCurrency(subtotal)}
                                    </strong>
                                </article>
                            );
                        })}
                    </div>

                    <Link
                        to="/cart"
                        className="checkout-back-link"
                    >
                        &larr; Return to shopping cart
                    </Link>
                </div>

                <aside className="checkout-summary">
                    <h2>Order Summary</h2>

                    <div className="checkout-summary-row">
                        <span>Products</span>
                        <strong>{items.length}</strong>
                    </div>

                    <div className="checkout-summary-row">
                        <span>Total quantity</span>
                        <strong>{itemCount}</strong>
                    </div>

                    <div className="checkout-summary-divider" />

                    <div className="checkout-summary-total">
                        <span>Total payable</span>
                        <strong>{formatCurrency(total)}</strong>
                    </div>

                    <p className="checkout-summary-note">
                        Your final order amount will be calculated and
                        verified by our server using current product prices.
                    </p>

                    <button
                        type="button"
                        className="checkout-place-order-button"
                        onClick={handlePlaceOrder}
                        disabled={submitting || items.length === 0}
                    >
                        {submitting
                            ? 'Processing your order...'
                            : 'Confirm and Place Order'}
                    </button>

                    <Link
                        to="/cart"
                        className="checkout-edit-cart-link"
                    >
                        Edit shopping cart
                    </Link>
                </aside>
            </div>
        </section>
    );
}

export default Checkout;
