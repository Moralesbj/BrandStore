-- EJECUTA ESTO PARA ARREGLAR LA TABLA EXISTENTE

-- Forzar la adición de las columnas que faltan
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS cliente_direccion text;
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS cliente_email text;
ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS metodo_pago text;

-- Recargar caché de esquema (opcional, pero útil)
NOTIFY pgrst, 'reload config';
