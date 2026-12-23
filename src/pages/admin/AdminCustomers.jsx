import { useCallback, useEffect, useState } from 'react';

import {
    getAdminCustomers,
    getAdminCustomerById,
    getAdminCustomerOrders
} from '../../services/adminCustomerService';

import './AdminCustomers.css';

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-KE', {
        style: 'currency',
        currency: 'KES'
    }).format(Number(amount || 0));

const formatDate = (date) =>
    date
        ? new Date(date).toLocaleDateString('en-KE', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
          })
        : 'N/A';

const formatStatus = (status) =>
    status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Unknown';

const getErrorMessage = (error) =>
    error.response?.data?.message ||
    error.message ||
    'Something went wrong. Please try again.';

function AdminCustomers() {
    const [customers, setCustomers] = useState([]);
    const [pagination, setPagination] = useState(null);

    const [search, setSearch] = useState('');
    const [appliedSearch, setAppliedSearch] = useState('');
    const [page, setPage] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState('');

    const [orders, setOrders] = useState([]);
    const [ordersPagination, setOrdersPagination] = useState(null);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [ordersError, setOrdersError] = useState('');
    const [ordersPage, setOrdersPage] = useState(1);

    const loadCustomers = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const result = await getAdminCustomers(
                page,
                10,
                appliedSearch
            );

            setCustomers(result.customers);
            setPagination(result.pagination);
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setLoading(false);
        }
    }, [page, appliedSearch]);

    useEffect(() => {
        loadCustomers();
    }, [loadCustomers]);

    const handleSearch = (event) => {
        event.preventDefault();
        setPage(1);
        setAppliedSearch(search.trim());
    };

    const handleViewCustomer = async (customerId) => {
        try {
            setSelectedCustomer(null);
            setDetailsLoading(true);
            setDetailsError('');

            setOrders([]);
            setOrdersPagination(null);
            setOrdersPage(1);
            setOrdersError('');

            const customer = await getAdminCustomerById(customerId);

            setSelectedCustomer(customer);
        } catch (requestError) {
            setDetailsError(getErrorMessage(requestError));
        } finally {
            setDetailsLoading(false);
        }
    };

    const loadCustomerOrders = useCallback(async () => {
        if (!selectedCustomer) return;

        try {
            setOrdersLoading(true);
            setOrdersError('');

            const result = await getAdminCustomerOrders(
                selectedCustomer.id,
                ordersPage,
                5
            );

            setOrders(result.orders);
            setOrdersPagination(result.pagination);
        } catch (requestError) {
            setOrdersError(getErrorMessage(requestError));
        } finally {
            setOrdersLoading(false);
        }
    }, [selectedCustomer, ordersPage]);

    useEffect(() => {
        loadCustomerOrders();
    }, [loadCustomerOrders]);

    return (
        <div className="admin-customers-page">
            <div className="admin-customers-header">
                <div>
                    <h1>Customer Management</h1>
                    <p>
                        View registered customers and monitor their
                        shopping activity.
                    </p>
                </div>
            </div>

            <section className="admin-customers-panel">
                <div className="admin-customers-toolbar">
                    <div>
                        <h2>Registered Customers</h2>
                        <p>
                            {pagination?.totalItems ?? 0} customers found
                        </p>
                    </div>

                    <form
                        className="admin-customer-search"
                        onSubmit={handleSearch}
                    >
                        <input
                            type="search"
                            placeholder="Search name or email..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            aria-label="Search customers"
                        />

                        <button type="submit">Search</button>
                    </form>
                </div>

                {loading && (
                    <div className="admin-customers-message">
                        Loading customers...
                    </div>
                )}

                {!loading && error && (
                    <div className="admin-customers-error" role="alert">
                        <p>{error}</p>
                        <button type="button" onClick={loadCustomers}>
                            Try again
                        </button>
                    </div>
                )}

                {!loading && !error && customers.length === 0 && (
                    <div className="admin-customers-empty">
                        <h3>No customers found</h3>
                        <p>
                            Try another search term or check back later.
                        </p>
                    </div>
                )}

                {!loading && !error && customers.length > 0 && (
                    <>
                        <div className="admin-customers-table-wrapper">
                            <table className="admin-customers-table">
                                <thead>
                                    <tr>
                                        <th>Customer</th>
                                        <th>Email</th>
                                        <th>Total Orders</th>
                                        <th>Total Spent</th>
                                        <th>Registered</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {customers.map((customer) => (
                                        <tr key={customer.id}>
                                            <td>
                                                <strong>
                                                    {customer.first_name}{' '}
                                                    {customer.last_name}
                                                </strong>
                                            </td>
                                            <td>{customer.email}</td>
                                            <td>{customer.total_orders}</td>
                                            <td>
                                                {formatCurrency(
                                                    customer.total_spent
                                                )}
                                            </td>
                                            <td>
                                                {formatDate(
                                                    customer.created_at
                                                )}
                                            </td>
                                            <td>
                                                <button
                                                    type="button"
                                                    className="admin-customer-view-button"
                                                    onClick={() =>
                                                        handleViewCustomer(
                                                            customer.id
                                                        )
                                                    }
                                                >
                                                    View details
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {pagination && pagination.totalPages > 1 && (
                            <div className="admin-customers-pagination">
                                <button
                                    type="button"
                                    disabled={!pagination.hasPreviousPage}
                                    onClick={() =>
                                        setPage((previous) => previous - 1)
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
                                        setPage((previous) => previous + 1)
                                    }
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </>
                )}
            </section>

            {detailsLoading && (
                <div className="admin-customer-modal-overlay">
                    <div className="admin-customer-modal">
                        Loading customer details...
                    </div>
                </div>
            )}

            {detailsError && (
                <div className="admin-customers-error" role="alert">
                    {detailsError}
                    <button
                        type="button"
                        onClick={() => setDetailsError('')}
                    >
                        Close
                    </button>
                </div>
            )}

            {selectedCustomer && (
                <div
                    className="admin-customer-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelectedCustomer(null);
                        }
                    }}
                >
                    <section
                        className="admin-customer-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="customer-modal-title"
                    >
                        <div className="admin-customer-modal-header">
                            <div>
                                <h2 id="customer-modal-title">
                                    Customer Details
                                </h2>
                                <p>Customer #{selectedCustomer.id}</p>
                            </div>

                            <button
                                type="button"
                                className="admin-customer-close"
                                onClick={() => setSelectedCustomer(null)}
                                aria-label="Close customer details"
                            >
                                ×
                            </button>
                        </div>

                        <div className="admin-customer-details-grid">
                            <section>
                                <h3>Personal Information</h3>
                                <p>
                                    <strong>Name:</strong>{' '}
                                    {selectedCustomer.first_name}{' '}
                                    {selectedCustomer.last_name}
                                </p>
                                <p>
                                    <strong>Email:</strong>{' '}
                                    {selectedCustomer.email}
                                </p>
                                <p>
                                    <strong>Customer ID:</strong>{' '}
                                    {selectedCustomer.id}
                                </p>
                                <p>
                                    <strong>Registered:</strong>{' '}
                                    {formatDate(selectedCustomer.created_at)}
                                </p>
                            </section>

                            <section>
                                <h3>Shopping Summary</h3>
                                <p>
                                    <strong>Total Orders:</strong>{' '}
                                    {selectedCustomer.total_orders}
                                </p>
                                <p>
                                    <strong>Total Spent:</strong>{' '}
                                    {formatCurrency(
                                        selectedCustomer.total_spent
                                    )}
                                </p>
                            </section>
                        </div>

                        <div className="admin-customer-history">
                            <h3>Order History</h3>

                            {ordersLoading && (
                                <p>Loading order history...</p>
                            )}

                            {!ordersLoading && ordersError && (
                                <div className="admin-customers-error">
                                    {ordersError}
                                    <button
                                        type="button"
                                        onClick={loadCustomerOrders}
                                    >
                                        Retry
                                    </button>
                                </div>
                            )}

                            {!ordersLoading &&
                                !ordersError &&
                                orders.length === 0 && (
                                    <p>
                                        This customer has not placed any
                                        orders yet.
                                    </p>
                                )}

                            {!ordersLoading &&
                                !ordersError &&
                                orders.length > 0 && (
                                    <>
                                        <div className="admin-customer-history-table-wrapper">
                                            <table className="admin-customer-history-table">
                                                <thead>
                                                    <tr>
                                                        <th>Order</th>
                                                        <th>Total</th>
                                                        <th>Status</th>
                                                        <th>Date</th>
                                                    </tr>
                                                </thead>

                                                <tbody>
                                                    {orders.map((order) => (
                                                        <tr key={order.id}>
                                                            <td>#{order.id}</td>
                                                            <td>
                                                                {formatCurrency(
                                                                    order.total_amount
                                                                )}
                                                            </td>
                                                            <td>
                                                                <span
                                                                    className={`admin-customer-order-status status-${order.status}`}
                                                                >
                                                                    {formatStatus(
                                                                        order.status
                                                                    )}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                {formatDate(
                                                                    order.created_at
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>

                                        {ordersPagination &&
                                            ordersPagination.totalPages > 1 && (
                                                <div className="admin-customers-pagination">
                                                    <button
                                                        type="button"
                                                        disabled={
                                                            !ordersPagination.hasPreviousPage
                                                        }
                                                        onClick={() =>
                                                            setOrdersPage(
                                                                (previous) =>
                                                                    previous - 1
                                                            )
                                                        }
                                                    >
                                                        Previous
                                                    </button>

                                                    <span>
                                                        Page{' '}
                                                        {
                                                            ordersPagination.currentPage
                                                        }{' '}
                                                        of{' '}
                                                        {
                                                            ordersPagination.totalPages
                                                        }
                                                    </span>

                                                    <button
                                                        type="button"
                                                        disabled={
                                                            !ordersPagination.hasNextPage
                                                        }
                                                        onClick={() =>
                                                            setOrdersPage(
                                                                (previous) =>
                                                                    previous + 1
                                                            )
                                                        }
                                                    >
                                                        Next
                                                    </button>
                                                </div>
                                            )}
                                    </>
                                )}
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}

export default AdminCustomers;
