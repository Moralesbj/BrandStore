import { formatPrice } from './utils.js';

let cart = JSON.parse(localStorage.getItem('cart')) || [];

// --- API PÚBLICA ---

export function addToCart(product) {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    saveCart();
    updateCartUI();
    openCart(); // Opcional: abrir carrito al agregar
}

export function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartUI();
}

export function updateQty(id, change) {
    const item = cart.find(item => item.id === id);
    if (!item) return;

    item.qty += change;
    if (item.qty <= 0) {
        removeFromCart(id);
    } else {
        saveCart();
        updateCartUI();
    }
}

export function clearCart() {
    cart = [];
    saveCart();
    updateCartUI();
}

export function getCartTotal() {
    return cart.reduce((sum, item) => sum + (item.precio * item.qty), 0);
}

export function getCartItems() {
    return cart;
}

// --- UI HELPERS ---

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

export function updateCartUI() {
    const cartCount = document.getElementById('cart-count');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalEl = document.getElementById('cart-total');

    if (cartCount) cartCount.textContent = cart.reduce((acc, item) => acc + item.qty, 0);

    if (cartItemsContainer && cartTotalEl) {
        cartTotalEl.textContent = formatPrice(getCartTotal());

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart">Tu carrito está vacío.</p>';
            return;
        }

        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.imagenURL || 'assets/img/placeholder.png'}" alt="${item.nombre}">
                <div class="cart-item-info">
                    <h4>${item.nombre}</h4>
                    <p>${formatPrice(item.precio)}</p>
                    <div class="qty-controls">
                        <button class="btn-qty minus" data-id="${item.id}">-</button>
                        <span>${item.qty}</span>
                        <button class="btn-qty plus" data-id="${item.id}">+</button>
                    </div>
                </div>
                <button class="btn-remove delete-item" data-id="${item.id}">&times;</button>
            </div>
        `).join('');

        // Attach listeners
        cartItemsContainer.querySelectorAll('.minus').forEach(b =>
            b.addEventListener('click', () => updateQty(Number(b.dataset.id), -1)));

        cartItemsContainer.querySelectorAll('.plus').forEach(b =>
            b.addEventListener('click', () => updateQty(Number(b.dataset.id), 1)));

        cartItemsContainer.querySelectorAll('.delete-item').forEach(b =>
            b.addEventListener('click', () => removeFromCart(Number(b.dataset.id))));
    }
}

// --- SIDEBAR CONTROL ---
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');

export function openCart() {
    cartSidebar.classList.add('active');
    cartOverlay.classList.add('active');
}

export function closeCart() {
    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
}

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    updateCartUI();

    // Global Listeners if elements exist
    document.getElementById('close-cart')?.addEventListener('click', closeCart);
    document.getElementById('cart-overlay')?.addEventListener('click', closeCart);
    document.getElementById('open-cart-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        openCart();
    });
});
