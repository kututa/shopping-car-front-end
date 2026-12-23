
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { useCart } from '../context/useCart';
import './Cart.css';

const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-KE', {
        style: 'currency',
        currency: 'KES',
    }).format(Number(value) || 0);
};

const getErrorMessage = (error) => {
    return (
        error.response?.data?.message ||
        error.message ||
        'Unable to complete this cart operation. Please try again.'
    );
};

// Individual cart item with quantity and removal controls.
function CartItemRow({ item, updateCartItem, removeCartItem }) {
    const [quantityDraft, setQuantityDraft] = useState(
        String(item.quantity)
    );

    const [updating, setUpdating] = useState(false);
    const [removing, setRemoving] = useState(false);
    const [itemError, setItemError] = useState('');

    const currentQuantity = Number(item.quantity);
    const busy = updating || removing;

    const handleQuantityUpdate = async (requestedQuantity) => {
        const newQuantity = Number(requestedQuantity);

        if (!Number.isInteger(newQuantity) || newQuantity < 1) {
            setItemError('Quantity must be a whole number greater than zero.');
            return;
        }

        if (newQuantity === currentQuantity) {
            setQuantityDraft(String(currentQuantity));
            setItemError('');
            return;
        }

        try {
            setUpdating(true);
            setItemError('');

            await updateCartItem(item.product_id, newQuantity);

            setQuantityDraft(String(newQuantity));
        } catch (error) {
            setQuantityDraft(String(currentQuantity));
            setItemError(getErrorMessage(error));
        } finally {
            setUpdating(false);
        }
    };

    const handleQuantitySubmit = () => {
        handleQuantityUpdate(quantityDraft);
    };

    const handleDecrease = () => {
        if (currentQuantity > 1) {
            handleQuantityUpdate(currentQuantity - 1);
        }
    };

    const handleIncrease = () => {
        handleQuantityUpdate(currentQuantity + 1);
    };

    const handleRemove = async () => {
        try {
            setRemoving(true);
            setItemError('');

            await removeCartItem(item.product_id);
        } catch (error) {
            setItemError(getErrorMessage(error));
        } finally {
            setRemoving(false);
        }
    };

    const lineSubtotal =
        item.subtotal ??
        Number(item.price) * currentQuantity;

    return (
        <article className="cart-item">
            <div className="cart-product-info">
                <Link
                    to={`/products/${item.product_id}`}
                    className="cart-product-name"
                >
                    {item.name}
                </Link>

                <p className="cart-product-description">
                    {item.description || 'No description available.'}
                </p>

                <span className="cart-unit-price">
                    {formatCurrency(item.price)} each
                </span>
            </div>

            <div className="cart-item-quantity">
                <span className="cart-control-label">Quantity</span>

                <div className="cart-quantity-controls">
                    <button
                        type="button"
                        className="quantity-button"
                        onClick={handleDecrease}
                        disabled={busy || currentQuantity <= 1}
                        aria-label={`Decrease quantity of ${item.name}`}
                    >
                        −
                    </button>

                    <input
                        type="number"
                        min="1"
                        step="1"
                        value={quantityDraft}
                        onChange={(event) => {
                            setQuantityDraft(event.target.value);
                            setItemError('');
                        }}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                handleQuantitySubmit();
                            }
                        }}
                        disabled={busy}
                        aria-label={`Quantity of ${item.name}`}
                    />

                    <button
                        type="button"
                        className="quantity-button"
                        onClick={handleIncrease}
                        disabled={busy}
                        aria-label={`Increase quantity of ${item.name}`}
                    >
                        +
                    </button>
                </div>

                <button
                    type="button"
                    className="cart-update-button"
                    onClick={handleQuantitySubmit}
                    disabled={
                        busy ||
                        !quantityDraft ||
                        Number(quantityDraft) === currentQuantity
                    }
                >
                    {updating ? 'Updating...' : 'Update'}
                </button>
            </div>

            <div className="cart-item-subtotal">
                <span>Subtotal</span>

                <strong>{formatCurrency(lineSubtotal)}</strong>

                <button
                    type="button"
                    className="cart-remove-button"
                    onClick={handleRemove}
                    disabled={busy}
                >
                    {removing ? 'Removing...' : 'Remove'}
                </button>
            </div>

            {itemError && (
                <p className="cart-item-error" role="alert">
                    {itemError}
                </p>
            )}
        </article>
    );
}

