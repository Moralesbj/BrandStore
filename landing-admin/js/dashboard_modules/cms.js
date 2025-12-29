import { supabase } from '../supabase-config.js';
import { showSuccess, showError } from '../utils.js';

export async function init() {
    console.log("Loading CMS...");
    loadCMSContent();

    document.getElementById('save-cms-btn')?.addEventListener('click', saveCMSContent);
}

async function loadCMSContent() {
    // Ejemplo: Cargar textos del Hero
    const { data, error } = await supabase.from('cms_content').select('*').eq('section_key', 'hero').single();

    if (data && data.content) {
        document.getElementById('cms-hero-title').value = data.content.title || '';
        document.getElementById('cms-hero-subtitle').value = data.content.subtitle || '';
        document.getElementById('cms-hero-cta').value = data.content.cta_text || '';
    }
}

async function saveCMSContent() {
    const content = {
        title: document.getElementById('cms-hero-title').value,
        subtitle: document.getElementById('cms-hero-subtitle').value,
        cta_text: document.getElementById('cms-hero-cta').value
    };

    const { error } = await supabase.from('cms_content').upsert({
        section_key: 'hero',
        content: content
    });

    if (error) showError('view-cms', 'Error guardando CMS');
    else showSuccess('view-cms', 'Contenido actualizado correctamente');
}
