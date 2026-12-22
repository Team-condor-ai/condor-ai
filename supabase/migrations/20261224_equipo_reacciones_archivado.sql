-- ════════════════════════════════════════════════════════════════════════════════════════════════════════
-- Chat del equipo · reacciones y archivado manual (24-dic-2026)
--
-- Va encima de `20261223_equipo_canales_tareas_documento.sql`, que tiene que estar aplicada. Se pega entera en el
-- SQL Editor y se puede repetir. La web anterior sigue funcionando: solo se agregan datos y funciones.
--
-- · Reacciones: una por persona, mensaje y emoji. La tabla está cerrada; se entra solo por `equipo_reaccionar`,
--   que exige ver el canal, que no esté archivado y que el mensaje no esté eliminado.
-- · Archivar: quien creó un canal lo archiva y lo desarchiva. #general, los canales de tarea y los mensajes
--   directos no se archivan a mano (los de tarea siguen a su tarea, como hasta ahora).
-- · Archivado = solo lectura de verdad: tampoco se eliminan mensajes ni se cambia el nombre.
-- ════════════════════════════════════════════════════════════════════════════════════════════════════════
begin;

-- ─── 1. Archivado manual ───────────────────────────────────────────────────────────────────────────────
alter table public.equipo_canales drop constraint if exists equipo_canal_visibilidad;
alter table public.equipo_canales add constraint equipo_canal_visibilidad check (
  visibilidad in ('equipo', 'privado')
  and (titulo is null or char_length(titulo) between 1 and 200)
  and (archivo_motivo is null or archivo_motivo in ('hecha', 'eliminada', 'manual'))
  and ((archivado_en is null) = (archivo_motivo is null))
  -- 'hecha' y 'eliminada' son de los canales de tarea; 'manual', de los que creó una persona.
  and (archivo_motivo is null or (tipo = 'canal' and not es_base and es_automatico = (archivo_motivo <> 'manual')))
  and (not es_automatico or (tipo = 'canal' and visibilidad = 'privado' and titulo is not null))
  and (tarea_id is null or es_automatico)
  and (not es_base or (tipo = 'canal' and visibilidad = 'equipo'))
);

-- Igual que antes, salvo que un canal creado a mano ahora sí se puede archivar.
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
  if not old.es_automatico and new.titulo is distinct from old.titulo then
    raise exception 'Solo los canales de tarea tienen título.' using errcode = '42501';
  end if;
  if new.archivado_en is distinct from old.archivado_en and (old.es_base or old.tipo = 'directo') then
    raise exception 'Este canal no se puede archivar.' using errcode = '42501';
  end if;
  return new;
end $$;

