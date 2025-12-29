import { supabase } from '../supabase-config.js';
import { formatPrice, toggleLoader } from '../utils.js';

const { jsPDF } = window.jspdf;

let currentOrder = null;

export async function init() {
    loadOrders();
    setupModalListeners();
}

async function loadOrders() {
    const tbody = document.getElementById('orders-table-body');
    tbody.innerHTML = '';
    toggleLoader('loading-orders', true);

    const { data: orders } = await supabase.from('pedidos').select('*').order('created_at', { ascending: false });

    if (!orders || orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No hay pedidos.</td></tr>';
        toggleLoader('loading-orders', false);
        return;
    }

    tbody.innerHTML = orders.map(o => `
        <tr>
            <td>#${o.id}</td>
            <td>
                <strong>${o.cliente_nombre}</strong><br>
                <small>${o.cliente_email || ''}</small>
            </td>
            <td>${formatPrice(o.total)}</td>
            <td><span class="badge ${o.estado}">${o.estado}</span></td>
            <td>${new Date(o.created_at).toLocaleDateString()}</td>
            <td>
                <button class="btn btn-outline small btn-view-order" data-id="${o.id}">Ver</button>
            </td>
        </tr>
    `).join('');

    // Attach listeners dynamically
    document.querySelectorAll('.btn-view-order').forEach(btn => {
        btn.addEventListener('click', () => openOrderDetails(Number(btn.dataset.id), orders));
    });

    toggleLoader('loading-orders', false);
}

function setupModalListeners() {
    const modal = document.getElementById('order-details-modal');
    document.querySelectorAll('.close-order-modal').forEach(btn => {
        btn.addEventListener('click', () => modal.classList.remove('active'));
    });

    document.getElementById('btn-generate-invoice')?.addEventListener('click', generateInvoice);
}

function openOrderDetails(id, orders) {
    currentOrder = orders.find(o => o.id === id);
    if (!currentOrder) return;

    // Fill Data
    document.getElementById('od-id').textContent = currentOrder.id;
    document.getElementById('od-name').textContent = currentOrder.cliente_nombre;
    document.getElementById('od-phone').textContent = currentOrder.cliente_telefono;
    document.getElementById('od-email').textContent = currentOrder.cliente_email || 'No email';
    document.getElementById('od-address').textContent = currentOrder.cliente_direccion || 'No dirección';
    document.getElementById('od-payment').textContent = currentOrder.metodo_pago || 'Efectivo';

    const badge = document.getElementById('od-status');
    badge.className = `badge ${currentOrder.estado}`;
    badge.textContent = currentOrder.estado;

    document.getElementById('od-total').textContent = formatPrice(currentOrder.total);

    // Items
    const itemsList = document.getElementById('od-items');
    itemsList.innerHTML = '';

    // Parse items if string, else use directly
    let items = currentOrder.items;
    if (typeof items === 'string') {
        try { items = JSON.parse(items); } catch (e) { items = []; }
    }

    if (Array.isArray(items)) {
        items.forEach(item => {
            itemsList.innerHTML += `
                <li style="display:flex; justify-content:space-between; margin-bottom:8px; border-bottom:1px dashed #eee; padding-bottom:5px;">
                    <span>${item.nombre} (x${item.qty || item.cantidad})</span>
                    <span>${formatPrice(item.precio * (item.qty || item.cantidad))}</span>
                </li>
            `;
        });
    }

    // Show Modal
    document.getElementById('order-details-modal').classList.add('active');
}

function generateInvoice() {
    if (!currentOrder) return;

    const doc = new jsPDF();

    // Header
    doc.setFontSize(22);
    doc.text("BrandStore", 20, 20);
    doc.setFontSize(12);
    doc.text("Factura de Venta", 150, 20);

    // Info
    doc.setFontSize(10);
    doc.text(`Orden #${currentOrder.id}`, 20, 40);
    doc.text(`Fecha: ${new Date(currentOrder.created_at).toLocaleDateString()}`, 20, 45);

    doc.text("Cliente:", 20, 55);
    doc.text(currentOrder.cliente_nombre, 20, 60);
    doc.text(currentOrder.cliente_telefono, 20, 65);
    doc.text(currentOrder.cliente_direccion || '', 20, 70);

    // Table
    let items = currentOrder.items;
    if (typeof items === 'string') {
        try { items = JSON.parse(items); } catch (e) { items = []; }
    }

    const tableData = items.map(item => [
        item.nombre,
        item.qty || item.cantidad,
        formatPrice(item.precio),
        formatPrice(item.precio * (item.qty || item.cantidad))
    ]);

    doc.autoTable({
        startY: 80,
        head: [['Producto', 'Cant', 'Precio Unit', 'Subtotal']],
        body: tableData,
    });

    // Total
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(14);
    doc.text(`TOTAL: ${formatPrice(currentOrder.total)}`, 140, finalY);

    // Save
    doc.save(`factura_orden_${currentOrder.id}.pdf`);
}
