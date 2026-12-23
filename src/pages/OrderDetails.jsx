import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { getOrderById, cancelOrder } from "../services/orderService";

import "./OrderDetails.css";

const formatCurrency = (value) => {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
  }).format(Number(value) || 0);
};

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString("en-KE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

function OrderDetails() {
  const { id } = useParams();

  const [retryCount, setRetryCount] = useState(0);

  const [request, setRequest] = useState({
    key: null,
    order: null,
    error: "",
  });

  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [cancelSuccess, setCancelSuccess] = useState("");

  const requestKey = `${id}:${retryCount}`;

  useEffect(() => {
    let isActive = true;

    const loadOrder = async () => {
      try {
        const result = await getOrderById(id);

        if (isActive) {
          setRequest({
            key: requestKey,
            order: result,
            error: "",
          });
        }
      } catch (err) {
        if (isActive) {
          setRequest({
            key: requestKey,
            order: null,
            error:
              err.response?.data?.message ||
              "Unable to load order details. Please try again.",
          });
        }
      }
    };

    loadOrder();

    return () => {
      isActive = false;
    };
  }, [id, retryCount, requestKey]);

  const loading = request.key !== requestKey;
  const order = loading ? null : request.order;
  const error = loading ? "" : request.error;

  const handleRetry = () => {
    setRetryCount((previousCount) => previousCount + 1);
  };

  const handleCancelOrder = async () => {
    if (!order || order.status !== "pending" || cancelling) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to cancel order #${order.id}?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setCancelling(true);
      setCancelError("");
      setCancelSuccess("");

      const updatedOrder = await cancelOrder(order.id);

      // Preserve order items while updating the returned order fields.
      setRequest((previousRequest) => ({
        ...previousRequest,
        order: {
          ...previousRequest.order,
          ...updatedOrder,
        },
      }));

      setCancelSuccess(
        "Your order was cancelled successfully. The purchased quantities have been returned to inventory.",
      );
    } catch (err) {
      setCancelError(
        err.response?.data?.message ||
          "Unable to cancel this order. Please try again.",
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <section className="page-container order-details-page">
        <div className="order-details-loading" role="status">
          Loading order details...
        </div>
      </section>
    );
  }

  if (error || !order) {
    return (
      <section className="page-container order-details-page">
        <div className="order-details-error" role="alert">
          <h1>Order unavailable</h1>

          <p>{error || "The requested order could not be found."}</p>

          <button type="button" onClick={handleRetry}>
            Try again
          </button>

          <Link to="/orders">Back to my orders</Link>
        </div>
      </section>
    );
  }

  const orderItems = Array.isArray(order.items) ? order.items : [];

  const statusClass = String(order.status).toLowerCase();

  return (
    <section className="page-container order-details-page">
      <Link to="/orders" className="order-details-back-link">
        &larr; Back to my orders
      </Link>

      <div className="order-details-header">
        <div>
          <h1>Order #{order.id}</h1>
          <p>Review your purchase and order information.</p>
        </div>

        <span className={`order-details-status status-${statusClass}`}>
          {order.status}
        </span>
      </div>

      {cancelSuccess && (
        <div className="order-cancel-success" role="status">
          {cancelSuccess}
        </div>
      )}

      {cancelError && (
        <div className="order-cancel-error" role="alert">
          {cancelError}
        </div>
      )}

      <div className="order-details-layout">
        <div className="order-details-main">
          <section className="order-information-card">
            <h2>Order Information</h2>

            <div className="order-information-row">
              <span>Order number</span>
              <strong>#{order.id}</strong>
            </div>

            <div className="order-information-row">
              <span>Order date</span>
              <strong>{formatDate(order.created_at)}</strong>
            </div>

            <div className="order-information-row">
              <span>Last updated</span>
              <strong>{formatDate(order.updated_at)}</strong>
            </div>

            <div className="order-information-row">
              <span>Order status</span>
              <strong className="order-status-text">{order.status}</strong>
            </div>
          </section>

          <section className="order-products-card">
            <h2>Purchased Products</h2>

            {orderItems.length === 0 ? (
              <p className="order-no-items">
                No product details are available.
              </p>
            ) : (
              <div className="order-products-list">
                {orderItems.map((item) => {
                  const subtotal =
                    item.subtotal ??
                    Number(item.unit_price) * Number(item.quantity);

                  return (
                    <article
                      className="order-product-item"
                      key={item.id || item.product_id}
                    >
                      <div className="order-product-info">
                        <Link
                          to={`/products/${item.product_id}`}
                          className="order-product-name"
                        >
                          {item.name}
                        </Link>

                        <p>{formatCurrency(item.unit_price)} each</p>

                        <span>Quantity: {item.quantity}</span>
                      </div>

                      <strong>{formatCurrency(subtotal)}</strong>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        <aside className="order-details-summary">
          <h2>Order Summary</h2>

          <div className="order-summary-row">
            <span>Total products</span>
            <strong>{orderItems.length}</strong>
          </div>

          <div className="order-summary-row">
            <span>Total quantity</span>
            <strong>
              {orderItems.reduce((sum, item) => sum + Number(item.quantity), 0)}
            </strong>
          </div>

          <div className="order-summary-divider" />

          <div className="order-summary-total">
            <span>Order total</span>
            <strong>{formatCurrency(order.total_amount)}</strong>
          </div>

          {order.status === "pending" && (
            <button
              type="button"
              className="order-cancel-button"
              onClick={handleCancelOrder}
              disabled={cancelling}
            >
              {cancelling ? "Cancelling order..." : "Cancel Order"}
            </button>
          )}

          {order.status !== "pending" && (
            <p className="order-cancellation-note">
              Only pending orders can be cancelled.
            </p>
          )}

          <Link to="/orders" className="order-details-history-link">
            View all orders
          </Link>
        </aside>
      </div>
    </section>
  );
}

export default OrderDetails;
