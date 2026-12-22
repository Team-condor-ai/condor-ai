-- 25-dic-2026 · Dashboard de clientes, paso 4 de 6: «Hablar con una persona del equipo» con hilos propios.
--
-- Cada conversación tiene su propio `id`; `cliente_id` dice de qué empresa es, no la identifica. Hoy hay una sola
-- abierta por empresa, y eso lo decide UN índice (`chat_una_abierta_por_empresa`), nada más.
-- PARA TENER VARIOS HILOS: borrar ese índice, crear conversaciones con su `asunto` y listar las abiertas en vez de
-- pedir `chat_conversacion_activa`. Mensajes, permisos, adjuntos y tiempo real ya funcionan por conversación.
-- Este chat no comparte tablas, funciones ni canales con el chat interno del equipo (`equipo_*`).

create table if not exists public.chat_conversaciones (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes(id) on delete cascade,
  asunto text not null default 'Hablar con el equipo' check (char_length(asunto) between 1 and 160),
  estado text not null default 'abierta' check (estado in ('abierta', 'cerrada')),
  creado_en timestamptz not null default now(),
  cerrada_en timestamptz,
  unique (id, cliente_id)
);
create unique index if not exists chat_una_abierta_por_empresa on public.chat_conversaciones (cliente_id) where estado = 'abierta';
alter table public.chat_conversaciones enable row level security;
revoke all on public.chat_conversaciones from anon, authenticated;
grant select, insert, update on public.chat_conversaciones to authenticated;
drop policy if exists chat_conv_equipo on public.chat_conversaciones;
create policy chat_conv_equipo on public.chat_conversaciones for all to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));
drop policy if exists chat_conv_cliente_ve on public.chat_conversaciones;
create policy chat_conv_cliente_ve on public.chat_conversaciones for select to authenticated using (public.es_cliente(cliente_id));

-- Los mensajes que existen pasan a la conversación de su empresa. La llave es doble a propósito: la base no deja
-- que un mensaje de una empresa quede en la conversación de otra.
alter table public.chat_mensajes add column if not exists conversacion_id uuid;
insert into public.chat_conversaciones (cliente_id, creado_en)
select m.cliente_id, min(m.creado_en) from public.chat_mensajes m group by m.cliente_id
on conflict do nothing;
update public.chat_mensajes m set conversacion_id = v.id
from public.chat_conversaciones v where v.cliente_id = m.cliente_id and v.estado = 'abierta' and m.conversacion_id is null;
alter table public.chat_mensajes alter column conversacion_id set not null;
alter table public.chat_mensajes drop constraint if exists chat_mensajes_conversacion_fkey;
alter table public.chat_mensajes add constraint chat_mensajes_conversacion_fkey
  foreign key (conversacion_id, cliente_id) references public.chat_conversaciones (id, cliente_id) on delete cascade;
-- Quién escribió, en palabras. `autor` (el correo) sigue siendo la identidad que revisa la política; esto es solo para mostrar.
alter table public.chat_mensajes add column if not exists autor_nombre text;
create index if not exists chat_por_conversacion on public.chat_mensajes (conversacion_id, creado_en desc);

