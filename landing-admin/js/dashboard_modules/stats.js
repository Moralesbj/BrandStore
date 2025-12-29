import { supabase } from '../supabase-config.js';
import { formatPrice } from '../utils.js';

let salesChart = null;

export async function loadOverallStats() {
    console.log("Loading Stats...");

    // 1. Total Sales & Orders
    const { data: orders } = await supabase.from('pedidos').select('total, created_at');

    if (orders) {
        const total = orders.reduce((sum, o) => sum + (o.total || 0), 0);
        document.getElementById('stat-total-sales').textContent = formatPrice(total);
        document.getElementById('stat-orders-count').textContent = orders.length;

        renderSalesChart(orders);
    }

    // 2. Products Count
    const { count } = await supabase.from('productos').select('*', { count: 'exact', head: true });
    document.getElementById('stat-products-count').textContent = count || 0;
}

function renderSalesChart(orders) {
    const ctx = document.getElementById('salesChart')?.getContext('2d');
    if (!ctx) return;

    // Group by Date (Last 7 days or all)
    // Map dates to totals
    const salesByDate = {};

    orders.forEach(order => {
        const date = new Date(order.created_at).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
        salesByDate[date] = (salesByDate[date] || 0) + order.total;
    });

    // Sort dates (naive sort for simplicity, assuming recent data)
    // Ideally we generate specific last 7 days keys
    const labels = Object.keys(salesByDate);
    const data = Object.values(salesByDate);

    // Destroy previous instance
    if (salesChart) salesChart.destroy();

    salesChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Ventas por Día',
                data: data,
                backgroundColor: '#2583d1ff',
                borderRadius: 4,
                maxBarThickness: 30, // Controla el ancho máximo de la barra
                barPercentage: 0.4   // Controla el ancho relativo al espacio disponible (0.0 - 1.0)
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function (value) { return '$' + value; }
                    }
                }
            }
        }
    });
}
