import { supabase } from './supabase-config.js';

document.addEventListener('DOMContentLoaded', () => {
    loadHeroContent();
});

async function loadHeroContent() {
    try {
        const { data, error } = await supabase
            .from('cms_content')
            .select('content')
            .eq('section_key', 'hero')
            .single();

        if (error) {
            console.warn("CMS: No se pudo cargar contenido Hero (usando default).", error.message);
            return;
        }

        if (data && data.content) {
            const { title, subtitle, cta_text } = data.content;

            const titleEl = document.getElementById('hero-title');
            const subEl = document.getElementById('hero-subtitle');
            const ctaEl = document.getElementById('hero-cta');

            // Apply modifications safely
            if (titleEl && title) titleEl.innerHTML = title.replace(/\n/g, '<br>');
            if (subEl && subtitle) subEl.textContent = subtitle;
            if (ctaEl && cta_text) ctaEl.textContent = cta_text;
        }
    } catch (err) {
        console.error("CMS Error:", err);
    }
}
