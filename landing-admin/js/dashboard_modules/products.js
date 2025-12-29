import { getProducts, saveProduct, deleteProduct } from '../productos.js';
import { formatPrice, showSuccess, showError, toggleLoader } from '../utils.js';

let productsCache = [];
let isEditMode = false;
let currentProductId = null;

const form = document.getElementById('product-form');
const modal = document.getElementById('product-modal');

export async function init() {
    loadInventory();
    setupProductListeners();
}

async function loadInventory() {
    const tableBody = document.getElementById('products-table-body');
    toggleLoader('loading-products', true);

    try {
        productsCache = await getProducts();

        if (!productsCache || productsCache.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" class="text-center">No hay productos.</td></tr>';
        } else {
            tableBody.innerHTML = productsCache.map(p => `
                <tr>
                    <td><img src="${p.imagenURL || 'assets/img/placeholder.png'}" width="50" height="50" style="object-fit:cover; border-radius:4px;"></td>
                    <td>${p.nombre}<br><small class="text-muted">SKU: ${p.sku || 'N/A'}</small></td>
                    <td>${formatPrice(p.precio)}</td>
                    <td>${p.categoria}</td>
                    <td><span class="badge ${p.status === 'active' ? 'success' : 'warning'}">${p.status || 'active'}</span></td>
                    <td>
                        <button class="btn btn-outline small btn-edit" data-id="${p.id}">✏️</button>
                        <button class="btn btn-danger small btn-delete" data-id="${p.id}">🗑️</button>
                    </td>
                </tr>
            `).join('');

            attachRowListeners();
        }
    } catch (e) {
        console.error(e);
        showError('view-products', 'Error al cargar productos');
    } finally {
        toggleLoader('loading-products', false);
    }
}

function attachRowListeners() {
    document.querySelectorAll('.btn-edit').forEach(btn =>
        btn.addEventListener('click', () => openEdit(Number(btn.dataset.id))));

    document.querySelectorAll('.btn-delete').forEach(btn =>
        btn.addEventListener('click', () => handleDelete(Number(btn.dataset.id))));
}

function setupProductListeners() {
    const addBtn = document.getElementById('btn-add-product');
    const closeBtns = document.querySelectorAll('.close-modal, .close-modal-btn');

    if (addBtn) addBtn.onclick = openModal;
    closeBtns.forEach(btn => btn.onclick = closeModal);

    if (form) form.onsubmit = handleSave;
}

function openModal() {
    modal.classList.add('active');
    form.reset();
    isEditMode = false;
    currentProductId = null;
    document.getElementById('modal-title').textContent = "Nuevo Producto";
    document.getElementById('image-preview').innerHTML = '';
}

function closeModal() {
    modal.classList.remove('active');
}

function openEdit(id) {
    const p = productsCache.find(x => x.id === id);
    if (!p) return;

    modal.classList.add('active');
    isEditMode = true;
    currentProductId = id;
    document.getElementById('modal-title').textContent = "Editar Producto";

    // Fill Fields
    document.getElementById('p-name').value = p.nombre;
    document.getElementById('p-price').value = p.precio;
    document.getElementById('p-category').value = p.categoria;
    document.getElementById('p-desc').value = p.descripcion;
    document.getElementById('p-image-url').value = p.imagenURL || '';

    // Extended Fields
    document.getElementById('p-sku').value = p.sku || '';
    document.getElementById('p-stock').value = p.stock || 0;
    document.getElementById('p-discount').value = p.discount || 0;
    document.getElementById('p-status').value = p.status || 'active';

    // Show Image Preview
    if (p.imagenURL) {
        document.getElementById('image-preview').innerHTML = `<img src="${p.imagenURL}" width="100">`;
    }
}

async function handleSave(e) {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.textContent = "Guardando...";
    btn.disabled = true;

    try {
        const productData = {
            nombre: document.getElementById('p-name').value.trim(),
            precio: parseFloat(document.getElementById('p-price').value),
            categoria: document.getElementById('p-category').value,
            descripcion: document.getElementById('p-desc').value.trim(),
            imagenURL: document.getElementById('p-image-url').value.trim(),
            // Extended
            sku: document.getElementById('p-sku').value.trim(),
            stock: parseInt(document.getElementById('p-stock').value) || 0,
            discount: parseInt(document.getElementById('p-discount').value) || 0,
            status: document.getElementById('p-status').value
        };

        if (isEditMode && currentProductId) {
            await saveProduct(productData, currentProductId);
        } else {
            await saveProduct(productData);
        }

        closeModal();
        loadInventory();
        showSuccess('view-products', 'Producto guardado correctamente');

    } catch (err) {
        console.error(err);
        alert("Error al guardar: " + err.message);
    } finally {
        btn.textContent = originalText;
        btn.disabled = false;
    }
}

async function handleDelete(id) {
    if (confirm("¿Eliminar este producto?")) {
        await deleteProduct(id);
        loadInventory();
    }
}
