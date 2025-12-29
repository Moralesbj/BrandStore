import { supabase } from '../supabase-config.js';
import { showSuccess, showError } from '../utils.js';

export async function init() {
    loadSettings();
    document.getElementById('save-settings-btn')?.addEventListener('click', saveSettings);
}

async function loadSettings() {
    try {
        // Fetch 'general' settings
        const { data: generalData } = await supabase.from('app_settings').select('value').eq('key', 'general').single();
        if (generalData?.value) {
            document.getElementById('cfg-store-name').value = generalData.value.store_name || '';
            document.getElementById('cfg-currency').value = generalData.value.currency || 'COP';
            document.getElementById('cfg-tax').value = generalData.value.tax_rate ? (generalData.value.tax_rate * 100) : 19;
        }

        // Fetch 'contact' settings
        const { data: contactData } = await supabase.from('app_settings').select('value').eq('key', 'contact').single();
        if (contactData?.value) {
            document.getElementById('cfg-email').value = contactData.value.email || '';
            document.getElementById('cfg-phone').value = contactData.value.phone || '';
        }

    } catch (e) {
        console.error("Error loading settings:", e);
    }
}

async function saveSettings() {
    const btn = document.getElementById('save-settings-btn');
    btn.disabled = true;
    btn.textContent = "Guardando...";

    try {
        const generalSettings = {
            store_name: document.getElementById('cfg-store-name').value,
            currency: document.getElementById('cfg-currency').value,
            tax_rate: Number(document.getElementById('cfg-tax').value) / 100
        };

        const contactSettings = {
            email: document.getElementById('cfg-email').value,
            phone: document.getElementById('cfg-phone').value
        };

        // Upsert operations
        await supabase.from('app_settings').upsert({ key: 'general', value: generalSettings });
        await supabase.from('app_settings').upsert({ key: 'contact', value: contactSettings });

        showSuccess('view-settings', 'Configuración guardada correctamente.');

    } catch (e) {
        console.error(e);
        showError('view-settings', 'Error al guardar.');
    } finally {
        btn.disabled = false;
        btn.textContent = "Guardar Configuración";
    }
}
