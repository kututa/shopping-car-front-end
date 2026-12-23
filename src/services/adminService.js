import api from './api';

// Retrieve administrator dashboard statistics and recent orders.
export const getAdminDashboard = async () => {
    const response = await api.get('/admin/dashboard');

    return response.data.data;
};
