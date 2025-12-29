import { supabase } from '../supabase-config.js';
import { formatPrice, toggleLoader } from '../utils.js';

export async function init() {
    loadCustomers();
}

async function loadCustomers() {
    const tbody = document.getElementById('customers-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';
    toggleLoader('loading-customers', true);

    try {
        // Fetch unique customers from orders for now (since we don't have a separate auth/users table for customers yet)
        const { data: orders, error } = await supabase
            .from('pedidos')
            .select('cliente_nombre, cliente_email, cliente_telefono, total');

        if (error) throw error;

        if (!orders || orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center">No hay clientes aún.</td></tr>';
            return;
        }

        // Aggregate data
        const customersMap = {};
        orders.forEach(o => {
            const email = o.cliente_email || o.cliente_nombre; // Fallback key
            if (!customersMap[email]) {
                customersMap[email] = {
                    nombre: o.cliente_nombre,
                    email: o.cliente_email || 'N/A',
                    telefono: o.cliente_telefono || 'N/A',
                    total: 0,
                    orders: 0
                };
            }
            customersMap[email].total += (o.total || 0);
            customersMap[email].orders += 1;
        });

        const customers = Object.values(customersMap);

        tbody.innerHTML = customers.map(c => `
            <tr>
                <td><strong>${c.nombre}</strong></td>
                <td>${c.email}</td>
                <td>${c.telefono}</td>
                <td>${formatPrice(c.total)}</td>
                <td>${c.orders} pedido(s)</td>
            </tr>
        `).join('');

    } catch (error) {
        console.error("Error loading customers:", error);
        tbody.innerHTML = '<tr><td colspan="5">Error cargando clientes.</td></tr>';
    } finally {
        toggleLoader('loading-customers', false);
    }
}
