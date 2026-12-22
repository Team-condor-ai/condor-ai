-- 25-dic-2026 · Dashboard de clientes, paso 1 de 6: permisos de base.
-- Se puede aplicar sola: no cambia nada de lo que hoy hace el portal publicado.
--
-- Por qué: con más personas por empresa entrando al portal, «tener sesión» (rol `authenticated`) ya no puede
-- bastar para leer o escribir nada interno. También se vuelve a fijar quién ejecuta cada función, venga la base
-- como venga: una restauración puede reponer los permisos por defecto de Supabase.

-- 1 ── Comisiones, ventas por cliente y tipo de cambio: solo el equipo ─────────────────────────────
drop policy if exists ingresos_clientes_staff on public.ingresos_clientes;
create policy ingresos_clientes_staff on public.ingresos_clientes for select to authenticated using ((select public.es_admin()));
drop policy if exists comision_tramos_staff on public.comision_tramos;
create policy comision_tramos_staff on public.comision_tramos for select to authenticated using ((select public.es_admin()));
drop policy if exists ver_tipos_cambio on public.tipos_cambio;
create policy ver_tipos_cambio on public.tipos_cambio for select to authenticated using ((select public.es_admin()));

-- 2 ── Reuniones y perfiles: crear una reunión manda correos y WhatsApp, así que es del equipo ─────
drop policy if exists crear_reunion on public.reuniones;
create policy crear_reunion on public.reuniones for insert to authenticated
  with check ((select public.es_admin()) and creado_por = (select auth.uid()));
drop policy if exists borrar_reunion on public.reuniones;
create policy borrar_reunion on public.reuniones for delete to authenticated
  using ((select public.es_admin()) and creado_por = (select auth.uid()));
drop policy if exists insertar_participantes on public.reuniones_admins;
create policy insertar_participantes on public.reuniones_admins for insert to authenticated
  with check ((select public.es_admin()) and public.es_creador(reunion_id));
drop policy if exists admins_upsert_perfil on public.admin_profiles;
create policy admins_upsert_perfil on public.admin_profiles for insert to authenticated
  with check ((select public.es_admin()) and id = (select auth.uid()));
drop policy if exists admins_update_perfil on public.admin_profiles;
create policy admins_update_perfil on public.admin_profiles for update to authenticated
  using ((select public.es_admin()) and id = (select auth.uid()))
  with check ((select public.es_admin()) and id = (select auth.uid()));

-- 3 ── Solicitudes: las reemplazó el chat; el cliente ya no lee ni escribe esa tabla ───────────────
drop policy if exists solicitudes_cliente_crea on public.solicitudes;
drop policy if exists solicitudes_cliente_ve on public.solicitudes;

-- 4 ── La ficha: el cliente solo puede cambiar su teléfono ─────────────────────────────────────────
-- Antes era una lista de columnas a revertir, y cada columna nueva quedaba editable si alguien olvidaba
-- agregarla. Ahora es al revés: se conserva la fila completa y solo pasa el teléfono.
-- Solo rige para sesiones de navegador. Antes también revertía a los servicios (service_role): el webhook de
-- Mercado Pago marcaba «pagado» en la ficha y este trigger lo deshacía sin avisar.
create or replace function public.clientes_cliente_solo_sus_campos()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare v_telefono text := new.telefono;
begin
  if coalesce(auth.role(), '') not in ('authenticated', 'anon') or public.es_admin() then
    return new;
  end if;
  new := old;
  new.telefono := v_telefono;
  return new;
end;
$$;

-- 5 ── Funciones: nada queda ejecutable sin sesión salvo lo que de verdad es público ───────────────
do $$
declare
  f record;
  -- Públicas a propósito: la página de una cotización (su enlace es la llave), es_admin (la usan políticas que
  -- se evalúan también sin sesión) y blue_admitidos (integración externa, pide su propia clave).
  publicas constant text[] := array['es_admin', 'cotizacion_ver', 'cotizacion_responder', 'blue_admitidos'];
  -- Las usan solo los servicios, los triggers u otras funciones: ni siquiera el equipo las llama del navegador.
  internas constant text[] := array[
    'encolar_mensaje', 'correo_autorizado', 'correo_tecnobox_vigilar', 'avisar_vigilancia', 'sync_sheets',
    'contabilizar_comision_cliente', 'contabilizar_gasto_meta', 'contabilizar_gastos_fijos_automaticos',
    'contabilizar_pago', 'contabilizar_cobro', 'contabilizar_reembolso', 'trg_contabilizar_pago', 'trg_contabilizar_cobro',
    'leads_antes_de_guardar', 'leads_despues_de_guardar', 'trg_lead_optout', 'trg_lead_seguimiento',
    'trg_reunion_reprogramar', 'trg_reunion_seguimiento', 'clientes_cliente_solo_sus_campos'];
begin
  for f in
    select p.oid::regprocedure as firma, p.proname::text as nombre
    from pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'
      and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e') -- no toca extensiones
  loop
    if f.nombre = any (internas) then
      execute format('revoke execute on function %s from public, anon, authenticated', f.firma);
      execute format('grant execute on function %s to service_role', f.firma);
    elsif not (f.nombre = any (publicas)) then
      -- Se quita `public` y `anon`; quien ya la tenía con sesión la conserva.
      if has_function_privilege('authenticated', f.firma, 'execute') then
        execute format('grant execute on function %s to authenticated', f.firma);
      end if;
      execute format('grant execute on function %s to service_role', f.firma);
      execute format('revoke execute on function %s from public, anon', f.firma);
    end if;
  end loop;
end $$;

notify pgrst, 'reload schema';
