// utils.js

/**
 * Formatea un número como moneda (COP/USD)
 */
export function formatPrice(amount) {
    if (amount === undefined || amount === null || isNaN(amount)) {
        return '$0.00';
    }
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP', // Ajustado a COP según preferencia vista
        minimumFractionDigits: 0
    }).format(amount);
}

/**
 * Mostrar mensaje de éxito
 */
export function showSuccess(elementId, message) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.textContent = message;
    el.className = 'success-message';
    el.style.display = 'block';
    el.style.color = 'green';
    setTimeout(() => {
        el.style.display = 'none';
    }, 3000);
}

/**
 * Mostrar mensaje de error
 */
export function showError(elementId, message) {
    const el = document.getElementById(elementId);
    if (!el) return;

    // Mapeo de errores comunes
    let cleanMessage = message;
    if (message.includes('auth/invalid-email')) cleanMessage = 'Correo inválido.';
    if (message.includes('auth/invalid-credential')) cleanMessage = 'Credenciales incorrectas.';
    if (message.includes('permission-denied')) cleanMessage = 'No tienes permisos (Revisa reglas de Firebase).';

    el.textContent = cleanMessage;
    el.className = 'error-message';
    el.style.display = 'block';
    el.style.color = 'red';
    setTimeout(() => {
        el.style.display = 'none';
    }, 5000);
}

/**
 * Toggle loader visibility
 */
export function toggleLoader(elementId, show) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.style.display = show ? 'block' : 'none';
}
