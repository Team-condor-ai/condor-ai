-- 25-dic-2026 · Dashboard de clientes, paso 2 de 6: el 2FA se exige también en la base.
-- Compatible con el portal publicado: pide el código de 6 dígitos sin mirar el rol y, al confirmarlo, vuelve a
-- preguntar por él. Quien no ha pasado el 2FA deja de ver datos, que es lo que se busca.
-- ANTES DE APLICAR: todas las personas del equipo deben tener su 2FA activo (si no, lo activan al entrar).

-- ¿Esta sesión pasó el código de 6 dígitos?
create or replace function public.sesion_aal2() returns boolean
language sql stable set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
$$;
revoke execute on function public.sesion_aal2() from public, anon;
grant execute on function public.sesion_aal2() to authenticated, service_role;

-- Un solo cambio que alcanza a todas las políticas del equipo, la Bóveda, el chat interno y Storage.
create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
     and exists (select 1 from public.admins where email = (auth.jwt() ->> 'email'))
$$;

-- Tablas donde cada persona ve «lo suyo» sin pasar por es_admin(): también piden 2FA. Es una política
-- restrictiva: no da acceso a nadie, solo se suma a las que ya existen.
do $$
declare t text;
begin
  foreach t in array array['admin_profiles', 'curso_avance', 'curso_progreso', 'suscriptores'] loop
    execute format('drop policy if exists exige_2fa on public.%I', t);
    execute format('create policy exige_2fa on public.%I as restrictive for all to authenticated using ((select public.sesion_aal2())) with check ((select public.sesion_aal2()))', t);
  end loop;
end $$;

notify pgrst, 'reload schema';
