
import { useEffect, useState } from 'react';
import {
    Link,
    useLocation,
    useNavigate,
    useParams,
} from 'react-router-dom';

import { getProductById } from '../services/productService';
import { useAuth } from '../context/useAuth';
import { useCart } from '../context/useCart';

import './ProductDetails.css';

function ProductDetails() {
    const { id } = useParams();

    const navigate = useNavigate();
    const location = useLocation();

    const { isAuthenticated } = useAuth();
    const { addToCart } = useCart();

    const [retryCount, setRetryCount] = useState(0);

    const [request, setRequest] = useState({
        key: null,
        product: null,
        error: '',
    });

    const [quantity, setQuantity] = useState(1);
    const [adding, setAdding] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [imageError, setImageError] = useState(false);

    const requestKey = `${id}:${retryCount}`;

    useEffect(() => {
        let isActive = true;

        const loadProduct = async () => {
            try {
                const product = await getProductById(id);

                if (!product) {
                    throw new Error('Product details were not returned.');
                }

                if (isActive) {
                    setRequest({
                        key: requestKey,
                        product,
                        error: '',
                    });
                }
            } catch (err) {
                if (isActive) {
                    setRequest({
                        key: requestKey,
                        product: null,
                        error:
                            err.response?.data?.message ||
                            'Unable to load product details. Please try again.',
                    });
                }
            }
        };

        loadProduct();

        return () => {
            isActive = false;
        };
    }, [id, retryCount, requestKey]);

    const loading = request.key !== requestKey;
    const product = loading ? null : request.product;
    const error = loading ? '' : request.error;

    const handleRetry = () => {
        setImageError(false);
        setRetryCount((previousCount) => previousCount + 1);
    };

    const stockQuantity = Number(product?.stock_quantity || 0);
    const isOutOfStock = stockQuantity <= 0;

    const handleQuantityChange = (event) => {
        const requestedQuantity = Number(event.target.value);

        if (!Number.isFinite(requestedQuantity)) {
            return;
        }

        const validQuantity = Math.max(
            1,
            Math.min(Math.floor(requestedQuantity), stockQuantity)
        );

        setQuantity(validQuantity);
    };

    const handleAddToCart = async () => {
        if (!isAuthenticated) {
            navigate('/login', {
                state: {
                    from: { pathname: location.pathname },
                },
            });
            return;
        }

        if (
            quantity < 1 ||
            quantity > stockQuantity ||
            isOutOfStock
        ) {
            setFeedback({
                type: 'error',
                message: 'Please select a valid available quantity.',
            });
            return;
        }

        try {
            setAdding(true);
            setFeedback(null);

            await addToCart(product.id, quantity);

            setFeedback({
                type: 'success',
                message: `${quantity} unit(s) added to your cart successfully.`,
            });
        } catch (err) {
            setFeedback({
                type: 'error',
                message:
                    err.response?.data?.message ||
                    err.message ||
                    'Unable to add this product to your cart.',
            });
        } finally {
            setAdding(false);
        }
    };

    if (loading) {
        return (
            <section className="page-container product-details-page">
                <p className="product-details-message" role="status">
                    Loading product details...
                </p>
            </section>
        );
    }

    if (error || !product) {
        return (
            <section className="page-container product-details-page">
                <Link to="/products" className="back-to-products">
                    &larr; Back to products
                </Link>

                <div className="product-details-error" role="alert">
                    <h1>Product unavailable</h1>
                    <p>
                        {error || 'The requested product could not be found.'}
                    </p>

                    <button type="button" onClick={handleRetry}>
                        Try again
                    </button>
                </div>
            </section>
        );
    }

    const price = new Intl.NumberFormat('en-KE', {
        style: 'currency',
        currency: 'KES',
    }).format(Number(product.price));

    return (
        <section className="page-container product-details-page">
            <Link to="/products" className="back-to-products">
                &larr; Back to products
            </Link>

            <div className="product-details-container">
                <div className="product-details-image">
                    {product.image_url && !imageError ? (
                        <img
                            src={product.image_url}
                            alt={product.name}
                            onError={() => setImageError(true)}
                        />
                    ) : (
                        <div className="product-details-placeholder">
                            No image available
                        </div>
                    )}
                </div>

                <div className="product-details-content">
                    <span className="product-details-category">
                        ShopCart Product
                    </span>

                    <h1>{product.name}</h1>

                    <p className="product-details-price">{price}</p>

                    <div className="product-details-stock">
                        <span
                            className={
                                isOutOfStock
                                    ? 'out-of-stock'
                                    : 'in-stock'
                            }
                        >
                            {isOutOfStock ? 'Out of stock' : 'In stock'}
                        </span>

                        {!isOutOfStock && (
                            <span className="product-stock-quantity">
                                {stockQuantity} available
                            </span>
                        )}
                    </div>

                    {/* Quantity and add-to-cart controls */}
                    <div className="product-purchase">
                        <label htmlFor="productQuantity">
                            Quantity
                        </label>

                        <input
                            id="productQuantity"
                            type="number"
                            min="1"
                            max={stockQuantity}
                            step="1"
                            value={quantity}
                            onChange={handleQuantityChange}
                            disabled={isOutOfStock || adding}
                        />

                        <button
                            type="button"
                            className="details-add-to-cart"
                            onClick={handleAddToCart}
                            disabled={isOutOfStock || adding}
                        >
                            {adding ? 'Adding...' : 'Add to Cart'}
                        </button>
                    </div>

                    {feedback && (
                        <p
                            className={`cart-feedback ${feedback.type}`}
                            role={
                                feedback.type === 'error'
                                    ? 'alert'
                                    : 'status'
                            }
                        >
                            {feedback.message}
                        </p>
                    )}

                    <div className="product-details-description">
                        <h2>Description</h2>

                        <p>
                            {product.description ||
                                'No description is available for this product.'}
                        </p>
                    </div>

                    <Link
                        to="/products"
                        className="continue-shopping-button"
                    >
                        Continue shopping
                    </Link>
                </div>
            </div>
        </section>
    );
}

export default ProductDetails;
