import api from './api';

// Retrieve administrator analytics.
export const getAdminAnalytics = async (filters = {}) => {
    const response = await api.get('/admin/analytics', {
        params: {
            startDate: filters.startDate,
            endDate: filters.endDate,
            groupBy: filters.groupBy || 'day',
            limit: filters.limit || 10,
        },
    });

    return response.data.data;
};
