import { supabase } from './supabase-config.js';

/**
 * Iniciar sesión con Supabase
 */
export async function loginUser(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
    });

    if (error) throw error;
    return data.user;
}

/**
 * Cerrar sesión
 */
export async function logoutUser() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
}

/**
 * Monitor de estado (mantiene la misma firma que antes)
 */
export function monitorAuthState(callback) {
    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
        callback(session?.user ?? null);
    });

    // Listen for changes
    supabase.auth.onAuthStateChange((_event, session) => {
        callback(session?.user ?? null);
    });
}
