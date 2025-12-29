import { supabase } from './supabase-config.js';

/**
 * Obtener todos los productos
 */
export async function getProducts() {
    const { data, error } = await supabase
        .from('productos')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) throw error;
    // Mapeo simple por compatibilidad si es necesario, pero Supabase devuelve array limpio
    return data;
}

/**
 * Guardar producto (Insertar o Actualizar)
 */
export async function saveProduct(productData, id = null) {
    // Limpiamos datos extra que no estén en la tabla si es necesario
    // Pero Supabase es flexible. Asegúrate que los nombres de columna coincidan con el SQL.
    const payload = {
        nombre: productData.nombre,
        precio: productData.precio,
        categoria: productData.categoria,
        descripcion: productData.descripcion,
        imagenURL: productData.imagenURL,
        // Extended Fields
        sku: productData.sku,
        stock: productData.stock,
        discount: productData.discount,
        status: productData.status
    };

    if (id) {
        // UPDATE
        const { error } = await supabase
            .from('productos')
            .update(payload)
            .eq('id', id);

        if (error) throw error;
    } else {
        // INSERT
        const { error } = await supabase
            .from('productos')
            .insert([payload]);

        if (error) throw error;
    }
}

/**
 * Eliminar producto
 */
export async function deleteProduct(id) {
    const { error } = await supabase
        .from('productos')
        .delete()
        .eq('id', id);

    if (error) throw error;
}
