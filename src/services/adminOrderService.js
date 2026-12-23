import api from './api';

// Retrieve all customer orders.
export const getAdminOrders = async (page = 1, limit = 10, status = '') => {
    const response = await api.get('/admin/orders', {
        params: {
            page,
            limit,
            ...(status ? { status } : {})
        }
    });

    return {
        orders: response.data.data,
        pagination: response.data.pagination
    };
};

// Retrieve complete details for one order.
export const getAdminOrderById = async (orderId) => {
    const response = await api.get(`/admin/orders/${orderId}`);

    return response.data.data;
};

// Update an order's status.
export const updateAdminOrderStatus = async (orderId, status) => {
    const response = await api.patch(`/orders/${orderId}/status`, {
        status
    });

    return response.data.data;
};
