
import api from './api';

// Retrieve products with filtering and pagination.
export const getProducts = async (page = 1, limit = 10, filters = {}) => {
    const params = { page, limit };

    if (filters.search?.trim()) {
        params.search = filters.search.trim();
    }

    if (filters.minPrice !== '' && filters.minPrice !== undefined) {
        params.minPrice = Number(filters.minPrice);
    }

    if (filters.maxPrice !== '' && filters.maxPrice !== undefined) {
        params.maxPrice = Number(filters.maxPrice);
    }

    if (filters.inStock === 'true' || filters.inStock === 'false') {
        params.inStock = filters.inStock;
    }

    const response = await api.get('/products', { params });

    return {
        products: response.data.data,
        pagination: response.data.pagination,
    };
};

// Retrieve a single product by its ID.
export const getProductById = async (id) => {
    const response = await api.get(`/products/${id}`);

    return response.data.data;
};
