-- 25-dic-2026 · Dashboard de clientes, paso 3 de 6: personas ↔ empresas.
--
-- `clientes` es la empresa. `cliente_usuarios` dice qué personas entran, a cuáles empresas y con qué permiso.
--  · Varias personas por empresa y, por ahora, una persona en varias empresas.
--  · `puede_ver_pagos` es de la relación, no de la persona: alguien puede ver los pagos de una empresa y no de otra.
--  · La identidad es `user_id`, no el correo: cambiar el correo de la ficha ya no da ni quita acceso.
--  · Las cuentas las crea solo el equipo (función `crear-acceso`): nadie inserta acá desde el navegador.
--
-- PASAR A UNA SOLA EMPRESA POR PERSONA: ver supabase/opcionales/una_empresa_por_persona.sql. No hay que tocar
-- políticas ni funciones: todas preguntan «¿esta persona es de ESTA empresa?», nunca «¿cuál es su empresa?».

-- 1 ── Estado de acceso de la empresa ──────────────────────────────────────────────────────────────
alter table public.clientes add column if not exists acceso_pausado boolean not null default false;
alter table public.clientes add column if not exists acceso_pausado_en timestamptz;
comment on column public.clientes.acceso_pausado is 'Acceso al portal en pausa por pago pendiente. Igual que `archivado`: corta datos, chat y archivos en la base. Lo cambia solo el equipo.';

-- 2 ── Membresías ──────────────────────────────────────────────────────────────────────────────────
create table if not exists public.cliente_usuarios (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cliente_id uuid not null references public.clientes(id) on delete cascade,
  nombre text check (char_length(nombre) <= 120),
  cargo text check (char_length(cargo) <= 120),
  activo boolean not null default true,
  puede_ver_pagos boolean not null default false,
  creado_por text,
  creado_en timestamptz not null default now(),
  actualizado_por text,
  actualizado_en timestamptz not null default now(),
  constraint cliente_usuarios_una_vez unique (user_id, cliente_id)
);
create index if not exists cliente_usuarios_empresa on public.cliente_usuarios (cliente_id);
alter table public.cliente_usuarios enable row level security;

-- El equipo ve, edita y quita. Nadie inserta desde el navegador, y nunca se puede mover una fila a otra persona
-- o empresa: solo se conceden las columnas editables.
revoke all on public.cliente_usuarios from anon, authenticated;
grant select, delete on public.cliente_usuarios to authenticated;
grant update (nombre, cargo, activo, puede_ver_pagos) on public.cliente_usuarios to authenticated;
drop policy if exists cliente_usuarios_equipo on public.cliente_usuarios;
create policy cliente_usuarios_equipo on public.cliente_usuarios for all to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));

create or replace function public.cliente_usuarios_tocar() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.actualizado_en := now();
  new.actualizado_por := coalesce(auth.jwt() ->> 'email', new.actualizado_por);
  return new;
end $$;
revoke execute on function public.cliente_usuarios_tocar() from public, anon, authenticated;
drop trigger if exists cliente_usuarios_tocar on public.cliente_usuarios;
create trigger cliente_usuarios_tocar before update on public.cliente_usuarios for each row execute function public.cliente_usuarios_tocar();

-- Quien hoy entra con el correo de la ficha conserva su acceso y queda como encargado de pagos (hoy ya los ve).
insert into public.cliente_usuarios (user_id, cliente_id, nombre, puede_ver_pagos, creado_por)
select u.id, c.id, c.nombre, true, 'migracion'
from public.clientes c join auth.users u on lower(u.email) = lower(c.email)
where not exists (select 1 from public.admins a where lower(a.email) = lower(u.email))
on conflict (user_id, cliente_id) do nothing;

-- 3 ── Las tres preguntas que usan todas las políticas ─────────────────────────────────────────────
-- ¿Esta sesión es de una persona activa de la empresa `c`, con 2FA, y la empresa tiene su acceso vigente?
-- Conserva el nombre de siempre: el chat, los adjuntos, Realtime y las cancelaciones quedan cubiertos solos.
create or replace function public.es_cliente(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2' and exists (
    select 1 from cliente_usuarios m join clientes e on e.id = m.cliente_id
    where m.cliente_id = c and m.user_id = (select auth.uid()) and m.activo
      and e.archivado is not true and not e.acceso_pausado
  )
$$;

create or replace function public.cliente_ve_pagos(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2' and exists (
    select 1 from cliente_usuarios m join clientes e on e.id = m.cliente_id
    where m.cliente_id = c and m.user_id = (select auth.uid()) and m.activo and m.puede_ver_pagos
      and e.archivado is not true and not e.acceso_pausado
  )
$$;

-- El rol se puede preguntar antes del 2FA: decide qué aplicación cargar y no entrega ningún dato.
create or replace function public.mi_rol() returns text
language sql stable security definer set search_path = public as $$
  select case
    when auth.uid() is null then 'ninguno'
    when exists (select 1 from admins where email = (auth.jwt() ->> 'email')) then 'equipo'
    when exists (select 1 from cliente_usuarios where user_id = auth.uid() and activo) then 'cliente'
    else 'ninguno' end
