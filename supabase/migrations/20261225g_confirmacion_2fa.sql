-- 25-dic-2026 · Dashboard de clientes, paso 7: confirmar con 2FA justo antes de una acción sensible.
-- Solo agrega tablas y funciones: no cambia nada del portal publicado. El bloqueo llega con el paso h.
--
-- Por qué: tener la sesión en aal2 dice que alguna vez se pasó el código, no que la persona esté ahí ahora.
--
-- Cómo funciona:
--   1. El portal llama a pedir_confirmacion_2fa(): se anota cuál era la última verificación TOTP de ESTA sesión.
--   2. La persona escribe su código y lo valida Supabase Auth, no nosotros. Auth fecha esa verificación.
--   3. La Edge Function pide emitir_permiso(): solo lo entrega si hubo una verificación POSTERIOR al paso 1.
--      Sirve una vez, para una acción, sobre una cuenta y por 60 segundos.
-- Aquí nunca llegan ni se guardan contraseñas ni códigos.

create table if not exists public.confirmaciones_2fa (
  session_id  uuid primary key,
  usuario     uuid not null,
  totp_antes  timestamptz,
  pedida_en   timestamptz not null default clock_timestamp()
);

-- También es el registro de quién cambió qué: actor, cuenta y hora.
create table if not exists public.permisos_sensibles (
  id         uuid primary key default gen_random_uuid(),
  accion     text not null check (accion in ('cambiar_clave', 'reiniciar_2fa', 'crear_acceso')),
  actor      uuid not null,
  objetivo   uuid,
  creado_en  timestamptz not null default clock_timestamp(),
  vence_en   timestamptz not null default clock_timestamp() + interval '60 seconds',
  usado_en   timestamptz
);
create index if not exists permisos_sensibles_objetivo on public.permisos_sensibles (objetivo, accion) where usado_en is null;

-- Nadie las lee ni escribe por la API, tampoco el equipo: solo las funciones de abajo.
alter table public.confirmaciones_2fa enable row level security;
alter table public.permisos_sensibles enable row level security;
revoke all on public.confirmaciones_2fa, public.permisos_sensibles from public, anon, authenticated, service_role;

create or replace function public.pedir_confirmacion_2fa() returns text
language plpgsql security definer set search_path = public as $$
declare
  v_usuario uuid := auth.uid();
  v_sesion  uuid := nullif(auth.jwt() ->> 'session_id', '')::uuid;
begin
  if v_usuario is null or v_sesion is null or not public.sesion_aal2()
     or not exists (select 1 from auth.sessions s where s.id = v_sesion and s.user_id = v_usuario) then
    raise exception 'Verifica tu código de 2 pasos y vuelve a intentar.' using errcode = '42501';
  end if;

  -- Cada intento deja un desafío en Auth; los que no se verificaron son códigos fallidos. Cuenta también los hechos
  -- fuera del portal. Auth tiene además su propio límite por IP.
  if (select count(*) from auth.mfa_challenges c join auth.mfa_factors f on f.id = c.factor_id
      where f.user_id = v_usuario and c.verified_at is null and c.created_at > clock_timestamp() - interval '15 minutes') >= 5 then
    return 'demasiados_intentos';
  end if;

  delete from public.confirmaciones_2fa where pedida_en < clock_timestamp() - interval '1 day';
  insert into public.confirmaciones_2fa (session_id, usuario, totp_antes)
  values (v_sesion, v_usuario, (select a.updated_at from auth.mfa_amr_claims a where a.session_id = v_sesion and a.authentication_method = 'totp'))
  on conflict (session_id) do update set usuario = excluded.usuario, totp_antes = excluded.totp_antes, pedida_en = clock_timestamp();
  return 'ok';
end;
$$;
revoke execute on function public.pedir_confirmacion_2fa() from public, anon;
grant execute on function public.pedir_confirmacion_2fa() to authenticated;

-- Solo la llaman las Edge Functions, después de validar la sesión. Devuelve {"permiso": uuid} o {"error": motivo}.
create or replace function public.emitir_permiso(p_sesion uuid, p_usuario uuid, p_accion text, p_objetivo uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_conf public.confirmaciones_2fa;
  v_totp timestamptz;
  v_id   uuid;
begin
  -- Se gasta aunque después falle: cada intento necesita su propio código.
  delete from public.confirmaciones_2fa where session_id = p_sesion and usuario = p_usuario returning * into v_conf;
  if not found then return jsonb_build_object('error', 'falta_confirmacion'); end if;
  if v_conf.pedida_en < clock_timestamp() - interval '2 minutes' then return jsonb_build_object('error', 'confirmacion_vencida'); end if;

  select a.updated_at into v_totp
  from auth.mfa_amr_claims a join auth.sessions s on s.id = a.session_id
  where a.session_id = p_sesion and s.user_id = p_usuario and a.authentication_method = 'totp';
  if v_totp is null or v_totp <= coalesce(v_conf.totp_antes, '-infinity') then
    return jsonb_build_object('error', 'falta_confirmacion');
  end if;

  -- Sobre la cuenta de otra persona, o para reiniciar un 2FA, hay que ser del equipo. La función ya lo revisó; aquí también.
  if (p_accion <> 'cambiar_clave' or p_objetivo is distinct from p_usuario)
     and not exists (select 1 from public.admins a join auth.users u on lower(u.email) = lower(a.email) where u.id = p_usuario) then
    return jsonb_build_object('error', 'no_autorizado');
  end if;

  insert into public.permisos_sensibles (accion, actor, objetivo) values (p_accion, p_usuario, p_objetivo) returning id into v_id;
  return jsonb_build_object('permiso', v_id);
end;
$$;
revoke execute on function public.emitir_permiso(uuid, uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.emitir_permiso(uuid, uuid, text, uuid) to service_role;

notify pgrst, 'reload schema';
