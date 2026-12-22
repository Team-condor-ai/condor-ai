-- 21-dic-2026 · Chat del equipo: fotos, menciones y respuestas.
-- Incremental sobre `20261220_chat_equipo.sql`, que ya está aplicado: solo agrega columnas, un bucket y sus
-- políticas, y recrea las funciones que cambian de firma. No toca datos ya guardados ni tablas de clientes.
--
-- El aislamiento es el mismo de ayer:
--  · Las tablas siguen sin privilegios para `anon` ni `authenticated`: todo entra por funciones que exigen
--    `es_admin()` y responden 42501 (→ 403) a cualquier otro.
--  · El bucket `equipo-chat` es PRIVADO y sus políticas piden ser del equipo Y poder ver ese canal, así que
--    un cliente no sube, no lista y no abre una foto ni teniendo la ruta exacta.
--  · Las menciones las extrae la base del propio texto: el navegador no puede decir «este mensaje menciona
--    a X» por su cuenta.
--  · `responde_a` solo acepta un mensaje del MISMO canal, así que una respuesta no filtra nada de otro.

-- ─── Columnas nuevas ───────────────────────────────────────────────────────────────────────────────────
alter table public.equipo_mensajes
  add column if not exists imagen_ruta   text,
  add column if not exists imagen_nombre text,
  add column if not exists imagen_tipo   text,
  add column if not exists imagen_bytes  bigint,
  -- Correos mencionados, en minúscula. Lo llena `equipo_enviar` leyendo el texto; nadie lo escribe a mano.
  add column if not exists menciones     text[] not null default '{}',
  add column if not exists responde_a    uuid references public.equipo_mensajes(id) on delete set null;

-- Un mensaje puede ser solo una foto: `texto` deja de ser obligatorio y el check pasa a pedir una de las dos.
alter table public.equipo_mensajes alter column texto drop not null;
alter table public.equipo_mensajes drop constraint if exists equipo_mensajes_texto_check;
alter table public.equipo_mensajes drop constraint if exists equipo_mensaje_algo;
alter table public.equipo_mensajes add constraint equipo_mensaje_algo check (
  (coalesce(btrim(texto), '') <> '' or imagen_ruta is not null) and char_length(coalesce(texto, '')) <= 4000
);

create index if not exists equipo_mensajes_responde on public.equipo_mensajes (responde_a) where responde_a is not null;
create index if not exists equipo_mensajes_menciones on public.equipo_mensajes using gin (menciones);