-- Archivar o desarchivar un canal que creé yo. Repetirlo no cambia nada.
create or replace function public.equipo_archivar_canal(c uuid, archivar boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.equipo_exigir_dueno(c);
  if archivar is null then raise exception 'Falta decir si se archiva.' using errcode = '22023'; end if;
  update public.equipo_canales k
  set archivado_en = case when archivar then now() end, archivo_motivo = case when archivar then 'manual' end
  where k.id = c and (k.archivado_en is not null) <> archivar;
end $$;

create or replace function public.equipo_renombrar_canal(c uuid, n text) returns text
language plpgsql security definer set search_path = '' as $$
declare corto text := lower(btrim(coalesce(n, '')));
begin
  perform public.equipo_exigir_dueno(c);
  perform public.equipo_exigir_canal(c, true);
  if corto !~ '^[a-z0-9][a-z0-9-]{0,39}$' then
    raise exception 'El nombre lleva minúsculas, números y guiones (máximo 40).' using errcode = '22023';
  end if;
  if corto = 'general' then raise exception 'Ese nombre está reservado.' using errcode = '22023'; end if;
  update public.equipo_canales k set nombre = corto where k.id = c;
  return corto;
exception when unique_violation then
  raise exception 'Ya existe un canal con ese nombre' using errcode = '23505';
end $$;

-- ─── 2. Reacciones ─────────────────────────────────────────────────────────────────────────────────────
-- Un solo emoji estándar: bandera (dos letras regionales), tecla (1️⃣), o figura con sus variantes (tono, género, ZWJ).
create or replace function public.equipo_emoji_valido(e text) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(char_length(e) between 1 and 16 and e ~ (
    '^([\U0001F1E6-\U0001F1FF]{2}|[0-9#*]\uFE0F?\u20E3'
    || '|[\u00A9\u00AE\u203C\u2049\u2122\u2139\u2190-\u21FF\u2300-\u23FF\u24C2\u25AA-\u27BF\u2934\u2935\u2B05-\u2B55\u3030\u303D\u3297\u3299\U0001F000-\U0001F1E5\U0001F200-\U0001FAFF]\uFE0F?[\U0001F3FB-\U0001F3FF]?'
    || '(\u200D[\u2190-\u21FF\u2600-\u27BF\u2B05-\u2B55\U0001F300-\U0001FAFF]\uFE0F?[\U0001F3FB-\U0001F3FF]?)*[\U000E0020-\U000E007F]*)$'), false)
$$;

create table if not exists public.equipo_mensaje_reacciones (
  mensaje_id uuid not null references public.equipo_mensajes(id) on delete cascade,
  email      text not null check (email = lower(email)),
  emoji      text not null check (public.equipo_emoji_valido(emoji)),
  creado_en  timestamptz not null default now(),
  primary key (mensaje_id, email, emoji)
);
alter table public.equipo_mensaje_reacciones enable row level security;
revoke all on table public.equipo_mensaje_reacciones from public, anon, authenticated;

-- Las de un mensaje, agrupadas: [{ "emoji": "🔥", "personas": ["correo", …] }], en el orden en que aparecieron.
create or replace function public.equipo_reacciones_de(m uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('emoji', g.emoji, 'personas', g.personas) order by g.primera, g.emoji), '[]'::jsonb)
  from (select r.emoji, min(r.creado_en) primera, jsonb_agg(r.email order by r.creado_en, r.email) personas
        from public.equipo_mensaje_reacciones r where r.mensaje_id = m group by r.emoji) g
$$;

-- Pone o quita MI reacción (quién soy lo dice la sesión) y devuelve cómo quedaron todas.
create or replace function public.equipo_reaccionar(m uuid, e text, poner boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare yo text := public.equipo_exigir(); f public.equipo_mensajes; cambio integer; todas jsonb;
begin
  if poner is null or not public.equipo_emoji_valido(e) then raise exception 'Ese emoji no sirve como reacción.' using errcode = '22023'; end if;
  -- Un mensaje que no existe y uno que no puedo ver responden lo mismo. El candado ordena a quienes reaccionan a la vez.
  select * into f from public.equipo_mensajes x where x.id = m for update;
  if not found then raise exception 'forbidden' using errcode = '42501'; end if;
  perform public.equipo_exigir_canal(f.canal_id, true);
  if f.eliminado_en is not null then raise exception 'Ese mensaje ya fue eliminado.' using errcode = '22023'; end if;

  if poner then
    if not exists (select 1 from public.equipo_mensaje_reacciones r where r.mensaje_id = m and r.emoji = e)
       and (select count(distinct r.emoji) from public.equipo_mensaje_reacciones r where r.mensaje_id = m) >= 20 then
      raise exception 'Este mensaje ya tiene 20 emojis distintos.' using errcode = '22023';
    end if;
    insert into public.equipo_mensaje_reacciones (mensaje_id, email, emoji) values (m, yo, e) on conflict do nothing;
  else
    delete from public.equipo_mensaje_reacciones r where r.mensaje_id = m and r.email = yo and r.emoji = e;
  end if;
  get diagnostics cambio = row_count;
  todas := public.equipo_reacciones_de(m);
  -- Solo a quienes tienen el canal abierto: una reacción no cuenta como mensaje sin leer ni avisa a nadie.
  if cambio > 0 then
    perform realtime.send(jsonb_build_object('mensaje_id', m, 'canal_id', f.canal_id, 'reacciones', todas),
                          'reaccion', public.equipo_topico(f.canal_id), true);
  end if;
  return todas;
end $$;

-- ─── 3. Los mensajes traen sus reacciones ──────────────────────────────────────────────────────────────
create or replace function public.equipo_mensaje_json(m public.equipo_mensajes) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', m.id, 'canal_id', m.canal_id, 'autor_email', m.autor_email, 'texto', m.texto, 'creado_en', m.creado_en,
    'imagen_ruta', m.imagen_ruta, 'imagen_nombre', m.imagen_nombre, 'imagen_tipo', m.imagen_tipo, 'imagen_bytes', m.imagen_bytes,
    'menciones', m.menciones, 'responde_a', m.responde_a,
    'cita_autor', r.autor_email, 'cita_texto', left(r.texto, 140), 'cita_tiene_imagen', r.imagen_ruta is not null,
    'editado_en', m.editado_en, 'eliminado_en', m.eliminado_en, 'reacciones', public.equipo_reacciones_de(m.id))
  from (select 1) uno
  left join public.equipo_mensajes r on r.id = m.responde_a and r.canal_id = m.canal_id
