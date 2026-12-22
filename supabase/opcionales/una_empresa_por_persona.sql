-- OPCIONAL Y REVERSIBLE · Pasar de «una persona, varias empresas» a «una persona, una empresa».
-- No está en `migrations/` a propósito: se aplica solo si se decide quitar el soporte multiempresa.
--
-- 1. Ver a quién afecta. Tiene que devolver cero filas; si no, quitar la membresía que sobra desde la ficha.
select user_id, count(*) as empresas from public.cliente_usuarios group by user_id having count(*) > 1;

-- 2. Aplicar. Si alguien todavía tiene dos empresas, falla y no cambia nada.
alter table public.cliente_usuarios add constraint cliente_usuarios_una_empresa unique (user_id);

-- 3. En la web: `VARIAS_EMPRESAS = false` en apps/web-v2/src/portal/cliente/configuracion.ts (oculta el selector).
--
-- No cambia nada más: las políticas y funciones preguntan por ESTA empresa, y la llave (user_id, cliente_id) sigue.
--
-- PARA VOLVER ATRÁS:
--   alter table public.cliente_usuarios drop constraint cliente_usuarios_una_empresa;
--   y `VARIAS_EMPRESAS = true`.
