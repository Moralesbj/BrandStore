import { loginUser, monitorAuthState } from './auth.js';
import { showError } from './utils.js';

const form = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const btnSubmit = form.querySelector('button');

// Redirect if already logged in
monitorAuthState((user) => {
    if (user) {
        window.location.replace('dashboard.html');
    }
});

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // UI Loading state
    const originalText = btnSubmit.textContent;
    btnSubmit.textContent = 'Ingresando...';
    btnSubmit.disabled = true;

    const email = emailInput.value;
    const password = passwordInput.value;

    try {
        await loginUser(email, password);
        // Auth state monitor will handle redirect
    } catch (error) {
        console.error(error);
        showError('login-error', 'Error: ' + error.code);
        btnSubmit.textContent = originalText;
        btnSubmit.disabled = false;
    }
});
