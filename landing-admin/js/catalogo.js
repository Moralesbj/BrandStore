// catalogo.js
import { getProducts } from './productos.js';
import { formatPrice } from './utils.js';

const grid = document.getElementById('catalog-grid');
const filterList = document.getElementById('category-filters');

let allProducts = []; // Store locally to filter without refetching

document.addEventListener('DOMContentLoaded', async () => {
    if (!grid) return;

    grid.innerHTML = '<div class="loader">Cargando productos...</div>';

    try {
        allProducts = await getProducts();
        renderFilters(allProducts);
        renderCatalog(allProducts);
    } catch (error) {
        console.error(error);
        grid.innerHTML = '<p>Lo sentimos, hubo un error cargando el catálogo.</p>';
    }
});

function renderFilters(products) {
    if (!filterList) return;

    // Get unique categories
    const categories = ['Todas', ...new Set(products.map(p => p.categoria).filter(Boolean))];

    filterList.innerHTML = categories.map(cat => {
        const value = cat === 'Todas' ? 'all' : cat;
        return `<li><button class="filter-btn ${value === 'all' ? 'active' : ''}" data-category="${value}">${cat}</button></li>`;
    }).join('');

    // Add click events
    filterList.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active class from all
            filterList.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            // Add to clicked
            e.target.classList.add('active');

            const category = e.target.dataset.category;
            filterProducts(category);
        });
    });
}

function filterProducts(category) {
    if (category === 'all') {
        renderCatalog(allProducts);
    } else {
        const filtered = allProducts.filter(p => p.categoria === category);
        renderCatalog(filtered);
    }
}

import { addToCart } from './carrito.js';

function renderCatalog(products) {
    if (!products || products.length === 0) {
        grid.innerHTML = '<p>No hay productos en esta categoría.</p>';
        return;
    }

    grid.innerHTML = products.map(p => `
        <div class="product-card">
            <div class="product-image">
                <img src="${p.imagenURL || 'assets/img/placeholder.png'}" alt="${p.nombre}" loading="lazy">
            </div>
            <div class="product-info">
                <span class="product-category">${p.categoria}</span>
                <h3 class="product-title">${p.nombre}</h3>
                <p class="product-price">${formatPrice(p.precio)}</p>
                <div style="display:flex; gap:10px; margin-top:10px;">
                    <button class="btn btn-outline small view-detail" data-id="${p.id}" style="flex:1;">Ver</button>
                    <button class="btn btn-primary add-cart" data-id="${p.id}" style="flex:1;">Agregar</button>
                </div>
            </div>
        </div>
    `).join('');

    // Attach Listeners
    document.querySelectorAll('.view-detail').forEach(btn =>
        btn.addEventListener('click', () => openProductDetail(Number(btn.dataset.id))));

    document.querySelectorAll('.add-cart').forEach(btn =>
        btn.addEventListener('click', () => {
            const product = allProducts.find(p => p.id === Number(btn.dataset.id));
            if (product) addToCart(product);
        }));
}

// --- DETAIL MODAL LOGIC ---
const detailModal = document.getElementById('detail-modal');
const detailClose = document.querySelector('.detail-close');
const detailAddBtn = document.getElementById('detail-add-btn');

if (detailClose) detailClose.addEventListener('click', () => detailModal.classList.remove('active'));

// Close on outside click
window.addEventListener('click', (e) => {
    if (e.target === detailModal) detailModal.classList.remove('active');
});

function openProductDetail(id) {
    const product = allProducts.find(p => p.id === id);
    if (!product) return;

    // Fill Modal
    document.getElementById('detail-img').src = product.imagenURL || 'assets/img/placeholder.png';
    document.getElementById('detail-category').textContent = product.categoria;
    document.getElementById('detail-title').textContent = product.nombre;
    document.getElementById('detail-price').textContent = formatPrice(product.precio);
    document.getElementById('detail-desc').textContent = product.descripcion || "Sin descripción disponible.";

    // Configure Add Button
    detailAddBtn.onclick = () => {
        addToCart(product);
        detailModal.classList.remove('active');
    };

    detailModal.classList.add('active');
}
