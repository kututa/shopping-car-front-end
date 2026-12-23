import api from './api';

// Retrieve products for administration.
export const getAdminProducts = async (page = 1, limit = 10, filters = {}) => {
    const response = await api.get('/products', {
        params: {
            page,
            limit,
            ...(filters.search?.trim()
                ? { search: filters.search.trim() }
                : {}),
        },
    });

    return {
        products: response.data.data,
        pagination: response.data.pagination,
    };
};

// Create a new product.
export const createAdminProduct = async (productData) => {
    const response = await api.post('/products', productData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });

    return response.data.data;
};

// Update an existing product.
export const updateAdminProduct = async (productId, productData) => {
    const response = await api.put(
        `/products/${productId}`,
        productData,
        {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        }
    );

    return response.data.data;
};

// Soft-delete a product.
export const deleteAdminProduct = async (productId) => {
    const response = await api.delete(`/products/${productId}`);

    return response.data;
};