$$;

-- Empresas de esta persona. De una empresa en pausa solo se entrega el nombre y que está en pausa.
create or replace function public.mis_empresas()
returns table (id uuid, negocio text, estado text, puede_ver_pagos boolean)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not public.sesion_aal2() then raise exception 'Confirma tu código de 2 pasos.' using errcode = '42501'; end if;
  return query
  select e.id, coalesce(e.negocio, e.nombre, 'Tu empresa'),
         case when e.archivado is true or e.acceso_pausado then 'pausada' else 'activa' end,
         m.puede_ver_pagos and e.archivado is not true and not e.acceso_pausado
  from cliente_usuarios m join clientes e on e.id = m.cliente_id
  where m.user_id = auth.uid() and m.activo
  order by 3, 2;
end $$;

-- Para el equipo: las personas de una empresa, con el correo y el 2FA (viven en `auth`, que no se expone).
create or replace function public.cliente_personas(p_cliente uuid)
returns table (id uuid, user_id uuid, email text, nombre text, cargo text, activo boolean, puede_ver_pagos boolean, tiene_2fa boolean, ultimo_ingreso timestamptz, creado_en timestamptz)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not public.es_admin() then raise exception 'solo el equipo' using errcode = '42501'; end if;
  return query
  select m.id, m.user_id, u.email::text, m.nombre, m.cargo, m.activo, m.puede_ver_pagos,
         exists (select 1 from auth.mfa_factors f where f.user_id = u.id and f.status::text = 'verified'),
         u.last_sign_in_at, m.creado_en
  from cliente_usuarios m join auth.users u on u.id = m.user_id
  where m.cliente_id = p_cliente order by m.creado_en;
end $$;

-- 4 ── Lo que ya existía, ahora por membresía ──────────────────────────────────────────────────────
-- El portal publicado sigue leyendo estas tres tablas directo. Mientras tanto quedan solo para el encargado de
-- pagos de una empresa vigente y con 2FA; el paso 6 las cierra del todo cuando la web nueva esté publicada.
drop policy if exists cliente_ve_lo_suyo on public.clientes;
create policy cliente_ve_lo_suyo on public.clientes for select to authenticated using (public.cliente_ve_pagos(id));
drop policy if exists cliente_edita_lo_suyo on public.clientes;
create policy cliente_edita_lo_suyo on public.clientes for update to authenticated using (public.cliente_ve_pagos(id)) with check (public.cliente_ve_pagos(id));
drop policy if exists cliente_ve_sus_cobros on public.cobros;
create policy cliente_ve_sus_cobros on public.cobros for select to authenticated using (public.cliente_ve_pagos(cliente_id));
drop policy if exists cliente_ve_sus_pagos on public.pagos;
create policy cliente_ve_sus_pagos on public.pagos for select to authenticated using (public.cliente_ve_pagos(cliente_id));
drop policy if exists cancelaciones_cliente_ve on public.cancelaciones;
create policy cancelaciones_cliente_ve on public.cancelaciones for select to authenticated using (public.cliente_ve_pagos(cliente_id));

create or replace function public.cliente_ve_curso(curso text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2' and exists (
    select 1 from cursos c
    join cliente_usuarios m on m.user_id = (select auth.uid()) and m.activo
    join clientes e on e.id = m.cliente_id and e.archivado is not true and not e.acceso_pausado
    where c.id::text = curso and c.para_clientes and c.publicado
      and (cardinality(c.lineas) = 0 or e.linea = any (c.lineas))
  )
$$;

-- Quién puede pedir un código por correo: solo cuentas que el equipo ya creó. Antes bastaba que el correo
-- estuviera en una ficha, y eso creaba la cuenta sola.
create or replace function public.correo_autorizado(p_email text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where lower(email) = lower(p_email))
      or exists (select 1 from cliente_usuarios m join auth.users u on u.id = m.user_id where lower(u.email) = lower(p_email) and m.activo)
      or exists (select 1 from suscriptores where lower(email) = lower(p_email) and estado = 'activa')
$$;

-- 5 ── Permisos ────────────────────────────────────────────────────────────────────────────────────
-- `anon` se nombra siempre: los permisos por defecto de Supabase se lo dan a cada función nueva.
do $$
declare f text;
begin
  foreach f in array array['es_cliente(uuid)', 'cliente_ve_pagos(uuid)', 'mi_rol()', 'mis_empresas()', 'cliente_personas(uuid)', 'cliente_ve_curso(text)'] loop
    execute 'revoke execute on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated, service_role';
  end loop;
end $$;
revoke execute on function public.correo_autorizado(text) from public, anon, authenticated;
grant execute on function public.correo_autorizado(text) to service_role;

notify pgrst, 'reload schema';
