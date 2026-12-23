import { useEffect, useRef, useState } from 'react';

import {
    getAdminProducts,
    createAdminProduct,
    updateAdminProduct,
    deleteAdminProduct,
} from '../../services/adminProductService';

import './AdminProducts.css';

const PRODUCTS_PER_PAGE = 10;

const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-KE', {
        style: 'currency',
        currency: 'KES',
    }).format(Number(value) || 0);
};

const formatDate = (value) => {
    if (!value) return 'Date unavailable';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return 'Date unavailable';
    }

    return date.toLocaleDateString('en-KE', {
        dateStyle: 'medium',
    });
};

const getErrorMessage = (error) => {
    return (
        error.response?.data?.message ||
        error.message ||
        'Something went wrong. Please try again.'
    );
};

// Reusable product creation and editing form.
function ProductForm({ product, onSave, onCancel }) {
    const [formData, setFormData] = useState({
        name: product?.name || '',
        description: product?.description || '',
        price: product?.price ?? '',
        stockQuantity: product?.stock_quantity ?? 0,
    });

    const [selectedImage, setSelectedImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(
        product?.image_url || ''
    );
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');

    const objectUrlRef = useRef(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        return () => {
            if (objectUrlRef.current) {
                URL.revokeObjectURL(objectUrlRef.current);
            }
        };
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value,
        }));
    };

    const handleImageChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
        ];

        if (!allowedTypes.includes(file.type)) {
            setFormError('Select a JPG, PNG or WebP image.');
            event.target.value = '';
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setFormError('Image size must not exceed 5 MB.');
            event.target.value = '';
            return;
        }

        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
        }

        const objectUrl = URL.createObjectURL(file);
        objectUrlRef.current = objectUrl;

        setFormError('');
        setSelectedImage(file);
        setPreviewUrl(objectUrl);
    };

    const handleRemoveImage = () => {
        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
            objectUrlRef.current = null;
        }

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }

        setSelectedImage(null);
        setPreviewUrl('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError('');

        const trimmedName = formData.name.trim();

        if (!trimmedName) {
            setFormError('Product name is required.');
            return;
        }

        if (
            formData.price === '' ||
            !Number.isFinite(Number(formData.price)) ||
            Number(formData.price) < 0
        ) {
            setFormError('Enter a valid product price.');
            return;
        }

        if (
            formData.stockQuantity === '' ||
            !Number.isInteger(Number(formData.stockQuantity)) ||
            Number(formData.stockQuantity) < 0
        ) {
            setFormError('Stock quantity must be a non-negative integer.');
            return;
        }

        const productData = new FormData();

        productData.append('name', trimmedName);
        productData.append(
            'description',
            formData.description.trim()
        );
        productData.append('price', Number(formData.price));
        productData.append(
            'stockQuantity',
            Number(formData.stockQuantity)
        );

        if (selectedImage) {
            productData.append('image', selectedImage);
        }

        try {
            setSaving(true);
            await onSave(productData);
        } catch (error) {
            setFormError(getErrorMessage(error));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="admin-modal-overlay">
            <div
                className="admin-product-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="product-form-title"
            >
                <div className="admin-modal-header">
                    <div>
                        <h2 id="product-form-title">
                            {product ? 'Edit Product' : 'Add New Product'}
                        </h2>

                        <p>
                            {product
                                ? 'Update product information and inventory.'
                                : 'Enter the information for your new product.'}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="admin-modal-close"
                        onClick={onCancel}
                        disabled={saving}
                        aria-label="Close form"
                    >
                        &times;
                    </button>
                </div>

                {formError && (
                    <div className="admin-form-error" role="alert">
                        {formError}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="admin-product-form"
                >
                    <div className="admin-form-group">
                        <label htmlFor="productName">
                            Product name *
                        </label>

                        <input
                            id="productName"
                            name="name"
                            type="text"
                            maxLength="150"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter product name"
                            required
                        />
                    </div>

                    <div className="admin-form-group">
                        <label htmlFor="productDescription">
                            Description
                        </label>

                        <textarea
                            id="productDescription"
                            name="description"
                            rows="4"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Describe your product"
                        />
                    </div>

                    <div className="admin-form-row">
                        <div className="admin-form-group">
                            <label htmlFor="productPrice">
                                Price (KES) *
                            </label>

                            <input
                                id="productPrice"
                                name="price"
                                type="number"
                                min="0"
                                step="0.01"
                                value={formData.price}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="admin-form-group">
                            <label htmlFor="productStock">
                                Stock quantity *
                            </label>

                            <input
                                id="productStock"
                                name="stockQuantity"
                                type="number"
                                min="0"
                                step="1"
                                value={formData.stockQuantity}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="admin-form-group">
                        <label htmlFor="productImage">
                            Product image
                        </label>

                        <input
                            ref={fileInputRef}
                            id="productImage"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                            disabled={saving}
                        />

                        <small>
                            JPG, PNG or WebP. Maximum size: 5 MB.
                        </small>

                        {previewUrl && (
                            <div className="admin-image-preview">
                                <img
                                    src={previewUrl}
                                    alt="Product preview"
                                />

                                <button
                                    type="button"
                                    onClick={handleRemoveImage}
                                    disabled={saving}
                                >
                                    Remove image
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="admin-form-actions">
                        <button
                            type="button"
                            className="admin-form-cancel"
                            onClick={onCancel}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="admin-form-submit"
                            disabled={saving}
                        >
                            {saving
                                ? 'Saving...'
                                : product
                                    ? 'Update Product'
                                    : 'Create Product'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function AdminProducts() {
    const [products, setProducts] = useState([]);
    const [pagination, setPagination] = useState(null);

    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [appliedSearch, setAppliedSearch] = useState('');
    const [reloadKey, setReloadKey] = useState(0);

    const [request, setRequest] = useState({
        key: null,
        error: '',
    });

    const [formOpen, setFormOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    const [deletingId, setDeletingId] = useState(null);
    const [actionError, setActionError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const requestKey = `${page}:${appliedSearch}:${reloadKey}`;

    useEffect(() => {
        let isActive = true;

        const loadProducts = async () => {
            try {
                const result = await getAdminProducts(
                    page,
                    PRODUCTS_PER_PAGE,
                    { search: appliedSearch }
                );

                if (!Array.isArray(result.products)) {
                    throw new Error('Invalid product response from server.');
                }

                if (isActive) {
                    setProducts(result.products);
                    setPagination(result.pagination);

                    setRequest({
                        key: requestKey,
                        error: '',
                    });
                }
            } catch (error) {
                if (isActive) {
                    setProducts([]);
                    setPagination(null);

                    setRequest({
                        key: requestKey,
                        error: getErrorMessage(error),
                    });
                }
            }
        };

        loadProducts();

        return () => {
            isActive = false;
        };
    }, [page, appliedSearch, reloadKey, requestKey]);

    const loading = request.key !== requestKey;
    const error = loading ? '' : request.error;

    const handleSearchSubmit = (event) => {
        event.preventDefault();
        setPage(1);
        setAppliedSearch(search.trim());
        setActionError('');
        setSuccessMessage('');
    };

    const handleClearSearch = () => {
        setSearch('');
        setAppliedSearch('');
        setPage(1);
        setActionError('');
        setSuccessMessage('');
    };

    const handleOpenCreate = () => {
        setEditingProduct(null);
        setFormOpen(true);
        setActionError('');
        setSuccessMessage('');
    };

    const handleOpenEdit = (product) => {
        setEditingProduct(product);
        setFormOpen(true);
        setActionError('');
        setSuccessMessage('');
    };

    const handleCloseForm = () => {
        setFormOpen(false);
        setEditingProduct(null);
    };

    const handleSaveProduct = async (productData) => {
        if (editingProduct) {
            await updateAdminProduct(
                editingProduct.id,
                productData
            );

            setSuccessMessage('Product updated successfully.');
        } else {
            await createAdminProduct(productData);

            setSuccessMessage('Product created successfully.');
        }

        handleCloseForm();
        setActionError('');
        setPage(1);
        setReloadKey((previousKey) => previousKey + 1);
    };

    const handleDeleteProduct = async (product) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${product.name}"?`
        );

        if (!confirmed) return;

        try {
            setDeletingId(product.id);
            setActionError('');
            setSuccessMessage('');

            await deleteAdminProduct(product.id);

            setSuccessMessage('Product deleted successfully.');

            if (products.length === 1 && page > 1) {
                setPage((previousPage) => previousPage - 1);
            } else {
                setReloadKey((previousKey) => previousKey + 1);
            }
        } catch (error) {
            setActionError(getErrorMessage(error));
        } finally {
            setDeletingId(null);
        }
    };

    const handleRetry = () => {
        setReloadKey((previousKey) => previousKey + 1);
    };

    return (
        <div className="admin-products-page">
            <div className="admin-products-header">
                <div>
                    <h1>Product Management</h1>
                    <p>
                        Create, update and manage your store products.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-add-product-button"
                    onClick={handleOpenCreate}
                >
                    + Add Product
                </button>
            </div>

            {successMessage && (
                <div className="admin-product-success" role="status">
                    {successMessage}
                </div>
            )}

            {actionError && (
                <div className="admin-product-error" role="alert">
                    {actionError}
                </div>
            )}

            <section className="admin-products-panel">
                <div className="admin-products-toolbar">
                    <form
                        className="admin-product-search"
                        onSubmit={handleSearchSubmit}
                    >
                        <input
                            type="search"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search products by name or description..."
                            aria-label="Search products"
                        />

                        <button type="submit">
                            Search
                        </button>

                        <button
                            type="button"
                            className="admin-clear-search"
                            onClick={handleClearSearch}
                        >
                            Clear
                        </button>
                    </form>

                    {pagination && (
                        <span className="admin-products-count">
                            {pagination.totalItems} active products
                        </span>
                    )}
                </div>

                {loading && (
                    <div className="admin-products-message" role="status">
                        Loading products...
                    </div>
                )}

                {!loading && error && (
                    <div className="admin-products-error" role="alert">
                        <p>{error}</p>

                        <button type="button" onClick={handleRetry}>
                            Try again
                        </button>
                    </div>
                )}

                {!loading && !error && products.length === 0 && (
                    <div className="admin-products-empty">
                        <h2>No products found</h2>

                        <p>
                            {appliedSearch
                                ? 'Try a different search term or clear your search.'
                                : 'Your store does not have any active products yet.'}
                        </p>

                        {appliedSearch && (
                            <button
                                type="button"
                                onClick={handleClearSearch}
                            >
                                Clear search
                            </button>
                        )}
                    </div>
                )}

                {!loading && !error && products.length > 0 && (
                    <>
                        <div className="admin-products-table-container">
                            <table className="admin-products-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Price</th>
                                        <th>Stock</th>
                                        <th>Date Added</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {products.map((product) => (
                                        <tr key={product.id}>
                                            <td>
                                                <div className="admin-product-name-cell">
                                                    {product.image_url ? (
                                                        <img
                                                            src={product.image_url}
                                                            alt=""
                                                            className="admin-product-thumbnail"
                                                        />
                                                    ) : (
                                                        <div className="admin-product-thumbnail-placeholder">
                                                            P
                                                        </div>
                                                    )}

                                                    <div>
                                                        <strong>
                                                            {product.name}
                                                        </strong>

                                                        <p>
                                                            {product.description ||
                                                                'No description'}
                                                        </p>

                                                        <span>
                                                            ID: {product.id}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <strong className="admin-product-price">
                                                    {formatCurrency(product.price)}
                                                </strong>
                                            </td>

                                            <td>
                                                <span
                                                    className={
                                                        Number(product.stock_quantity) > 0
                                                            ? 'admin-stock-badge stock-available'
                                                            : 'admin-stock-badge stock-empty'
                                                    }
                                                >
                                                    {product.stock_quantity} units
                                                </span>
                                            </td>

                                            <td>
                                                {formatDate(product.created_at)}
                                            </td>

                                            <td>
                                                <div className="admin-product-actions">
                                                    <button
                                                        type="button"
                                                        className="admin-edit-product-button"
                                                        onClick={() =>
                                                            handleOpenEdit(product)
                                                        }
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="admin-delete-product-button"
                                                        onClick={() =>
                                                            handleDeleteProduct(product)
                                                        }
                                                        disabled={
                                                            deletingId === product.id
                                                        }
                                                    >
                                                        {deletingId === product.id
                                                            ? 'Deleting...'
                                                            : 'Delete'}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {pagination && pagination.totalPages > 1 && (
                            <div className="admin-products-pagination">
                                <button
                                    type="button"
                                    disabled={!pagination.hasPreviousPage}
                                    onClick={() =>
                                        setPage((previousPage) => previousPage - 1)
                                    }
                                >
                                    Previous
                                </button>

                                <span>
                                    Page {pagination.currentPage} of{' '}
                                    {pagination.totalPages}
                                </span>

                                <button
                                    type="button"
                                    disabled={!pagination.hasNextPage}
                                    onClick={() =>
                                        setPage((previousPage) => previousPage + 1)
                                    }
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </section>

            {formOpen && (
                <ProductForm
                    key={editingProduct?.id || 'new-product'}
                    product={editingProduct}
                    onSave={handleSaveProduct}
                    onCancel={handleCloseForm}
                />
            )}
        </div>
    );
}

export default AdminProducts;
