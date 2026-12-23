import api from './api';

// Retrieve customers with optional search and pagination.
export const getAdminCustomers = async (
    page = 1,
    limit = 10,
    search = ''
) => {
    const response = await api.get('/admin/customers', {
        params: {
            page,
            limit,
            ...(search ? { search } : {})
        }
    });

    return {
        customers: response.data.data,
        pagination: response.data.pagination
    };
};

// Retrieve one customer's details.
export const getAdminCustomerById = async (customerId) => {
    const response = await api.get(`/admin/customers/${customerId}`);

    return response.data.data;
};

// Retrieve a customer's order history.
export const getAdminCustomerOrders = async (
    customerId,
    page = 1,
    limit = 10
) => {
    const response = await api.get(
        `/admin/customers/${customerId}/orders`,
        {
            params: { page, limit }
        }
    );

    return {
        orders: response.data.data,
        pagination: response.data.pagination
    };
};
