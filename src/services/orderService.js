
import api from './api';

// Place an order using the authenticated customer's cart.
export const checkoutOrder = async () => {
    const response = await api.post('/orders/checkout');

    return response.data.data;
};

// Retrieve one order belonging to the authenticated customer.
export const getOrderById = async (orderId) => {
    const response = await api.get(`/orders/${orderId}`);

    return response.data.data;
};

// Retrieve the authenticated customer's order history.
export const getOrderHistory = async (page = 1, limit = 10) => {
    const response = await api.get('/orders', {
        params: { page, limit },
    });

    return {
        orders: response.data.data,
        pagination: response.data.pagination,
    };
};


 // Cancel a pending order belonging to the authenticated customer.
export const cancelOrder = async (orderId) => {
    const response = await api.patch(`/orders/${orderId}/cancel`);

    return response.data.data;
};
