-- 23-dic-2026 · Chat del equipo: canales privados por tarea, canales manuales privados, documento vivo y
-- registro curado en el cerebro. Incremental sobre `20261221_equipo_chat_extras.sql` y `20261222b_cerebro_origen.sql`.
--
-- Se puede correr más de una vez. No borra datos. Los canales que ya existen quedan visibles para todo el equipo,
-- y la web publicada hoy sigue funcionando con esta base (las funciones conservan sus parámetros y sus columnas).
--
-- Seguridad:
--  · Todas las tablas nuevas siguen el modelo del chat: RLS encendido, SIN políticas y SIN privilegios para `anon`
--    ni `authenticated`. Todo entra por funciones `security definer` con `search_path = ''` que exigen ser del
--    equipo (`es_admin()`) y, en un canal privado, tener membresía activa. Cualquier otro recibe 42501 (→ 403).
--  · Una tarea puede apuntar a un cliente, pero los miembros salen SOLO de `admins`: un cliente nunca entra.
--  · Realtime no vuelve a mirar los permisos de quien ya está suscrito. Por eso cada canal privado publica en un
--    tópico con una clave (`tema`) que cambia cada vez que alguien sale: lo que se escriba después ya no le llega.
--  · Los avisos de canales privados no llevan ni el id del canal.
--  · Las fotos se borran por la API de Storage (por SQL quedarían huérfanas): la base anota cuáles sobran y solo
--    deja borrarlas a quien las mandó a borrar.

begin;

-- ─── 1. Columnas y tablas ──────────────────────────────────────────────────────────────────────────────
alter table public.equipo_canales
  add column if not exists visibilidad    text not null default 'equipo',
  -- Nombre visible de un canal de tarea (el título tal cual). `nombre` queda como versión corta, sin tildes.
  add column if not exists titulo         text,
  add column if not exists tarea_id       uuid,
  add column if not exists es_automatico  boolean not null default false,
  add column if not exists es_base        boolean not null default false,
  add column if not exists archivado_en   timestamptz,
  add column if not exists archivo_motivo text,
  add column if not exists tema           uuid not null default gen_random_uuid();

alter table public.equipo_canales drop constraint if exists equipo_canal_visibilidad;
alter table public.equipo_canales add constraint equipo_canal_visibilidad check (
  visibilidad in ('equipo', 'privado')
  and (titulo is null or char_length(titulo) between 1 and 200)
  and (archivo_motivo is null or archivo_motivo in ('hecha', 'eliminada'))
  and ((archivado_en is null) = (archivo_motivo is null))
  and (not es_automatico or (tipo = 'canal' and visibilidad = 'privado' and titulo is not null))
  and (tarea_id is null or es_automatico)
  and (not es_base or (tipo = 'canal' and visibilidad = 'equipo'))
);
alter table public.equipo_canales drop constraint if exists equipo_canales_tarea_id_fkey;
alter table public.equipo_canales add constraint equipo_canales_tarea_id_fkey
  foreign key (tarea_id) references public.tareas(id) on delete set null;
-- Una tarea, como máximo un canal.
create unique index if not exists equipo_canal_tarea on public.equipo_canales (tarea_id);

-- El nombre es único solo entre los canales de todo el equipo: si también contara los privados, el error «ya
-- existe» revelaría que hay un canal privado con ese nombre.
drop index if exists public.equipo_canal_nombre;
create unique index equipo_canal_nombre on public.equipo_canales (nombre) where tipo = 'canal' and visibilidad = 'equipo';

create table if not exists public.equipo_canal_miembros (
  canal_id     uuid not null references public.equipo_canales(id) on delete cascade,
  email        text not null check (email = lower(email)),
  agregado_por text,
  agregado_en  timestamptz not null default now(),
  primary key (canal_id, email)
);
create index if not exists equipo_miembros_email on public.equipo_canal_miembros (email);

alter table public.equipo_mensajes
  add column if not exists editado_en   timestamptz,
  add column if not exists eliminado_en timestamptz;
-- Un mensaje eliminado pierde texto y foto; la fila queda para que las citas y los enlaces no se rompan.
alter table public.equipo_mensajes drop constraint if exists equipo_mensaje_algo;
alter table public.equipo_mensajes add constraint equipo_mensaje_algo check (
  case when eliminado_en is not null then texto is null and imagen_ruta is null
       else (coalesce(btrim(texto), '') <> '' or imagen_ruta is not null) and char_length(coalesce(texto, '')) <= 4000 end
);

-- Quién creó la tarea. Columna aparte: `creado_por` ya la usa el ranking con otro sentido.
alter table public.tareas add column if not exists creado_por_email text;

create table if not exists public.equipo_documento_items (
  id                uuid primary key default gen_random_uuid(),
  canal_id          uuid not null references public.equipo_canales(id) on delete cascade,
  lista             text not null check (lista in ('por_hacer', 'corregir', 'trabajar', 'enfoques')),
  texto             text not null check (btrim(texto) <> '' and char_length(texto) <= 4000),
  hecho             boolean not null default false,
  hecho_por         text,
  hecho_en          timestamptz,
  orden             integer not null default 0,
  autor_email       text not null,
  mensaje_origen_id uuid references public.equipo_mensajes(id) on delete set null,
  con_origen        boolean not null default false,
  version           integer not null default 1,
  creado_en         timestamptz not null default now(),
  actualizado_por   text,
  actualizado_en    timestamptz not null default now()
);
create index if not exists equipo_items_canal on public.equipo_documento_items (canal_id, lista, orden);
create index if not exists equipo_items_origen on public.equipo_documento_items (mensaje_origen_id) where mensaje_origen_id is not null;

-- De dónde salió una nota del cerebro. Sin FK al canal ni al mensaje a propósito: la nota sobrevive a su origen.
create table if not exists public.cerebro_origenes (
  id             uuid primary key default gen_random_uuid(),
  ruta           text not null references public.cerebro_notas(ruta) on update cascade on delete cascade,
  canal_id       uuid not null,
  mensaje_id     uuid,
  tarea_id       uuid,
  privado        boolean not null,
  registrado_por text not null,
  registrado_en  timestamptz not null default now()
);
create unique index if not exists cerebro_origen_mensaje on public.cerebro_origenes (mensaje_id) where mensaje_id is not null;
create unique index if not exists cerebro_origen_resumen on public.cerebro_origenes (canal_id) where mensaje_id is null;
create index if not exists cerebro_origen_ruta on public.cerebro_origenes (ruta);

-- Fotos que ya no pertenecen a ningún mensaje y falta borrar por la API de Storage.
create table if not exists public.equipo_fotos_por_borrar (
  ruta       text primary key,
  pedido_por text not null,
  pedido_en  timestamptz not null default now()
);

alter table public.equipo_canal_miembros   enable row level security;
alter table public.equipo_documento_items  enable row level security;
alter table public.cerebro_origenes        enable row level security;
alter table public.equipo_fotos_por_borrar enable row level security;
revoke all on table public.equipo_canales, public.equipo_mensajes, public.equipo_lecturas, public.equipo_canal_miembros,
  public.equipo_documento_items, public.cerebro_origenes, public.equipo_fotos_por_borrar from public, anon, authenticated;

update public.equipo_canales set es_base = true where tipo = 'canal' and nombre = 'general' and visibilidad = 'equipo' and not es_base;

