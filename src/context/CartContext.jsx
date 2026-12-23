
import { useCallback, useEffect, useState } from 'react';

import CartContext from './cartContext.js';
import { useAuth } from './useAuth.js';
import api from '../services/api';

const EMPTY_CART = {
    id: null,
    items: [],
    total: '0.00',
};

function getErrorMessage(error) {
    return (
        error.response?.data?.message ||
        'Unable to process your cart request. Please try again.'
    );
}

function normalizeCart(data) {
    return {
        id: data.id,
        items: Array.isArray(data.items) ? data.items : [],
        total: data.total ?? '0.00',
    };
}

function CartProvider({ children }) {
    const { isAuthenticated, token } = useAuth();

    const [cart, setCart] = useState(EMPTY_CART);
    const [loading, setLoading] = useState(Boolean(isAuthenticated));
    const [error, setError] = useState('');

    // Retrieve the latest cart from the backend.
    const fetchCart = useCallback(async () => {
        const response = await api.get('/cart');

        return normalizeCart(response.data.data);
    }, []);

    // Refresh the cart after an operation.
    const refreshCart = useCallback(async () => {
        if (!isAuthenticated) {
            setCart(EMPTY_CART);
            return EMPTY_CART;
        }

        try {
            const latestCart = await fetchCart();

            setCart(latestCart);
            setError('');

            return latestCart;
        } catch (err) {
            setError(getErrorMessage(err));
            throw err;
        }
    }, [isAuthenticated, fetchCart]);

    // Load the cart when authentication becomes available.
    useEffect(() => {
        let isActive = true;

        const loadCart = async () => {
            // Defer state updates until after the effect starts.
            await Promise.resolve();

            if (!isAuthenticated) {
                if (isActive) {
                    setCart(EMPTY_CART);
                    setError('');
                    setLoading(false);
                }

                return;
            }

            if (isActive) {
                setLoading(true);
                setError('');
            }

            try {
                const latestCart = await fetchCart();

                if (isActive) {
                    setCart(latestCart);
                }
            } catch (err) {
                if (isActive) {
                    setError(getErrorMessage(err));
                }
            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }
        };

        loadCart();

        return () => {
            isActive = false;
        };
    }, [isAuthenticated, token, fetchCart]);

    // Add a product to the cart.
    const addToCart = async (productId, quantity = 1) => {
        try {
            setError('');

            await api.post('/cart/items', {
                productId: Number(productId),
                quantity: Number(quantity),
            });

            return await refreshCart();
        } catch (err) {
            setError(getErrorMessage(err));
            throw err;
        }
    };

    // Set the quantity of an existing cart item.
    const updateCartItem = async (productId, quantity) => {
        try {
            setError('');

            await api.put(`/cart/items/${productId}`, {
                quantity: Number(quantity),
            });

            return await refreshCart();
        } catch (err) {
            setError(getErrorMessage(err));
            throw err;
        }
    };

    // Remove one product from the cart.
    const removeCartItem = async (productId) => {
        try {
            setError('');

            await api.delete(`/cart/items/${productId}`);

            return await refreshCart();
        } catch (err) {
            setError(getErrorMessage(err));
            throw err;
        }
    };

    // Remove every product from the cart.
    const clearCart = async () => {
        try {
            setError('');

            await api.delete('/cart');

            setCart(EMPTY_CART);

            return EMPTY_CART;
        } catch (err) {
            setError(getErrorMessage(err));
            throw err;
        }
    };

    const itemCount = cart.items.reduce(
        (total, item) => total + Number(item.quantity),
        0
    );

    const value = {
        cart,
        items: cart.items,
        total: Number(cart.total),
        itemCount,
        loading,
        error,
        addToCart,
        updateCartItem,
        removeCartItem,
        clearCart,
        refreshCart,
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}

export default CartProvider;
