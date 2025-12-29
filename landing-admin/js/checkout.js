import { supabase } from './supabase-config.js';
import { getCartItems, getCartTotal, clearCart, closeCart } from './carrito.js';
import { formatPrice } from './utils.js';

// Elements
const checkoutModal = document.getElementById('checkout-modal');
const checkoutForm = document.getElementById('checkout-form');
const checkoutTotalDisplay = document.getElementById('checkout-total-display');
const btnCheckoutNav = document.getElementById('btn-checkout'); // Button in Cart Sidebar
const closeCheckoutBtn = document.querySelector('.checkout-close');

// 1. Open Checkout Modal
if (btnCheckoutNav) {
    btnCheckoutNav.addEventListener('click', () => {
        const cart = getCartItems();
        if (cart.length === 0) return alert("Tu carrito está vacío.");

        // Show Modal
        checkoutModal.classList.add('active');
        checkoutTotalDisplay.textContent = formatPrice(getCartTotal());
        closeCart(); // Close sidebar to focus on modal
    });
}

// 2. Close Modal Logic
if (closeCheckoutBtn) closeCheckoutBtn.addEventListener('click', () => checkoutModal.classList.remove('active'));
window.addEventListener('click', (e) => {
    if (e.target === checkoutModal) checkoutModal.classList.remove('active');
});

// 3. Handle Form Submission
if (checkoutForm) {
    checkoutForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const btnSubmit = checkoutForm.querySelector('button[type="submit"]');
        const originalText = btnSubmit.textContent;
        btnSubmit.textContent = 'Procesando Pedido...';
        btnSubmit.disabled = true;

        try {
            // Collect Data
            const formData = {
                nombre: document.getElementById('cx-name').value.trim(),
                telefono: document.getElementById('cx-phone').value.trim(),
                direccion: document.getElementById('cx-address').value.trim(),
                email: document.getElementById('cx-email').value.trim(),
                metodo_pago: document.querySelector('input[name="payment"]:checked').value
            };

            const cart = getCartItems();
            const total = getCartTotal();

            // Prepare for Supabase
            // Note: We need to ensure the DB has these columns or store in a JSON field
            const orderPayload = {
                cliente_nombre: formData.nombre,
                cliente_telefono: formData.telefono,
                // We'll store address/email/payment in the 'items' JSON or new columns.
                // For simplicity/compatibility with previous schema, let's put extra details in a meta object inside items or a separate JSON if you prefer.
                // But best practice is to have columns. I'll assume we rely on the schema update I'll request.
                cliente_direccion: formData.direccion,
                cliente_email: formData.email,
                metodo_pago: formData.metodo_pago,
                total: total,
                items: cart,
                estado: 'pendiente'
            };

            console.log("Enviando pedido:", orderPayload);

            const { error } = await supabase.from('pedidos').insert([orderPayload]);

            if (error) throw error;

            // Success
            checkoutModal.classList.remove('active');
            checkoutForm.reset();
            clearCart();

            // Show nicer success message or redirect
            alert(`¡Gracias ${formData.nombre}!\nTu pedido ha sido recibido.\nTe contactaremos pronto.`);

        } catch (err) {
            console.error("Error Checkout:", err);
            alert("Hubo un error al procesar el pedido: " + (err.message || "Error desconocido"));
        } finally {
            btnSubmit.textContent = originalText;
            btnSubmit.disabled = false;
        }
    });
}
