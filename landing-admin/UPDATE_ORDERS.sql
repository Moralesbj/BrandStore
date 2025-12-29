-- EJECUTA ESTO EN SUPABASE SQL EDITOR SI YA CREASTE LA TABLA ANTES

alter table pedidos 
add column if not exists cliente_direccion text,
add column if not exists cliente_email text,
add column if not exists metodo_pago text;
