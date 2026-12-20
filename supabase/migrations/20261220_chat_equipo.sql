-- 20-dic-2026 · Chat interno del equipo: #general, canales por área o tema y mensajes directos entre
-- miembros del equipo (los de `admins`). Es solo laboral y solo del equipo: un cliente no lo ve ni lo toca.
--
-- Seguridad (no negociable):
--  · Las tres tablas NO tienen privilegios para `anon` ni `authenticated`. Una consulta directa por la API
--    (`/rest/v1/equipo_mensajes`) la rechaza Postgres con 42501 y PostgREST responde 403 (401 sin sesión),
--    sin devolver filas ni conteos.
--  · Todo pasa por funciones `security definer` que exigen `es_admin()` al entrar. Si no, lanzan 42501
--    ('forbidden'), que PostgREST traduce a 403 Forbidden. El mensaje no dice si el canal existe.
--  · Un mensaje directo solo lo ven sus dos miembros (ni el resto del equipo).
--  · Tiempo real: un trigger publica cada mensaje nuevo con `realtime.send` en el canal PRIVADO
--    `equipo:<canal_id>`. La política de `realtime.messages` solo deja suscribirse a quien puede ver ese canal,
--    así que un cliente que intenta unirse recibe «Unauthorized» y no le llega nada. Nadie puede publicar en
--    esos tópicos desde el navegador (no hay política de INSERT): solo el trigger.
--  · No toca `chat_mensajes` (chat con clientes) ni ninguna tabla de clientes.

-- ─── Tablas ────────────────────────────────────────────────────────────────────────────────────────────
create table if not exists public.equipo_canales (
  id uuid primary key default gen_random_uuid(),
  tipo text not null default 'canal' check (tipo in ('canal', 'directo')),
  -- Canal: nombre corto en minúsculas («general», «ventas», «soporte-sites»). Directo: sin nombre.
  nombre text,
  descripcion text check (char_length(descripcion) <= 200),
  -- Directo: los dos correos, en minúscula y ordenados (así cada par tiene un solo canal).
  miembros text[],
  creado_por text,
  creado_en timestamptz not null default now(),
  constraint equipo_canal_forma check (
    (tipo = 'canal' and nombre ~ '^[a-z0-9][a-z0-9-]{0,39}$' and miembros is null)
    or (tipo = 'directo' and nombre is null and cardinality(miembros) = 2 and miembros[1] < miembros[2])
  )
);
create unique index if not exists equipo_canal_nombre on public.equipo_canales (nombre) where tipo = 'canal';
create unique index if not exists equipo_directo_par on public.equipo_canales (miembros) where tipo = 'directo';

create table if not exists public.equipo_mensajes (
  id uuid primary key default gen_random_uuid(),
  canal_id uuid not null references public.equipo_canales(id) on delete cascade,
  autor_email text not null,
  texto text not null check (btrim(texto) <> '' and char_length(texto) <= 4000),
  creado_en timestamptz not null default now()
);
create index if not exists equipo_mensajes_por_canal on public.equipo_mensajes (canal_id, creado_en desc);

-- Hasta cuándo leyó cada persona cada canal (para los no leídos).
create table if not exists public.equipo_lecturas (
  canal_id uuid not null references public.equipo_canales(id) on delete cascade,
  email text not null,
  leido_hasta timestamptz not null default now(),
  primary key (canal_id, email)
);

-- RLS encendido y SIN políticas, y además sin privilegios: la API no entra por ningún lado.
alter table public.equipo_canales enable row level security;
alter table public.equipo_mensajes enable row level security;
alter table public.equipo_lecturas enable row level security;
revoke all on table public.equipo_canales, public.equipo_mensajes, public.equipo_lecturas from public, anon, authenticated;

insert into public.equipo_canales (tipo, nombre, descripcion, creado_por)
values ('canal', 'general', 'Todo el equipo: avisos y coordinación del día a día', 'sistema')
on conflict (nombre) where tipo = 'canal' do nothing;

-- ─── Permisos ──────────────────────────────────────────────────────────────────────────────────────────
-- La puerta de todas las funciones: si no es del equipo, 42501 (→ 403). Devuelve mi correo en minúscula.
create or replace function public.equipo_exigir() returns text
language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(public.es_admin(), false) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return lower(auth.jwt() ->> 'email');
end $$;
revoke execute on function public.equipo_exigir() from public, anon, authenticated;

-- ¿Puedo ver este canal? (del equipo, y si es directo, soy uno de los dos)
create or replace function public.equipo_puede_ver(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.es_admin(), false) and exists (
    select 1 from equipo_canales k
    where k.id = c and (k.tipo = 'canal' or lower(auth.jwt() ->> 'email') = any (k.miembros))
  )
