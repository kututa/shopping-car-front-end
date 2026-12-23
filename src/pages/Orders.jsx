import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getOrderHistory } from "../services/orderService";
import "./Orders.css";

const ORDERS_PER_PAGE = 10;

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

function Orders() {
  const [page, setPage] = useState(1);
  const [retryCount, setRetryCount] = useState(0);

  const [request, setRequest] = useState({
    key: null,
    orders: [],
    pagination: null,
    error: "",
  });

  const requestKey = `${page}:${retryCount}`;

  useEffect(() => {
    let isActive = true;

    const loadOrders = async () => {
      try {
        const result = await getOrderHistory(page, ORDERS_PER_PAGE);

        if (!Array.isArray(result.orders)) {
          throw new Error("Invalid order history response from server.");
        }

        if (isActive) {
          setRequest({
            key: requestKey,
            orders: result.orders,
            pagination: result.pagination,
            error: "",
          });
        }
      } catch (err) {
        if (isActive) {
          setRequest({
            key: requestKey,
            orders: [],
            pagination: null,
            error:
              err.response?.data?.message ||
              err.message ||
              "Unable to load your orders. Please try again.",
          });
        }
      }
    };

    loadOrders();

    return () => {
      isActive = false;
    };
  }, [page, retryCount, requestKey]);

  const loading = request.key !== requestKey;
  const orders = loading ? [] : request.orders;
  const pagination = loading ? null : request.pagination;
  const error = loading ? "" : request.error;

  const handleRetry = () => {
    setRetryCount((previousCount) => previousCount + 1);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const getStatusClass = (status) => {
    return `order-status-badge status-${String(status).toLowerCase()}`;
  };

  return (
    <section className="page-container orders-page">
      <div className="orders-header">
        <div>
          <h1>My Orders</h1>
          <p>View and keep track of your previous purchases.</p>
        </div>

        {pagination && (
          <span className="orders-count">
            {pagination.totalItems}{" "}
            {pagination.totalItems === 1 ? "order" : "orders"}
          </span>
        )}
      </div>

      {loading && (
        <div className="orders-message" role="status">
          Loading your orders...
        </div>
      )}

      {!loading && error && (
        <div className="orders-error" role="alert">
          <p>{error}</p>

          <button type="button" onClick={handleRetry}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="orders-empty">
          <div className="orders-empty-icon">
            <span aria-hidden="true">&#128722;</span>
          </div>

          <h2>No orders yet</h2>

          <p>
            You haven't placed any orders yet. Start shopping and your purchases
            will appear here.
          </p>

          <Link to="/products" className="orders-shop-button">
            Browse products
          </Link>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <>
          <div className="orders-list-heading">
            <h2>Order History</h2>
          </div>

          <div className="orders-list">
            {orders.map((order) => (
              <article className="order-card" key={order.id}>
                <div className="order-card-main">
                  <div className="order-card-heading">
                    <div>
                      <span className="order-reference-label">
                        Order number
                      </span>

                      <h3>#{order.id}</h3>
                    </div>

                    <span className={getStatusClass(order.status)}>
                      {order.status}
                    </span>
                  </div>

                  <div className="order-card-information">
                    <div className="order-info-item">
                      <span>Order date</span>
                      <strong>{formatDate(order.created_at)}</strong>
                    </div>

                    <div className="order-info-item">
                      <span>Order total</span>
                      <strong className="order-total">
                        {formatCurrency(order.total_amount)}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="order-card-action">
                  <Link
                    to={`/orders/${order.id}`}
                    className="order-view-button"
                  >
                    View order
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="orders-pagination">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage}
                onClick={() => handlePageChange(page - 1)}
              >
                Previous
              </button>

              <span>
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={!pagination.hasNextPage}
                onClick={() => handlePageChange(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default Orders;