-- ─── Fotos: bucket privado ─────────────────────────────────────────────────────────────────────────────
-- `public = false`: no hay URL pública. El portal pide una URL firmada de 1 h con la sesión de quien mira.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('equipo-chat', 'equipo-chat', false, 5 * 1024 * 1024,
        array['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- La carpeta es el id del canal: `<canal_id>/<mensaje_id>-<nombre>`. `puede_canal_equipo` ya exige ser del
-- equipo y, en un directo, ser uno de los dos. Mismo patrón que el bucket `chat` del chat con clientes.
drop policy if exists equipo_obj_lee on storage.objects;
create policy equipo_obj_lee on storage.objects for select to authenticated
  using (bucket_id = 'equipo-chat' and public.puede_canal_equipo('equipo:' || split_part(name, '/', 1)));
drop policy if exists equipo_obj_sube on storage.objects;
create policy equipo_obj_sube on storage.objects for insert to authenticated
  with check (bucket_id = 'equipo-chat' and public.puede_canal_equipo('equipo:' || split_part(name, '/', 1)));

-- ─── Funciones que cambian de firma (drop + create: Postgres no deja cambiar el tipo de retorno) ───────
-- Mensajes de un canal, con la cita del mensaje al que responden (autor y un fragmento).
drop function if exists public.equipo_mensajes_de(uuid, timestamptz, integer);
create function public.equipo_mensajes_de(c uuid, antes timestamptz default null, limite integer default 200)
returns table (id uuid, canal_id uuid, autor_email text, texto text, creado_en timestamptz,
               imagen_ruta text, imagen_nombre text, imagen_tipo text, imagen_bytes bigint,
               menciones text[], responde_a uuid,
               cita_autor text, cita_texto text, cita_tiene_imagen boolean)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  perform public.equipo_exigir();
  if not public.equipo_puede_ver(c) then raise exception 'forbidden' using errcode = '42501'; end if;
  return query
  select m.id, m.canal_id, m.autor_email, m.texto, m.creado_en,
         m.imagen_ruta, m.imagen_nombre, m.imagen_tipo, m.imagen_bytes,
         m.menciones, m.responde_a,
         r.autor_email, left(r.texto, 140), r.imagen_ruta is not null
  from equipo_mensajes m
  -- La cita se limita al mismo canal: aunque quedara un `responde_a` de otro lado, no se asoma nada.
  left join equipo_mensajes r on r.id = m.responde_a and r.canal_id = m.canal_id
  where m.canal_id = c and (antes is null or m.creado_en < antes)
  order by m.creado_en desc
  limit least(greatest(coalesce(limite, 200), 1), 500);
end $$;
revoke execute on function public.equipo_mensajes_de(uuid, timestamptz, integer) from public, anon;
grant execute on function public.equipo_mensajes_de(uuid, timestamptz, integer) to authenticated;

-- Enviar: texto, foto, respuesta. El autor y las menciones los pone la base.
drop function if exists public.equipo_enviar(uuid, text, uuid);
create function public.equipo_enviar(
  c uuid, t text default null, i uuid default null, responde uuid default null,
  img_ruta text default null, img_nombre text default null, img_tipo text default null, img_bytes bigint default null)
returns table (id uuid, canal_id uuid, autor_email text, texto text, creado_en timestamptz,
               imagen_ruta text, imagen_nombre text, imagen_tipo text, imagen_bytes bigint,
               menciones text[], responde_a uuid,
               cita_autor text, cita_texto text, cita_tiene_imagen boolean)
language plpgsql security definer set search_path = public as $$
declare
  yo text := public.equipo_exigir();
  limpio text := nullif(btrim(coalesce(t, ''), E' \t\r\n'), '');
  fila public.equipo_mensajes;
  cita public.equipo_mensajes;
  menciona text[];
begin
  if not public.equipo_puede_ver(c) then raise exception 'forbidden' using errcode = '42501'; end if;
  if limpio is null and img_ruta is null then raise exception 'mensaje vacío' using errcode = '22023'; end if;

  -- Responder solo a un mensaje del mismo canal.
  if responde is not null then
    select * into cita from equipo_mensajes q where q.id = responde and q.canal_id = c;
    if not found then raise exception 'el mensaje citado no es de este canal' using errcode = '22023'; end if;
  end if;

  -- La foto tiene que estar en la carpeta de ESTE canal, para que nadie cuelgue de acá una de otro.
  if img_ruta is not null and split_part(img_ruta, '/', 1) <> c::text then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  -- Menciones: se leen del texto (`<@correo>`) y solo valen las de gente del equipo.
  select coalesce(array_agg(distinct a.correo), '{}'::text[])
    into menciona
  from regexp_matches(coalesce(limpio, ''), '<@([^<>@[:space:]]+@[^<>[:space:]]+)>', 'g') as g(partes)
  join (select lower(email) as correo from admins) a on a.correo = lower(g.partes[1]);

  insert into equipo_mensajes as em (id, canal_id, autor_email, texto, menciones, responde_a,
                                     imagen_ruta, imagen_nombre, imagen_tipo, imagen_bytes)
  values (coalesce(i, gen_random_uuid()), c, yo, limpio, menciona, responde,
          img_ruta, img_nombre, img_tipo, img_bytes)
  returning em.* into fila;

  -- Lo que yo escribo no me cuenta como no leído.
  insert into equipo_lecturas as l (canal_id, email, leido_hasta) values (c, yo, now())
  on conflict on constraint equipo_lecturas_pkey do update set leido_hasta = greatest(l.leido_hasta, excluded.leido_hasta);

  return query select fila.id, fila.canal_id, fila.autor_email, fila.texto, fila.creado_en,
                      fila.imagen_ruta, fila.imagen_nombre, fila.imagen_tipo, fila.imagen_bytes,
                      fila.menciones, fila.responde_a,
                      cita.autor_email, left(cita.texto, 140), cita.imagen_ruta is not null;
end $$;
revoke execute on function public.equipo_enviar(uuid, text, uuid, uuid, text, text, text, bigint) from public, anon;
grant execute on function public.equipo_enviar(uuid, text, uuid, uuid, text, text, text, bigint) to authenticated;

-- Lista de canales: ahora también cuántos de los no leídos me mencionan.
drop function if exists public.equipo_canales_lista();
create function public.equipo_canales_lista()
returns table (id uuid, tipo text, nombre text, descripcion text, con_email text,
               ultimo_texto text, ultimo_autor text, ultimo_en timestamptz, sin_leer integer, menciones integer)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
declare yo text := public.equipo_exigir();
begin
  return query
  select k.id, k.tipo, k.nombre, k.descripcion,
         case when k.tipo = 'directo' then (case when k.miembros[1] = yo then k.miembros[2] else k.miembros[1] end) end,
         coalesce(u.texto, case when u.imagen_ruta is not null then '📷 Foto' end),
         u.autor_email, u.creado_en,
         (select count(*) from equipo_mensajes m
           where m.canal_id = k.id and m.autor_email <> yo
             and m.creado_en > coalesce(l.leido_hasta, '-infinity'::timestamptz))::int,
         (select count(*) from equipo_mensajes m
           where m.canal_id = k.id and m.autor_email <> yo
             and m.creado_en > coalesce(l.leido_hasta, '-infinity'::timestamptz)
             and yo = any (m.menciones))::int
  from equipo_canales k
  left join equipo_lecturas l on l.canal_id = k.id and l.email = yo
  left join lateral (
    select m.texto, m.imagen_ruta, m.autor_email, m.creado_en from equipo_mensajes m
    where m.canal_id = k.id order by m.creado_en desc limit 1
  ) u on true
  where k.tipo = 'canal' or yo = any (k.miembros)
  order by (k.nombre = 'general') desc nulls last, k.tipo, k.nombre, u.creado_en desc nulls last;
end $$;
revoke execute on function public.equipo_canales_lista() from public, anon;
grant execute on function public.equipo_canales_lista() to authenticated;

-- Totales para el menú: no leídos y, aparte, los que me mencionan.
drop function if exists public.equipo_no_leidos();
create function public.equipo_no_leidos()
returns table (sin_leer integer, menciones integer)
language plpgsql stable security definer set search_path = public as $$
declare yo text := public.equipo_exigir();
begin
  return query
  select count(*)::int,
         count(*) filter (where yo = any (m.menciones))::int
  from equipo_mensajes m
  join equipo_canales k on k.id = m.canal_id
  left join equipo_lecturas l on l.canal_id = k.id and l.email = yo
  where (k.tipo = 'canal' or yo = any (k.miembros))
    and m.autor_email <> yo
    and m.creado_en > coalesce(l.leido_hasta, '-infinity'::timestamptz);
end $$;
revoke execute on function public.equipo_no_leidos() from public, anon;
grant execute on function public.equipo_no_leidos() to authenticated;

-- ─── Tiempo real: el payload lleva los campos nuevos ───────────────────────────────────────────────────
create or replace function public.equipo_publicar_mensaje() returns trigger
language plpgsql security definer set search_path = public as $$
declare cita public.equipo_mensajes;
begin
  if new.responde_a is not null then
    select * into cita from equipo_mensajes q where q.id = new.responde_a and q.canal_id = new.canal_id;
  end if;
  perform realtime.send(
    jsonb_build_object('id', new.id, 'canal_id', new.canal_id, 'autor_email', new.autor_email,
                       'texto', new.texto, 'creado_en', new.creado_en,
                       'imagen_ruta', new.imagen_ruta, 'imagen_nombre', new.imagen_nombre,
                       'imagen_tipo', new.imagen_tipo, 'imagen_bytes', new.imagen_bytes,
                       'menciones', new.menciones, 'responde_a', new.responde_a,
                       'cita_autor', cita.autor_email, 'cita_texto', left(cita.texto, 140),
                       'cita_tiene_imagen', cita.imagen_ruta is not null),
    'mensaje', 'equipo:' || new.canal_id::text, true);
  perform realtime.send(jsonb_build_object('canal_id', new.canal_id), 'aviso', 'equipo:avisos', true);
  return null;
end $$;
revoke execute on function public.equipo_publicar_mensaje() from public, anon, authenticated;

notify pgrst, 'reload schema';