$$;
revoke execute on function public.equipo_puede_ver(uuid) from public, anon, authenticated;

-- Tópicos de Realtime: `equipo:<canal_id>` (mensajes) y `equipo:avisos` (refrescar listas e insignias).
-- Va con CASE dentro de una función para que el cast a uuid nunca se evalúe con otro tópico (p. ej. `chat:…`).
create or replace function public.puede_canal_equipo(topico text) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when topico = 'equipo:avisos' then coalesce(public.es_admin(), false)
    when topico ~ '^equipo:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      then public.equipo_puede_ver(substr(topico, 8)::uuid)
    else false
  end
$$;
revoke execute on function public.puede_canal_equipo(text) from public, anon;
grant execute on function public.puede_canal_equipo(text) to authenticated;

drop policy if exists equipo_canal_lee on realtime.messages;
create policy equipo_canal_lee on realtime.messages for select to authenticated
  using ((select realtime.topic()) like 'equipo:%' and public.puede_canal_equipo((select realtime.topic())));

-- ─── Funciones que usa el portal (todas exigen ser del equipo) ─────────────────────────────────────────
-- Mis canales: los públicos del equipo y mis directos, con el último mensaje y cuántos no he leído.
create or replace function public.equipo_canales_lista()
returns table (id uuid, tipo text, nombre text, descripcion text, con_email text,
               ultimo_texto text, ultimo_autor text, ultimo_en timestamptz, sin_leer integer)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
declare yo text := public.equipo_exigir();
begin
  return query
  select k.id, k.tipo, k.nombre, k.descripcion,
         case when k.tipo = 'directo' then (case when k.miembros[1] = yo then k.miembros[2] else k.miembros[1] end) end,
         u.texto, u.autor_email, u.creado_en,
         (select count(*) from equipo_mensajes m
           where m.canal_id = k.id and m.autor_email <> yo
             and m.creado_en > coalesce(l.leido_hasta, '-infinity'::timestamptz))::int
  from equipo_canales k
  left join equipo_lecturas l on l.canal_id = k.id and l.email = yo
  left join lateral (
    select m.texto, m.autor_email, m.creado_en from equipo_mensajes m
    where m.canal_id = k.id order by m.creado_en desc limit 1
  ) u on true
  where k.tipo = 'canal' or yo = any (k.miembros)
  order by (k.nombre = 'general') desc nulls last, k.tipo, k.nombre, u.creado_en desc nulls last;
end $$;
revoke execute on function public.equipo_canales_lista() from public, anon;
grant execute on function public.equipo_canales_lista() to authenticated;

-- Total de no leídos (insignia del menú).
create or replace function public.equipo_no_leidos() returns integer
language plpgsql stable security definer set search_path = public as $$
declare yo text := public.equipo_exigir();
begin
  return (
    select count(*)::int from equipo_mensajes m
    join equipo_canales k on k.id = m.canal_id
    left join equipo_lecturas l on l.canal_id = k.id and l.email = yo
    where (k.tipo = 'canal' or yo = any (k.miembros))
      and m.autor_email <> yo
      and m.creado_en > coalesce(l.leido_hasta, '-infinity'::timestamptz)
  );
end $$;
revoke execute on function public.equipo_no_leidos() from public, anon;
grant execute on function public.equipo_no_leidos() to authenticated;

-- Historial de un canal (los últimos `limite`, o los anteriores a `antes`).
create or replace function public.equipo_mensajes_de(c uuid, antes timestamptz default null, limite integer default 200)
returns table (id uuid, canal_id uuid, autor_email text, texto text, creado_en timestamptz)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  perform public.equipo_exigir();
  if not public.equipo_puede_ver(c) then raise exception 'forbidden' using errcode = '42501'; end if;
  return query
  select m.id, m.canal_id, m.autor_email, m.texto, m.creado_en from equipo_mensajes m
  where m.canal_id = c and (antes is null or m.creado_en < antes)
  order by m.creado_en desc
  limit least(greatest(coalesce(limite, 200), 1), 500);
end $$;
revoke execute on function public.equipo_mensajes_de(uuid, timestamptz, integer) from public, anon;
grant execute on function public.equipo_mensajes_de(uuid, timestamptz, integer) to authenticated;

