-- 26-dic-2026 · Minutas de reunión, desde el portal y desde Discord.
-- La minuta vive en `reuniones.notas` (ya existía). Las dos entradas AGREGAN líneas con la misma función, así
-- dos personas anotando a la vez no se pisan.

create or replace function public.reunion_minuta_anotar(p_reunion uuid, p_texto text, p_tipo text default 'nota', p_autor text default null)
returns text language plpgsql security definer set search_path = public as $$
declare
  v_servicio boolean := coalesce(auth.role(), '') = 'service_role';
  v_autor text;
  v_linea text;
  v_notas text;
begin
  if not v_servicio and not coalesce(public.es_admin(), false) then
    raise exception 'sin permiso' using errcode = '42501';
  end if;
  -- Solo el bot (service_role) puede decir quién escribe; desde el portal es el correo de la sesión.
  v_autor := case when v_servicio then coalesce(nullif(trim(p_autor), ''), 'Discord') else split_part(auth.jwt() ->> 'email', '@', 1) end;
  if nullif(trim(p_texto), '') is null or length(p_texto) > 2000 then
    raise exception 'La nota debe tener entre 1 y 2000 caracteres';
  end if;
  v_linea := to_char(now() at time zone 'America/Santiago', 'HH24:MI') || ' · ' || v_autor || ': '
    || case p_tipo when 'acuerdo' then '[Acuerdo] ' when 'tarea' then '[Tarea] ' else '' end
    || regexp_replace(trim(p_texto), '\s*\n\s*', ' ', 'g');
  update public.reuniones
     set notas = concat_ws(E'\n', nullif(notas, ''), v_linea),
         notas_actualizado_por = v_autor, notas_actualizado_en = now()
   where id = p_reunion
  returning notas into v_notas;
  if not found then raise exception 'La reunión no existe'; end if;
  return v_notas;
end $$;

-- Reescribir la minuta entera (corregir). Falla si alguien anotó después de que la abriste.
create or replace function public.reunion_minuta_guardar(p_reunion uuid, p_texto text, p_version timestamptz)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare v_en timestamptz;
begin
  if not coalesce(public.es_admin(), false) then raise exception 'sin permiso' using errcode = '42501'; end if;
  if length(p_texto) > 50000 then raise exception 'La minuta es demasiado larga'; end if;
  update public.reuniones
     set notas = p_texto, notas_actualizado_por = split_part(auth.jwt() ->> 'email', '@', 1), notas_actualizado_en = now()
   where id = p_reunion and notas_actualizado_en is not distinct from p_version
  returning notas_actualizado_en into v_en;
  if not found then raise exception 'CONFLICTO'; end if;
  return v_en;
end $$;

revoke execute on function public.reunion_minuta_anotar(uuid, text, text, text) from public, anon;
revoke execute on function public.reunion_minuta_guardar(uuid, text, timestamptz) from public, anon;
grant execute on function public.reunion_minuta_anotar(uuid, text, text, text) to authenticated, service_role;
grant execute on function public.reunion_minuta_guardar(uuid, text, timestamptz) to authenticated;

-- Qué minuta está abierta en cada canal de Discord. Solo la usa el bot (service_role): RLS sin políticas.
create table if not exists public.discord_minutas (
  canal_id text primary key,
  reunion_id uuid not null references public.reuniones(id) on delete cascade,
  abierta_por text,
  abierta_en timestamptz not null default now()
);
alter table public.discord_minutas enable row level security;
revoke all on public.discord_minutas from anon, authenticated;
grant all on public.discord_minutas to service_role;

notify pgrst, 'reload schema';
