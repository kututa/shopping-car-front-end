import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/useAuth";
import { useCart } from "../../context/useCart";

import "./ProductCard.css";

function ProductCard({ product }) {
  const navigate = useNavigate();
  const location = useLocation();

  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const [imageError, setImageError] = useState(false);
  const [adding, setAdding] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const price = new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
  }).format(Number(product.price));

  const isOutOfStock = Number(product.stock_quantity) <= 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/login", {
        state: {
          from: { pathname: location.pathname },
        },
      });
      return;
    }

    try {
      setAdding(true);
      setFeedback(null);

      await addToCart(product.id, 1);

      setFeedback({
        type: "success",
        message: "Product added to your cart.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          error.message ||
          "Unable to add this product to your cart.",
      });
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-card-link">
        <div className="product-card-image">
          {product.image_url && !imageError ? (
            <img
              src={product.image_url}
              alt={product.name}
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="product-image-placeholder">No image available</div>
          )}
        </div>

        <div className="product-card-content">
          <h2>{product.name}</h2>

          <p className="product-description">
            {product.description || "No description available."}
          </p>

          <p className="product-price">{price}</p>

          <span
            className={
              isOutOfStock
                ? "product-stock out-of-stock"
                : "product-stock in-stock"
            }
          >
            {isOutOfStock
              ? "Out of stock"
              : `${product.stock_quantity} available`}
          </span>
        </div>
      </Link>

      <div className="product-card-actions">
        <button
          type="button"
          className="add-to-cart-button"
          onClick={handleAddToCart}
          disabled={isOutOfStock || adding}
        >
          {adding ? "Adding..." : "Add to Cart"}
        </button>

        {feedback && (
          <p
            className={`cart-feedback ${feedback.type}`}
            role={feedback.type === "error" ? "alert" : "status"}
          >
            {feedback.message}
          </p>
        )}
      </div>
    </article>
  );
}

export default ProductCard;