-- Interna: la conversación abierta de una empresa (la crea si no hay). No revisa permisos: la llaman las de abajo.
create or replace function public.chat_conversacion_de(c uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare v uuid;
begin
  select id into v from chat_conversaciones where cliente_id = c and estado = 'abierta' order by creado_en desc limit 1;
  if v is null then
    insert into chat_conversaciones (cliente_id) values (c) on conflict do nothing returning id into v;
    if v is null then select id into v from chat_conversaciones where cliente_id = c and estado = 'abierta' limit 1; end if;
  end if;
  return v;
end $$;
revoke execute on function public.chat_conversacion_de(uuid) from public, anon, authenticated;

create or replace function public.chat_conversacion_activa(p_cliente uuid) returns uuid
language plpgsql security definer set search_path = public as $$
begin
  if not (public.es_admin() or public.es_cliente(p_cliente)) then raise exception 'sin acceso' using errcode = '42501'; end if;
  return public.chat_conversacion_de(p_cliente);
end $$;

-- Lo que la base decide por el cliente, mande lo que mande el navegador.
create or replace function public.chat_mensajes_antes() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.conversacion_id is null then new.conversacion_id := public.chat_conversacion_de(new.cliente_id); end if;
  if char_length(new.texto) > 8000 then raise exception 'El mensaje es muy largo.' using errcode = '22001'; end if;
  if new.adjunto_ruta is not null and split_part(new.adjunto_ruta, '/', 1) <> new.cliente_id::text then
    raise exception 'El archivo no es de esta conversación.' using errcode = '42501';
  end if;

  if coalesce(auth.role(), '') = 'authenticated' and not public.es_admin() then
    if not public.es_cliente(new.cliente_id) then raise exception 'sin acceso' using errcode = '42501'; end if;
    if not exists (select 1 from chat_conversaciones where id = new.conversacion_id and cliente_id = new.cliente_id and estado = 'abierta') then
      raise exception 'Esta conversación ya no está abierta.' using errcode = '42501';
    end if;
    new.creado_en := now();
    new.autor_nombre := (select nombre from cliente_usuarios where user_id = auth.uid() and cliente_id = new.cliente_id);
    if char_length(new.texto) > 4000 then raise exception 'El mensaje es muy largo (máximo 4.000 letras).' using errcode = '22001'; end if;
    new.adjunto_nombre := left(new.adjunto_nombre, 200);
    -- Tope por persona. El candado evita que varios envíos simultáneos se cuelen por debajo del conteo.
    perform pg_advisory_xact_lock(hashtextextended('chat:' || auth.uid()::text, 0));
    if (select count(*) from chat_mensajes where cliente_id = new.cliente_id and not de_equipo
          and lower(autor) = lower(auth.jwt() ->> 'email') and creado_en > now() - interval '1 minute') >= 20 then
      raise exception 'Vas muy rápido. Espera un momento y vuelve a escribir.' using errcode = 'P0001';
    end if;
  end if;
  return new;
end $$;
revoke execute on function public.chat_mensajes_antes() from public, anon, authenticated;
drop trigger if exists chat_mensajes_antes on public.chat_mensajes;
create trigger chat_mensajes_antes before insert on public.chat_mensajes for each row execute function public.chat_mensajes_antes();

create or replace function public.chat_marcar_leida(p_conversacion uuid) returns integer
language plpgsql security definer set search_path = public as $$
declare v_cliente uuid; n integer;
begin
  select cliente_id into v_cliente from chat_conversaciones where id = p_conversacion;
  if v_cliente is null then raise exception 'sin acceso' using errcode = '42501'; end if;
  if public.es_admin() then
    update chat_mensajes set leido_en = now() where conversacion_id = p_conversacion and not de_equipo and leido_en is null;
  elsif public.es_cliente(v_cliente) then
    update chat_mensajes set leido_en = now() where conversacion_id = p_conversacion and de_equipo and leido_en is null;
  else
    raise exception 'sin acceso' using errcode = '42501';
  end if;
  get diagnostics n = row_count;
  return n;
end $$;

-- Bandeja del equipo: igual que antes, más el id de la conversación.
drop function if exists public.chat_bandeja();
create function public.chat_bandeja()
returns table (cliente_id uuid, negocio text, nombre text, email text, ultimo_texto text, ultimo_de_equipo boolean,
               ultimo_en timestamptz, sin_leer integer, pedidos_abiertos integer, conversacion_id uuid, acceso_pausado boolean)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not public.es_admin() then raise exception 'solo el equipo' using errcode = '42501'; end if;
  return query
  select c.id, c.negocio, c.nombre, c.email,
         u.texto_o_adjunto, u.de_equipo, u.creado_en,
         coalesce((select count(*) from chat_mensajes m where m.cliente_id = c.id and not m.de_equipo and m.leido_en is null), 0)::int,
         coalesce((select count(*) from chat_mensajes m where m.cliente_id = c.id and m.pedido_estado in ('nueva', 'en_curso')), 0)::int,
         (select v.id from chat_conversaciones v where v.cliente_id = c.id and v.estado = 'abierta' order by v.creado_en desc limit 1),
         c.acceso_pausado
  from clientes c
  left join lateral (
    select coalesce(nullif(btrim(m.texto), ''), '📎 ' || m.adjunto_nombre) as texto_o_adjunto, m.de_equipo, m.creado_en
    from chat_mensajes m where m.cliente_id = c.id order by m.creado_en desc limit 1
  ) u on true
  where c.archivado is not true
  order by u.creado_en desc nulls last, coalesce(c.negocio, c.nombre);
end $$;

-- Tiempo real «escribiendo…»: el canal pasa a ser `chat:<conversación>`. El de antes (`chat:<empresa>`) sigue
-- valiendo hasta el paso 6 para no cortar el portal publicado.
create or replace function public.puede_canal_chat(topico text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare v uuid; v_cliente uuid;
begin
  if topico !~ '^chat:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then return false; end if;
  if public.es_admin() then return true; end if;
  v := substr(topico, 6)::uuid;
  select cliente_id into v_cliente from chat_conversaciones where id = v;
  return public.es_cliente(coalesce(v_cliente, v));
end $$;

-- Adjuntos: la carpeta es la empresa. Va en su propia función para no depender del nombre de un canal.
create or replace function public.carpeta_de_mi_empresa(ruta text) returns boolean
language plpgsql stable security definer set search_path = public as $$
begin
  if split_part(ruta, '/', 1) !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then return false; end if;
  return public.es_cliente(split_part(ruta, '/', 1)::uuid);
end $$;
drop policy if exists chat_obj_cliente_lee on storage.objects;
create policy chat_obj_cliente_lee on storage.objects for select to authenticated
  using (bucket_id = 'chat' and public.carpeta_de_mi_empresa(name));
drop policy if exists chat_obj_cliente_sube on storage.objects;
create policy chat_obj_cliente_sube on storage.objects for insert to authenticated
  with check (bucket_id = 'chat' and public.carpeta_de_mi_empresa(name));

-- Tipos de archivo del chat: lo que se manda en un proyecto (imágenes, logos editables, Office, PDF, ZIP, audio y
-- video). Quedan fuera páginas HTML, programas y scripts. Todo se abre desde el dominio de Supabase, no desde condorai.cl.
update storage.buckets set public = false, file_size_limit = 25 * 1024 * 1024, allowed_mime_types = array[
  'image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/heic', 'image/heif', 'image/svg+xml',
  'image/vnd.adobe.photoshop', 'application/postscript', 'application/illustrator', 'application/pdf', 'text/plain', 'text/csv',
  'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/zip', 'application/x-zip-compressed', 'audio/mpeg', 'audio/mp4', 'audio/ogg', 'audio/webm', 'video/mp4', 'video/quicktime'
] where id = 'chat';

do $$
declare f text;
begin
  foreach f in array array['chat_conversacion_activa(uuid)', 'chat_marcar_leida(uuid)', 'chat_bandeja()', 'puede_canal_chat(text)', 'carpeta_de_mi_empresa(text)'] loop
    execute 'revoke execute on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated, service_role';
  end loop;
end $$;

notify pgrst, 'reload schema';