-- ─── 2. Permisos ───────────────────────────────────────────────────────────────────────────────────────
create or replace function public.equipo_exigir() returns text
language plpgsql stable security definer set search_path = '' as $$
begin
  if not coalesce(public.es_admin(), false) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return lower(auth.jwt() ->> 'email');
end $$;

-- ¿Puedo ver este canal? Del equipo y, si es directo o privado, ser parte de él.
create or replace function public.equipo_puede_ver(c uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.es_admin(), false) and exists (
    select 1 from public.equipo_canales k
    where k.id = c and case
      when k.tipo = 'directo' then lower(auth.jwt() ->> 'email') = any (k.miembros)
      when k.visibilidad = 'privado' then exists (
        select 1 from public.equipo_canal_miembros m where m.canal_id = k.id and m.email = lower(auth.jwt() ->> 'email'))
      else true end
  )
$$;

-- Ver y además escribir (un canal archivado es de solo lectura). Lanza 42501 si no puede ver.
create or replace function public.equipo_exigir_canal(c uuid, escribir boolean default false) returns text
language plpgsql stable security definer set search_path = '' as $$
declare yo text := public.equipo_exigir();
begin
  if c is null or not public.equipo_puede_ver(c) then raise exception 'forbidden' using errcode = '42501'; end if;
  if escribir and exists (select 1 from public.equipo_canales k where k.id = c and k.archivado_en is not null) then
    raise exception 'Este canal está archivado: es de solo lectura.' using errcode = '22023';
  end if;
  return yo;
end $$;

-- Personas con acceso a un canal (siempre gente de `admins`).
create or replace function public.equipo_personas_de(c uuid) returns setof text
language sql stable security definer set search_path = '' as $$
  select lower(a.email) from public.admins a
  join public.equipo_canales k on k.id = c
  where case
    when k.tipo = 'directo' then lower(a.email) = any (k.miembros)
    when k.visibilidad = 'privado' then exists (
      select 1 from public.equipo_canal_miembros m where m.canal_id = k.id and m.email = lower(a.email))
    else true end
$$;

-- Tópico de Realtime de un canal. En los privados lleva la clave `tema`, no el id.
create or replace function public.equipo_topico(c uuid) returns text
language sql stable security definer set search_path = '' as $$
  select case when k.visibilidad = 'privado' then 'equipo:p:' || k.tema::text else 'equipo:' || k.id::text end
  from public.equipo_canales k where k.id = c
$$;