-- Enviar. El autor lo pone la base (mi correo), no el navegador. `i` deja al portal poner el id para que el
-- mensaje optimista y el que llega por Realtime se reconozcan como el mismo.
create or replace function public.equipo_enviar(c uuid, t text, i uuid default null)
returns table (id uuid, canal_id uuid, autor_email text, texto text, creado_en timestamptz)
language plpgsql security definer set search_path = public as $$
declare yo text := public.equipo_exigir(); fila public.equipo_mensajes;
begin
  if not public.equipo_puede_ver(c) then raise exception 'forbidden' using errcode = '42501'; end if;
  insert into equipo_mensajes as m (id, canal_id, autor_email, texto)
  values (coalesce(i, gen_random_uuid()), c, yo, btrim(t, E' \t\r\n'))
  returning m.* into fila;
  -- Lo que yo escribo no me cuenta como no leído.
  -- (por nombre de restricción: `canal_id` también es una columna de salida y chocaría como variable)
  insert into equipo_lecturas as l (canal_id, email, leido_hasta) values (c, yo, now())
  on conflict on constraint equipo_lecturas_pkey do update set leido_hasta = greatest(l.leido_hasta, excluded.leido_hasta);
  return query select fila.id, fila.canal_id, fila.autor_email, fila.texto, fila.creado_en;
end $$;
revoke execute on function public.equipo_enviar(uuid, text, uuid) from public, anon;
grant execute on function public.equipo_enviar(uuid, text, uuid) to authenticated;

-- Marcar leído un canal hasta ahora.
create or replace function public.equipo_marcar_leido(c uuid) returns void
language plpgsql security definer set search_path = public as $$
declare yo text := public.equipo_exigir();
begin
  if not public.equipo_puede_ver(c) then raise exception 'forbidden' using errcode = '42501'; end if;
  insert into equipo_lecturas (canal_id, email, leido_hasta) values (c, yo, now())
  on conflict (canal_id, email) do update set leido_hasta = greatest(equipo_lecturas.leido_hasta, excluded.leido_hasta);
end $$;
revoke execute on function public.equipo_marcar_leido(uuid) from public, anon;
grant execute on function public.equipo_marcar_leido(uuid) to authenticated;

-- Crear un canal por área o tema. Devuelve su id; si el nombre ya existe, 23505.
create or replace function public.equipo_crear_canal(n text, d text default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare yo text := public.equipo_exigir(); nuevo uuid;
begin
  insert into equipo_canales (tipo, nombre, descripcion, creado_por)
  values ('canal', lower(btrim(n)), nullif(btrim(coalesce(d, '')), ''), yo)
  returning id into nuevo;
  return nuevo;
exception when unique_violation then
  raise exception 'Ya existe un canal con ese nombre' using errcode = '23505';
end $$;
revoke execute on function public.equipo_crear_canal(text, text) from public, anon;
grant execute on function public.equipo_crear_canal(text, text) to authenticated;

-- Abrir (o crear) el directo con otra persona del equipo. Solo entre miembros de `admins`.
create or replace function public.equipo_abrir_directo(con text) returns uuid
language plpgsql security definer set search_path = public as $$
declare yo text := public.equipo_exigir(); otro text := lower(btrim(con)); par text[]; c uuid;
begin
  if otro = yo or not exists (select 1 from admins a where lower(a.email) = otro) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  par := case when yo < otro then array[yo, otro] else array[otro, yo] end;
  insert into equipo_canales (tipo, miembros, creado_por) values ('directo', par, yo)
  on conflict (miembros) where tipo = 'directo' do nothing;
  select k.id into c from equipo_canales k where k.tipo = 'directo' and k.miembros = par;
  return c;
end $$;
revoke execute on function public.equipo_abrir_directo(text) from public, anon;
grant execute on function public.equipo_abrir_directo(text) to authenticated;

-- ─── Tiempo real (Broadcast desde la base, por canal privado) ─────────────────────────────────────────
create or replace function public.equipo_publicar_mensaje() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform realtime.send(
    jsonb_build_object('id', new.id, 'canal_id', new.canal_id, 'autor_email', new.autor_email,
                       'texto', new.texto, 'creado_en', new.creado_en),
    'mensaje', 'equipo:' || new.canal_id::text, true);
  -- Solo el id del canal: las listas e insignias se vuelven a pedir por las funciones de arriba.
  perform realtime.send(jsonb_build_object('canal_id', new.canal_id), 'aviso', 'equipo:avisos', true);
  return null;
end $$;
revoke execute on function public.equipo_publicar_mensaje() from public, anon, authenticated;
drop trigger if exists equipo_mensaje_publicado on public.equipo_mensajes;
create trigger equipo_mensaje_publicado after insert on public.equipo_mensajes
  for each row execute function public.equipo_publicar_mensaje();

create or replace function public.equipo_publicar_canal() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.tipo = 'canal' then
    perform realtime.send(jsonb_build_object('canal_id', new.id), 'aviso', 'equipo:avisos', true);
  end if;
  return null;
end $$;
revoke execute on function public.equipo_publicar_canal() from public, anon, authenticated;
drop trigger if exists equipo_canal_creado on public.equipo_canales;
create trigger equipo_canal_creado after insert on public.equipo_canales
  for each row execute function public.equipo_publicar_canal();

notify pgrst, 'reload schema';
