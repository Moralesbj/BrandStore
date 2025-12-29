import { monitorAuthState, logoutUser } from './auth.js';
import * as ProductsModule from './dashboard_modules/products.js';
import * as OrdersModule from './dashboard_modules/orders.js';
import * as StatsModule from './dashboard_modules/stats.js';
import * as CMSModule from './dashboard_modules/cms.js';
import * as CustomersModule from './dashboard_modules/customers.js';
import * as SettingsModule from './dashboard_modules/settings.js';

// Global State
let currentUser = null;

// Init
document.addEventListener('DOMContentLoaded', () => {
    // 1. Auth Guard & Init
    monitorAuthState((user) => {
        if (!user) {
            window.location.href = 'login.html';
        } else {
            currentUser = user;
            const emailEl = document.getElementById('admin-email');
            if (emailEl) emailEl.textContent = user.email;
            initModules();
        }
    });

    // 2. Logout Handler
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            await logoutUser();
            window.location.href = 'login.html';
        });
    }
});

function initModules() {
    // 3. Navigation
    setupNavigation();

    // 4. Load Default View
    StatsModule.loadOverallStats();
}

function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const views = document.querySelectorAll('.view-section');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();

            // UI Toggle
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Hide all views
            views.forEach(v => v.style.display = 'none');

            // Show target view
            const viewId = link.dataset.view; // e.g., 'products', 'orders', 'cms'
            const targetView = document.getElementById(`view-${viewId}`);

            if (targetView) {
                targetView.style.display = 'block';
                // Load Data on Demand
                loadViewData(viewId);
            } else {
                console.error(`View not found: view-${viewId}`);
            }
        });
    });
}

function loadViewData(view) {
    console.log("Loading view:", view);
    switch (view) {
        case 'overview': StatsModule.loadOverallStats(); break;
        case 'products': ProductsModule.init(); break;
        case 'orders': OrdersModule.init(); break;
        case 'cms': CMSModule.init(); break;
        case 'customers': CustomersModule.init(); break;
        case 'settings': SettingsModule.init(); break;
    }
}