-- La usa la política `equipo_canal_lee` de `realtime.messages`, que no cambia.
create or replace function public.puede_canal_equipo(topico text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when topico = 'equipo:avisos' then coalesce(public.es_admin(), false)
    when topico ~ '^equipo:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      public.equipo_puede_ver(substr(topico, 8)::uuid)
      and not exists (select 1 from public.equipo_canales k where k.id = substr(topico, 8)::uuid and k.visibilidad = 'privado')
    when topico ~ '^equipo:p:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
      exists (select 1 from public.equipo_canales k
              where k.tema = substr(topico, 10)::uuid and k.visibilidad = 'privado' and public.equipo_puede_ver(k.id))
    else false
  end
$$;

-- Fotos: la carpeta es el id del canal.
create or replace function public.equipo_foto_permiso(ruta_foto text, accion text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare carpeta text := split_part(coalesce(ruta_foto, ''), '/', 1); c uuid; yo text;
begin
  if not coalesce(public.es_admin(), false) then return false; end if;
  yo := lower(auth.jwt() ->> 'email');
  -- Una foto descartada solo la toca quien la descartó, y solo para terminar de borrarla.
  if exists (select 1 from public.equipo_fotos_por_borrar p where p.ruta = ruta_foto) then
    return accion in ('leer', 'borrar')
      and exists (select 1 from public.equipo_fotos_por_borrar p where p.ruta = ruta_foto and p.pedido_por = yo);
  end if;
  if accion = 'borrar' then return false; end if;
  if carpeta !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then return false; end if;
  c := carpeta::uuid;
  if not public.equipo_puede_ver(c) then return false; end if;
  return accion = 'leer' or (accion = 'subir'
    and exists (select 1 from public.equipo_canales k where k.id = c and k.archivado_en is null));
end $$;

drop policy if exists equipo_obj_lee on storage.objects;
create policy equipo_obj_lee on storage.objects for select to authenticated
  using (bucket_id = 'equipo-chat' and public.equipo_foto_permiso(name, 'leer'));
drop policy if exists equipo_obj_sube on storage.objects;
create policy equipo_obj_sube on storage.objects for insert to authenticated
  with check (bucket_id = 'equipo-chat' and public.equipo_foto_permiso(name, 'subir'));
drop policy if exists equipo_obj_borra on storage.objects;
create policy equipo_obj_borra on storage.objects for delete to authenticated
  using (bucket_id = 'equipo-chat' and public.equipo_foto_permiso(name, 'borrar'));

-- ─── 3. Reglas que ni una función se puede saltar ──────────────────────────────────────────────────────
create or replace function public.equipo_canal_proteger() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    if old.es_base then raise exception 'Este canal es de base: no se puede eliminar.' using errcode = '42501'; end if;
    if old.es_automatico then raise exception 'Un canal de tarea no se elimina: queda archivado.' using errcode = '42501'; end if;
    return old;
  end if;
  if new.id is distinct from old.id or new.tipo is distinct from old.tipo or new.visibilidad is distinct from old.visibilidad
     or new.creado_por is distinct from old.creado_por or new.creado_en is distinct from old.creado_en
     or new.es_automatico is distinct from old.es_automatico or new.es_base is distinct from old.es_base
     or new.miembros is distinct from old.miembros or new.descripcion is distinct from old.descripcion then
    raise exception 'De un canal solo se puede cambiar el nombre.' using errcode = '42501';
  end if;
  if new.tarea_id is distinct from old.tarea_id and new.tarea_id is not null then
    raise exception 'La tarea de un canal no se puede cambiar.' using errcode = '42501';
  end if;
  if old.es_base and new.nombre is distinct from old.nombre then
    raise exception 'Este canal es de base: no se puede renombrar.' using errcode = '42501';
  end if;
  if not old.es_automatico and (new.titulo is distinct from old.titulo or new.archivado_en is distinct from old.archivado_en) then
    raise exception 'Solo los canales de tarea tienen título y archivo.' using errcode = '42501';
  end if;
  return new;
end $$;
drop trigger if exists equipo_canal_protegido on public.equipo_canales;
create trigger equipo_canal_protegido before update or delete on public.equipo_canales
  for each row execute function public.equipo_canal_proteger();

-- ─── 4. Tiempo real ────────────────────────────────────────────────────────────────────────────────────
-- «Algo cambió en las listas». Solo dice qué canal cuando es de todo el equipo.
create or replace function public.equipo_avisar(c uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send(
    jsonb_build_object('canal_id', (select k.id from public.equipo_canales k where k.id = c and k.tipo = 'canal' and k.visibilidad = 'equipo')),
    'aviso', 'equipo:avisos', true);
end $$;

create or replace function public.equipo_mensaje_json(m public.equipo_mensajes) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', m.id, 'canal_id', m.canal_id, 'autor_email', m.autor_email, 'texto', m.texto, 'creado_en', m.creado_en,
    'imagen_ruta', m.imagen_ruta, 'imagen_nombre', m.imagen_nombre, 'imagen_tipo', m.imagen_tipo, 'imagen_bytes', m.imagen_bytes,
    'menciones', m.menciones, 'responde_a', m.responde_a,
    'cita_autor', r.autor_email, 'cita_texto', left(r.texto, 140), 'cita_tiene_imagen', r.imagen_ruta is not null,
    'editado_en', m.editado_en, 'eliminado_en', m.eliminado_en)
  from (select 1) uno
  left join public.equipo_mensajes r on r.id = m.responde_a and r.canal_id = m.canal_id
$$;

create or replace function public.equipo_publicar_mensaje() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send(public.equipo_mensaje_json(new), 'mensaje', public.equipo_topico(new.canal_id), true);
  perform public.equipo_avisar(new.canal_id);
  return null;
end $$;
drop trigger if exists equipo_mensaje_publicado on public.equipo_mensajes;
create trigger equipo_mensaje_publicado after insert on public.equipo_mensajes
  for each row execute function public.equipo_publicar_mensaje();
drop trigger if exists equipo_mensaje_cambiado on public.equipo_mensajes;
create trigger equipo_mensaje_cambiado after update on public.equipo_mensajes
  for each row when (old.texto is distinct from new.texto or old.eliminado_en is distinct from new.eliminado_en)
  execute function public.equipo_publicar_mensaje();

create or replace function public.equipo_publicar_canal() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.equipo_avisar(case when tg_op = 'DELETE' then null else new.id end);
  return null;
end $$;
drop trigger if exists equipo_canal_creado on public.equipo_canales;
create trigger equipo_canal_creado after insert on public.equipo_canales
  for each row when (new.tipo = 'canal') execute function public.equipo_publicar_canal();
drop trigger if exists equipo_canal_cambiado on public.equipo_canales;
create trigger equipo_canal_cambiado after update on public.equipo_canales
  for each row execute function public.equipo_publicar_canal();
drop trigger if exists equipo_canal_borrado on public.equipo_canales;
create trigger equipo_canal_borrado after delete on public.equipo_canales
  for each row execute function public.equipo_publicar_canal();

-- Entrar: aviso para que la lista se refresque. Salir: además cambia la clave del tópico.
create or replace function public.equipo_miembro_cambio() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    update public.equipo_canales k set tema = gen_random_uuid() where k.id = old.canal_id;
    delete from public.equipo_lecturas l where l.canal_id = old.canal_id and l.email = old.email;
  else
    perform public.equipo_avisar(null);
  end if;
  return null;
end $$;
drop trigger if exists equipo_miembro_cambiado on public.equipo_canal_miembros;
create trigger equipo_miembro_cambiado after insert or delete on public.equipo_canal_miembros
  for each row execute function public.equipo_miembro_cambio();

-- Quien deja de estar en `admins` pierde todas sus membresías.
create or replace function public.equipo_admin_salio() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.equipo_canal_miembros m
  where m.email = lower(old.email) and not exists (select 1 from public.admins a where lower(a.email) = lower(old.email));
  return null;
end $$;
drop trigger if exists equipo_admin_salio on public.admins;
create trigger equipo_admin_salio after delete or update of email on public.admins
  for each row execute function public.equipo_admin_salio();

-- ─── 5. Tareas → canales ───────────────────────────────────────────────────────────────────────────────
create or replace function public.equipo_llano(t text) returns text
language sql immutable set search_path = '' as $$
  select translate(lower(btrim(regexp_replace(coalesce(t, ''), '\s+', ' ', 'g'))), 'áàäâãéèëêíìïîóòöôõúùüûñç', 'aaaaaeeeeiiiiooooouuuunc')
$$;

-- Título → nombre corto de canal (`^[a-z0-9][a-z0-9-]{0,39}$`).
create or replace function public.equipo_nombre_corto(t text) returns text
language sql immutable set search_path = '' as $$
  select coalesce(nullif(btrim(left(btrim(regexp_replace(public.equipo_llano(t), '[^a-z0-9]+', '-', 'g'), '-'), 40), '-'), ''), 'tarea')
$$;

-- `tareas.asignados` guarda nombres escritos a mano (nombre de pila). Cada uno se busca en `admins` y solo en
-- `admins`: por nombre de pila, nombre completo o correo. `cuantos` = 1 es una coincidencia segura.
create or replace function public.equipo_resolver_asignados(asignados text[])
returns table (escrito text, email text, cuantos integer)
language sql stable security definer set search_path = '' as $$
  select n.escrito, lower(a.email), (count(a.email) over (partition by n.escrito))::int
  from (select distinct btrim(x) as escrito from unnest(coalesce(asignados, '{}'::text[])) x where btrim(x) <> '') n
  left join public.admins a
    on public.equipo_llano(split_part(btrim(a.nombre), ' ', 1)) = public.equipo_llano(n.escrito)
    or public.equipo_llano(a.nombre) = public.equipo_llano(n.escrito)
    or lower(a.email) = lower(n.escrito)
$$;

create or replace function public.equipo_nombre_de(correo text) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce((select split_part(btrim(a.nombre), ' ', 1) from public.admins a where lower(a.email) = lower(correo) and btrim(coalesce(a.nombre, '')) <> ''),
                  split_part(correo, '@', 1))
$$;

-- Deja el canal de una tarea como corresponde. Se puede llamar las veces que sea: no duplica nada.
-- `miembros_tambien` = volver a calcular quién participa (solo cuando cambian los asignados o en la carga inicial).
create or replace function public.equipo_sincronizar_tarea(t_id uuid, miembros_tambien boolean default true) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  t public.tareas; k public.equipo_canales; gente text[]; quien text := lower(auth.jwt() ->> 'email');
  visible text; nuevos text[]; fuera text[]; es_nuevo boolean := false;
begin
  select * into t from public.tareas x where x.id = t_id for update;
  if not found then return null; end if;
  select * into k from public.equipo_canales x where x.tarea_id = t.id;
  visible := left(coalesce(nullif(btrim(t.titulo), ''), 'Tarea sin título'), 200);

  if k.id is null or miembros_tambien then
    select coalesce(array_agg(distinct z.email), '{}') into gente from (
      select r.email from public.equipo_resolver_asignados(t.asignados) r where r.cuantos = 1 and r.email is not null
      union
      select lower(a.email) from public.admins a where lower(a.email) = lower(t.creado_por_email)
      union
      -- Un nombre que se volvió ambiguo (entró otra persona que se llama igual) no saca a quien ya estaba.
      select r.email from public.equipo_resolver_asignados(t.asignados) r
      join public.equipo_canal_miembros m on m.canal_id = k.id and m.email = r.email where r.cuantos > 1
    ) z;
  end if;

  if k.id is null then
    -- Sin al menos dos personas del equipo, o si ya está hecha, no hay canal que abrir.
    if cardinality(gente) < 2 or t.estado = 'hecha' then return null; end if;
    insert into public.equipo_canales (tipo, nombre, titulo, visibilidad, tarea_id, es_automatico, creado_por)
    values ('canal', public.equipo_nombre_corto(visible), visible, 'privado', t.id, true, 'sistema')
    on conflict (tarea_id) do nothing returning * into k;
    if k.id is null then select * into k from public.equipo_canales x where x.tarea_id = t.id; else es_nuevo := true; end if;
  elsif k.titulo is distinct from visible then
    update public.equipo_canales x set titulo = visible, nombre = public.equipo_nombre_corto(visible) where x.id = k.id;
  end if;

  if es_nuevo or miembros_tambien then
    with alta as (
      insert into public.equipo_canal_miembros (canal_id, email, agregado_por)
      select k.id, g, coalesce(quien, 'sistema') from unnest(gente) g
      on conflict (canal_id, email) do nothing returning email)
    select array_agg(email order by email) into nuevos from alta;
    with baja as (
      delete from public.equipo_canal_miembros m where m.canal_id = k.id and not (m.email = any (gente)) returning m.email)
    select array_agg(email order by email) into fuera from baja;

    -- Que se note cuando alguien entra o sale: cualquiera del equipo puede editar una tarea y asignarse.
    if not es_nuevo and (nuevos is not null or fuera is not null) then
      insert into public.equipo_mensajes (canal_id, autor_email, texto)
      select k.id, 'sistema', left(concat_ws(' ',
        case when nuevos is not null then case
          when nuevos = array[quien] then public.equipo_nombre_de(quien) || ' se sumó al canal al asignarse la tarea.'
          else (select string_agg(public.equipo_nombre_de(n), ', ') from unnest(nuevos) n) || ' entró al canal'
               || coalesce(' (lo asignó ' || public.equipo_nombre_de(quien) || ')', '') || '.' end end,
        case when fuera is not null then
          (select string_agg(public.equipo_nombre_de(n), ', ') from unnest(fuera) n) || ' salió del canal.' end), 4000);
    end if;
  end if;

  -- Hecha = solo lectura. Si la tarea se reabre, el canal también.
  if t.estado = 'hecha' then
    update public.equipo_canales x set archivado_en = now(), archivo_motivo = 'hecha' where x.id = k.id and x.archivado_en is null;
  else
    update public.equipo_canales x set archivado_en = null, archivo_motivo = null where x.id = k.id and x.archivo_motivo = 'hecha';
  end if;
  return k.id;
end $$;

-- Quién creó la tarea lo dice la sesión, no el navegador, y no cambia después.
create or replace function public.equipo_tarea_creador() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then new.creado_por_email := old.creado_por_email;
  elsif auth.jwt() ->> 'email' is not null then new.creado_por_email := lower(auth.jwt() ->> 'email'); end if;
  return new;
end $$;
drop trigger if exists equipo_tarea_creador on public.tareas;
create trigger equipo_tarea_creador before insert or update on public.tareas
  for each row execute function public.equipo_tarea_creador();

create or replace function public.equipo_tarea_cambio() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'DELETE' then
    -- La tarea se va; la conversación, el documento y las fotos quedan archivados para quienes participaban.
    update public.equipo_canales k set archivado_en = coalesce(k.archivado_en, now()), archivo_motivo = 'eliminada' where k.tarea_id = old.id;
    return old;
  end if;
  perform public.equipo_sincronizar_tarea(new.id, tg_op = 'INSERT' or old.asignados is distinct from new.asignados);
  return null;
end $$;
drop trigger if exists equipo_tarea_creada on public.tareas;
create trigger equipo_tarea_creada after insert on public.tareas
  for each row execute function public.equipo_tarea_cambio();
drop trigger if exists equipo_tarea_editada on public.tareas;
create trigger equipo_tarea_editada after update on public.tareas
  for each row when (old.titulo is distinct from new.titulo or old.asignados is distinct from new.asignados or old.estado is distinct from new.estado)
  execute function public.equipo_tarea_cambio();
drop trigger if exists equipo_tarea_borrada on public.tareas;
create trigger equipo_tarea_borrada before delete on public.tareas
  for each row execute function public.equipo_tarea_cambio();

-- ─── 6. Canales: listar, crear, renombrar, borrar ──────────────────────────────────────────────────────
drop function if exists public.equipo_canales_lista();
create function public.equipo_canales_lista()
returns table (id uuid, tipo text, nombre text, descripcion text, con_email text,
               ultimo_texto text, ultimo_autor text, ultimo_en timestamptz, sin_leer integer, menciones integer,
               visibilidad text, titulo text, tarea_id uuid, es_automatico boolean, es_base boolean,
               archivado_en timestamptz, archivo_motivo text, topico text, es_mio boolean, personas text[])
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
declare yo text := public.equipo_exigir();
begin
  return query
  select k.id, k.tipo, k.nombre, k.descripcion,
         case when k.tipo = 'directo' then (case when k.miembros[1] = yo then k.miembros[2] else k.miembros[1] end) end,
         case when u.eliminado_en is not null then 'Mensaje eliminado'
              else coalesce(u.texto, case when u.imagen_ruta is not null then '📷 Foto' end) end,
         u.autor_email, u.creado_en, coalesce(n.total, 0)::int, coalesce(n.mias, 0)::int,
         k.visibilidad, k.titulo, k.tarea_id, k.es_automatico, k.es_base, k.archivado_en, k.archivo_motivo,
         public.equipo_topico(k.id), k.creado_por = yo,
         case when k.visibilidad = 'privado' then array(select p from public.equipo_personas_de(k.id) p order by p) end
  from public.equipo_canales k
  left join public.equipo_lecturas l on l.canal_id = k.id and l.email = yo
  left join lateral (
    select m.texto, m.imagen_ruta, m.autor_email, m.creado_en, m.eliminado_en from public.equipo_mensajes m
    where m.canal_id = k.id order by m.creado_en desc limit 1
  ) u on true
  left join lateral (
    select count(*) total, count(*) filter (where yo = any (m.menciones)) mias from public.equipo_mensajes m
    where m.canal_id = k.id and m.autor_email <> yo and m.eliminado_en is null
      and m.creado_en > coalesce(l.leido_hasta, '-infinity'::timestamptz)
  ) n on true
  where public.equipo_puede_ver(k.id)
  order by k.es_base desc, k.tipo, k.nombre, u.creado_en desc nulls last;
end $$;

drop function if exists public.equipo_no_leidos();
create function public.equipo_no_leidos() returns table (sin_leer integer, menciones integer)
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.equipo_exigir();
  return query select coalesce(sum(l.sin_leer), 0)::int, coalesce(sum(l.menciones), 0)::int from public.equipo_canales_lista() l;
end $$;

-- Crear. `n` y `d` como hasta ahora; `vis` = 'privado' exige `personas`, y todas tienen que ser del equipo.
drop function if exists public.equipo_crear_canal(text, text);
drop function if exists public.equipo_crear_canal(text, text, text, text[]);
create function public.equipo_crear_canal(n text, d text default null, vis text default 'equipo', personas text[] default '{}') returns uuid
language plpgsql security definer set search_path = '' as $$
declare yo text := public.equipo_exigir(); nuevo uuid; corto text := lower(btrim(coalesce(n, ''))); gente text[];
begin
  if corto !~ '^[a-z0-9][a-z0-9-]{0,39}$' then
    raise exception 'El nombre lleva minúsculas, números y guiones (máximo 40).' using errcode = '22023';
  end if;
  if vis is null or vis not in ('equipo', 'privado') then raise exception 'Visibilidad no válida.' using errcode = '22023'; end if;
  if vis = 'privado' then
    if corto = 'general' then raise exception 'Ese nombre está reservado.' using errcode = '22023'; end if;
    select coalesce(array_agg(distinct lower(btrim(p))), '{}') into gente from unnest(coalesce(personas, '{}'::text[])) p where lower(btrim(p)) <> yo;
    if cardinality(gente) = 0 then raise exception 'Elige al menos a una persona.' using errcode = '22023'; end if;
    -- Todo o nada: si una sola no es del equipo, no se crea.
    if exists (select 1 from unnest(gente) g where not exists (select 1 from public.admins a where lower(a.email) = g)) then
      raise exception 'forbidden' using errcode = '42501';
    end if;
  end if;
  insert into public.equipo_canales (tipo, nombre, descripcion, visibilidad, creado_por)
  values ('canal', corto, nullif(btrim(coalesce(d, '')), ''), vis, yo) returning equipo_canales.id into nuevo;
  if vis = 'privado' then
    insert into public.equipo_canal_miembros (canal_id, email, agregado_por) select nuevo, g, yo from unnest(gente || yo) g;
  end if;
  return nuevo;
exception when unique_violation then
  raise exception 'Ya existe un canal con ese nombre' using errcode = '23505';
end $$;

-- ¿Es un canal que yo creé a mano? (los de base y los de tarea no se tocan desde el chat)
create or replace function public.equipo_exigir_dueno(c uuid) returns text
language plpgsql stable security definer set search_path = '' as $$
declare yo text := public.equipo_exigir_canal(c);
begin
  if not exists (select 1 from public.equipo_canales k where k.id = c and k.tipo = 'canal'
                 and not k.es_base and not k.es_automatico and k.creado_por = yo) then
    raise exception 'Solo quien creó el canal puede hacer esto.' using errcode = '42501';
  end if;
  return yo;
end $$;

create or replace function public.equipo_renombrar_canal(c uuid, n text) returns text
language plpgsql security definer set search_path = '' as $$
declare corto text := lower(btrim(coalesce(n, '')));
begin
  perform public.equipo_exigir_dueno(c);
  if corto !~ '^[a-z0-9][a-z0-9-]{0,39}$' then
    raise exception 'El nombre lleva minúsculas, números y guiones (máximo 40).' using errcode = '22023';
  end if;
  if corto = 'general' then raise exception 'Ese nombre está reservado.' using errcode = '22023'; end if;
  update public.equipo_canales k set nombre = corto where k.id = c;
  return corto;
exception when unique_violation then
  raise exception 'Ya existe un canal con ese nombre' using errcode = '23505';
end $$;

-- Borra canal, mensajes, documento y membresías, y anota sus fotos para borrarlas por la API de Storage.
create or replace function public.equipo_borrar_canal(c uuid) returns integer
language plpgsql security definer set search_path = '' as $$
declare yo text := public.equipo_exigir_dueno(c); fotos integer;
begin
  insert into public.equipo_fotos_por_borrar (ruta, pedido_por)
  select o.name, yo from storage.objects o where o.bucket_id = 'equipo-chat' and split_part(o.name, '/', 1) = c::text
  on conflict (ruta) do update set pedido_por = excluded.pedido_por;
  get diagnostics fotos = row_count;
  delete from public.equipo_canales k where k.id = c;
  return fotos;
end $$;

-- Fotos que me falta borrar. Al llamarla se olvidan las que ya no están en Storage.
create or replace function public.equipo_fotos_pendientes() returns setof text
language plpgsql security definer set search_path = '' as $$
declare yo text := public.equipo_exigir();
begin
  delete from public.equipo_fotos_por_borrar p where p.pedido_por = yo
    and not exists (select 1 from storage.objects o where o.bucket_id = 'equipo-chat' and o.name = p.ruta);
  return query select p.ruta from public.equipo_fotos_por_borrar p where p.pedido_por = yo order by p.pedido_en limit 500;
end $$;

create or replace function public.equipo_abrir_directo(con text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare yo text := public.equipo_exigir(); otro text := lower(btrim(con)); par text[]; c uuid;
begin
  if otro = yo or not exists (select 1 from public.admins a where lower(a.email) = otro) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  par := case when yo < otro then array[yo, otro] else array[otro, yo] end;
  insert into public.equipo_canales (tipo, miembros, creado_por) values ('directo', par, yo)
  on conflict (miembros) where tipo = 'directo' do nothing;
  select k.id into c from public.equipo_canales k where k.tipo = 'directo' and k.miembros = par;
  return c;
end $$;

create or replace function public.equipo_marcar_leido(c uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare yo text := public.equipo_exigir_canal(c);
begin
  insert into public.equipo_lecturas as l (canal_id, email, leido_hasta) values (c, yo, now())
  on conflict (canal_id, email) do update set leido_hasta = greatest(l.leido_hasta, excluded.leido_hasta);
end $$;

-- ─── 7. Mensajes: leer, enviar, editar, eliminar ───────────────────────────────────────────────────────
drop function if exists public.equipo_mensajes_de(uuid, timestamptz, integer);
create function public.equipo_mensajes_de(c uuid, antes timestamptz default null, limite integer default 200)
returns table (id uuid, canal_id uuid, autor_email text, texto text, creado_en timestamptz,
               imagen_ruta text, imagen_nombre text, imagen_tipo text, imagen_bytes bigint,
               menciones text[], responde_a uuid, cita_autor text, cita_texto text, cita_tiene_imagen boolean,
               editado_en timestamptz, eliminado_en timestamptz)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
begin
  perform public.equipo_exigir_canal(c);
  return query
  select m.id, m.canal_id, m.autor_email, m.texto, m.creado_en, m.imagen_ruta, m.imagen_nombre, m.imagen_tipo, m.imagen_bytes,
         m.menciones, m.responde_a, r.autor_email, left(r.texto, 140), r.imagen_ruta is not null, m.editado_en, m.eliminado_en
  from public.equipo_mensajes m
  left join public.equipo_mensajes r on r.id = m.responde_a and r.canal_id = m.canal_id
  where m.canal_id = c and (antes is null or m.creado_en < antes)
  order by m.creado_en desc
  limit least(greatest(coalesce(limite, 200), 1), 500);
end $$;

-- Menciones: `<@correo>` de alguien que ve el canal, o `<@todos>` (también `<@everyone>`) = todos los que lo ven.
create or replace function public.equipo_menciones(c uuid, t text, autor text) returns text[]
language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(distinct p.correo), '{}'::text[]) from public.equipo_personas_de(c) p(correo)
  where (coalesce(t, '') ~* '<@(todos|everyone)>' and p.correo <> autor)
     or p.correo in (select lower(g.partes[1]) from regexp_matches(coalesce(t, ''), '<@([^<>@[:space:]]+@[^<>[:space:]]+)>', 'g') g(partes))
$$;

drop function if exists public.equipo_enviar(uuid, text, uuid, uuid, text, text, text, bigint);
create function public.equipo_enviar(
  c uuid, t text default null, i uuid default null, responde uuid default null,
  img_ruta text default null, img_nombre text default null, img_tipo text default null, img_bytes bigint default null)
returns table (id uuid, canal_id uuid, autor_email text, texto text, creado_en timestamptz,
               imagen_ruta text, imagen_nombre text, imagen_tipo text, imagen_bytes bigint,
               menciones text[], responde_a uuid, cita_autor text, cita_texto text, cita_tiene_imagen boolean,
               editado_en timestamptz, eliminado_en timestamptz)
language plpgsql security definer set search_path = '' as $$
declare
  yo text := public.equipo_exigir_canal(c, true);
  limpio text := nullif(btrim(coalesce(t, ''), E' \t\r\n'), '');
  fila public.equipo_mensajes; cita public.equipo_mensajes;
begin
  if limpio is null and img_ruta is null then raise exception 'mensaje vacío' using errcode = '22023'; end if;
  if responde is not null then
    select * into cita from public.equipo_mensajes q where q.id = responde and q.canal_id = c and q.eliminado_en is null;
    if not found then raise exception 'el mensaje citado no es de este canal' using errcode = '22023'; end if;
  end if;
  -- La foto tiene que estar en la carpeta de ESTE canal y no estar descartada.
  if img_ruta is not null and (split_part(img_ruta, '/', 1) <> c::text
      or exists (select 1 from public.equipo_fotos_por_borrar p where p.ruta = img_ruta)) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  insert into public.equipo_mensajes as em (id, canal_id, autor_email, texto, menciones, responde_a, imagen_ruta, imagen_nombre, imagen_tipo, imagen_bytes)
  values (coalesce(i, gen_random_uuid()), c, yo, limpio, public.equipo_menciones(c, limpio, yo), responde, img_ruta, img_nombre, img_tipo, img_bytes)
  returning em.* into fila;
  -- Lo que yo escribo no me cuenta como no leído.
  insert into public.equipo_lecturas as l (canal_id, email, leido_hasta) values (c, yo, now())
  on conflict on constraint equipo_lecturas_pkey do update set leido_hasta = greatest(l.leido_hasta, excluded.leido_hasta);
  return query select fila.id, fila.canal_id, fila.autor_email, fila.texto, fila.creado_en,
                      fila.imagen_ruta, fila.imagen_nombre, fila.imagen_tipo, fila.imagen_bytes, fila.menciones, fila.responde_a,
                      cita.autor_email, left(cita.texto, 140), cita.imagen_ruta is not null, fila.editado_en, fila.eliminado_en;
end $$;

create or replace function public.equipo_editar_mensaje(m uuid, t text) returns void
language plpgsql security definer set search_path = '' as $$
declare yo text := public.equipo_exigir(); f public.equipo_mensajes; limpio text := nullif(btrim(coalesce(t, ''), E' \t\r\n'), '');
begin
  select * into f from public.equipo_mensajes x where x.id = m for update;
  if not found or f.autor_email <> yo then raise exception 'forbidden' using errcode = '42501'; end if;
  perform public.equipo_exigir_canal(f.canal_id, true);
  if f.eliminado_en is not null then raise exception 'Ese mensaje ya fue eliminado.' using errcode = '22023'; end if;
  if limpio is null and f.imagen_ruta is null then raise exception 'mensaje vacío' using errcode = '22023'; end if;
  if limpio is not distinct from f.texto then return; end if;
  update public.equipo_mensajes x set texto = limpio, menciones = public.equipo_menciones(f.canal_id, limpio, yo), editado_en = now() where x.id = m;
end $$;

-- Eliminar uno propio. Se permite también en un canal archivado: poder retirar algo escrito por error es más seguro.
create or replace function public.equipo_eliminar_mensaje(m uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare yo text := public.equipo_exigir(); f public.equipo_mensajes;
begin
  select * into f from public.equipo_mensajes x where x.id = m for update;
  if not found or f.autor_email <> yo then raise exception 'forbidden' using errcode = '42501'; end if;
  perform public.equipo_exigir_canal(f.canal_id);
  if f.eliminado_en is not null then return; end if;
  update public.equipo_mensajes x set texto = null, imagen_ruta = null, imagen_nombre = null, imagen_tipo = null, imagen_bytes = null,
         menciones = '{}', eliminado_en = now() where x.id = m;
  if f.imagen_ruta is not null and not exists (select 1 from public.equipo_mensajes x where x.imagen_ruta = f.imagen_ruta) then
    insert into public.equipo_fotos_por_borrar (ruta, pedido_por) values (f.imagen_ruta, yo) on conflict (ruta) do nothing;
  end if;
end $$;

-- ─── 8. Documento vivo ─────────────────────────────────────────────────────────────────────────────────
-- Todos los canales tienen documento, salvo los de base y los directos.
create or replace function public.equipo_exigir_doc(c uuid, escribir boolean default false) returns text
language plpgsql stable security definer set search_path = '' as $$
declare yo text := public.equipo_exigir_canal(c, escribir);
begin
  if not exists (select 1 from public.equipo_canales k where k.id = c and k.tipo = 'canal' and not k.es_base) then
    raise exception 'Este canal no tiene documento.' using errcode = '22023';
  end if;
  return yo;
end $$;

create or replace function public.equipo_doc_avisar(c uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform realtime.send(jsonb_build_object('canal_id', c), 'doc', public.equipo_topico(c), true);
end $$;

create or replace function public.equipo_doc(c uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.equipo_exigir_doc(c);
  return jsonb_build_object(
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'id', i.id, 'lista', i.lista, 'texto', i.texto, 'hecho', i.hecho, 'hecho_por', i.hecho_por, 'hecho_en', i.hecho_en,
        'autor_email', i.autor_email, 'creado_en', i.creado_en, 'version', i.version, 'mensaje_origen_id', i.mensaje_origen_id,
        'origen', case when not i.con_origen then null when m.id is null or m.eliminado_en is not null then 'eliminado'
                       when m.editado_en > i.creado_en then 'editado' else 'vigente' end) order by i.lista, i.orden, i.creado_en)
      from public.equipo_documento_items i left join public.equipo_mensajes m on m.id = i.mensaje_origen_id where i.canal_id = c), '[]'::jsonb),
    'personas', (select coalesce(jsonb_agg(p order by p), '[]'::jsonb) from public.equipo_personas_de(c) p),
    'tarea', (select jsonb_build_object('id', t.id, 'titulo', t.titulo, 'estado', t.estado, 'vence', t.vence,
                'sin_cuenta', (select coalesce(jsonb_agg(distinct r.escrito), '[]'::jsonb) from public.equipo_resolver_asignados(t.asignados) r
                               where r.cuantos <> 1 and not exists (
                                 select 1 from public.equipo_resolver_asignados(t.asignados) r2 join public.equipo_canal_miembros m on m.canal_id = c and m.email = r2.email
                                 where r2.escrito = r.escrito)))
              from public.equipo_canales k join public.tareas t on t.id = k.tarea_id where k.id = c));
end $$;

-- Galería: todas las fotos vivas del canal, de la más nueva a la más antigua.
create or replace function public.equipo_fotos_de(c uuid, antes timestamptz default null, limite integer default 60)
returns table (mensaje_id uuid, ruta text, nombre text, bytes bigint, autor_email text, creado_en timestamptz)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
begin
  perform public.equipo_exigir_canal(c);
  return query select m.id, m.imagen_ruta, m.imagen_nombre, m.imagen_bytes, m.autor_email, m.creado_en
  from public.equipo_mensajes m
  where m.canal_id = c and m.imagen_ruta is not null and m.eliminado_en is null and (antes is null or m.creado_en < antes)
  order by m.creado_en desc limit least(greatest(coalesce(limite, 60), 1), 200);
end $$;

create or replace function public.equipo_doc_agregar(c uuid, l text, t text, mensaje uuid default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare yo text := public.equipo_exigir_doc(c, true); nuevo uuid; limpio text := btrim(coalesce(t, ''), E' \t\r\n');
begin
  if l is null or l not in ('por_hacer', 'corregir', 'trabajar', 'enfoques') then raise exception 'Lista no válida.' using errcode = '22023'; end if;
  if limpio = '' then raise exception 'Escribe algo.' using errcode = '22023'; end if;
  if mensaje is not null then
    if not exists (select 1 from public.equipo_mensajes m where m.id = mensaje and m.canal_id = c and m.eliminado_en is null and m.autor_email <> 'sistema') then
      raise exception 'forbidden' using errcode = '42501';
    end if;
    -- El mismo mensaje dos veces a la misma lista es un doble clic, no dos pendientes.
    select i.id into nuevo from public.equipo_documento_items i where i.canal_id = c and i.mensaje_origen_id = mensaje and i.lista = l limit 1;
    if nuevo is not null then return nuevo; end if;
  end if;
  insert into public.equipo_documento_items (canal_id, lista, texto, orden, autor_email, mensaje_origen_id, con_origen)
  values (c, l, limpio, (select coalesce(max(i.orden), 0) + 1 from public.equipo_documento_items i where i.canal_id = c and i.lista = l), yo, mensaje, mensaje is not null)
  returning equipo_documento_items.id into nuevo;
  perform public.equipo_doc_avisar(c);
  return nuevo;
end $$;

-- La puerta de los cambios a un ítem: lo bloquea y comprueba que yo pueda escribir en SU canal.
create or replace function public.equipo_doc_item(i uuid) returns public.equipo_documento_items
language plpgsql security definer set search_path = '' as $$
declare f public.equipo_documento_items;
begin
  perform public.equipo_exigir();
  select * into f from public.equipo_documento_items x where x.id = i for update;
  if not found then raise exception 'forbidden' using errcode = '42501'; end if;
  perform public.equipo_exigir_doc(f.canal_id, true);
  return f;
end $$;

create or replace function public.equipo_doc_editar(i uuid, t text, v integer) returns void
language plpgsql security definer set search_path = '' as $$
declare f public.equipo_documento_items := public.equipo_doc_item(i); limpio text := btrim(coalesce(t, ''), E' \t\r\n');
begin
  if limpio = '' then raise exception 'Escribe algo.' using errcode = '22023'; end if;
  if v is distinct from f.version then raise exception 'Otra persona cambió este texto mientras lo editabas.' using errcode = '22023'; end if;
  update public.equipo_documento_items x set texto = limpio, version = x.version + 1,
         actualizado_por = lower(auth.jwt() ->> 'email'), actualizado_en = now() where x.id = i;
  perform public.equipo_doc_avisar(f.canal_id);
end $$;

create or replace function public.equipo_doc_marcar(i uuid, h boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare f public.equipo_documento_items := public.equipo_doc_item(i); yo text := lower(auth.jwt() ->> 'email');
begin
  update public.equipo_documento_items x set hecho = coalesce(h, false), hecho_por = case when h then yo end, hecho_en = case when h then now() end,
         actualizado_por = yo, actualizado_en = now() where x.id = i;
  perform public.equipo_doc_avisar(f.canal_id);
end $$;

-- Mover a la lista `l`, antes del ítem `antes_de` (o al final). Renumera la lista de destino.
create or replace function public.equipo_doc_mover(i uuid, l text, antes_de uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare f public.equipo_documento_items := public.equipo_doc_item(i); ids uuid[]; pos integer;
begin
  if l is null or l not in ('por_hacer', 'corregir', 'trabajar', 'enfoques') then raise exception 'Lista no válida.' using errcode = '22023'; end if;
  if antes_de = i then return; end if;
  perform 1 from public.equipo_canales k where k.id = f.canal_id for update;
  select coalesce(array_agg(x.id order by x.orden, x.creado_en), '{}') into ids
  from public.equipo_documento_items x where x.canal_id = f.canal_id and x.lista = l and x.id <> i;
  pos := coalesce(array_position(ids, antes_de), cardinality(ids) + 1);
  ids := ids[1:pos - 1] || i || ids[pos:];
  update public.equipo_documento_items x set lista = l, orden = o.n
  from unnest(ids) with ordinality o(id, n) where x.id = o.id and (x.orden <> o.n or x.lista <> l);
  perform public.equipo_doc_avisar(f.canal_id);
end $$;

create or replace function public.equipo_doc_borrar(i uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare f public.equipo_documento_items := public.equipo_doc_item(i);
begin
  delete from public.equipo_documento_items x where x.id = i;
  perform public.equipo_doc_avisar(f.canal_id);
end $$;

-- ─── 9. Chat y documento → cerebro ─────────────────────────────────────────────────────────────────────
-- Lo que nunca entra a una nota. Mismas reglas que el servidor MCP (`mcp-cerebro`), más el RUT. Null = limpio.
create or replace function public.cerebro_dato_prohibido(t text) returns text
language sql immutable set search_path = '' as $$
  select case
    when t ~* 'pit-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}' then 'un token privado de GoHighLevel'
    when t ~ '\msk-[A-Za-z0-9_-]{20,}' then 'una clave tipo sk-…'
    when t ~ '\msb[ps]_[A-Za-z0-9_-]{20,}|\msb_secret_[A-Za-z0-9_-]{10,}' then 'una clave de Supabase'
    when t ~ '\meyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}' then 'una sesión o clave JWT'
    when t ~ '\mgh[pousr]_[A-Za-z0-9]{30,}|\mgithub_pat_[A-Za-z0-9_]{30,}' then 'un token de GitHub'
    when t ~ '\mAKIA[0-9A-Z]{16}\M' then 'una clave de AWS'
    when t ~ '\mxox[abp]-[A-Za-z0-9-]{10,}' then 'un token de Slack'
    when t ~ '\mAPP_USR-[A-Za-z0-9-]{20,}' then 'una clave de Mercado Pago'
    when t ~ '-----BEGIN [A-Z ]*PRIVATE KEY-----' then 'una llave privada'
    when t ~* '\m(contraseña|clave|password|passwd)\s*[:=]\s*["'']?(?=[^\s"''<>`]*[0-9])(?=[^\s"''<>`]*[a-z])[^\s"''<>`/…]{8,}' then 'una contraseña'
    when t ~ '\m[0-9]{1,2}\.?[0-9]{3}\.?[0-9]{3}-[0-9kK]\M' then 'un RUT'
  end
$$;

-- ¿Este mensaje (o el resumen de este canal) ya está en el cerebro? Trae la nota para abrirla o actualizarla.
create or replace function public.equipo_cerebro_previo(c uuid, m uuid default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.equipo_exigir_canal(c);
  return (select to_jsonb(x) from (
    select n.ruta, n.nombre, n.descripcion, n.tipo, n.etiquetas, n.cuerpo, n.version, o.registrado_por, o.registrado_en
    from public.cerebro_origenes o join public.cerebro_notas n on n.ruta = o.ruta
    where o.canal_id = c and o.mensaje_id is not distinct from m) x);
end $$;

-- Guarda una nota que nace de un mensaje (`m`) o del resumen de un canal (`m` nulo).
--  · Un mensaje se registra una sola vez: repetirlo devuelve la nota que ya existe, sin tocarla.
--  · Un resumen se actualiza sobre la misma nota si se pasa la versión que se leyó.
--  · El cerebro lo lee TODO el equipo: si el canal es privado o directo, exige `confirmo`.
create or replace function public.equipo_al_cerebro(
  c uuid, m uuid, carpeta text, nombre text, descripcion text, tipo text, etiquetas text[], cuerpo text,
  confirmo boolean default false, v integer default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_variable
declare
  yo text := public.equipo_exigir_canal(c); k public.equipo_canales; o public.cerebro_origenes; n public.cerebro_notas;
  reservado boolean; malo text; ruta_n text; titulo_n text := btrim(coalesce(nombre, '')); des text := btrim(coalesce(descripcion, ''));
  txt text := btrim(coalesce(cuerpo, ''), E' \t\r\n'); eti text[]; origen_txt text;
begin
  -- El candado va por canal: dos registros simultáneos del mismo origen no crean dos notas.
  select * into k from public.equipo_canales x where x.id = c for update;
  if not found then raise exception 'forbidden' using errcode = '42501'; end if;
  reservado := k.tipo = 'directo' or k.visibilidad = 'privado';

  select * into o from public.cerebro_origenes x where x.canal_id = c and x.mensaje_id is not distinct from m;
  if found and (m is not null or v is null) then
    return jsonb_build_object('estado', 'existente', 'ruta', o.ruta);
  end if;
  if m is not null and not exists (select 1 from public.equipo_mensajes x where x.id = m and x.canal_id = c and x.eliminado_en is null and x.autor_email <> 'sistema') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if reservado and confirmo is not true then
    raise exception 'Falta confirmar: esta conversación es privada y el cerebro lo lee todo el equipo.' using errcode = '22023';
  end if;

  if tipo is null or tipo not in ('feedback', 'project', 'reference', 'user') then raise exception 'Elige un tipo de nota.' using errcode = '22023'; end if;
  if char_length(des) < 15 or des ~ '[\r\n]' then raise exception 'La descripción es una línea de al menos 15 letras.' using errcode = '22023'; end if;
  if char_length(txt) < 20 then raise exception 'El contenido es muy corto.' using errcode = '22023'; end if;
  select coalesce(array_agg(distinct btrim(e)), '{}') into eti from unnest(coalesce(etiquetas, '{}'::text[])) e where btrim(e) <> '';
  malo := public.cerebro_dato_prohibido(concat_ws(E'\n', titulo_n, des, txt, array_to_string(eti, ' ')));
  if malo is not null then raise exception 'Parece contener %. Quítalo antes de guardar: el cerebro lo lee todo el equipo.', malo using errcode = '22023'; end if;
  -- La fuente no nombra un canal privado.
  origen_txt := 'Chat del equipo · ' || case when reservado then 'conversación privada' else '#' || k.nombre end || ' · ' || to_char(now() at time zone 'America/Santiago', 'YYYY-MM-DD');

  if o.id is not null then
    select * into n from public.cerebro_notas x where x.ruta = o.ruta for update;
    if n.version is distinct from v then raise exception 'Otra persona editó esa nota. Ciérrala y vuelve a abrirla.' using errcode = '22023'; end if;
    update public.cerebro_notas x set descripcion = des, tipo = equipo_al_cerebro.tipo, etiquetas = eti, cuerpo = txt, fuente = origen_txt,
           fecha = (now() at time zone 'America/Santiago')::date where x.ruta = o.ruta;
    return jsonb_build_object('estado', 'actualizada', 'ruta', o.ruta);
  end if;

  if carpeta is null or carpeta not in ('00-condor', '01-metodo-y-aprendizajes', '02-errores', '03-reglas-de-trabajo', '04-cerebros', '05-medula', '06-estudio-video', '09-clientes') then
    raise exception 'Elige la carpeta donde va.' using errcode = '22023';
  end if;
  if titulo_n = '' or char_length(titulo_n) > 120 or titulo_n ~ '[\\/:*?"<>|[:cntrl:]]' or titulo_n ~ '\.\.' then
    raise exception 'El título va de 1 a 120 letras y sin \ / : * ? " < > |' using errcode = '22023';
  end if;
  ruta_n := carpeta || '/' || titulo_n || '.md';
  begin
    insert into public.cerebro_notas (ruta, nombre, descripcion, tipo, fecha, fuente, etiquetas, cuerpo)
    values (ruta_n, titulo_n, des, tipo, (now() at time zone 'America/Santiago')::date, origen_txt, eti, txt);
  exception when unique_violation then
    raise exception 'Ya existe una nota con ese título en esa carpeta.' using errcode = '23505';
  end;
  insert into public.cerebro_origenes (ruta, canal_id, mensaje_id, tarea_id, privado, registrado_por)
  values (ruta_n, c, m, k.tarea_id, reservado, yo);
  return jsonb_build_object('estado', 'creada', 'ruta', ruta_n);
end $$;

-- De dónde viene una nota. A quien no es parte del canal no se le dice cuál es, solo que fue uno privado.
create or replace function public.equipo_origen_nota(r text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.equipo_exigir();
  return (select jsonb_build_object(
      'privado', o.privado,
      'canal_id', case when public.equipo_puede_ver(o.canal_id) then o.canal_id end,
      'canal', case when public.equipo_puede_ver(o.canal_id) then coalesce(k.titulo, '#' || k.nombre, 'Mensaje directo') end,
      'mensaje_id', case when public.equipo_puede_ver(o.canal_id) then o.mensaje_id end,
      'estado', case when k.id is null or (o.mensaje_id is not null and (x.id is null or x.eliminado_en is not null)) then 'eliminado'
                     when x.editado_en > o.registrado_en then 'editado' else 'vigente' end)
    from public.cerebro_origenes o
    left join public.equipo_canales k on k.id = o.canal_id
    left join public.equipo_mensajes x on x.id = o.mensaje_id
    where o.ruta = r limit 1);
end $$;

-- ─── 10. Quién puede llamar qué ────────────────────────────────────────────────────────────────────────
-- Primero se le quita todo a todos; después, solo lo que usa el portal (y cada función vuelve a exigir permiso).
do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p where p.pronamespace = 'public'::regnamespace
           and (p.proname like 'equipo\_%' or p.proname in ('puede_canal_equipo', 'cerebro_dato_prohibido')) loop
    execute format('revoke all on function %s from public, anon, authenticated', f);
  end loop;
end $$;
grant execute on function
  public.puede_canal_equipo(text), public.equipo_foto_permiso(text, text),
  public.equipo_canales_lista(), public.equipo_no_leidos(), public.equipo_crear_canal(text, text, text, text[]),
  public.equipo_renombrar_canal(uuid, text), public.equipo_borrar_canal(uuid), public.equipo_fotos_pendientes(),
  public.equipo_abrir_directo(text), public.equipo_marcar_leido(uuid), public.equipo_mensajes_de(uuid, timestamptz, integer),
  public.equipo_enviar(uuid, text, uuid, uuid, text, text, text, bigint), public.equipo_editar_mensaje(uuid, text), public.equipo_eliminar_mensaje(uuid),
  public.equipo_doc(uuid), public.equipo_fotos_de(uuid, timestamptz, integer), public.equipo_doc_agregar(uuid, text, text, uuid),
  public.equipo_doc_editar(uuid, text, integer), public.equipo_doc_marcar(uuid, boolean), public.equipo_doc_mover(uuid, text, uuid), public.equipo_doc_borrar(uuid),
  public.equipo_cerebro_previo(uuid, uuid), public.equipo_al_cerebro(uuid, uuid, text, text, text, text, text[], text, boolean, integer), public.equipo_origen_nota(text)
to authenticated;

commit;

notify pgrst, 'reload schema';
