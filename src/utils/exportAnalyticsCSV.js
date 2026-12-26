const escapeCSVValue = (value) => {
    if (value === null || value === undefined) {
        return '""';
    }

    const text = String(value);
    const formulaCandidate = text.trimStart();
    const safeText = ['=', '+', '-', '@'].some((prefix) =>
        formulaCandidate.startsWith(prefix)
    )
        ? `'${text}`
        : text;

    return `"${safeText.replace(/"/g, '""')}"`;
};

const downloadCSV = (filename, headers, rows) => {
    const csvContent = [
        headers.map(escapeCSVValue).join(','),
        ...rows.map((row) => row.map(escapeCSVValue).join(',')),
    ].join('\r\n');

    const blob = new Blob(
        ['\uFEFF', csvContent],
        { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const exportAnalyticsCSV = (analytics) => {
    if (!analytics) {
        throw new Error('No analytics data available to export.');
    }

    const {
        filters,
        salesOverview,
        salesTrend,
        orderStatus,
        bestSellingProducts,
        customerRegistrations,
    } = analytics;

    const dateRange = `${filters.startDate}_to_${filters.endDate}`;
    const filename = `shopcart_analytics_${dateRange}`;

    downloadCSV(
        `${filename}_overview.csv`,
        ['Metric', 'Value'],
        [
            ['Total Orders', salesOverview.total_orders],
            ['Non-cancelled Orders', salesOverview.non_cancelled_orders],
            ['Delivered Orders', salesOverview.delivered_orders],
            ['Cancelled Orders', salesOverview.cancelled_orders],
            ['Non-cancelled Order Value (KES)', salesOverview.non_cancelled_order_value],
            ['Delivered Order Value (KES)', salesOverview.delivered_order_value],
            ['Average Order Value (KES)', salesOverview.average_order_value],
        ]
    );

    downloadCSV(
        `${filename}_sales_trend.csv`,
        [
            'Period',
            'Total Orders',
            'Non-cancelled Orders',
            'Delivered Orders',
            'Non-cancelled Order Value (KES)',
            'Delivered Order Value (KES)',
        ],
        salesTrend.map((item) => [
            item.period,
            item.total_orders,
            item.non_cancelled_orders,
            item.delivered_orders,
            item.non_cancelled_order_value,
            item.delivered_order_value,
        ])
    );

    downloadCSV(
        `${filename}_order_status.csv`,
        [
            'Status',
            'Total Orders',
            'Total Order Value (KES)',
            'Average Order Value (KES)',
        ],
        orderStatus.map((item) => [
            item.status,
            item.total_orders,
            item.total_order_value,
            item.average_order_value,
        ])
    );

    downloadCSV(
        `${filename}_best_selling_products.csv`,
        [
            'Product ID',
            'Product Name',
            'Quantity Sold',
            'Total Orders',
            'Total Order Value (KES)',
        ],
        bestSellingProducts.map((item) => [
            item.product_id,
            item.product_name,
            item.total_quantity_sold,
            item.total_orders,
            item.total_order_value,
        ])
    );

    downloadCSV(
        `${filename}_customer_registrations.csv`,
        ['Period', 'New Customers'],
        customerRegistrations.map((item) => [
            item.period,
            item.new_customers,
        ])
    );
};