$$;

drop function if exists public.equipo_mensajes_de(uuid, timestamptz, integer);
create function public.equipo_mensajes_de(c uuid, antes timestamptz default null, limite integer default 200)
returns table (id uuid, canal_id uuid, autor_email text, texto text, creado_en timestamptz,
               imagen_ruta text, imagen_nombre text, imagen_tipo text, imagen_bytes bigint,
               menciones text[], responde_a uuid, cita_autor text, cita_texto text, cita_tiene_imagen boolean,
               editado_en timestamptz, eliminado_en timestamptz, reacciones jsonb)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
begin
  perform public.equipo_exigir_canal(c);
  return query
  select m.id, m.canal_id, m.autor_email, m.texto, m.creado_en, m.imagen_ruta, m.imagen_nombre, m.imagen_tipo, m.imagen_bytes,
         m.menciones, m.responde_a, r.autor_email, left(r.texto, 140), r.imagen_ruta is not null, m.editado_en, m.eliminado_en,
         public.equipo_reacciones_de(m.id)
  from public.equipo_mensajes m
  left join public.equipo_mensajes r on r.id = m.responde_a and r.canal_id = m.canal_id
  where m.canal_id = c and (antes is null or m.creado_en < antes)
  order by m.creado_en desc
  limit least(greatest(coalesce(limite, 200), 1), 500);
end $$;

-- Eliminar uno propio: se lleva sus reacciones. En un canal archivado ya no se puede (es de solo lectura).
create or replace function public.equipo_eliminar_mensaje(m uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare yo text := public.equipo_exigir(); f public.equipo_mensajes;
begin
  select * into f from public.equipo_mensajes x where x.id = m for update;
  if not found or f.autor_email <> yo then raise exception 'forbidden' using errcode = '42501'; end if;
  perform public.equipo_exigir_canal(f.canal_id, true);
  if f.eliminado_en is not null then return; end if;
  delete from public.equipo_mensaje_reacciones r where r.mensaje_id = m;
  update public.equipo_mensajes x set texto = null, imagen_ruta = null, imagen_nombre = null, imagen_tipo = null, imagen_bytes = null,
         menciones = '{}', eliminado_en = now() where x.id = m;
  if f.imagen_ruta is not null and not exists (select 1 from public.equipo_mensajes x where x.imagen_ruta = f.imagen_ruta) then
    insert into public.equipo_fotos_por_borrar (ruta, pedido_por) values (f.imagen_ruta, yo) on conflict (ruta) do nothing;
  end if;
end $$;

-- ─── 4. Quién puede llamar qué ─────────────────────────────────────────────────────────────────────────
revoke all on function
  public.equipo_canal_proteger(), public.equipo_emoji_valido(text), public.equipo_reacciones_de(uuid), public.equipo_mensaje_json(public.equipo_mensajes),
  public.equipo_archivar_canal(uuid, boolean), public.equipo_reaccionar(uuid, text, boolean), public.equipo_mensajes_de(uuid, timestamptz, integer)
from public, anon, authenticated;
grant execute on function
  public.equipo_archivar_canal(uuid, boolean), public.equipo_reaccionar(uuid, text, boolean), public.equipo_mensajes_de(uuid, timestamptz, integer)
to authenticated;

commit;

notify pgrst, 'reload schema';