function Cart() {
    const {
        items,
        total,
        itemCount,
        loading,
        error,
        updateCartItem,
        removeCartItem,
        clearCart,
        refreshCart,
    } = useCart();

    const [retrying, setRetrying] = useState(false);
    const [emptying, setEmptying] = useState(false);
    const [emptyCartError, setEmptyCartError] = useState('');

    const handleRetry = async () => {
        try {
            setRetrying(true);
            await refreshCart();
        } catch {
            // CartContext manages the error state.
        } finally {
            setRetrying(false);
        }
    };

    const handleEmptyCart = async () => {
        if (items.length === 0 || emptying) {
            return;
        }

        const confirmed = window.confirm(
            'Are you sure you want to remove all products from your cart?'
        );

        if (!confirmed) {
            return;
        }

        try {
            setEmptying(true);
            setEmptyCartError('');

            await clearCart();
        } catch (err) {
            setEmptyCartError(getErrorMessage(err));
        } finally {
            setEmptying(false);
        }
    };

    if (loading) {
        return (
            <section className="page-container cart-page">
                <div className="cart-loading" role="status">
                    Loading your shopping cart...
                </div>
            </section>
        );
    }

    return (
        <section className="page-container cart-page">
            <div className="cart-header">
                <div>
                    <h1>Shopping Cart</h1>
                    <p>Manage your selected products before checkout.</p>
                </div>

                <span className="cart-item-count">
                    {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </span>
            </div>

            {error && (
                <div className="cart-error" role="alert">
                    <p>{error}</p>

                    <button
                        type="button"
                        onClick={handleRetry}
                        disabled={retrying}
                    >
                        {retrying ? 'Retrying...' : 'Try again'}
                    </button>
                </div>
            )}

            {emptyCartError && (
                <div className="cart-error" role="alert">
                    <p>{emptyCartError}</p>
                </div>
            )}

            {!error && items.length === 0 && (
                <div className="cart-empty">
                    <div className="cart-empty-icon" aria-hidden="true">
                        <svg
                            viewBox="0 0 24 24"
                            width="54"
                            height="54"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <circle cx="9" cy="21" r="1" />
                            <circle cx="20" cy="21" r="1" />
                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                        </svg>
                    </div>

                    <h2>Your cart is empty</h2>

                    <p>
                        You haven't added any products to your cart yet.
                        Explore our store and find something you like.
                    </p>

                    <Link
                        to="/products"
                        className="cart-continue-shopping"
                    >
                        Start shopping
                    </Link>
                </div>
            )}

            {items.length > 0 && (
                <div className="cart-layout">
                    <div className="cart-items-section">
                        <div className="cart-section-heading">
                            <h2>Your Items</h2>

                            <button
                                type="button"
                                className="empty-cart-button"
                                onClick={handleEmptyCart}
                                disabled={emptying}
                            >
                                {emptying ? 'Emptying...' : 'Empty cart'}
                            </button>
                        </div>

                        <div className="cart-items-list">
                            {items.map((item) => (
                                <CartItemRow
                                    key={item.id}
                                    item={item}
                                    updateCartItem={updateCartItem}
                                    removeCartItem={removeCartItem}
                                />
                            ))}
                        </div>

                        <Link
                            to="/products"
                            className="cart-back-to-products"
                        >
                            &larr; Continue shopping
                        </Link>
                    </div>

                    <aside className="cart-summary">
                        <h2>Order Summary</h2>

                        <div className="cart-summary-row">
                            <span>Products</span>
                            <strong>{items.length}</strong>
                        </div>

                        <div className="cart-summary-row">
                            <span>Total quantity</span>
                            <strong>{itemCount}</strong>
                        </div>

                        <div className="cart-summary-divider" />

                        <div className="cart-summary-total">
                            <span>Total</span>
                            <strong>{formatCurrency(total)}</strong>
                        </div>

                        <p className="cart-summary-note">
                            Delivery charges, if applicable, will be
                            confirmed during checkout.
                        </p>

                        <Link
                            to="/checkout"
                            className="cart-checkout-button"
                        >
                            Proceed to Checkout
                        </Link>

                        <Link
                            to="/products"
                            className="cart-summary-shopping"
                        >
                            Continue shopping
                        </Link>
                    </aside>
                </div>
            )}
        </section>
    );
}

export default Cart;
