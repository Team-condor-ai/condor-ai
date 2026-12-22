-- 25-dic-2026 · Dashboard de clientes, paso 6 de 6: el cliente deja de leer las tablas.
--
-- APLICAR SOLO CUANDO LA WEB NUEVA YA ESTÉ PUBLICADA. El portal anterior lee `clientes`, `cobros` y `pagos` directo:
-- si se aplica antes, los clientes ven su portal vacío. No dejarlo pendiente: es el paso que termina de separar.

drop policy if exists cliente_ve_lo_suyo on public.clientes;
drop policy if exists cliente_edita_lo_suyo on public.clientes;
drop policy if exists cliente_ve_sus_cobros on public.cobros;
drop policy if exists cliente_ve_sus_pagos on public.pagos;
drop policy if exists cancelaciones_cliente_ve on public.cancelaciones;
drop policy if exists terminos_cliente_ve on public.terminos_aceptaciones;

-- El canal de tiempo real queda solo por conversación.
create or replace function public.puede_canal_chat(topico text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare v_cliente uuid;
begin
  if topico !~ '^chat:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then return false; end if;
  if public.es_admin() then return true; end if;
  select cliente_id into v_cliente from chat_conversaciones where id = substr(topico, 6)::uuid;
  return v_cliente is not null and public.es_cliente(v_cliente);
end $$;

-- La reemplazó chat_marcar_leida(conversación).
drop function if exists public.chat_marcar_leido(uuid);

notify pgrst, 'reload schema';
