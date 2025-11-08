// Get orders from localStorage
function getOrders() {
    const orders = localStorage.getItem('orders');
    return orders ? JSON.parse(orders) : [];
}

// Get unique months from orders
function getAvailableMonths() {
    const orders = getOrders();
    const months = new Set();

    orders.forEach(order => {
        const date = new Date(order.timestamp);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        months.add(monthKey);
    });

    return Array.from(months).sort().reverse();
}

// Populate month selector
function populateMonthSelector() {
    const monthSelector = document.getElementById('monthSelector');
    const months = getAvailableMonths();

    monthSelector.innerHTML = '<option value="">Select a month</option>';

    months.forEach(monthKey => {
        const [year, month] = monthKey.split('-');
        const date = new Date(year, parseInt(month) - 1);
        const monthName = date.toLocaleString('default', { month: 'long', year: 'numeric' });
        
        const option = document.createElement('option');
        option.value = monthKey;
        option.textContent = monthName;
        monthSelector.appendChild(option);
    });
}

// Filter orders by month
function filterOrdersByMonth(monthKey) {
    if (!monthKey) return [];

    const orders = getOrders();
    const [year, month] = monthKey.split('-');

    return orders.filter(order => {
        const orderDate = new Date(order.timestamp);
        return orderDate.getFullYear() === parseInt(year) && 
               (orderDate.getMonth() + 1) === parseInt(month);
    });
}

// Calculate total sales for month
function calculateMonthlySales(orders) {
    return orders.reduce((total, order) => total + order.total, 0);
}

// Render sales report
function renderSalesReport() {
    const monthSelector = document.getElementById('monthSelector');
    const selectedMonth = monthSelector.value;

    if (!selectedMonth) {
        document.getElementById('totalSales').textContent = '0';
        document.getElementById('orderCount').textContent = '0';
        document.getElementById('ordersTableBody').innerHTML = '<tr><td colspan="4" style="text-align: center;">Please select a month</td></tr>';
        return;
    }

    const filteredOrders = filterOrdersByMonth(selectedMonth);
    const totalSales = calculateMonthlySales(filteredOrders);

    document.getElementById('totalSales').textContent = totalSales.toFixed(2);
    document.getElementById('orderCount').textContent = filteredOrders.length;

    // Render orders table
    const tableBody = document.getElementById('ordersTableBody');
    tableBody.innerHTML = '';

    if (filteredOrders.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No orders found for this month</td></tr>';
        return;
    }

    filteredOrders.forEach(order => {
        const row = document.createElement('tr');
        const date = new Date(order.timestamp);
        
        const itemsList = order.items.map(item => 
            `${item.name} (${item.quantity}x)`
        ).join(', ');

        row.innerHTML = `
            <td>${order.orderId}</td>
            <td>${date.toLocaleString()}</td>
            <td>${itemsList}</td>
            <td>₹${order.total.toFixed(2)}</td>
        `;

        tableBody.appendChild(row);
    });
}

// Initialize sales report
document.addEventListener('DOMContentLoaded', function() {
    populateMonthSelector();
    renderSalesReport();

    document.getElementById('monthSelector').addEventListener('change', renderSalesReport);
});

