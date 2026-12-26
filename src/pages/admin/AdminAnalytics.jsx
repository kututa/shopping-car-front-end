 import './AdminAnalytics.css';
import { useCallback, useEffect, useState } from 'react';

import {
    ResponsiveContainer,
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
} from 'recharts';

import { getAdminAnalytics } from '../../services/adminAnalyticsService';
import { exportAnalyticsCSV } from '../../utils/exportAnalyticsCSV';

const COLORS = [
    '#2563eb',
    '#16a34a',
    '#f59e0b',
    '#dc2626',
    '#9333ea',
];

const formatCurrency = (value) =>
    new Intl.NumberFormat('en-KE', {
        style: 'currency',
        currency: 'KES',
        maximumFractionDigits: 2,
    }).format(Number(value || 0));

const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

const getDefaultStartDate = () => {
    const date = new Date();
    date.setDate(date.getDate() - 29);

    return formatDate(date);
};

const getDefaultEndDate = () => formatDate(new Date());

const formatPeriod = (value) => {
    if (!value) return '';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    return date.toLocaleDateString('en-KE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

function SummaryCard({ title, value, description }) {
    return (
        <article className="analytics-summary-card">
            <span>{title}</span>
            <h2>{value}</h2>
            <small>{description}</small>
        </article>
    );
}

function AdminAnalytics() {
    const [filters, setFilters] = useState({
        startDate: getDefaultStartDate(),
        endDate: getDefaultEndDate(),
        groupBy: 'day',
        limit: 10,
    });

    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadAnalytics = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const data = await getAdminAnalytics(filters);

            setAnalytics(data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load analytics. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        loadAnalytics();
    }, [loadAnalytics]);

    const updateFilter = (event) => {
        const { name, value } = event.target;

        setFilters((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleFilterSubmit = (event) => {
        event.preventDefault();

        if (filters.startDate > filters.endDate) {
            setError('Start date cannot be after end date.');
            return;
        }

        loadAnalytics();
    };

    const handleExportCSV = () => {
        try {
            exportAnalyticsCSV(analytics);
        } catch (err) {
            setError(err.message || 'Unable to export analytics.');
        }
    };

    const overview = analytics?.salesOverview || {};
    const salesTrend = analytics?.salesTrend || [];
    const orderStatus = analytics?.orderStatus || [];
    const bestSellingProducts = analytics?.bestSellingProducts || [];
    const customerRegistrations = analytics?.customerRegistrations || [];

    return (
        <div className="admin-analytics-page">
            <div className="admin-page-header">
                <div>
                    <h1>Sales & Analytics</h1>
                    <p>
                        Monitor sales activity, orders, products and
                        customer registrations.
                    </p>
                </div>

                <div className="analytics-header-actions">
                    <button
                        type="button"
                        className="analytics-export-button"
                        onClick={handleExportCSV}
                        disabled={!analytics || loading}
                    >
                        Export CSV
                    </button>

                    <button
                        type="button"
                        className="admin-refresh-button"
                        onClick={loadAnalytics}
                        disabled={loading}
                    >
                        {loading ? 'Loading...' : 'Refresh'}
                    </button>
                </div>
            </div>

            <form
                className="analytics-filter-panel"
                onSubmit={handleFilterSubmit}
            >
                <div className="analytics-filter-field">
                    <label htmlFor="startDate">Start date</label>
                    <input
                        type="date"
                        id="startDate"
                        name="startDate"
                        value={filters.startDate}
                        max={filters.endDate}
                        onChange={updateFilter}
                        required
                    />
                </div>

                <div className="analytics-filter-field">
                    <label htmlFor="endDate">End date</label>
                    <input
                        type="date"
                        id="endDate"
                        name="endDate"
                        value={filters.endDate}
                        min={filters.startDate}
                        max={getDefaultEndDate()}
                        onChange={updateFilter}
                        required
                    />
                </div>

                <div className="analytics-filter-field">
                    <label htmlFor="groupBy">Group by</label>
                    <select
                        id="groupBy"
                        name="groupBy"
                        value={filters.groupBy}
                        onChange={updateFilter}
                    >
                        <option value="day">Daily</option>
                        <option value="week">Weekly</option>
                        <option value="month">Monthly</option>
                    </select>
                </div>

                <div className="analytics-filter-field">
                    <label htmlFor="limit">Top products</label>
                    <select
                        id="limit"
                        name="limit"
                        value={filters.limit}
                        onChange={updateFilter}
                    >
                        <option value="5">Top 5</option>
                        <option value="10">Top 10</option>
                        <option value="20">Top 20</option>
                        <option value="50">Top 50</option>
                    </select>
                </div>

                <button
                    type="submit"
                    className="analytics-apply-button"
                    disabled={loading}
                >
                    Apply Filters
                </button>
            </form>

            {error && (
                <div className="analytics-error">
                    {error}
                </div>
            )}

            {loading && !analytics ? (
                <div className="analytics-loading">
                    Loading analytics...
                </div>
            ) : analytics ? (
                <>
                    <section className="analytics-summary-grid">
                        <SummaryCard
                            title="Total Orders"
                            value={overview.total_orders ?? 0}
                            description="Orders in selected period"
                        />

                        <SummaryCard
                            title="Non-cancelled Orders"
                            value={overview.non_cancelled_orders ?? 0}
                            description="Orders excluding cancellations"
                        />

                        <SummaryCard
                            title="Delivered Orders"
                            value={overview.delivered_orders ?? 0}
                            description="Successfully delivered orders"
                        />

                        <SummaryCard
                            title="Non-cancelled Order Value"
                            value={formatCurrency(
                                overview.non_cancelled_order_value
                            )}
                            description="Order value, not confirmed payments"
                        />

                        <SummaryCard
                            title="Delivered Order Value"
                            value={formatCurrency(
                                overview.delivered_order_value
                            )}
                            description="Value of delivered orders"
                        />

                        <SummaryCard
                            title="Average Order Value"
                            value={formatCurrency(
                                overview.average_order_value
                            )}
                            description="Average non-cancelled order"
                        />
                    </section>

                    <section className="analytics-chart-grid">
                        <article className="analytics-panel analytics-panel-wide">
                            <h2>Sales Trend</h2>
                            <p>Non-cancelled order value over time</p>

                            {salesTrend.length ? (
                                <ResponsiveContainer width="100%" height={320}>
                                    <LineChart data={salesTrend}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis
                                            dataKey="period"
                                            tickFormatter={formatPeriod}
                                        />
                                        <YAxis />
                                        <Tooltip
                                            labelFormatter={formatPeriod}
                                            formatter={(value) =>
                                                formatCurrency(value)
                                            }
                                        />
                                        <Legend />
                                        <Line
                                            type="monotone"
                                            dataKey="non_cancelled_order_value"
                                            name="Order Value"
                                            stroke="#2563eb"
                                            strokeWidth={3}
                                            activeDot={{ r: 6 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <p>No sales trend data available.</p>
                            )}
                        </article>

                        <article className="analytics-panel">
                            <h2>Orders by Status</h2>
                            <p>Distribution of orders by status</p>

                            {orderStatus.length ? (
                                <ResponsiveContainer width="100%" height={320}>
                                    <PieChart>
                                        <Pie
                                            data={orderStatus}
                                            dataKey="total_orders"
                                            nameKey="status"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={100}
                                            label
                                        >
                                            {orderStatus.map((item, index) => (
                                                <Cell
                                                    key={item.status}
                                                    fill={COLORS[index % COLORS.length]}
                                                />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <p>No order status data available.</p>
                            )}
                        </article>

                        <article className="analytics-panel">
                            <h2>New Customer Registrations</h2>
                            <p>New accounts over time</p>

                            {customerRegistrations.length ? (
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={customerRegistrations}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis
                                            dataKey="period"
                                            tickFormatter={formatPeriod}
                                        />
                                        <YAxis allowDecimals={false} />
                                        <Tooltip labelFormatter={formatPeriod} />
                                        <Bar
                                            dataKey="new_customers"
                                            name="New Customers"
                                            fill="#16a34a"
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <p>No customer registration data available.</p>
                            )}
                        </article>

                        <article className="analytics-panel">
                            <h2>Best-Selling Products</h2>
                            <p>Products ranked by quantity sold</p>

                            {bestSellingProducts.length ? (
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart
                                        data={bestSellingProducts}
                                        layout="vertical"
                                        margin={{ left: 20, right: 20 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis type="number" />
                                        <YAxis
                                            type="category"
                                            dataKey="product_name"
                                            width={120}
                                        />
                                        <Tooltip />
                                        <Bar
                                            dataKey="total_quantity_sold"
                                            name="Quantity Sold"
                                            fill="#9333ea"
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <p>No best-selling products available.</p>
                            )}
                        </article>
                    </section>

                    <section className="analytics-panel analytics-status-table">
                        <h2>Order Status Breakdown</h2>

                        <div className="admin-table-wrapper">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Status</th>
                                        <th>Total Orders</th>
                                        <th>Order Value</th>
                                        <th>Average Order Value</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {orderStatus.length ? (
                                        orderStatus.map((item) => (
                                            <tr key={item.status}>
                                                <td>{item.status}</td>
                                                <td>{item.total_orders}</td>
                                                <td>
                                                    {formatCurrency(
                                                        item.total_order_value
                                                    )}
                                                </td>
                                                <td>
                                                    {formatCurrency(
                                                        item.average_order_value
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4">
                                                No order data available.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </>
            ) : null}
        </div>
    );
}

export default AdminAnalytics;
